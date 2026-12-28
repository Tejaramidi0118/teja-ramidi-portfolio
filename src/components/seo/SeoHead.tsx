import { useEffect } from 'react';
import { OG_IMAGE_URL, resolveSeoRoute, SITE_URL } from '../../config/seo';
import type { ExperienceMode } from '../../shared/config/features';
import type { PageId } from '../../types/portfolio';

interface SeoHeadProps {
  mode: ExperienceMode;
  activePage: PageId;
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
    return;
  }
  if (attrs.content !== undefined) {
    el.setAttribute('content', attrs.content);
  }
}

export function SeoHead({ mode, activePage }: SeoHeadProps) {
  useEffect(() => {
    const meta = resolveSeoRoute(mode, activePage);
    const canonicalUrl = `${SITE_URL}${meta.path === '/' ? '/' : meta.path}`;

    document.title = meta.title;

    upsertMeta('meta[name="description"]', { name: 'description', content: meta.description });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: meta.title });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: meta.description,
    });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: OG_IMAGE_URL });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: meta.title });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: meta.description,
    });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: OG_IMAGE_URL });

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const breadcrumbItems =
      meta.path === '/'
        ? [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }]
        : [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: meta.breadcrumbName, item: canonicalUrl },
          ];

    let jsonLd = document.getElementById('route-jsonld') as HTMLScriptElement | null;
    if (!jsonLd) {
      jsonLd = document.createElement('script');
      jsonLd.id = 'route-jsonld';
      jsonLd.type = 'application/ld+json';
      document.head.appendChild(jsonLd);
    }
    jsonLd.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    });
  }, [mode, activePage]);

  return null;
}
