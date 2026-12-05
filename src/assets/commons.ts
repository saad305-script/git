export type CommonsImage = {
  pageId: number;
  title: string;
  thumbnailUrl: string;
  originalUrl: string;
  sourceUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
  description: string;
};

const ALLOWED_LICENSE = /^(public domain|cc0(?: 1\.0)?|cc by(?:-sa)? [234]\.0)$/i;

function plainText(value: unknown): string {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isCommerciallyUsableCommonsLicense(license: string): boolean {
  return ALLOWED_LICENSE.test(license.trim());
}

export async function searchCommonsImages(query: string, limit = 12): Promise<CommonsImage[]> {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: query,
    gsrnamespace: '6',
    gsrlimit: String(Math.max(1, Math.min(limit * 3, 50))),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '1400',
    format: 'json',
    formatversion: '2',
    origin: '*',
  });
  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
  if (!response.ok) throw new Error(`Wikimedia Commons search failed: HTTP ${response.status}`);
  const payload = await response.json() as {
    query?: {pages?: Array<{pageid: number; title: string; imageinfo?: Array<{url?: string; thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, {value?: string}>}>}>};
  };
  return (payload.query?.pages ?? []).flatMap((page) => {
    const info = page.imageinfo?.[0];
    if (!info?.url) return [];
    const meta = info.extmetadata ?? {};
    const license = plainText(meta.LicenseShortName?.value);
    if (!isCommerciallyUsableCommonsLicense(license)) return [];
    return [{
      pageId: page.pageid,
      title: page.title.replace(/^File:/, ''),
      thumbnailUrl: info.thumburl || info.url,
      originalUrl: info.url,
      sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
      author: plainText(meta.Artist?.value || meta.Credit?.value || 'Unknown author'),
      license,
      licenseUrl: plainText(meta.LicenseUrl?.value),
      description: plainText(meta.ImageDescription?.value),
    }];
  }).slice(0, limit);
}
