import { useEffect } from 'react';

interface PageSeoOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  noIndex?: boolean;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const DEFAULT_OG_IMAGE = '/images/hakasi/brand/logo-hakasi.webp';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function usePageSeo(options: PageSeoOptions): void {
  const {
    title,
    description,
    canonicalPath,
    noIndex = false,
    ogType = 'website',
    ogImage,
    jsonLd,
  } = options;
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title.includes('HAKASI') ? title : `${title} | HAKASI`;
    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    const resolvedImage = ogImage || DEFAULT_OG_IMAGE;
    const absoluteImage = resolvedImage.startsWith('http')
      ? resolvedImage
      : `${window.location.origin}${resolvedImage.startsWith('/') ? resolvedImage : `/${resolvedImage}`}`;
    upsertMeta('property', 'og:image', absoluteImage);
    upsertMeta('name', 'twitter:image', absoluteImage);

    const canonicalHref =
      window.location.origin + (canonicalPath ?? window.location.pathname);
    upsertMeta('property', 'og:url', canonicalHref);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    const existingScript = document.getElementById('hakasi-route-jsonld');
    if (existingScript) existingScript.remove();

    if (jsonLdString) {
      const script = document.createElement('script');
      script.id = 'hakasi-route-jsonld';
      script.type = 'application/ld+json';
      script.textContent = jsonLdString;
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById('hakasi-route-jsonld');
      if (s) s.remove();
    };
  }, [title, description, canonicalPath, noIndex, ogType, ogImage, jsonLdString]);
}
