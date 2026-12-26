import { frame, type Frame, type Gpu } from "vgpu";

export type Loop = {
  // Starts ticking again after the scene went idle. Safe to call on every pointer move.
  wake(): void;
  stop(): void;
};

// Drives one canvas. It only runs while the root it covers is on screen and the tab is visible,
// and it sleeps when tick() returns false, so a scene at rest costs nothing.
// With reduced motion each wake() renders a single still frame.
export function runLoop(gpu: Gpu, { canvas, root }: { canvas: HTMLCanvasElement; root: HTMLElement }, tick: (f: Frame, dt: number) => boolean): Loop {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0;
  let last = 0;
  let onScreen = false;
  let awake = true;
  let stopped = false;

  const step = (now: number) => {
    raf = 0;
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
    last = now;
    frame(gpu, (f) => {
      awake = tick(f, dt);
    });
    if (reduced.matches) awake = false;
    schedule();
  };
  const schedule = () => {
    if (stopped || raf) return;
    if (awake && onScreen && !document.hidden) raf = requestAnimationFrame(step);
    else last = 0;
  };
  const wake = () => {
    awake = true;
    schedule();
  };

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(root);
  const resize = new ResizeObserver(wake);
  resize.observe(canvas);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", wake);
  // A lost device never comes back: uncover the still image underneath.
  gpu.lost.then(() => {
    stopped = true;
    cancelAnimationFrame(raf);
    delete canvas.dataset.ready;
  });

  return {
    wake,
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      reduced.removeEventListener("change", wake);
    },
  };
}
