import { mould, outline, THICK } from '@/lib/faces';

type FaceProps = {
  face: string;
  /** The face it pulls when you point at its tile. */
  joy?: string;
  /** The mascot: it side-eyes the pointer, and you can pull it about. */
  star?: boolean;
  className?: string;
};

/** Where a face sits. The drawing inside is what shows until, or unless, the GPU takes over. */
export function Face({ face, joy, star, className }: FaceProps) {
  const shape = mould(face);
  const { width, height } = shape;
  // Matches the room the fur leaves for taller moods.
  const tall = Math.max(height, 1.67);
  const lines = outline(shape);
  return (
    <div className={className} data-face={face} data-joy={joy} data-star={star || undefined} data-grab={star || undefined} aria-hidden="true">
      <svg viewBox={`${-width / 2} ${-tall / 2} ${width} ${tall}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={lines} stroke="var(--coat)" strokeWidth={THICK * 2} />
        <path d={lines} stroke="#fff" strokeOpacity="0.5" strokeWidth={THICK * 0.3} transform="translate(-0.07 -0.09)" />
      </svg>
    </div>
  );
}
