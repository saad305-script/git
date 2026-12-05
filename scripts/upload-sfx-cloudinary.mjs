#!/usr/bin/env node
import {readdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const preset = process.env.CLOUDINARY_UNSIGNED_UPLOAD_PRESET;
if (!cloudName || !preset) {
  console.error('Set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UNSIGNED_UPLOAD_PRESET first.');
  process.exit(1);
}
const dir = path.resolve('public/sfx');
const files = (await readdir(dir)).filter((name) => /\.(wav|mp3|ogg|m4a|aac)$/i.test(name)).sort();
const assets = [];
for (const name of files) {
  const bytes = await readFile(path.join(dir, name));
  const form = new FormData();
  form.append('file', new Blob([bytes]), name);
  form.append('upload_preset', preset);
  form.append('folder', 'motion-studio/sfx');
  form.append('tags', 'motion-studio-sfx');
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/video/upload`, {method:'POST', body:form});
  const result = await response.json();
  if (!response.ok) throw new Error(`Upload failed for ${name}: ${result?.error?.message || response.statusText}`);
  assets.push({id:path.parse(name).name,file:name,public_id:result.public_id,secure_url:result.secure_url,format:result.format,bytes:result.bytes});
  console.log(`Uploaded ${name} -> ${result.public_id}`);
}
await writeFile(path.join(dir,'cloudinary-manifest.json'), JSON.stringify({cloudName,assets},null,2)+'\n');
console.log(`Uploaded ${assets.length} sound effects. Wrote public/sfx/cloudinary-manifest.json`);
