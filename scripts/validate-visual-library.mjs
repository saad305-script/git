import {icons} from '@iconify-json/tabler';
import {readFileSync, existsSync} from 'node:fs';

const names = Object.keys(icons.icons);
if (names.length < 6000) {
  throw new Error(`Expected at least 6,000 ready SVG icons; found ${names.length}.`);
}
for (const required of ['brain', 'robot', 'cpu', 'database', 'network', 'alert-triangle', 'cloud', 'circuit-resistor']) {
  if (!icons.icons[required]) {
    throw new Error(`Missing expected visual asset: ${required}`);
  }
}
const storyboardPath = 'src/data/visual-storyboard.json';
const storyboard = JSON.parse(readFileSync(storyboardPath, 'utf8'));
if (storyboard.version !== 1 || !Array.isArray(storyboard.scenes) || storyboard.scenes.length !== 4) {
  throw new Error('The visual storyboard must contain exactly four scenes in version 1 format.');
}
if (!existsSync('src/scenes/auto-story.tsx') || !existsSync('src/assets/planner.ts')) {
  throw new Error('The automatic storyboard planner or Motion Canvas scene is missing.');
}
if (!existsSync('public/assets/placeholder.svg')) {
  throw new Error('The fallback visual asset is missing.');
}
console.log(`Visual library validation passed: ${names.length} offline SVG icons and a four-scene automatic storyboard are available.`);
