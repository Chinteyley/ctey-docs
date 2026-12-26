'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Covers every [data-face] inside it in fur. Without WebGPU the drawn faces stay. */
export function FurStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stop = new AbortController();
    import('@/gpu/fur/mount')
      .then(({ mountFur }) => mountFur({ canvas: canvas.current!, root: root.current!, signal: stop.signal }))
      .catch((error: unknown) => console.error('The fur did not grow', error));
    return () => stop.abort();
  }, []);

  return (
    <div ref={root} className="kit-stage">
      <canvas ref={canvas} className="kit-fur" aria-hidden="true" />
      {children}
    </div>
  );
}
