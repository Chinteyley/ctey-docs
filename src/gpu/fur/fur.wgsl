// Short plush. A hair is one tapered triangle in the tone of the skin under it, so it shows
// as a soft edge and a little grain rather than as single hairs.
import { Stage, Stroke, Strand, Spring, rootOf, toneOf } from "./stage.wgsl";

@group(0) @binding(0) var<uniform> stage: Stage;
@group(0) @binding(1) var<storage, read> strokes: array<Stroke>;
@group(0) @binding(2) var<storage, read> strands: array<Strand>;
@group(0) @binding(3) var<storage, read> springs: array<Spring>;

struct Out { @builtin(position) at: vec4f, @location(0) color: vec3f }

@vertex
fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) id: u32) -> Out {
  // Two corners at the root, one at the tip.
  let tip = f32(vertex / 2u);
  let across = f32(vertex) * 2.0 - 1.0;

  let s = strands[id];
  let root = rootOf(&strokes, s);
  let bend = springs[id].bend.xy;
  let n = root.n;
  let tuft = s.luck.y - 0.5;
  let long = root.r * (0.045 + 0.035 * s.luck.x) + 1.0;
  let fall = vec3f(tuft * 0.7, 0.2 + (s.luck.z - 0.5) * 0.7, 0.0);
  let along = normalize(n + fall + vec3f(bend * 0.8, 0.12)) * long;
  let side = normalize(vec2f(-along.y, along.x) + vec2f(1e-3, 0.0));
  let half = max(root.r * 0.02, 0.6);
  let p = vec3f(root.at, n.z * root.r) + along * tip + vec3f(side * across * half * (1.0 - tip), 0.0);

  let ndc = (p.xy - stage.corner) / stage.size * 2.0 - 1.0;
  let nap = dot(bend, normalize(vec2f(-0.45, -0.8))) + tuft * 0.3;
  let color = toneOf(root.coat, n, root.at, stage.hand, stage.night, tuft * 0.16, nap);
  return Out(vec4f(ndc.x, -ndc.y, clamp(0.5 - p.z / 1200.0, 0.0, 1.0), 1.0), color * (0.95 + 0.08 * tip));
}

@fragment
fn fs_main(in: Out) -> @location(0) vec4f { return vec4f(in.color, 1.0); }
