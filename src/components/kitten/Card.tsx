import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Look } from '@/lib/projects';
import { Face } from './Face';

type CardProps = Look & { href: string; name: string; line: ReactNode };

/** A link with a face perched on its edge. */
export function Card({ href, name, line, face, joy, coat }: CardProps) {
  const out = !href.startsWith('/');
  const Arrow = out ? ArrowUpRight : ArrowRight;
  return (
    <Link href={href} className={`kit-card ${coat}`} data-tile="" {...(href.startsWith('https:') && { target: '_blank', rel: 'noopener noreferrer' })}>
      <Face className="seat" face={face} joy={joy} />
      <strong>
        {name}
        <Arrow aria-hidden="true" />
      </strong>
      <span>{line}</span>
    </Link>
  );
}
