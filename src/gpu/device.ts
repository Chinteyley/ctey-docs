import { init, type Gpu } from "vgpu";

let shared: Promise<Gpu | null> | undefined;

// One WebGPU device for the whole page. Resolves to null when the browser has no
// WebGPU, so callers keep the still image that is already on screen.
export function getGpu(): Promise<Gpu | null> {
  if (!("gpu" in navigator)) return Promise.resolve(null);
  shared ??= init({ label: "faces" }).then(
    (gpu) => {
      // Scenes on a lost device fall back to their stills; ones that start later get a new device.
      gpu.lost.then(() => (shared = undefined));
      return gpu;
    },
    () => null,
  );
  return shared;
}
