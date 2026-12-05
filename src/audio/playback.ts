import type {SfxCue} from './catalog';
import {resolveSfxUrl} from './cloudinary';

export type SfxPlaybackOptions = {
  volume?: number;
  offsetSeconds?: number;
  playbackRate?: number;
};

/** Plays a catalog sound in browser previews, preferring its Cloudinary URL when uploaded. */
export async function playSfx(
  cue: Pick<SfxCue, 'id' | 'src'>,
  options: SfxPlaybackOptions = {},
): Promise<void> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
  const src = await resolveSfxUrl(cue.id, cue.src);
  const audio = new Audio(src);
  audio.volume = Math.max(0, Math.min(1, options.volume ?? 0.55));
  audio.playbackRate = Math.max(0.5, Math.min(2, options.playbackRate ?? 1));
  if (options.offsetSeconds) audio.currentTime = Math.max(0, options.offsetSeconds);
  await audio.play();
}

/** One sound event, one cue, one absolute timeline time. */
export type SfxTimelineEvent = {
  cueId: string;
  atSeconds: number;
  volume: number;
  reason: string;
};
