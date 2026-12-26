import { surface } from 'vgpu';
import { shut } from '@/lib/faces';
import { getGpu } from '../device';
import { runLoop } from '../loop';
import { Body } from './body';
import { createFur, type Rgb } from './scene';

type Parts = {
  /** Lies over the root, and slides along it when the root is much taller than the window. */
  canvas: HTMLCanvasElement;
  /** Holds the [data-tile] tiles. Each has one [data-face] marking where its face sits. */
  root: HTMLElement;
  signal: AbortSignal;
};

type Tile = {
  node: HTMLElement;
  seat: HTMLElement;
  body: Body;
  face: string;
  /** What it does when you point at it. */
  joy: string;
  top: number;
  bottom: number;
  coat: Rgb;
};

const MOST_STROKES = 200;
/** How far outside the window a face is still drawn, in pixels. */
const MARGIN = 80;

const rgb = (color: string): Rgb => {
  const hex = /^#([0-9a-f]{6})$/i.exec(color.trim());
  const parts = hex ? hex[1].match(/../g)!.map((v) => parseInt(v, 16)) : (color.match(/[\d.]+/g) ?? []).map(Number);
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
};

/** Covers every face in fur. Positions are pixels on the root, whatever the page has scrolled to. */
export async function mountFur({ canvas, root, signal }: Parts): Promise<void> {
  const gpu = await getGpu();
  if (!gpu || signal.aborted) return;

  const tiles = [...root.querySelectorAll<HTMLElement>('[data-tile]')].map((node): Tile => {
    const seat = node.querySelector<HTMLElement>('[data-face]')!;
    const face = seat.dataset.face!;
    return {
      node,
      seat,
      body: new Body(),
      face,
      joy: seat.dataset.joy ?? face,
      top: 0,
      bottom: 0,
      coat: [0, 0, 0],
    };
  });
  const star = tiles.find((tile) => tile.seat.dataset.star !== undefined);

  const near = (tile: Tile) => tile.node.hasAttribute('data-furry');

  const open = (sharpest: number) => {
    const limit = gpu.gpu.limits.maxTextureDimension2D / (canvas.clientHeight * 1.05);
    return surface(gpu, canvas, { dpr: [0.25, Math.min(sharpest, limit)], clearColor: [0, 0, 0, 0], depth: true, msaa: true });
  };
  let output = open(1.5);
  const scene = await createFur(gpu, output, tiles.length * MOST_STROKES).catch((error: unknown) => {
    output.dispose();
    throw error;
  });
  if (signal.aborted) {
    scene.dispose();
    output.dispose();
    return;
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hand = { x: 0, y: 0, known: false };
  const lamp = { x: 0, y: 0, set: false };
  let size: [number, number] = [1, 1];
  let tall = 1;
  let slid = 0;
  let night = 0;
  let laidOut = false;
  let held: { tile: Tile; weight: number } | null = null;
  let pointed: Tile | null = null;
  let blinking: Tile | null = null;

  /** Reads the layout and the colours back from CSS, which stays in charge of both. */
  const measure = () => {
    const from = root.getBoundingClientRect();
    size = [canvas.clientWidth, canvas.clientHeight];
    tall = from.height;
    night = document.documentElement.classList.contains('dark') ? 1 : 0;
    for (const tile of tiles) {
      const box = tile.node.getBoundingClientRect();
      const seat = tile.seat.getBoundingClientRect();
      tile.top = Math.min(box.top, seat.top) - from.top;
      tile.bottom = box.bottom - from.top;
      tile.coat = rgb(getComputedStyle(tile.node).getPropertyValue('--coat'));
      tile.body.settleIn(
        { x: seat.left - from.left + seat.width / 2, y: seat.top - from.top + seat.height / 2 },
        { width: seat.width, height: seat.height },
      );
      tile.body.wear(tile.face, true);
    }
    laidOut = true;
  };

  /** Slides the canvas so the window stays covered, with room to scroll before it has to move again. */
  const cover = (top: number) => {
    const spare = Math.max(0, Math.floor(tall - size[1]));
    const from = Math.max(0, top - MARGIN);
    const to = Math.min(tall, top + innerHeight + MARGIN);
    if (slid <= from && slid + size[1] >= to - 1 && slid <= spare) return;
    slid = Math.min(spare, Math.max(0, Math.round(top - (size[1] - innerHeight) / 2)));
    canvas.style.translate = `0 ${slid}px`;
  };

  /** The big one never quite looks at you: it side-eyes whichever way you are. */
  const mood = (tile: Tile): string => {
    if (held?.tile === tile) return '>_<';
    if (tile === blinking) return shut(tile.face) ?? tile.face;
    if (tile === star && hand.known) {
      const dx = (hand.x - tile.body.x) / tile.body.unit;
      const dy = (hand.y - tile.body.y) / tile.body.unit;
      if (Math.abs(dx) < 0.9 && Math.abs(dy) < 1.1) return '•_•';
      return dx < 0 ? '<_<' : '>_>';
    }
    return tile === pointed ? tile.joy : tile.face;
  };

  // A machine that keeps missing frames gets a coarser canvas, once.
  let pace = 1 / 60;
  let frames = 0;
  let coarse = false;
  const keepUp = (dt: number) => {
    pace += (dt - pace) * 0.04;
    if (coarse || ++frames < 90 || pace < 1 / 42) return;
    coarse = true;
    output.dispose();
    output = open(1);
  };

  const loop = runLoop(gpu, { canvas, root }, (frame, dt) => {
    keepUp(dt);
    if (!laidOut) measure();
    const still = reduced.matches;
    const top = -root.getBoundingClientRect().top;
    cover(top);

    // The lamp follows the hand. Without one it hangs over the top left of the window.
    const goal = hand.known && !still ? hand : { x: size[0] * 0.2, y: top - 60 };
    const follow = still || !lamp.set ? 1 : 1 - Math.exp(-dt * 8);
    lamp.x += (goal.x - lamp.x) * follow;
    lamp.y += (goal.y - lamp.y) * follow;
    lamp.set = true;
    let moving = Math.abs(goal.x - lamp.x) + Math.abs(goal.y - lamp.y) > 0.6;

    // Only what is near the window is worth drawing. The rest shows its still meanwhile.
    const shown: Tile[] = [];
    for (const tile of tiles) {
      const { body } = tile;
      const close = tile.bottom > top - MARGIN && tile.top < top + innerHeight + MARGIN;
      tile.node.toggleAttribute('data-furry', close);
      if (!close && held?.tile !== tile) continue;
      shown.push(tile);
      const dx = hand.x - body.x;
      const dy = hand.y - body.y;
      const far = Math.hypot(dx, dy) || 1;
      const keen = hand.known && !still ? Math.min(far / 160, 1) * Math.max(0, 1 - far / 1500) : 0;
      body.look((dx / far) * keen, (dy / far) * keen);
      body.wear(mood(tile), still);
      const mine = held?.tile === tile;
      if (still) body.rush();
      else if (body.step(dt, hand.known && (mine || !held) ? hand : null, mine ? held!.weight : null)) moving = true;
    }
    scene.render(
      frame,
      output,
      { size, corner: [0, slid], night, hand: [lamp.x, lamp.y] },
      dt,
      shown.map(({ body, coat }) => {
        const strokes = body.strokes();
        return { build: `${Math.round(body.y)}:${Math.round(body.thick)}:${strokes.length}`, color: coat, strokes };
      }),
    );
    canvas.dataset.ready = 'true';
    return moving || held !== null || scene.busy();
  });

  const again = () => {
    laidOut = false;
    loop.wake();
  };
  const theme = new MutationObserver(again);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  const resize = new ResizeObserver(again);
  resize.observe(root);
  resize.observe(canvas);
  document.fonts.ready.then(again);

  const listen = { passive: true, signal };
  const track = (event: PointerEvent) => {
    const from = root.getBoundingClientRect();
    Object.assign(hand, { x: event.clientX - from.left, y: event.clientY - from.top, known: true });
    loop.wake();
  };
  const leave = () => {
    hand.known = false;
    loop.wake();
  };
  const drop = (event: PointerEvent) => {
    if (held) held = null;
    if (event.pointerType !== 'mouse') hand.known = false;
    loop.wake();
  };
  addEventListener('pointermove', track, listen);
  addEventListener('pointerup', drop, listen);
  addEventListener('pointercancel', drop, listen);
  document.documentElement.addEventListener('pointerleave', leave, listen);
  addEventListener('scroll', () => loop.wake(), listen);

  for (const tile of tiles) {
    const point = () => {
      if (pointed === tile) return;
      pointed = tile;
      if (!reduced.matches && tile !== star) tile.body.hop(tile.body.unit * 5);
      loop.wake();
    };
    const unpoint = () => {
      if (pointed === tile) pointed = null;
      loop.wake();
    };
    tile.node.addEventListener('pointerenter', point, listen);
    tile.node.addEventListener('pointerleave', unpoint, listen);
    tile.node.addEventListener('focusin', point, listen);
    tile.node.addEventListener('focusout', unpoint, listen);
    if (tile.seat.dataset.grab !== undefined) {
      tile.seat.addEventListener(
        'pointerdown',
        (event) => {
          track(event);
          const weight = tile.body.under(hand);
          if (weight === null || reduced.matches) return;
          held = { tile, weight };
          tile.seat.setPointerCapture(event.pointerId);
          loop.wake();
        },
        listen,
      );
    }
  }

  // Every few seconds somebody on screen blinks.
  const alarm = setInterval(() => {
    if (document.hidden || reduced.matches || held) return;
    const awake = tiles.filter((tile) => near(tile) && tile !== pointed && shut(tile.face));
    blinking = awake[Math.floor(Math.random() * awake.length)] ?? null;
    loop.wake();
    setTimeout(() => {
      blinking = null;
      loop.wake();
    }, 170);
  }, 5200);

  signal.addEventListener('abort', () => {
    clearInterval(alarm);
    theme.disconnect();
    resize.disconnect();
    loop.stop();
    scene.dispose();
    output.dispose();
    delete canvas.dataset.ready;
    canvas.style.translate = '';
    for (const tile of tiles) tile.node.removeAttribute('data-furry');
  });

  // A wobble rolls across the grid as the faces come alive.
  if (!reduced.matches) {
    tiles.forEach((tile, i) => setTimeout(() => {
      if (signal.aborted) return;
      tile.body.hop(tile.body.unit * 4);
      loop.wake();
    }, 120 + i * 70));
  }
}
