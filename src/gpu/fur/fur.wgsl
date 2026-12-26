// Every hair is a tapered ribbon on a curve. Its tone comes from the body underneath it,
// which keeps the coat drawn rather than noisy, like the kitten on chintey.com.
import { Stage, Stroke, Strand, Spring, rootOf } from "./stage.wgsl";

@group(0) @binding(0) var<uniform> stage: Stage;
@group(0) @binding(1) var<storage, read> strokes: array<Stroke>;
@group(0) @binding(2) var<storage, read> strands: array<Strand>;
@group(0) @binding(3) var<storage, read> springs: array<Spring>;

struct Out { @builtin(position) at: vec4f, @location(0) color: vec3f }

const STEPS: f32 = 3.0;

@vertex
fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) id: u32) -> Out {
  // Three quads, root to tip.
  let quad = f32(vertex / 6u);
  var corners = array<vec2f, 6>(vec2f(0.0, -1.0), vec2f(0.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, -1.0), vec2f(0.0, 1.0), vec2f(1.0, 1.0));
  let c = corners[vertex % 6u];
  let t = (quad + c.x) / STEPS;

  let s = strands[id];
  let root = rootOf(&strokes, s);
  let bend = springs[id].bend.xy;
  let n = root.n;
  let tuft = s.luck.y;
  let long = root.r * (0.42 + 0.34 * s.luck.x) + 2.0;
  let fall = vec3f((tuft - 0.5) * 0.7, 0.5 + (s.luck.z - 0.5) * 0.5, 0.0);
  let along = normalize(n * 0.95 + fall + vec3f(bend * 1.6, 0.0) + vec3f(0.0, 0.0, 0.12)) * long;
  let rise = n * long * 0.45;
  let p = vec3f(root.at, n.z * root.r) + rise * 2.0 * t * (1.0 - t) + along * t * t;
  let tangent = mix(rise, along - rise, t).xy + vec2f(1e-3, 0.0);
  let side = normalize(vec2f(-tangent.y, tangent.x));
  let half = max(root.r * 0.042, 0.62) * (1.0 - t * t * 0.96);
  let at = p.xy + side * c.y * half;

  let ndc = (at - stage.corner) / stage.size * 2.0 - 1.0;
  var out: Out;
  out.at = vec4f(ndc.x, -ndc.y, clamp(0.5 - p.z / 1200.0, 0.0, 1.0), 1.0);

  // Flat tones cut by whole tufts, like brush edges.
  let lamp = normalize(vec3f(stage.hand - root.at, 260.0));
  let sky = normalize(vec3f(-0.36, -0.66, 0.62));
  let lit = mix(dot(n, sky), dot(n, lamp), 0.3) + (tuft - 0.5) * 0.3;
  let coat = root.coat;
  // Dark coats catch the sky, bright ones just get brighter.
  let bright = smoothstep(0.35, 0.6, max(coat.r, coat.g));
  let gleam = mix(vec3f(0.5, 0.68, 1.0), mix(coat, vec3f(1.0), 0.55), bright);
  let glow = mix(coat, gleam, mix(0.24, 0.16, stage.night) + 0.25 * bright);
  var color = mix(coat * mix(0.52, 0.72, bright), coat, step(0.2, lit));
  color = mix(color, glow, step(0.74, lit));
  // Brushed towards the light it gleams, brushed away it goes dark.
  let nap = dot(bend, normalize(vec2f(-0.45, -0.8))) + (tuft - 0.5) * 0.9;
  color = mix(color, mix(coat, gleam, 0.4 + 0.3 * bright), 0.6 * step(0.42, nap));
  color *= 1.0 - 0.3 * step(0.42, -nap);
  color *= 0.78 + 0.34 * t;
  // Sky on the rim.
  let rim = step(0.86 + (s.luck.x - 0.5) * 0.1, 1.0 - n.z * 0.9) * step(0.1, dot(n.xy, vec2f(0.6, -0.7)));
  color = mix(color, mix(coat, gleam, mix(0.6, 0.45, stage.night)), rim * smoothstep(0.1, 0.5, t));
  out.color = color;
  return out;
}

@fragment
fn fs_main(in: Out) -> @location(0) vec4f { return vec4f(in.color, 1.0); }
