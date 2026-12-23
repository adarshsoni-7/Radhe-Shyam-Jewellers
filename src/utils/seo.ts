interface PageSeoOptions {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType?: 'website' | 'product';
  jsonLd?: Record<string, unknown> | null;
}

const JSON_LD_SCRIPT_ID = 'structured-data-product';

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function applyPageSeo({
  title,
  description,
  canonicalUrl,
  ogType = 'website',
  jsonLd = null,
}: PageSeoOptions): void {
  document.title = title;
  setMetaTag('name', 'description', description);
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:type', ogType);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setCanonicalLink(canonicalUrl);

  const existingScript = document.getElementById(JSON_LD_SCRIPT_ID);
  if (jsonLd) {
    const script =
      existingScript ??
      Object.assign(document.createElement('script'), {
        id: JSON_LD_SCRIPT_ID,
        type: 'application/ld+json',
      });
    script.textContent = JSON.stringify(jsonLd);
    if (!existingScript) {
      document.head.appendChild(script);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
}
