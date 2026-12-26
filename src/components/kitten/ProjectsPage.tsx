import Link from 'next/link';
import type { Kind } from '@/lib/projects';
import { Face } from './Face';
import { FurStage } from './FurStage';
import { Sky } from './Sky';

export function ProjectsPage({ kinds }: { kinds: Kind[] }) {
  const count = kinds.reduce((sum, kind) => sum + kind.projects.length, 0);
  return (
    <FurStage>
      <Sky face={String(count)} coat="gold" title="Projects">
        <p>Open one to see what it does, how it works, and where to try it.</p>
      </Sky>
      <div className="kit-perches kit-kinds">
        {kinds.map(({ id, label, face, joy, coat, projects }) => (
          <section key={id} id={id} className={`kit-kind ${coat}`} data-tile="" data-size={projects.length > 9 ? 'wide' : undefined}>
            <Face className="seat" face={face} joy={joy} />
            <h2>{label}</h2>
            <ul>
              {projects.map(({ slug, name, blurb, url }) => (
                <li key={slug}>
                  <Link href={url} prefetch={false}>
                    <strong>{name}</strong>
                    <span>{blurb}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </FurStage>
  );
}
