import {readFile, readdir, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenesDir = path.join(root, 'src', 'scenes');
const sfxDir = path.join(root, 'public', 'sfx');
const timelinePath = path.join(root, 'sfx-timeline.json');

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
    const lines = catalog.assets.map((asset: {id: string; category: string; tags: string[]}) =>
      `${asset.id} | ${asset.category} | tags: ${asset.tags.join(', ')}`);
    return {content: [{type: 'text', text: lines.join('\n') || 'No sound effects found.'}]};
  },
);

server.tool(
  'search_sfx',
  'Find the best matching sound effect for a visual action such as clicking a follow button, showing a card, typing, or transitioning.',
  {action: z.string()},
  async ({action}) => {
    const catalog = JSON.parse(await readFile(path.join(sfxDir, 'manifest.json'), 'utf8'));
    const words = action.toLowerCase().split(/[\s,،]+/).filter(Boolean);
    const matches = catalog.assets.map((asset: {id: string; file: string; category: string; tags: string[]}) => ({
      ...asset,
      score: words.reduce((score: number, word: string) =>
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
    file: z.string(),
    atSeconds: z.number().min(0),
    volume: z.number().min(0).max(1).default(0.5),
    enabled: z.boolean().default(true),
  }))},
  async ({events}) => {
    const catalog = JSON.parse(await readFile(path.join(sfxDir, 'manifest.json'), 'utf8'));
    const known = new Set(catalog.assets.map((asset: {id: string}) => asset.id));
    for (const event of events) {
      if (!known.has(event.cueId)) throw new Error(`Unknown sound effect cue: ${event.cueId}`);
      if (!event.file.startsWith('public/sfx/')) throw new Error('Sound files must stay inside public/sfx/.');
      const resolved = path.resolve(root, event.file);
      if (!resolved.startsWith(sfxDir + path.sep)) throw new Error('Invalid sound file path.');
    }
    await writeFile(timelinePath, JSON.stringify({events}, null, 2) + '\n', 'utf8');
    return {content: [{type: 'text', text: `Saved ${events.length} timed sound effects to sfx-timeline.json.`}]};
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
