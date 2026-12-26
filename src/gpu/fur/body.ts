import { mould, THICK, type Edge } from '@/lib/faces';

// A face is a handful of weights on springs: each wants to be home, and each drags its neighbours.
const HOME = 210;
const DRAG = 7.5;
const PULL = 260;
const POKE = 2600;
const GRIP = 1500;
/** Straight pieces per stroke, PIECES in stage.wgsl. */
export const PIECES = 5;

type Weight = { x: number; y: number; vx: number; vy: number; hx: number; hy: number };
type Hand = { x: number; y: number };

export class Body {
  face = '';
  /** Centre of the space it lives in, and pixels per unit of its mould. */
  x = 0;
  y = 0;
  unit = 1;
  private weights: Weight[] = [];
  private edges: Edge[] = [];
  private rest: number[] = [];
  private shape: (readonly [number, number])[] = [];
  private gaze = { x: 0, y: 0 };
  private room = { width: 1, height: 1 };

  get thick() {
    return this.unit * THICK;
  }

  /** Moves it to a new home without a wobble, after the layout changed. */
  settleIn(centre: Hand, room: { width: number; height: number }) {
    this.x = centre.x;
    this.y = centre.y;
    this.room = room;
    if (this.face) this.cast(this.face, true);
  }

  /** Melts into another face. */
  wear(face: string, still: boolean) {
    if (face !== this.face) this.cast(face, still);
  }

