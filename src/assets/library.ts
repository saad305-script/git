import {icons as tablerRaw} from '@iconify-json/tabler';

// Keep the 6k-icon collection behind a compact runtime shape. This prevents
// TypeScript from expanding the generated literal type for every SVG path.
const tabler = tablerRaw as unknown as {
  icons: Record<string, {width?: number; height?: number; body: string}>;
};

export type ReadyIcon = {
  id: string;
  title: string;
  collection: 'tabler';
  license: 'MIT';
  svg: string;
  tags: string[];
};

const AI_SYNONYMS: Record<string, string[]> = {
  ai: ['ai', 'artificial', 'intelligence', 'brain', 'robot', 'bot', 'cpu', 'chip', 'circuit', 'network', 'database', 'automation', 'code', 'technology'],
  'ذكاء': ['ai', 'brain', 'robot', 'bot', 'circuit', 'cpu', 'chip', 'network', 'automation'],
  'اصطناعي': ['ai', 'brain', 'robot', 'bot', 'circuit', 'cpu', 'chip', 'network'],
  'روبوت': ['robot', 'bot', 'automation', 'cpu', 'circuit'],
  'روبوتات': ['robot', 'bot', 'automation', 'cpu', 'circuit'],
  'عقل': ['brain', 'neural', 'network', 'mind'],
  'شبكة': ['network', 'nodes', 'share', 'connection'],
  'بيانات': ['database', 'server', 'chart', 'file', 'cloud'],
  'معالج': ['cpu', 'chip', 'circuit', 'device'],
  'شريحة': ['cpu', 'chip', 'circuit', 'device'],
  'تقنية': ['technology', 'device', 'cpu', 'code', 'terminal'],
  'تقنيات': ['technology', 'device', 'cpu', 'code', 'terminal'],
  'انذار': ['alert', 'alarm', 'bell', 'warning', 'notification'],
  'إنذار': ['alert', 'alarm', 'bell', 'warning', 'notification'],
  'خطر': ['alert', 'warning', 'shield', 'lock'],
  'مستقبل': ['rocket', 'atom', 'planet', 'robot', 'ai'],
};

function normalize(value: string): string {
  return value.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .trim();
}

function expandQuery(query: string): string[] {
  const words = normalize(query).split(/[\s-]+/).filter(Boolean);
  const expanded = new Set(words);
  for (const word of words) {
    for (const [key, values] of Object.entries(AI_SYNONYMS)) {
      if (word.includes(normalize(key)) || normalize(key).includes(word)) values.forEach((value) => expanded.add(value));
    }
  }
  return [...expanded];
}

export function searchReadyIcons(query: string, limit = 20): ReadyIcon[] {
  const terms = expandQuery(query);
  return Object.entries(tabler.icons)
    .map(([id, icon]) => {
      const name = normalize(id.replace(/-/g, ' '));
      const score = terms.reduce((total, term) => {
        if (name === term) return total + 10;
        if (name.startsWith(term)) return total + 5;
        if (name.includes(term)) return total + 3;
        return total;
      }, 0);
      return {id, icon, score};
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, Math.max(1, Math.min(limit, 100)))
    .map(({id, icon}) => ({
      id,
      title: id.replace(/-/g, ' '),
      collection: 'tabler' as const,
      license: 'MIT' as const,
      tags: id.split('-'),
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${icon.width || 24}" height="${icon.height || 24}" viewBox="0 0 ${icon.width || 24} ${icon.height || 24}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icon.body}</svg>`,
    }));
}

export function getReadyIcon(id: string): ReadyIcon | undefined {
  const icon = tabler.icons[id];
  if (!icon || !/^[a-z0-9-]+$/.test(id)) return undefined;
  return {
    id,
    title: id.replace(/-/g, ' '),
    collection: 'tabler',
    license: 'MIT',
    tags: id.split('-'),
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${icon.width || 24}" height="${icon.height || 24}" viewBox="0 0 ${icon.width || 24} ${icon.height || 24}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icon.body}</svg>`,
  };
}

export function getVisualLibraryStats() {
  return {
    collection: 'Tabler Icons',
    count: Object.keys(tabler.icons).length,
    license: 'MIT',
    source: 'https://github.com/tabler/tabler-icons',
    formats: ['SVG'],
    offlineReady: true,
  };
}
