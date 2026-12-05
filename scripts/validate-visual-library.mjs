import {icons} from '@iconify-json/tabler';

const names = Object.keys(icons.icons);
if (names.length < 6000) {
  throw new Error(`Expected at least 6,000 ready SVG icons; found ${names.length}.`);
}
for (const required of ['brain', 'robot', 'cpu', 'database', 'network', 'alert-triangle', 'cloud', 'circuit-resistor']) {
  if (!icons.icons[required]) {
    throw new Error(`Missing expected visual asset: ${required}`);
  }
}
console.log(`Visual library validation passed: ${names.length} Tabler SVG icons available offline.`);
