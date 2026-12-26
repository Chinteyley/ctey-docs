import type { CSSProperties, ReactNode } from 'react';
import type { Look } from '@/lib/projects';
import { Face } from './Face';

type SkyProps = Look & {
  /** The mascot, bigger than the rest: it side-eyes the pointer, and you can pull it about. */
  star?: boolean;
  title: string;
  children: ReactNode;
};

/** The top of every page: a face in the sky over the page's name. */
export function Sky({ face, joy, coat, star, title, children }: SkyProps) {
  const longest = Math.max(...title.split(/[\s-]+/).map((word) => word.length));
  return (
    <section className={`kit-sky ${coat}`} data-tile="" data-star-sky={star || undefined}>
      <Clouds />
      <div className="kit-air">
        <Face className="seat" face={face} joy={joy} star={star} />
        <h1 style={{ '--longest': longest } as CSSProperties}>{title}</h1>
        <div className="kit-say">{children}</div>
      </div>
    </section>
  );
}

const PUFFS = [[40, 96, 88], [170, 60, 74], [300, 104, 92], [450, 70, 66], [570, 112, 80], [720, 84, 96], [880, 50, 80], [1010, 100, 90], [1150, 58, 82], [1290, 98, 84], [1410, 66, 88]];

function Clouds() {
  return (
    <svg className="kit-clouds" viewBox="0 0 1440 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="var(--haze)">
        {PUFFS.map(([x, y, r]) => (
          <circle key={x} cx={1440 - x} cy={y + 14} r={r} />
        ))}
        <rect y="100" width="1440" height="80" />
      </g>
      <g fill="var(--background)">
        {PUFFS.map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y + 72} r={r} />
        ))}
        <rect y="120" width="1440" height="60" />
      </g>
    </svg>
  );
}
