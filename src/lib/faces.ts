// Faces are typed, then moulded: every character is a few points joined by thick strokes.
// The server draws them as SVG and the GPU covers them in fur from the same numbers.

export type Point = readonly [x: number, y: number];
export type Edge = readonly [from: number, to: number];
type Glyph = { wide: number; nodes: readonly Point[]; edges: readonly Edge[] };

export type Mould = { nodes: Point[]; edges: Edge[]; width: number; height: number };

/** Half the thickness of a stroke, in the same units as the points. */
export const THICK = 0.235;
const GAP = 0.66;

const chain = (count: number): Edge[] => Array.from({ length: count - 1 }, (_, i) => [i, i + 1] as const);
const stroke = (wide: number, ...nodes: Point[]): Glyph => ({ wide, nodes, edges: chain(nodes.length) });

// Eyes and mouths all have five points, so any of them can melt into any other.
const GLYPHS: Record<string, Glyph> = {
  '>': stroke(0.74, [-0.37, -0.6], [-0.02, -0.31], [0.37, 0], [-0.02, 0.31], [-0.37, 0.6]),
  '<': stroke(0.74, [0.37, -0.6], [0.02, -0.31], [-0.37, 0], [0.02, 0.31], [0.37, 0.6]),
  '^': stroke(0.96, [-0.48, 0.24], [-0.25, -0.09], [0, -0.38], [0.25, -0.09], [0.48, 0.24]),
  '-': stroke(0.86, [-0.43, 0.06], [-0.21, 0.09], [0, 0.1], [0.21, 0.09], [0.43, 0.06]),
  '~': stroke(0.96, [-0.48, 0.14], [-0.27, -0.13], [0, 0], [0.27, 0.13], [0.48, -0.14]),
  '•': {
    wide: 0.56,
    nodes: [[0, -0.025], [0.025, 0], [0, 0], [-0.025, 0], [0, 0.025]],
    edges: [[0, 2], [1, 2], [3, 2], [4, 2]],
  },
  x: {
    wide: 1.04,
    nodes: [[-0.52, -0.52], [0.52, -0.52], [0, 0], [0.52, 0.52], [-0.52, 0.52]],
    edges: [[0, 2], [1, 2], [3, 2], [4, 2]],
  },
  _: stroke(0.8, [-0.4, 0.66], [-0.2, 0.66], [0, 0.66], [0.2, 0.66], [0.4, 0.66]),
  w: stroke(1.24, [-0.62, 0.3], [-0.34, 0.72], [0, 0.4], [0.34, 0.72], [0.62, 0.3]),
  '=': { wide: 0.56, nodes: [[-0.28, 0], [0.28, 0], [-0.28, 0.52], [0.28, 0.52]], edges: [[0, 1], [2, 3]] },
  '0': {
    wide: 0.9,
    nodes: [[0, -0.8], [0.32, -0.62], [0.45, -0.2], [0.45, 0.2], [0.32, 0.62], [0, 0.8], [-0.32, 0.62], [-0.45, 0.2], [-0.45, -0.2], [-0.32, -0.62]],
    edges: [...chain(10), [9, 0]],
  },
  '1': stroke(0.4, [-0.24, -0.5], [0.1, -0.8], [0.1, -0.26], [0.1, 0.27], [0.1, 0.8]),
  '2': stroke(0.9, [-0.42, -0.46], [-0.26, -0.72], [0.02, -0.8], [0.32, -0.68], [0.41, -0.38], [0.24, -0.02], [-0.1, 0.38], [-0.44, 0.8], [0, 0.8], [0.45, 0.8]),
  '3': stroke(0.88, [-0.4, -0.66], [-0.08, -0.8], [0.26, -0.7], [0.38, -0.42], [0.22, -0.14], [-0.08, -0.05], [0.28, 0.08], [0.43, 0.4], [0.26, 0.7], [-0.08, 0.8], [-0.42, 0.66]),
  '4': {
    wide: 1,
    nodes: [[-0.24, -0.8], [-0.37, -0.24], [-0.5, 0.32], [0, 0.32], [0.5, 0.32], [0.22, -0.22], [0.22, 0.29], [0.22, 0.8]],
    edges: [...chain(5), [5, 6], [6, 7]],
  },
  '5': stroke(0.88, [0.38, -0.8], [0, -0.8], [-0.34, -0.8], [-0.39, -0.12], [0, -0.22], [0.34, -0.04], [0.43, 0.32], [0.28, 0.67], [-0.06, 0.8], [-0.42, 0.67]),
  '6': stroke(0.9, [0.24, -0.8], [-0.12, -0.52], [-0.36, -0.1], [-0.44, 0.32], [-0.28, 0.68], [0, 0.8], [0.3, 0.68], [0.44, 0.34], [0.28, 0.02], [0, -0.08], [-0.32, 0.12]),
  '7': stroke(0.88, [-0.44, -0.8], [0, -0.8], [0.42, -0.8], [0.16, -0.26], [-0.06, 0.26], [-0.2, 0.8]),
  '8': {
    wide: 0.9,
    nodes: [[0, -0.8], [0.34, -0.64], [0.34, -0.26], [0, -0.06], [-0.34, -0.26], [-0.34, -0.64], [0.42, 0.18], [0.4, 0.6], [0, 0.8], [-0.4, 0.6], [-0.42, 0.18]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 3]],
  },
  '9': stroke(0.9, [-0.24, 0.8], [0.12, 0.52], [0.36, 0.1], [0.44, -0.32], [0.28, -0.68], [0, -0.8], [-0.3, -0.68], [-0.44, -0.34], [-0.28, -0.02], [0, 0.08], [0.32, -0.12]),
};

