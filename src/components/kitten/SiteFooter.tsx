import Link from 'next/link';
import { BRAND_HOME_URL } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="kit-foot">
      <Link href="/docs/projects">Projects</Link>
      <Link href="/docs/contacts">Contact</Link>
      <Link href="/docs/about">About</Link>
      <a href={BRAND_HOME_URL}>chintey.com</a>
      <a href="https://github.com/chinteyley" target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
      <a href="https://x.com/kimteyley" target="_blank" rel="noopener noreferrer">
        X
      </a>
    </footer>
  );
}
