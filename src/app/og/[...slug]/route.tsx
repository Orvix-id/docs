import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';
import { pageLocale } from '@/lib/seo';
import { getPageImageUrl, source } from '@/lib/source';

export const revalidate = false;

// Visual source of truth: designs/orvix/seo (banner_docs). Keep colours and layout in step with it.
const ACCENT = '#3aa2fa';

function fontFile(pkg: string, file: string) {
  return readFile(join(process.cwd(), 'node_modules', '@fontsource', pkg, 'files', file));
}

const fonts = Promise.all([
  fontFile('plus-jakarta-sans', 'plus-jakarta-sans-latin-400-normal.woff'),
  fontFile('plus-jakarta-sans', 'plus-jakarta-sans-latin-800-normal.woff'),
  fontFile('jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff'),
]);

// Official ORVIX lockup (brand guideline Alt 4, solid white); the guideline allows proportional scaling only.
const logo = readFile(join(process.cwd(), 'src', 'assets', 'orvix-horizontal-white.svg')).then(
  (svg) => `data:image/svg+xml;base64,${svg.toString('base64')}`,
);

export async function GET(_req: Request, { params }: RouteContext<'/og/[...slug]'>) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  const [[regular, extrabold, mono], logoSrc] = await Promise.all([fonts, logo]);
  const tag = pageLocale(page) === 'id' ? 'Dokumentasi Orvix' : 'Orvix Docs';
  const path = `docs.orvix.id${page.url === '/' ? '' : page.url}`;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        fontFamily: 'Plus Jakarta Sans',
        color: '#F1F5F9',
        backgroundColor: '#0b0e19',
        backgroundImage: [
          'radial-gradient(circle at 78% 22%, rgba(58,162,250,0.16) 0%, transparent 52%)',
          'radial-gradient(circle at 14% 84%, rgba(56,94,238,0.10) 0%, transparent 46%)',
          'linear-gradient(135deg, #070b14 0%, #0b0e19 52%, #121a2e 100%)',
        ].join(', '),
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.045) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '56px 80px 64px',
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: rendered by next/og, not the browser */}
        <img src={logoSrc} width={308} height={132} alt="ORVIX" />
        <div
          style={{
            display: 'flex',
            marginTop: 8,
            padding: '5px 16px',
            borderRadius: 100,
            border: '1px solid rgba(58,162,250,0.30)',
            backgroundColor: 'rgba(58,162,250,0.08)',
            color: '#8cc8fc',
            fontFamily: 'JetBrains Mono',
            fontSize: 14,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          {tag}
        </div>
        <div
          style={{
            display: 'block',
            marginTop: 16,
            maxWidth: 900,
            fontSize: 56,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.02em',
            textAlign: 'center',
            lineClamp: 2,
          }}
        >
          {page.data.title}
        </div>
        {page.data.description ? (
          <div
            style={{
              display: 'block',
              marginTop: 14,
              maxWidth: 760,
              fontSize: 22,
              lineHeight: 1.45,
              color: '#94A3B8',
              textAlign: 'center',
              lineClamp: 2,
            }}
          >
            {page.data.description}
          </div>
        ) : null}
        <div style={{ display: 'flex', marginTop: 18, fontFamily: 'JetBrains Mono', fontSize: 17, color: '#64748B' }}>
          {path}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 4,
          opacity: 0.65,
          backgroundImage: `linear-gradient(90deg, transparent 8%, ${ACCENT} 50%, transparent 92%)`,
        }}
      />
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Plus Jakarta Sans', data: regular, weight: 400, style: 'normal' },
        { name: 'Plus Jakarta Sans', data: extrabold, weight: 800, style: 'normal' },
        { name: 'JetBrains Mono', data: mono, weight: 500, style: 'normal' },
      ],
    },
  );
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    slug: getPageImageUrl(page).segments,
  }));
}
