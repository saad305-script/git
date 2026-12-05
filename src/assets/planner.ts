import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {getReadyIcon, searchReadyIcons} from './library';
import {isCommerciallyUsableCommonsLicense, searchCommonsImages} from './commons';
import {detectStoryboardLanguage, makeSceneTitles, type VisualStoryboard} from './storyboard';

type PlannerInput = {
  root: string;
  concept: string;
  narrationText?: string;
  searchPhotos?: boolean;
};

function splitNarration(value: string, fallback: string[]): string[] {
  const parts = value
    .split(/(?<=[.!?؟。؛])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.length) return fallback;
  const groups = Array.from({length: 4}, () => [] as string[]);
  parts.forEach((part, index) => groups[Math.min(3, Math.floor(index * 4 / parts.length))].push(part));
  return groups.map((group, index) => group.join(' ').slice(0, 260) || fallback[index]);
}

function safeSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64) || 'visual-asset';
}

export async function planVisualStoryboard(input: PlannerInput): Promise<VisualStoryboard> {
  const concept = input.concept.trim();
  if (!concept) throw new Error('A non-empty video concept is required.');
  const language = detectStoryboardLanguage(concept);
  const defaults = makeSceneTitles(concept, language);
  const narration = splitNarration(input.narrationText || '', defaults.map((scene) => scene.description));
  const iconQueries = [concept, 'brain', 'robot', 'network'];
  const usedIcons = new Set<string>();
  const iconUrls: string[] = [];

  for (const query of iconQueries) {
    const match = searchReadyIcons(query, 30).find((asset) => !usedIcons.has(asset.id));
    const asset = match ? getReadyIcon(match.id) : undefined;
    if (!asset) {
      iconUrls.push('');
      continue;
    }
    usedIcons.add(asset.id);
    const directory = path.join(input.root, 'public', 'assets', 'icons', 'tabler');
    await mkdir(directory, {recursive: true});
    await writeFile(path.join(directory, `${asset.id}.svg`), asset.svg, 'utf8');
    iconUrls.push(`/assets/icons/tabler/${asset.id}.svg`);
  }

  let photo: {url: string; title: string; sourceUrl: string; author: string; license: string; licenseUrl: string} | undefined;
  if (input.searchPhotos !== false) {
    const query = language === 'ar'
      ? 'artificial intelligence technology computer data center'
      : `${concept} technology`;
    const candidates = await searchCommonsImages(query, 12);
    const candidate = candidates.find((item) => isCommerciallyUsableCommonsLicense(item.license));
    if (candidate) {
      const response = await fetch(candidate.thumbnailUrl);
      if (!response.ok) throw new Error(`Could not download selected photo: HTTP ${response.status}`);
      const mime = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
      const extensions: Record<string, string> = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'};
      const extension = extensions[mime];
      if (!extension) throw new Error(`Selected photo has unsupported format: ${mime || 'unknown'}`);
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength > 10 * 1024 * 1024) throw new Error('Selected photo exceeds the 10 MB library limit.');
      const filename = `${candidate.pageId}-${safeSlug(candidate.title)}.${extension}`;
      const directory = path.join(input.root, 'public', 'assets', 'photos');
      await mkdir(directory, {recursive: true});
      await writeFile(path.join(directory, filename), bytes);
      photo = {
        url: `/assets/photos/${filename}`,
        title: candidate.title,
        sourceUrl: candidate.sourceUrl,
        author: candidate.author,
        license: candidate.license,
        licenseUrl: candidate.licenseUrl,
      };
      const manifestPath = path.join(input.root, 'public', 'assets', 'visual-assets.json');
      let manifest: {assets: Array<Record<string, unknown>>} = {assets: []};
      try { manifest = JSON.parse(await readFile(manifestPath, 'utf8')); } catch {}
      manifest.assets = manifest.assets.filter((asset) => asset.id !== String(candidate.pageId));
      manifest.assets.push({
        id: String(candidate.pageId), title: candidate.title,
        path: `public/assets/photos/${filename}`, url: photo.url,
        sourceUrl: candidate.sourceUrl, author: candidate.author,
        license: candidate.license, licenseUrl: candidate.licenseUrl,
        attributionRequired: /^CC BY/i.test(candidate.license),
      });
      await mkdir(path.dirname(manifestPath), {recursive: true});
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    }
  }

  const scenes = defaults.map((item, index) => ({
    ...item,
    description: narration[index] || item.description,
    visualUrl: index === 0 && photo ? photo.url : iconUrls[index] || '',
    visualKind: (index === 0 && photo ? 'photo' : iconUrls[index] ? 'icon' : 'fallback') as 'photo' | 'icon' | 'fallback',
    ...(index === 0 && photo ? {
      sourceTitle: photo.title, sourceUrl: photo.sourceUrl,
      author: photo.author, license: photo.license, licenseUrl: photo.licenseUrl,
    } : {}),
  }));

  const result: VisualStoryboard = {
    version: 1,
    concept,
    language,
    createdAt: new Date().toISOString(),
    sourcePolicy: 'Locally stored Tabler MIT SVG icons and license-checked Wikimedia Commons images.',
    scenes,
  };
  const outputPath = path.join(input.root, 'src', 'data', 'visual-storyboard.json');
  await mkdir(path.dirname(outputPath), {recursive: true});
  await writeFile(outputPath, JSON.stringify(result, null, 2) + '\n', 'utf8');
  return result;
}
