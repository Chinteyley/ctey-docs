import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { source } from '@/lib/source';

/** The colour of a face's fur. kitten.css says what each one looks like. */
export type Coat = 'navy' | 'pink' | 'gold' | 'blue';
/** A face, the one it pulls when you point at it, and its fur. */
export type Look = { face: string; joy?: string; coat: Coat };
export type Project = Look & { slug: string; name: string; blurb: string; url: string };
/** `id` matches the heading in projects/index.mdx, so search results land on the right card. */
export type Kind = Look & { id: string; label: string; projects: Project[] };

const KINDS: (Omit<Kind, 'projects'> & { folder: string })[] = [
  { folder: 'web-app', id: 'web-apps', label: 'Web', face: '^_^', joy: '^w^', coat: 'pink' },
  { folder: 'mobile-app', id: 'mobile-apps', label: 'Mobile', face: '>_<', joy: '-_-', coat: 'gold' },
  { folder: 'mac-app', id: 'macos-apps', label: 'Mac', face: '=^_^=', joy: '=•w•=', coat: 'navy' },
  { folder: 'ai-agents', id: 'ai-agents', label: 'AI agents', face: '•_•', joy: '^_^', coat: 'blue' },
  { folder: 'dev-tools', id: 'developer-tools', label: 'Developer tools', face: '>_>', joy: '<_<', coat: 'navy' },
  { folder: 'hardware', id: 'hardware', label: 'Hardware', face: 'x_x', joy: '•_•', coat: 'gold' },
  { folder: 'crypto', id: 'crypto', label: 'Crypto', face: '~_~', joy: '^_~', coat: 'blue' },
  { folder: 'ML-projects', id: 'machine-learning', label: 'Machine learning', face: '•w•', joy: '^w^', coat: 'pink' },
];

// The ones with a character of their own. The rest wear the face of their kind.
const OWN_FACES: Partial<Record<string, Omit<Look, 'coat'>>> = {
  'pocket-no': { face: '>_<', joy: '-_-' },
  snapposts: { face: '^_~', joy: '~_^' },
  'password-game': { face: 'x_x', joy: '>_<' },
  dit: { face: '•_-', joy: '-_•' },
  yeet: { face: '>w<', joy: '^w^' },
  'think-fast': { face: '•w•', joy: '>w<' },
  'sticker-shock': { face: '•_x', joy: 'x_x' },
  airlock: { face: '-_-', joy: '•_•' },
};

// Titles are written for search results; these read better in a list.
const SHORT_NAMES: Record<string, string> = {
  'bacii-countdown': 'Bac II Countdown',
  portfolio: 'Portfolio Website',
};

/** A page's name without the words added for search engines. */
export const nameOf = (page: { slugs: string[]; data: { title: string } }) => SHORT_NAMES[page.slugs.at(-1) ?? ''] ?? page.data.title.split(/\s[—–-]\s/)[0];

/** The one-line descriptions on the cards in projects/index.mdx. */
function readBlurbs(): Map<string, string> {
  const page = readFileSync(join(process.cwd(), 'content/docs/projects/index.mdx'), 'utf8');
  return new Map([...page.matchAll(/href="\/docs\/projects\/([^"]+)"[^>]*>([^<]+)</g)].map(([, slug, text]) => [slug, text.trim()]));
}

const pagesIn = (folder: string) => source.getPages().filter((page) => page.path.startsWith(`projects/(${folder})/`));

export const countProjects = () => KINDS.reduce((sum, { folder }) => sum + pagesIn(folder).length, 0);

/** Every project page, sorted by its content folder. Reads the content from disk, so only for pages built ahead of time. */
export function listKinds(): Kind[] {
  const blurbs = readBlurbs();
  return KINDS.map(({ folder, ...kind }) => ({
    ...kind,
    projects: pagesIn(folder).map((page) => {
      const slug = page.slugs.at(-1)!;
      return {
        face: kind.face,
        joy: kind.joy,
        coat: kind.coat,
        ...OWN_FACES[slug],
        slug,
        name: nameOf(page),
        blurb: blurbs.get(slug) ?? page.data.description?.split('. ')[0] ?? '',
        url: page.url,
      };
    }),
  }));
}
