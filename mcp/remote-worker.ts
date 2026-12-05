import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {WebStandardStreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import {z} from 'zod';
import {getReadyIcon, getVisualLibraryStats, searchReadyIcons} from '../src/assets/library';
import {isCommerciallyUsableCommonsLicense, searchCommonsImages} from '../src/assets/commons';
import {detectStoryboardLanguage, makeSceneTitles} from '../src/assets/storyboard';

interface Env {
  MCP_ACCESS_TOKEN: string;
  GITHUB_TOKEN: string;
  GITHUB_OWNER?: string;
  GITHUB_REPO?: string;
  GITHUB_BRANCH?: string;
}

type RepoFile = {path: string; content: string};

function repoConfig(env: Env) {
  return {
    owner: env.GITHUB_OWNER || 'saad305-script',
    repo: env.GITHUB_REPO || 'git',
    branch: env.GITHUB_BRANCH || 'main',
  };
}

function apiHeaders(env: Env): HeadersInit {
  return {
    Authorization: 'Bearer ' + env.GITHUB_TOKEN,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

async function github<T>(env: Env, endpoint: string, init: RequestInit = {}): Promise<T> {
  if (!env.GITHUB_TOKEN) throw new Error('GitHub write access is not configured. Add the GITHUB_TOKEN Worker secret.');
  const response = await fetch('https://api.github.com/repos/' + repoConfig(env).owner + '/' + repoConfig(env).repo + endpoint, {
    ...init,
    headers: {...apiHeaders(env), ...(init.headers || {})},
  });
  if (!response.ok) throw new Error('GitHub API ' + response.status + ': ' + (await response.text()).slice(0, 700));
  return await response.json() as T;
}

async function readRepoText(env: Env, path: string): Promise<string | null> {
  const cfg = repoConfig(env);
  const url = 'https://raw.githubusercontent.com/' + cfg.owner + '/' + cfg.repo + '/' + cfg.branch + '/' + path;
  const response = await fetch(url);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Could not read ' + path + ': HTTP ' + response.status);
  return await response.text();
}

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + 8192, bytes.length)));
  }
  return btoa(binary);
}

async function commitFiles(env: Env, files: RepoFile[], message: string): Promise<string> {
  if (!files.length) throw new Error('No files were supplied for the commit.');
  const cfg = repoConfig(env);
  const ref = await github<any>(env, '/git/ref/heads/' + encodeURIComponent(cfg.branch));
  const parentSha = ref.object.sha as string;
  const parent = await github<any>(env, '/git/commits/' + parentSha);
  const blobs = await Promise.all(files.map(async (file) => {
    const blob = await github<any>(env, '/git/blobs', {
      method: 'POST',
      body: JSON.stringify({content: toBase64(file.content), encoding: 'base64'}),
    });
    return {path: file.path, mode: '100644', type: 'blob', sha: blob.sha};
  }));
  const tree = await github<any>(env, '/git/trees', {
    method: 'POST',
    body: JSON.stringify({base_tree: parent.tree.sha, tree: blobs}),
  });
  const commit = await github<any>(env, '/git/commits', {
    method: 'POST',
    body: JSON.stringify({message, tree: tree.sha, parents: [parentSha]}),
  });
  await github<any>(env, '/git/refs/heads/' + encodeURIComponent(cfg.branch), {
    method: 'PATCH',
    body: JSON.stringify({sha: commit.sha, force: false}),
  });
  return commit.html_url || ('https://github.com/' + cfg.owner + '/' + cfg.repo + '/commit/' + commit.sha);
}

function splitNarration(value: string, fallback: string[]): string[] {
  const parts = value.split(/(?<=[.!?؟。؛])\s+|\n+/).map((part) => part.trim()).filter(Boolean);
  if (!parts.length) return fallback;
  const groups = Array.from({length: 4}, () => [] as string[]);
  parts.forEach((part, index) => groups[Math.min(3, Math.floor(index * 4 / parts.length))].push(part));
  return groups.map((group, index) => group.join(' ').slice(0, 260) || fallback[index]);
}

function safeSceneName(name: string): string {
  if (!/^[a-zA-Z0-9_-]+\.tsx?$/.test(name)) throw new Error('Scene name must be a simple .ts or .tsx filename.');
  return 'src/scenes/' + name;
}

