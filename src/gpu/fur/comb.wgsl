// One damped spring per hair. A moving hand combs it, and the body's own motion makes it trail.
import { Stage, Stroke, Strand, Spring, rootOf } from "./stage.wgsl";

@group(0) @binding(0) var<uniform> stage: Stage;
@group(0) @binding(1) var<storage, read> strokes: array<Stroke>;
@group(0) @binding(2) var<storage, read> strands: array<Strand>;
@group(0) @binding(3) var<storage, read_write> springs: array<Spring>;
struct Count { live: f32 }
@group(0) @binding(4) var<uniform> count: Count;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (f32(id.x) >= count.live) { return; }
  let s = strands[id.x];
  let root = rootOf(&strokes, s);
  var spring = springs[id.x];
  let moved = select(vec2f(0.0), root.at - spring.last.xy, spring.last.z > 0.5);
  let away = root.at - stage.hand;
  let near = exp(-dot(away, away) / (2.0 * 46.0 * 46.0));
  // Fingers, not a flat palm: ridges run along the path of the hand.
  let speed = length(stage.pace);
  let across = dot(away, vec2f(-stage.pace.y, stage.pace.x)) / max(speed, 1.0);
  let fingers = 0.7 + 0.3 * cos(across * 0.42);
  let force = near * fingers * stage.pace * 0.085;
  var v = spring.bend.zw - moved * 0.3;
  v += (force * 9.0 - spring.bend.xy * 34.0) * stage.dt;
  v *= exp(-6.5 * stage.dt);
  var bend = spring.bend.xy + v * stage.dt * 9.0;
  let size = length(bend);
  if (size > 1.0) { bend *= 1.0 / size; v *= 0.5; }
  springs[id.x] = Spring(vec4f(bend, v), vec4f(root.at, 1.0, 0.0));
}
