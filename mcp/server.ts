import {readFile, readdir, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenesDir = path.join(root, 'src', 'scenes');

function safeScenePath(name: string) {
  if (!/^[a-zA-Z0-9_-]+\.tsx?$/.test(name)) {
    throw new Error('Scene name must be a simple .ts or .tsx filename.');
  }
  return path.join(scenesDir, name);
}

const server = new McpServer({
  name: 'motion-graphics-studio',
  version: '0.1.0',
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
  {
    name: z.string(),
    content: z.string(),
  },
  async ({name, content}) => {
    await mkdir(scenesDir, {recursive: true});
    await writeFile(safeScenePath(name), content, 'utf8');
    return {content: [{type: 'text', text: `Saved src/scenes/${name} (${content.length} characters).`}]};
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
