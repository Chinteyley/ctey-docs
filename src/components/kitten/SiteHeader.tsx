'use client';

import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatedLogo } from '@/components/AnimatedLogo';

const LINKS = [
  { href: '/docs/projects', label: 'Projects' },
  { href: '/docs/contacts', label: 'Contact' },
];

export function SiteHeader() {
  const path = usePathname();
  const { setOpenSearch } = useSearchContext();
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <header className="kit-bar">
      <Link href="/" className="kit-mark" aria-label="Home">
        <AnimatedLogo />
      </Link>
      <nav aria-label="Main">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path === href ? 'page' : path.startsWith(`${href}/`) ? 'true' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <button type="button" className="kit-tool" aria-label="Search" onClick={() => setOpenSearch(true)}>
        <Search aria-hidden="true" />
      </button>
      <button type="button" className="kit-tool" aria-label="Switch between light and dark" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
        <Sun className="dark:hidden" aria-hidden="true" />
        <Moon className="hidden dark:block" aria-hidden="true" />
      </button>
    </header>
  );
}
