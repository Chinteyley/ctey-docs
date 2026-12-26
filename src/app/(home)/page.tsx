import type { Metadata } from 'next';
import Link from 'next/link';
import { Card } from '@/components/kitten/Card';
import { FurStage } from '@/components/kitten/FurStage';
import { Sky } from '@/components/kitten/Sky';
import { countProjects } from '@/lib/projects';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: {
    absolute: 'Chintey - Software Developer',
  },
  description:
    'Project docs for Chintey. TypeScript, Next.js, React, and macOS write-ups, with live links for Neko, Pocket No, and Jomnouy.',
  openGraph: {
    url: `${SITE_URL}/`,
    siteName: 'Chintey',
    images: '/og/image.png',
  },
  twitter: {
    card: 'summary_large_image',
    images: '/og/image.png',
  },
  alternates: {
    canonical: SITE_URL,
  },
};

// The countdown is counted on the server, so the page is rebuilt every hour.
export const revalidate = 3600;

/** The same moment bacii.ctey.dev counts down to. */
const BACII = Date.parse('2027-08-09T07:00:00+07:00');

export default function HomePage() {
  // eslint-disable-next-line react-hooks/purity -- a server component, rendered once per rebuild
  const days = Math.ceil((BACII - Date.now()) / 86_400_000);
  return (
    <FurStage>
      <Sky face=">_>" star coat="navy" title="How I built it">
        <p>I&apos;m Chintey. These are my notes on every app, gadget and agent I&apos;ve made.</p>
        <div className="kit-actions">
          <Link href="/docs/projects" className="kit-go">
            See all {countProjects()} projects
          </Link>
          <Link href="/docs/contacts" className="kit-also">
            Say hello
          </Link>
        </div>
      </Sky>
      <div className="kit-perches kit-featured">
        <Card href="/docs/projects/jomnouy" name="Jomnouy" line="Exam prep with AI for Cambodia's Grade 12 students" face="^_^" joy="^w^" coat="pink" />
        <Card href="/docs/projects/neko" name="Neko" line="A kitten in your Mac menu bar that chases the mouse" face="=^_^=" joy="=•w•=" coat="navy" />
        <Card href="/docs/projects/pocket-no" name="Pocket No" line="Witty ways to say no, on your iPhone" face=">_<" joy="-_-" coat="gold" />
        <Card
          href="/docs/projects/bacii-countdown"
          name="Bac II Countdown"
          line={
            days > 0 ? (
              <>
                <span className="sr-only">{days} </span>Days until the national exam
              </>
            ) : (
              'The exam is over'
            )
          }
          face={days > 0 ? String(days) : '^w^'}
          coat="blue"
        />
        <Card href="/docs/projects/snapposts" name="SnapPosts" line="Turns a photo into a poster you can share" face="^_~" joy="~_^" coat="gold" />
      </div>
    </FurStage>
  );
}
