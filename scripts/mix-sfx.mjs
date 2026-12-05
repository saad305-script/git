#!/usr/bin/env node
import {existsSync} from 'node:fs';
import {resolve, isAbsolute} from 'node:path';
import {spawnSync} from 'node:child_process';

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const input = arg('--input');
const timelinePath = arg('--timeline');
const output = arg('--output') || 'final-with-sfx.mp4';
if (!input || !timelinePath) {
  console.log('Usage: node scripts/mix-sfx.mjs --input video-with-narration.mp4 --timeline sfx-timeline.json --output final.mp4');
  process.exit(0);
}
if (!existsSync(input) || !existsSync(timelinePath)) {
  console.error('Input video or timeline file was not found.');
  process.exit(1);
}
const timeline = JSON.parse(await (await import('node:fs/promises')).readFile(timelinePath, 'utf8'));
const events = (timeline.events || []).filter((event) => event.enabled !== false);
if (!events.length) {
  console.error('No enabled sound-effect events were found in the timeline.');
  process.exit(1);
}
const args = ['-y', '-i', input];
const resolved = [];
for (const event of events) {
  if (typeof event.atSeconds !== 'number' || event.atSeconds < 0) throw new Error('Each event needs a non-negative atSeconds value.');
  if (typeof event.url === 'string') {
    const remote = new URL(event.url);
    if (remote.protocol !== 'https:' || remote.hostname !== 'res.cloudinary.com') {
      throw new Error('Remote sound URLs must be secure Cloudinary delivery URLs.');
    }
    args.push('-i', event.url);
  } else {
    if (typeof event.file !== 'string') throw new Error('Each event needs a local file path or a Cloudinary URL.');
    const file = isAbsolute(event.file) ? event.file : resolve(event.file);
    if (!existsSync(file)) throw new Error(`Sound file not found: ${event.file}`);
    args.push('-i', file);
  }
  resolved.push(event);
}
const filters = ['[0:a]aresample=48000,volume=1[narration]'];
resolved.forEach((event, index) => {
  const delay = Math.round(event.atSeconds * 1000);
  const volume = Math.max(0, Math.min(1, Number(event.volume ?? 0.5)));
  filters.push(`[${index + 1}:a]aresample=48000,adelay=${delay}|${delay},volume=${volume}[sfx${index}]`);
});
const mixInputs = ['[narration]', ...resolved.map((_, index) => `[sfx${index}]`)].join('');
filters.push(`${mixInputs}amix=inputs=${resolved.length + 1}:duration=first:dropout_transition=0:normalize=0[mixed]`);
args.push('-filter_complex', filters.join(';'), '-map', '0:v:0', '-map', '[mixed]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', output);
const result = spawnSync('ffmpeg', args, {stdio: 'inherit'});
if (result.error) {
  console.error('FFmpeg could not start. Install FFmpeg in the environment first.');
  process.exit(1);
}
process.exit(result.status ?? 1);
