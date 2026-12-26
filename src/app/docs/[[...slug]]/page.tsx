import { createRelativeLink } from 'fumadocs-ui/mdx';
import { notFound } from 'next/navigation';
import { ContactPage } from '@/components/kitten/ContactPage';
import { ProjectsPage } from '@/components/kitten/ProjectsPage';
import { WriteUp } from '@/components/kitten/WriteUp';
import { listKinds, nameOf } from '@/lib/projects';
import { isSeoExcludedSlug, resolveDocsCanonical } from '@/lib/seo';
import { source } from '@/lib/source';
import { getMDXComponents } from '@/mdx-components';

export default async function Page(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  // These two are laid out by hand. Their MDX still feeds search and the metadata below.
  if (page.url === '/docs/projects') return <ProjectsPage kinds={listKinds()} />;
  if (page.url === '/docs/contacts') return <ContactPage />;

  const { body: MDXContent, toc } = await page.data.load();
  const projects = listKinds().flatMap((kind) => kind.projects);
  const at = projects.findIndex((project) => project.url === page.url);

  return (
    <WriteUp
      title={nameOf(page)}
      summary={page.data.description}
      look={projects[at] ?? { face: '•_•', joy: '^_^', coat: 'navy' }}
      toc={toc.filter((item) => item.depth <= 3)}
      next={at >= 0 ? projects[(at + 1) % projects.length] : undefined}
    >
      <MDXContent
        components={getMDXComponents({
          // this allows you to link to other pages with relative file paths
          a: createRelativeLink(source, page),
        })}
      />
    </WriteUp>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const page = source.getPage(slug);
  if (!page) notFound();
  const image = ['/og/docs', ...slug, 'image.png'].join('/');
  const canonical = resolveDocsCanonical(slug);
  const excluded = isSeoExcludedSlug(slug);

  return {
    title: page.data.title,
    description: page.data.description,
    robots: excluded
      ? {
          index: false,
          follow: true,
        }
      : undefined,
    openGraph: {
      images: image,
      siteName: page.data.title,
      url: canonical,
    },
    twitter: {
      card: 'summary_large_image',
      images: image,
    },
    alternates: {
      canonical,
    },
  };
}