  private cast(face: string, still: boolean) {
    const { nodes, edges, width, height } = mould(face);
    const same = nodes.length === this.weights.length;
    // Moods share one size, so changing expression never makes it grow.
    if (!same || still) this.unit = Math.min(this.room.width / width, this.room.height / Math.max(height, 1.67));
    this.face = face;
    this.shape = nodes;
    this.edges = edges;
    if (!same) this.weights = nodes.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0 }));
    this.aim();
    if (!same || still) for (const w of this.weights) Object.assign(w, { x: w.hx, y: w.hy, vx: 0, vy: 0 });
    this.rest = edges.map(([a, b]) => Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]) * this.unit);
  }

  /** Leans and shifts towards whatever it is looking at. */
  private aim() {
    const turn = this.gaze.x * 0.07;
    const cos = Math.cos(turn) * this.unit;
    const sin = Math.sin(turn) * this.unit;
    const dx = this.x + this.gaze.x * this.unit * 0.24;
    const dy = this.y + this.gaze.y * this.unit * 0.2;
    this.weights.forEach((w, i) => {
      const [x, y] = this.shape[i];
      w.hx = dx + x * cos - y * sin;
      w.hy = dy + x * sin + y * cos;
    });
  }

  look(x: number, y: number) {
    this.gaze = { x, y };
    this.aim();
  }

  hop(force: number) {
    this.weights.forEach((w, i) => {
      w.vy -= force * (0.75 + 0.5 * ((i * 0.618) % 1));
      w.vx += (w.x - this.x) * force * 0.0045;
    });
  }

  /** The weight closest to the hand, if the hand is on the face at all. */
  under(hand: Hand): number | null {
    let best = -1;
    let near = this.thick * 1.7;
    this.weights.forEach((w, i) => {
      const far = Math.hypot(w.x - hand.x, w.y - hand.y);
      if (far < near) [best, near] = [i, far];
    });
    return best < 0 ? null : best;
  }

  /** Returns whether it is still moving. Held down by a hand it comes to rest away from home, so it is the forces that count. */
  step(dt: number, hand: Hand | null, held: number | null): boolean {
    const steps = 4;
    const h = dt / steps;
    const reach = this.thick * 1.5;
    let moving = false;
    for (let s = 0; s < steps; s++) {
      const push = this.weights.map((w, i) => {
        let ax = (w.hx - w.x) * HOME - w.vx * DRAG;
        let ay = (w.hy - w.y) * HOME - w.vy * DRAG;
        if (hand && held === i) {
          ax += (hand.x - w.x) * GRIP - w.vx * 24;
          ay += (hand.y - w.y) * GRIP - w.vy * 24;
        } else if (hand && held === null) {
          const dx = w.x - hand.x;
          const dy = w.y - hand.y;
          const far = Math.hypot(dx, dy) || 1;
          if (far < reach) {
            ax += (dx / far) * (reach - far) * POKE * 0.16;
            ay += (dy / far) * (reach - far) * POKE * 0.16;
          }
        }
        return [ax, ay];
      });
      for (const [a, b] of this.edges) {
        const p = this.weights[a];
        const q = this.weights[b];
        const fx = (q.x - q.hx - p.x + p.hx) * PULL;
        const fy = (q.y - q.hy - p.y + p.hy) * PULL;
        push[a][0] += fx;
        push[a][1] += fy;
        push[b][0] -= fx;
        push[b][1] -= fy;
      }
      this.weights.forEach((w, i) => {
        w.vx += push[i][0] * h;
        w.vy += push[i][1] * h;
        w.x += w.vx * h;
        w.y += w.vy * h;
      });
      moving = this.weights.some((w, i) => Math.abs(w.vx) + Math.abs(w.vy) > 1.5 || Math.abs(push[i][0]) + Math.abs(push[i][1]) > HOME * 0.4);
    }
    return moving;
  }

  rush() {
    for (const w of this.weights) Object.assign(w, { x: w.hx, y: w.hy, vx: 0, vy: 0 });
  }

  /** Strokes for the GPU, PIECES per edge: both ends, then the thickness at each. A stretched one gets thinner, a squeezed one bulges. */
  strokes(): number[] {
    const thick = this.weights.map(() => ({ sum: 0, count: 0 }));
    this.edges.forEach(([a, b], i) => {
      const long = Math.hypot(this.weights[a].x - this.weights[b].x, this.weights[a].y - this.weights[b].y);
      const slack = this.unit * 0.25;
      const swell = Math.min(1.22, Math.max(0.5, Math.sqrt((this.rest[i] + slack) / (long + slack))));
      for (const end of [a, b]) {
        thick[end].sum += swell;
        thick[end].count++;
      }
    });
    const r = thick.map(({ sum, count }) => (this.thick * sum) / Math.max(count, 1));
    return this.edges.flatMap(([a, b]) => {
      const p = this.weights[a];
      const q = this.weights[b];
      const before = this.onward(b, a);
      const after = this.onward(a, b);
      // Gentle bends are rounded off by passing the middle through a curve.
      const from = before ?? { x: 2 * p.x - q.x, y: 2 * p.y - q.y };
      const to = after ?? { x: 2 * q.x - p.x, y: 2 * q.y - p.y };
      const points = Array.from({ length: PIECES + 1 }, (_, i) => i / PIECES).map((t) => [curve(from.x, p.x, q.x, to.x, t), curve(from.y, p.y, q.y, to.y, t)]);
      return points.slice(1).flatMap(([x, y], i) => {
        const [px, py] = points[i];
        return [px, py, x, y, r[a] + ((r[b] - r[a]) * i) / PIECES, r[a] + ((r[b] - r[a]) * (i + 1)) / PIECES];
      });
    });
  }

  /** The weight a stroke runs on to after `to`, or null where it ends, forks or turns a corner. */
  private onward(from: number, to: number): Weight | null {
    const next = this.edges.flatMap(([a, b]) => (a === to && b !== from ? [b] : b === to && a !== from ? [a] : []));
    if (next.length !== 1) return null;
    const [ax, ay] = this.shape[from];
    const [bx, by] = this.shape[to];
    const [cx, cy] = this.shape[next[0]];
    const turn = Math.atan2((bx - ax) * (cy - by) - (by - ay) * (cx - bx), (bx - ax) * (cx - bx) + (by - ay) * (cy - by));
    return Math.abs(turn) > 0.12 && Math.abs(turn) < 1.25 ? this.weights[next[0]] : null;
  }
}

/** Catmull-Rom from b to c. */
function curve(a: number, b: number, c: number, d: number, t: number): number {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