/** Sets a line of characters and centres it on the origin. */
export function mould(text: string): Mould {
  const glyphs = [...text].map((char) => {
    const glyph = GLYPHS[char];
    if (!glyph) throw new Error(`No mould for "${char}"`);
    return glyph;
  });
  const span = glyphs.reduce((sum, g) => sum + g.wide, 0) + GAP * (glyphs.length - 1);
  const nodes: Point[] = [];
  const edges: Edge[] = [];
  let left = -span / 2;
  for (const glyph of glyphs) {
    const first = nodes.length;
    const centre = left + glyph.wide / 2;
    nodes.push(...glyph.nodes.map(([x, y]): Point => [x + centre, y]));
    edges.push(...glyph.edges.map(([a, b]): Edge => [a + first, b + first]));
    left += glyph.wide + GAP;
  }
  const ys = nodes.map(([, y]) => y);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const middle = (top + bottom) / 2;
  return {
    nodes: nodes.map(([x, y]) => [x, y - middle]),
    edges,
    width: span + THICK * 2,
    height: bottom - top + THICK * 2,
  };
}

/** The strokes as an SVG path. Gentle bends are rounded off and real corners stay corners, as they do in fur. */
export function outline({ nodes, edges }: Mould): string {
  const lean = (before: Point | undefined, at: Point, after: Point | undefined): Point => {
    if (!before || !after) return [0, 0];
    const [ax, ay, bx, by] = [at[0] - before[0], at[1] - before[1], after[0] - at[0], after[1] - at[1]];
    const straight = (ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by));
    return straight > 0.3 ? [(ax + bx) / 6, (ay + by) / 6] : [0, 0];
  };
  const spot = (x: number, y: number) => `${x.toFixed(3)} ${y.toFixed(3)}`;
  return edges
    .map(([a, b]) => {
      const [p, q] = [nodes[a], nodes[b]];
      const into = edges.find((edge) => edge[1] === a);
      const on = edges.find((edge) => edge[0] === b);
      const start = lean(into && nodes[into[0]], p, q);
      const end = lean(p, q, on && nodes[on[1]]);
      return `M${spot(...p)}C${spot(p[0] + start[0], p[1] + start[1])} ${spot(q[0] - end[0], q[1] - end[1])} ${spot(...q)}`;
    })
    .join('');
}

/** The same face with its eyes shut. Null when it has none, like a number. */
export function shut(face: string): string | null {
  return /[<>^•~]/.test(face) ? face.replace(/[<>^•~]/g, '-') : null;
}
