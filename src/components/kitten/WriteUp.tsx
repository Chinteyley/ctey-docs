import type { TableOfContents } from 'fumadocs-core/toc';
import type { ReactNode } from 'react';
import type { Look, Project } from '@/lib/projects';
import { Card } from './Card';
import { Contents } from './Contents';
import { FurStage } from './FurStage';
import { Sky } from './Sky';

type WriteUpProps = {
  title: string;
  summary?: string;
  look: Look;
  toc: TableOfContents;
  next?: Project;
  children: ReactNode;
};

export function WriteUp({ title, summary, look, toc, next, children }: WriteUpProps) {
  return (
    <>
      <FurStage>
        <Sky face={look.face} joy={look.joy} coat={look.coat} title={title}>
          <p>{summary}</p>
        </Sky>
      </FurStage>
      <div className="kit-read">
        <Contents toc={toc} />
        <article className="prose">{children}</article>
      </div>
      {next && (
        <FurStage>
          <div className="kit-perches">
            <Card href={next.url} name={`Next: ${next.name}`} line={next.blurb} face={next.face} joy={next.joy} coat={next.coat} />
          </div>
        </FurStage>
      )}
    </>
  );
}
