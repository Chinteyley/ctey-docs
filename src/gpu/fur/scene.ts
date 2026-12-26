import { compute, draw, storage, uniforms, type Frame, type Gpu, type Surface } from 'vgpu';
import { PIECES } from './body';
import combShader from './comb.wgsl';
import furShader from './fur.wgsl';
import hideShader from './hide.wgsl';

/** Floats per stroke, as body.ts writes them. */
const STROKE_FLOATS = 6;
/** Those and the coat's colour, padded for the GPU. */
const PADDED = 12;
const EDGE_FLOATS = STROKE_FLOATS * PIECES;
const STRAND_FLOATS = 8;
const MOST_HAIRS = 16_000;
/** Square pixels of coat per hair. */
const SPARSE = 10;
/** How long combed hair takes to stand up again, in seconds. */
const RECOVERY = 2.2;

type Pair = [x: number, y: number];
export type Rgb = [number, number, number];
export type Coat = {
  /** Changes when the hair has to be planted again. */
  build: string;
  color: Rgb;
  strokes: number[];
};
type View = { size: Pair; corner: Pair; night: number; hand: Pair };

/** Hair on soft, stretchy strokes. It can be combed, and it stays combed for a moment. */
export async function createFur(gpu: Gpu, output: Surface, mostStrokes: number) {
  const stage = uniforms(gpu, { size: [1, 1], corner: [0, 0], night: 0, dt: 1 / 60, hand: [0, 0], pace: [0, 0] });
  const count = uniforms(gpu, { live: 0 });
  const strokes = storage(gpu, mostStrokes * PADDED * 4, { access: 'read' });
  const strands = storage(gpu, MOST_HAIRS * STRAND_FLOATS * 4, { access: 'read' });
  const springs = storage(gpu, MOST_HAIRS * STRAND_FLOATS * 4);
  const comb = compute(gpu, combShader, { set: { stage, strokes, strands, springs, count } });
  const hide = draw(gpu, { shader: hideShader, vertices: 6, set: { stage, strokes } });
  const hair = draw(gpu, { shader: furShader, vertices: 3, set: { stage, strokes, strands, springs } });
  const dispose = () => {
    for (const it of [comb, hide, hair]) it.dispose();
    // The public types hide it, but buffers can be freed before the device goes.
    for (const it of [stage, count, strokes, strands, springs]) if ('destroy' in it && typeof it.destroy === 'function') it.destroy();
  };
  try {
    await Promise.all([comb.compile(), hide.compile(output), hair.compile(output)]);
  } catch (error) {
    dispose();
    throw error;
  }

  const strokeData = new Float32Array(mostStrokes * PADDED);
  let grown = '';
  let live = 0;
  let last: Pair | null = null;
  let quiet = 0;

  /** Plants the hair. Only when a face with another build shows up, so nothing flickers. */
  const grow = (coats: Coat[]) => {
    const edges: { first: number; long: number; r: number }[] = [];
    let first = 0;
    for (const { strokes: s } of coats) {
      for (let at = 0; at < s.length; at += EDGE_FLOATS) {
        let long = 0;
        for (let i = at; i < at + EDGE_FLOATS; i += STROKE_FLOATS) long += Math.hypot(s[i + 2] - s[i], s[i + 3] - s[i + 1]);
        edges.push({ first, long: Math.max(1, long), r: s[at + 4] });
        first += PIECES;
      }
    }
    const area = edges.reduce((sum, { long, r }) => sum + long * 2 * r, 0);
    const sparse = Math.max(SPARSE, (area * 1.5) / MOST_HAIRS);
    const hairs: number[] = [];
    let seed = 7;
    const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const { first: stroke, long, r } of edges) {
      const total = Math.ceil(((long + 2 * r) * 2 * r) / sparse);
      for (let i = 0; i < total && hairs.length < MOST_HAIRS * STRAND_FLOATS; i++) {
        const x = luck() * (long + 2 * r) - r;
        const across = luck() * 2 - 1;
        const past = x < 0 ? x / r : x > long ? (x - long) / r : 0;
        const out = Math.hypot(past, across);
        if (out > 1) continue;
        // Spread evenly over the round body, not over its outline, so the edge gets its share.
        const lean = Math.sin((out * Math.PI) / 2) / Math.max(out, 1e-3);
        hairs.push(stroke, Math.min(Math.max(x / long, 0), 1), past * lean, across * lean, luck(), luck(), luck(), luck());
      }
    }
    live = hairs.length / STRAND_FLOATS;
    strands.write(new Float32Array(hairs));
    springs.write(new Float32Array(MOST_HAIRS * STRAND_FLOATS));
    count.set({ live });
  };

  return {
    /** Whether combed hair is still standing up again. */
    busy: () => quiet < RECOVERY,
    render(frame: Frame, target: Surface, view: View, dt: number, coats: Coat[]) {
      let total = 0;
      for (const { strokes: s, color } of coats) {
        for (let i = 0; i < s.length; i += STROKE_FLOATS) {
          strokeData.set(s.slice(i, i + STROKE_FLOATS), total * PADDED);
          strokeData.set(color, total * PADDED + 8);
          total++;
        }
      }
      strokes.write(strokeData);
      const build = coats.map((coat) => coat.build).join();
      if (build !== grown) grow(coats);
      grown = build;

      const jump: Pair = last ? [view.hand[0] - last[0], view.hand[1] - last[1]] : [0, 0];
      last = [...view.hand];
      const speed = Math.hypot(...jump) / dt;
      const calm = Math.min(1, 2400 / Math.max(speed, 1)) / dt;
      quiet = speed > 12 ? 0 : quiet + dt;
      stage.set({ ...view, pace: [jump[0] * calm, jump[1] * calm], dt: Math.min(dt, 1 / 30) });
      if (live) frame.computePass((pass) => pass.dispatch(comb, Math.ceil(live / 64)));
      frame.pass({ target, clear: [0, 0, 0, 0] }, (pass) => {
        if (!total) return;
        pass.draw(hide, { instances: total });
        pass.draw(hair, { instances: live });
      });
    },
    dispose,
  };
}
