import {readFile, readdir, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';
import {getReadyIcon, getVisualLibraryStats, searchReadyIcons} from '../src/assets/library';
import {isCommerciallyUsableCommonsLicense, searchCommonsImages} from '../src/assets/commons';
import {planVisualStoryboard} from '../src/assets/planner';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenesDir = path.join(root, 'src', 'scenes');
const sfxDir = path.join(root, 'public', 'sfx');
const timelinePath = path.join(root, 'sfx-timeline.json');

const visualIconsDir = path.join(root, 'public', 'assets', 'icons', 'tabler');
const visualPhotosDir = path.join(root, 'public', 'assets', 'photos');
const visualManifestPath = path.join(root, 'public', 'assets', 'visual-assets.json');



function safeScenePath(name: string) {
  if (!/^[a-zA-Z0-9_-]+\.tsx?$/.test(name)) {
    throw new Error('Scene name must be a simple .ts or .tsx filename.');
  }
  return path.join(scenesDir, name);
}

const server = new McpServer({
  name: 'motion-graphics-studio',
  version: '0.2.0',
});

server.tool(
  'list_scenes',
  'List animation scenes available in this Motion Canvas project.',
  {},
  async () => {
    const entries = await readdir(scenesDir, {withFileTypes: true});
    const names = entries
      .filter(entry => entry.isFile() && /\.tsx?$/.test(entry.name))
      .map(entry => entry.name)
      .sort();
    return {content: [{type: 'text', text: names.join('\n') || 'No scenes found.'}]};
  },
);

server.tool(
  'read_scene',
  'Read a scene source file. Only files inside src/scenes are accessible.',
  {name: z.string()},
  async ({name}) => {
    const content = await readFile(safeScenePath(name), 'utf8');
    return {content: [{type: 'text', text: content}]};
  },
);

server.tool(
  'write_scene',
  'Create or replace a scene source file inside src/scenes. The filename is restricted to that folder.',
  {name: z.string(), content: z.string()},
  async ({name, content}) => {
    await mkdir(scenesDir, {recursive: true});
    await writeFile(safeScenePath(name), content, 'utf8');
    return {content: [{type: 'text', text: `Saved src/scenes/${name} (${content.length} characters).`}]};
  },
);

server.tool(
  'list_sfx',
  'List sound effects available to the video planner, with categories and intended visual actions.',
  {},
  async () => {
    const catalog = JSON.parse(await readFile(path.join(sfxDir, 'manifest.json'), 'utf8'));
    let cloudAssets: any[] = [];
    try {
      const cloud = JSON.parse(await readFile(path.join(sfxDir, 'cloudinary-manifest.json'), 'utf8'));
      cloudAssets = cloud.assets || [];
    } catch {}
    const lines = catalog.assets.map((asset: {id: string; category: string; tags: string[]}) => {
      const cloudAsset = cloudAssets.find((item) => item.id === asset.id);
      return `${asset.id} | ${asset.category} | tags: ${asset.tags.join(', ')} | ${cloudAsset?.secure_url || asset.file}`;
    });
    return {content: [{type: 'text', text: lines.join('\n') || 'No sound effects found.'}]};
  },
);

server.tool(
  'search_sfx',
  'Find the best matching sound effect for a visual action such as clicking a follow button, showing a card, typing, or transitioning.',
  {action: z.string()},
  async ({action}) => {
    const catalog = JSON.parse(await readFile(path.join(sfxDir, 'manifest.json'), 'utf8'));
    const value = action.toLowerCase();
    const arabicHints: Record<string, string[]> = {
      button: ['click', 'tick'],
      cursor: ['tap', 'click'],
      transition: ['whoosh', 'swipe'],
      reveal: ['pop'],
      notification: ['notification'],
      typing: ['keyboard'],
    };
    const inferred = /(زر|متابعة|اشتراك|اضغط|انقر|ضغط)/.test(value) ? arabicHints.button
      : /(مؤشر|ماوس|لمس|نقرة)/.test(value) ? arabicHints.cursor
      : /(انتقال|مشهد|ينتقل|سحب|انزلاق)/.test(value) ? arabicHints.transition
      : /(ظهور|يظهر|إظهار|بطاقة|عنصر)/.test(value) ? arabicHints.reveal
      : /(إشعار|اشعار|تنبيه|رسالة)/.test(value) ? arabicHints.notification
      : /(كتابة|يكتب|نص|لوحة مفاتيح)/.test(value) ? arabicHints.typing : [];
    let cloudAssets: any[] = [];
    try {
      const cloud = JSON.parse(await readFile(path.join(sfxDir, 'cloudinary-manifest.json'), 'utf8'));
      cloudAssets = cloud.assets || [];
    } catch {}
    const words = value.split(/[\\s,،]+/).filter(Boolean);
    const matches = catalog.assets.map((asset: {id: string; file: string; category: string; tags: string[]}) => ({
      ...asset,
      url: cloudAssets.find((item) => item.id === asset.id)?.secure_url,
      score: (inferred.includes(asset.id) ? 10 : 0) + words.reduce((score: number, word: string) =>
        score + (asset.tags.some((tag: string) => tag.includes(word) || word.includes(tag)) ? 2 : 0), 0),
    })).filter((asset: {score: number}) => asset.score > 0)
      .sort((a: {score: number}, b: {score: number}) => b.score - a.score);
    return {content: [{type: 'text', text: JSON.stringify(matches.slice(0, 5), null, 2)}]};
  },
);

server.tool(
  'write_sfx_timeline',
  'Save timed sound-effect cues for the final video mix. Use seconds from the beginning of the rendered video.',
  {events: z.array(z.object({
    cueId: z.string(),
    file: z.string().optional(),
    url: z.string().url().optional(),
    atSeconds: z.number().min(0),
    volume: z.number().min(0).max(1).default(0.5),
    enabled: z.boolean().default(true),
  }))},
  async ({events}) => {
    const catalog = JSON.parse(await readFile(path.join(sfxDir, 'manifest.json'), 'utf8'));
    const known = new Set(catalog.assets.map((asset: {id: string}) => asset.id));
    for (const event of events) {
      if (!known.has(event.cueId)) throw new Error(`Unknown sound effect cue: ${event.cueId}`);
      if (!event.file && !event.url) throw new Error('Each event needs a local file or a Cloudinary URL.');
      if (event.file) {
        if (!event.file.startsWith('public/sfx/')) throw new Error('Sound files must stay inside public/sfx/.');
        const resolved = path.resolve(root, event.file);
        if (!resolved.startsWith(sfxDir + path.sep)) throw new Error('Invalid sound file path.');
      }
      if (event.url) {
        const remote = new URL(event.url);
        if (remote.protocol !== 'https:' || remote.hostname !== 'res.cloudinary.com') {
          throw new Error('Remote sound URLs must be secure Cloudinary delivery URLs.');
        }
      }
    }
    await writeFile(timelinePath, JSON.stringify({events}, null, 2) + '\n', 'utf8');
    return {content: [{type: 'text', text: `Saved ${events.length} timed sound effects to sfx-timeline.json.`}]};
  },
);


server.tool(
  'visual_library_stats',
  'Report the size and license of the ready-to-use offline motion graphics icon library.',
  {},
  async () => ({
    content: [{type: 'text', text: JSON.stringify(getVisualLibraryStats(), null, 2)}],
  }),
);

server.tool(
  'search_visual_icons',
  'Search thousands of ready-made MIT-licensed SVG icons for motion graphics. Search Arabic or English concepts such as AI, robots, chips, networks, alerts, data, and technology.',
  {query: z.string().min(1), limit: z.number().int().min(1).max(40).default(16)},
  async ({query, limit}) => {
    const matches = searchReadyIcons(query, limit).map(({id, title, collection, license, tags}) => ({
      id, title, collection, license, tags, saveTool: 'save_visual_icon',
    }));
    return {content: [{type: 'text', text: JSON.stringify({query, matches}, null, 2)}]};
  },
);

server.tool(
  'save_visual_icon',
  'Save a selected Tabler SVG icon into the local visual asset library so Motion Canvas scenes can reuse it.',
  {id: z.string().regex(/^[a-z0-9-]+$/)},
  async ({id}) => {
    const asset = getReadyIcon(id);
    if (!asset) throw new Error(`Unknown Tabler icon: ${id}`);
    await mkdir(visualIconsDir, {recursive: true});
    const filePath = path.join(visualIconsDir, `${id}.svg`);
    await writeFile(filePath, asset.svg, 'utf8');
    return {content: [{type: 'text', text: JSON.stringify({
      id, title: asset.title, path: `public/assets/icons/tabler/${id}.svg`,
      url: `/assets/icons/tabler/${id}.svg`, license: 'MIT',
      attribution: 'Tabler Icons — https://github.com/tabler/tabler-icons',
    }, null, 2)}]};
  },
);

server.tool(
  'search_commons_images',
  'Search ready-made photographs and illustrations on Wikimedia Commons. Only results with public-domain, CC0, CC BY, or CC BY-SA licenses are returned; non-commercial-only assets are excluded.',
  {query: z.string().min(1), limit: z.number().int().min(1).max(20).default(10)},
  async ({query, limit}) => {
    const images = await searchCommonsImages(query, limit);
    return {content: [{type: 'text', text: JSON.stringify({query, images}, null, 2)}]};
  },
);

server.tool(
  'download_commons_image',
  'Download a previously searched Wikimedia Commons image into the local visual library after re-checking its license and image type. Pass the pageId returned by search_commons_images.',
  {pageId: z.number().int().positive()},
  async ({pageId}) => {
    const params = new URLSearchParams({
      action: 'query', pageids: String(pageId), prop: 'imageinfo',
      iiprop: 'url|extmetadata', iiurlwidth: '1600',
      format: 'json', formatversion: '2',
    });
    const api = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
    if (!api.ok) throw new Error(`Wikimedia Commons metadata request failed: HTTP ${api.status}`);
    const payload = await api.json() as {query?: {pages?: Array<{pageid: number; title: string; imageinfo?: Array<{thumburl?: string; url?: string; descriptionurl?: string; extmetadata?: Record<string, {value?: string}>}>}>}};
    const page = payload.query?.pages?.[0];
    const info = page?.imageinfo?.[0];
    if (!page || !info?.url) throw new Error('The selected Commons image is no longer available.');
    const meta = info.extmetadata ?? {};
    const clean = (value: unknown) => String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    const license = clean(meta.LicenseShortName?.value);
    if (!isCommerciallyUsableCommonsLicense(license)) {
      throw new Error(`This asset's license is not approved for the studio: ${license || 'unknown'}.`);
    }
    const imageResponse = await fetch(info.thumburl || info.url);
    if (!imageResponse.ok) throw new Error(`Image download failed: HTTP ${imageResponse.status}`);
    const mime = (imageResponse.headers.get('content-type') || '').split(';')[0].toLowerCase();
    const extensions: Record<string, string> = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif'};
    const extension = extensions[mime];
    if (!extension) throw new Error(`Unsupported image format: ${mime || 'unknown'}`);
    const bytes = new Uint8Array(await imageResponse.arrayBuffer());
    if (bytes.byteLength > 10 * 1024 * 1024) throw new Error('Image exceeds the 10 MB library limit.');
    await mkdir(visualPhotosDir, {recursive: true});
    const slug = page.title.replace(/^File:/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'commons-image';
    const filename = `${page.pageid}-${slug}.${extension}`;
    await writeFile(path.join(visualPhotosDir, filename), bytes);
    let manifest: {assets: any[]} = {assets: []};
    try { manifest = JSON.parse(await readFile(visualManifestPath, 'utf8')); } catch {}
    const record = {
      id: String(page.pageid), title: page.title.replace(/^File:/, ''),
      path: `public/assets/photos/${filename}`, url: `/assets/photos/${filename}`,
      sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
      author: clean(meta.Artist?.value || meta.Credit?.value || 'Unknown author'),
      license, licenseUrl: clean(meta.LicenseUrl?.value),
      attributionRequired: /^CC BY/i.test(license),
    };
    manifest.assets = manifest.assets.filter((asset) => asset.id !== record.id);
    manifest.assets.push(record);
    await mkdir(path.dirname(visualManifestPath), {recursive: true});
    await writeFile(visualManifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    return {content: [{type: 'text', text: JSON.stringify(record, null, 2)}]};
  },
);


server.tool(
  'plan_visual_storyboard',
  'Turn a video concept and optional narration transcript into a ready-to-animate Motion Canvas storyboard. Automatically selects local ready-made icons, optionally finds and downloads one license-checked Wikimedia Commons photo, and writes src/data/visual-storyboard.json used by the auto-story scene.',
  {
    concept: z.string().min(2).max(1200),
    narrationText: z.string().max(12000).optional(),
    searchPhotos: z.boolean().default(true),
  },
  async ({concept, narrationText, searchPhotos}) => {
    const storyboard = await planVisualStoryboard({
      root, concept, narrationText, searchPhotos,
    });
    return {content: [{type: 'text', text: JSON.stringify({
      savedTo: 'src/data/visual-storyboard.json',
      sceneCount: storyboard.scenes.length,
      language: storyboard.language,
      concept: storyboard.concept,
      scenes: storyboard.scenes.map(({id, kicker, title, visualUrl, visualKind, sourceTitle, sourceUrl, author, license}) => ({
        id, kicker, title, visualUrl, visualKind, sourceTitle, sourceUrl, author, license,
      })),
      nextStep: 'Open the Motion Canvas project and select the Auto Story scene to preview the generated motion graphics.',
    }, null, 2)}]};
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
