// The skin: a rounded, shaded body that carries most of the coat, so few hairs are enough.
import { Stage, Stroke, toneOf } from "./stage.wgsl";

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

struct Skin { @location(0) color: vec4f, @builtin(frag_depth) depth: f32, @builtin(sample_mask) cover: u32 }

@fragment
fn fs_main(in: Out) -> Skin {
  let s = strokes[in.id];
  let ab = s.ends.zw - s.ends.xy;
  let along = saturate(dot(in.p - s.ends.xy, ab) / max(dot(ab, ab), 1e-3));
  let off = in.p - s.ends.xy - ab * along;
  let r = mix(s.thick.x, s.thick.y, along);
  // The edge is smoothed by hand: this runs once per pixel, not once per sample.
  let inside = saturate((r - length(off)) / max(fwidth(in.p.x), 1e-4) + 0.5);
  let out = off / r;
  let n = vec3f(out, sqrt(max(1.0 - dot(out, out), 0.0)));
  let color = toneOf(s.coat.rgb, normalize(n), in.p, stage.hand, stage.night, 0.0, 0.0);
  // Just below the roots, so the hairs always win.
  return Skin(vec4f(color, 1.0), clamp(0.5 - (n.z * r - 2.0) / 1200.0, 0.0, 1.0), (1u << u32(round(inside * 4.0))) - 1u);
}
