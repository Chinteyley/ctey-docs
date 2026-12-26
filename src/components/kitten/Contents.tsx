'use client';

import { AnchorProvider, TOCItem, type TableOfContents } from 'fumadocs-core/toc';

/** Links to the headings of a write-up. The ones you are reading are marked. */
export function Contents({ toc }: { toc: TableOfContents }) {
  return (
    <AnchorProvider toc={toc}>
      <nav className="kit-toc" aria-labelledby="kit-toc">
        <h2 id="kit-toc">On this page</h2>
        <ul>
          {toc.map((item) => (
            <li key={item.url} data-depth={item.depth}>
              <TOCItem href={item.url}>{item.title}</TOCItem>
            </li>
          ))}
        </ul>
      </nav>
    </AnchorProvider>
  );
}
