import { generateOGImage } from '@/app/og/og';
import { nameOf } from '@/lib/projects';
import { source } from '@/lib/source';
import { notFound } from 'next/navigation';

export async function GET(
	_req: Request,
	{ params }: { params: Promise<{ slug: string[] }> },
) {
	const { slug } = await params;
	const page = source.getPage(slug.slice(0, -1));
	if (!page) notFound();
	return generateOGImage({
		title: nameOf(page),
		description: page.data.description,
	});
}

export function generateStaticParams(): {
	slug: string[];
}[] {
	return source.generateParams().map((page) => ({
		...page,
		slug: [...page.slug, 'image.png'],
	}));
}