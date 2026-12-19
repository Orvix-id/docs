import type { MetadataRoute } from 'next';
import { absoluteUrl, languageAlternates } from '@/lib/seo';
import { source } from '@/lib/source';

export default function sitemap(): MetadataRoute.Sitemap {
  return source.getPages().map((page) => ({
    url: absoluteUrl(page.url),
    alternates: { languages: languageAlternates(page) },
  }));
}
