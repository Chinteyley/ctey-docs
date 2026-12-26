// The skin under the coat, so no gap between hairs shows the tile.
import { Stage, Stroke } from "./stage.wgsl";

@group(0) @binding(0) var<uniform> stage: Stage;
@group(0) @binding(1) var<storage, read> strokes: array<Stroke>;

struct Out { @builtin(position) at: vec4f, @location(0) p: vec2f, @location(1) @interpolate(flat) id: u32 }

@vertex
fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) id: u32) -> Out {
  var corners = array<vec2f, 6>(vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0), vec2f(0.0, 1.0), vec2f(1.0, 0.0), vec2f(1.0, 1.0));
  let s = strokes[id];
  let r = max(s.thick.x, s.thick.y);
  let low = min(s.ends.xy, s.ends.zw) - r;
  let high = max(s.ends.xy, s.ends.zw) + r;
  let p = mix(low, high, corners[vertex]);
  let ndc = (p - stage.corner) / stage.size * 2.0 - 1.0;
  return Out(vec4f(ndc.x, -ndc.y, 0.5, 1.0), p, id);
}

@fragment
fn fs_main(in: Out) -> @location(0) vec4f {
  let s = strokes[in.id];
  let ab = s.ends.zw - s.ends.xy;
  let along = saturate(dot(in.p - s.ends.xy, ab) / max(dot(ab, ab), 1e-3));
  if (length(in.p - s.ends.xy - ab * along) > mix(s.thick.x, s.thick.y, along) * 0.98) { discard; }
  return vec4f(s.coat.rgb * 0.46, 1.0);
}
