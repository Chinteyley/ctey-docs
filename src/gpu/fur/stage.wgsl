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
