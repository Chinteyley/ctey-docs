import type { Metadata } from 'next';
import Link from 'next/link';
import { FurStage } from '@/components/kitten/FurStage';
import { Sky } from '@/components/kitten/Sky';

export const metadata: Metadata = {
  title: 'Not found',
};

export default function NotFound() {
  return (
    <FurStage>
      <Sky face="x_x" star coat="navy" title="Not here">
        <p>The address may be mistyped, or the page has moved.</p>
        <div className="kit-actions">
          <Link href="/docs/projects" className="kit-go">
            See all projects
          </Link>
          <Link href="/" className="kit-also">
            Go home
          </Link>
        </div>
      </Sky>
    </FurStage>
  );
}