function createServer(env: Env): McpServer {
  const server = new McpServer({name: 'motion-graphics-studio', version: '0.3.0'});
  // Keep the SDK's deeply generic tool overloads out of the Worker's type graph.
  // Runtime validation still comes from the Zod schemas passed below.
  const tool = server.tool.bind(server) as (
    name: string,
    description: string,
    schema: Record<string, unknown>,
    handler: (args: any) => Promise<any> | any,
  ) => void;

  tool('studio_status', 'Check the connected Motion Graphics Studio repository and available cloud capabilities.', {}, async () => ({
    content: [{type: 'text', text: JSON.stringify({
      repository: 'https://github.com/' + repoConfig(env).owner + '/' + repoConfig(env).repo,
      branch: repoConfig(env).branch,
      githubWriteConfigured: Boolean(env.GITHUB_TOKEN),
      readyIconCount: getVisualLibraryStats().count,
      remoteMcp: true,
      transport: 'Streamable HTTP',
    }, null, 2)}],
  }));

  tool('list_scenes', 'List Motion Canvas scene files in the connected GitHub repository.', {}, async () => {
    const cfg = repoConfig(env);
    const response = await fetch('https://api.github.com/repos/' + cfg.owner + '/' + cfg.repo + '/contents/src/scenes?ref=' + encodeURIComponent(cfg.branch), {
      headers: {Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28'},
    });
    if (!response.ok) throw new Error('Could not list scenes: HTTP ' + response.status);
    const items = await response.json() as Array<{name: string; type: string}>;
    return {content: [{type: 'text', text: items.filter((item) => item.type === 'file' && /\.tsx?$/.test(item.name)).map((item) => item.name).sort().join('\n') || 'No scenes found.'}]};
  });

  tool('read_scene', 'Read a scene source file from src/scenes in the connected repository.', {name: z.string()}, async ({name}) => {
    const path = safeSceneName(name);
    const content = await readRepoText(env, path);
    if (content === null) throw new Error('Scene not found: ' + name);
    return {content: [{type: 'text', text: content}]};
  });

  tool('write_scene', 'Create or replace a Motion Canvas scene in src/scenes and commit it to the connected GitHub repository.', {
    name: z.string(), content: z.string().max(100000),
  }, async ({name, content}) => {
    const path = safeSceneName(name);
    const commitUrl = await commitFiles(env, [{path, content}], 'Update Motion Canvas scene: ' + name);
    return {content: [{type: 'text', text: 'Saved ' + path + ' to GitHub.\nCommit: ' + commitUrl}]};
  });

  tool('visual_library_stats', 'Report the number, format, and license of the ready-made SVG icon library.', {}, async () => ({
    content: [{type: 'text', text: JSON.stringify(getVisualLibraryStats(), null, 2)}],
  }));

  tool('search_visual_icons', 'Search more than six thousand ready-made MIT-licensed Tabler SVG icons using Arabic or English terms.', {
    query: z.string().min(1), limit: z.number().int().min(1).max(30).default(16),
  }, async ({query, limit}) => {
    const matches = searchReadyIcons(query, limit).map(({id, title, collection, license, tags}) => ({id, title, collection, license, tags}));
    return {content: [{type: 'text', text: JSON.stringify({query, matches}, null, 2)}]};
  });

  tool('save_visual_icon', 'Save a ready-made Tabler SVG icon into public/assets/icons/tabler in the GitHub repository.', {
    id: z.string().regex(/^[a-z0-9-]+$/),
  }, async ({id}) => {
    const asset = getReadyIcon(id);
    if (!asset) throw new Error('Unknown Tabler icon: ' + id);
    const path = 'public/assets/icons/tabler/' + id + '.svg';
    const commitUrl = await commitFiles(env, [{path, content: asset.svg}], 'Add ready-made visual icon: ' + id);
    return {content: [{type: 'text', text: JSON.stringify({id, path, license: 'MIT', attribution: 'Tabler Icons — https://github.com/tabler/tabler-icons', commitUrl}, null, 2)}]};
  });

  tool('search_commons_images', 'Search ready-made Wikimedia Commons photos and illustrations. Only Public Domain, CC0, CC BY, and CC BY-SA results are returned.', {
    query: z.string().min(1), limit: z.number().int().min(1).max(12).default(8),
  }, async ({query, limit}) => {
    const images = await searchCommonsImages(query, limit);
    return {content: [{type: 'text', text: JSON.stringify({query, images}, null, 2)}]};
  });

  tool('plan_visual_storyboard', 'Create a four-scene motion-graphics storyboard from a concept and optional narration transcript, select ready-made icons and a license-checked Commons image, then commit the storyboard and selected icons to GitHub.', {
    concept: z.string().min(2).max(1200),
    narrationText: z.string().max(12000).optional(),
    searchPhotos: z.boolean().default(true),
  }, async ({concept, narrationText, searchPhotos}) => {
    const language = detectStoryboardLanguage(concept);
    const defaults = makeSceneTitles(concept.trim(), language);
    const narration = splitNarration(narrationText || '', defaults.map((scene) => scene.description));
    const iconCandidates = searchReadyIcons(concept + ' brain robot network', 40);
    const chosen = iconCandidates.slice(0, 4);
    const files: RepoFile[] = [];
    const iconUrls: string[] = [];
    for (const icon of chosen) {
      files.push({path: 'public/assets/icons/tabler/' + icon.id + '.svg', content: icon.svg});
      iconUrls.push('/assets/icons/tabler/' + icon.id + '.svg');
    }
    let photo: any = undefined;
    if (searchPhotos) {
      const query = language === 'ar' ? 'artificial intelligence technology computer data center' : concept + ' technology';
      const candidates = await searchCommonsImages(query, 8);
      const candidate = candidates.find((item) => isCommerciallyUsableCommonsLicense(item.license));
      if (candidate) {
        photo = candidate;
        const existing = await readRepoText(env, 'public/assets/visual-assets.json');
        let manifest: {assets: any[]} = {assets: []};
        try { if (existing) manifest = JSON.parse(existing); } catch {}
        manifest.assets = manifest.assets.filter((item) => String(item.id) !== String(candidate.pageId));
        manifest.assets.push({
          id: String(candidate.pageId), title: candidate.title, url: candidate.thumbnailUrl,
          sourceUrl: candidate.sourceUrl, author: candidate.author, license: candidate.license,
          licenseUrl: candidate.licenseUrl, remoteAsset: true,
        });
        files.push({path: 'public/assets/visual-assets.json', content: JSON.stringify(manifest, null, 2) + '\n'});
      }
    }
    const scenes = defaults.map((item, index) => ({
      ...item,
      description: narration[index] || item.description,
      visualUrl: index === 0 && photo ? photo.thumbnailUrl : iconUrls[index] || '',
      visualKind: (index === 0 && photo ? 'photo' : iconUrls[index] ? 'icon' : 'fallback') as 'photo' | 'icon' | 'fallback',
      ...(index === 0 && photo ? {
        sourceTitle: photo.title, sourceUrl: photo.sourceUrl, author: photo.author,
        license: photo.license, licenseUrl: photo.licenseUrl,
      } : {}),
    }));
    const storyboard = {
      version: 1, concept: concept.trim(), language, createdAt: new Date().toISOString(),
      sourcePolicy: 'Tabler MIT SVG icons and license-checked Wikimedia Commons image references.',
      scenes,
    };
    files.push({path: 'src/data/visual-storyboard.json', content: JSON.stringify(storyboard, null, 2) + '\n'});
    const commitUrl = await commitFiles(env, files, 'Create motion storyboard: ' + concept.trim().slice(0, 60));
    return {content: [{type: 'text', text: JSON.stringify({
      savedTo: 'src/data/visual-storyboard.json', sceneCount: scenes.length, language,
      concept: concept.trim(), selectedIcons: chosen.map((icon) => icon.id),
      photo: photo ? {title: photo.title, author: photo.author, license: photo.license, sourceUrl: photo.sourceUrl, displayUrl: photo.thumbnailUrl} : null,
      scenes, commitUrl,
    }, null, 2)}]};
  });

  tool('list_sfx', 'List sound effects available in the studio sound library.', {}, async () => {
    const textValue = await readRepoText(env, 'public/sfx/manifest.json');
    if (!textValue) throw new Error('Sound-effects manifest was not found.');
    return {content: [{type: 'text', text: textValue}]};
  });

  tool('write_sfx_timeline', 'Validate and save sound-effect cues to sfx-timeline.json in GitHub.', {
    events: z.array(z.object({
      cueId: z.string(), file: z.string().optional(), url: z.string().url().optional(),
      atSeconds: z.number().min(0), volume: z.number().min(0).max(1).default(0.5),
      enabled: z.boolean().default(true),
    })),
  }, async ({events}) => {
    const raw = await readRepoText(env, 'public/sfx/manifest.json');
    if (!raw) throw new Error('Sound-effects manifest was not found.');
    const catalog = JSON.parse(raw);
    const known = new Set(catalog.assets.map((asset: {id: string}) => asset.id));
    for (const event of events) {
      if (!known.has(event.cueId)) throw new Error('Unknown sound effect cue: ' + event.cueId);
      if (!event.file && !event.url) throw new Error('Each event needs a local file or a Cloudinary URL.');
      if (event.file && !event.file.startsWith('public/sfx/')) throw new Error('Sound files must stay inside public/sfx/.');
      if (event.url) {
        const remote = new URL(event.url);
        if (remote.protocol !== 'https:' || remote.hostname !== 'res.cloudinary.com') throw new Error('Remote sound URLs must be secure Cloudinary delivery URLs.');
      }
    }
    const commitUrl = await commitFiles(env, [{path: 'sfx-timeline.json', content: JSON.stringify({events}, null, 2) + '\n'}], 'Update timed sound-effect timeline');
    return {content: [{type: 'text', text: 'Saved ' + events.length + ' sound cues.\nCommit: ' + commitUrl}]};
  });

  return server;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health' && request.method === 'GET') {
      return Response.json({ok: true, service: 'motion-graphics-studio-mcp', transport: 'streamable-http'});
    }
    if (url.pathname !== '/mcp') return new Response('Not found', {status: 404});
    if (request.method !== 'POST') return new Response('Method not allowed', {status: 405});
    if (!env.MCP_ACCESS_TOKEN || request.headers.get('authorization') !== 'Bearer ' + env.MCP_ACCESS_TOKEN) {
      return new Response('Unauthorized', {status: 401});
    }
    const server = createServer(env);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    await server.connect(transport);
    return transport.handleRequest(request);
  },
};
