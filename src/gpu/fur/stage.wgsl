export struct Stage {
  // The canvas, and where its corner lies on the stage.
  size: vec2f,
  corner: vec2f,
  night: f32,
  dt: f32,
  // Where the hand is, and how fast it is combing.
  hand: vec2f,
  pace: vec2f,
}
// Ends, then the thickness at each end and the coat's colour.
export struct Stroke { ends: vec4f, thick: vec4f, coat: vec4f }
// place: first stroke of its edge, how far along, past which end, how far across.
export struct Strand { place: vec4f, luck: vec4f }
// The bend of the tip and its speed, then where the root was.
export struct Spring { bend: vec4f, last: vec4f }

export const PIECES: f32 = 5.0;

export struct Root { at: vec2f, n: vec3f, r: f32, coat: vec3f }

export fn rootOf(strokes: ptr<storage, array<Stroke>, read>, s: Strand) -> Root {
  let along = s.place.y * PIECES;
  let piece = min(floor(along), PIECES - 1.0);
  let stroke = (*strokes)[u32(s.place.x + piece)];
  let ab = stroke.ends.zw - stroke.ends.xy;
  let way = ab / max(length(ab), 1e-3);
  let f = along - piece;
  let r = mix(stroke.thick.x, stroke.thick.y, f);
  let out = way * s.place.z + vec2f(-way.y, way.x) * s.place.w;
  return Root(stroke.ends.xy + ab * f + out * r, vec3f(out, sqrt(max(1.0 - dot(out, out), 0.0))), r, stroke.coat.rgb);
}

// Flat tones, like brush edges. The skin and the hairs on it share them, so the two read as one coat.
// Jitter roughens the edges between tones, and nap is how far the hair is brushed towards the light.
export fn toneOf(coat: vec3f, n: vec3f, at: vec2f, hand: vec2f, night: f32, jitter: f32, nap: f32) -> vec3f {
  let lamp = normalize(vec3f(hand - at, 260.0));
  let sky = normalize(vec3f(-0.36, -0.66, 0.62));
  let lit = mix(dot(n, sky), dot(n, lamp), 0.3) + jitter;
  // Dark coats catch the sky, bright ones just get brighter.
  let bright = smoothstep(0.35, 0.6, max(coat.r, coat.g));
  let gleam = mix(vec3f(0.5, 0.68, 1.0), mix(coat, vec3f(1.0), 0.55), bright);
  var color = mix(coat * mix(0.62, 0.8, bright), coat, smoothstep(0.1, 0.3, lit));
  color = mix(color, mix(coat, gleam, mix(0.2, 0.14, night) + 0.2 * bright), smoothstep(0.62, 0.84, lit));
  color = mix(color, mix(coat, gleam, 0.3 + 0.25 * bright), 0.6 * smoothstep(0.3, 0.5, nap));
  return color * (1.0 - 0.22 * smoothstep(0.3, 0.5, -nap));
}
