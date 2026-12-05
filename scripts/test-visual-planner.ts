import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {planVisualStoryboard} from '../src/assets/planner';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const plan = await planVisualStoryboard({
  root,
  concept: 'الذكاء الاصطناعي والروبوتات',
  narrationText: 'ما هو الذكاء الاصطناعي؟ إنه تقنية تتعلم من البيانات. تستخدم الشبكات العصبية لاكتشاف الأنماط. ولهذا يغير طريقة عملنا.',
  searchPhotos: false,
});
if (plan.scenes.length !== 4) throw new Error('Planner did not create exactly four scenes.');
if (plan.language !== 'ar') throw new Error('Planner did not detect Arabic correctly.');
for (const scene of plan.scenes) {
  if (!scene.title || !scene.description) throw new Error(`Scene ${scene.id} is missing text.`);
  if (scene.visualKind === 'icon') {
    const localPath = path.join(root, 'public', scene.visualUrl.replace(/^\//, ''));
    if (!existsSync(localPath)) throw new Error(`Missing generated visual icon: ${localPath}`);
  }
}
const saved = JSON.parse(readFileSync(path.join(root, 'src/data/visual-storyboard.json'), 'utf8'));
if (saved.scenes.length !== 4 || saved.concept !== 'الذكاء الاصطناعي والروبوتات') {
  throw new Error('Generated storyboard was not saved correctly.');
}
console.log('Automatic visual storyboard planner test passed.');
