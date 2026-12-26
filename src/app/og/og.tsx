import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

const asset = (name: string) => readFile(join(process.cwd(), 'src/app/og/assets', name));

/** The furry mascot, photographed in the home page's sky, over a title in the site's lettering. */
export async function generateOGImage({ title, description }: { title: string; description?: string }) {
  const [mascot, dela, zen] = await Promise.all([asset('mascot.jpg'), asset('dela.ttf'), asset('zen.ttf')]);
  const size = title.length > 34 ? 56 : title.length > 12 ? 72 : 104;

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', color: '#0b1533', backgroundColor: '#86c8ff' }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a PNG, not a page */}
        <img
          src={`data:image/jpeg;base64,${mascot.toString('base64')}`}
          width={1200}
          height={630}
          style={{ position: 'absolute', top: 0, left: 0 }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', width: '100%', padding: '0 64px 30px' }}>
          <div style={{ display: 'block', color: '#2447c8', fontFamily: 'Dela', fontSize: size, lineHeight: 1.1, lineClamp: 2 }}>{title}</div>
          {description ? (
            <div style={{ display: 'block', marginTop: 26, fontFamily: 'Zen', fontSize: 30, lineHeight: 1.35, lineClamp: 1 }}>
              {description}
            </div>
          ) : null}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Dela', data: dela },
        { name: 'Zen', data: zen },
      ],
    },
  );
}
