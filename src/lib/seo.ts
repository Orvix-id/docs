import { source } from '@/lib/source';

export const siteUrl = 'https://docs.orvix.id';
export const siteName = 'Orvix Docs';
export const defaultImage = '/og.jpg';

type DocsPage = (typeof source)['$inferPage'];
type Locale = 'en' | 'id';

// Indonesian pages live under content/docs/id/ and mirror the English tree slug for slug.
export function pageLocale(page: DocsPage): Locale {
  return page.slugs[0] === 'id' ? 'id' : 'en';
}

export function absoluteUrl(path: string): string {
  return path === '/' ? siteUrl : `${siteUrl}${path}`;
}

export function languageAlternates(page: DocsPage): Partial<Record<Locale | 'x-default', string>> {
  const en = pageLocale(page) === 'en' ? page : source.getPage(page.slugs.slice(1));
  const id = pageLocale(page) === 'id' ? page : source.getPage(['id', ...page.slugs]);
  if (!en || !id) return {};

  return {
    en: absoluteUrl(en.url),
    id: absoluteUrl(id.url),
    'x-default': absoluteUrl(en.url),
  };
}

export function isHomePage(page: DocsPage): boolean {
  return page.slugs.length === 0 || (page.slugs.length === 1 && page.slugs[0] === 'id');
}
