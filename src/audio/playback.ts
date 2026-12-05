import type { SfxCue } from './catalog';

export type SfxPlaybackOptions = {
  volume?: number;
  offsetSeconds?: number;
  playbackRate?: number;
};

/** Plays a catalog sound in browser previews. For final video rendering, pass the same cue timestamp to the render/audio-mix stage. */
export async function playSfx(
  cue: Pick<SfxCue, 'src'>,
  options: SfxPlaybackOptions = {},
): Promise<void> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
  const audio = new Audio(cue.src);
  audio.volume = Math.max(0, Math.min(1, options.volume ?? 0.55));
  audio.playbackRate = Math.max(0.5, Math.min(2, options.playbackRate ?? 1));
  if (options.offsetSeconds) audio.currentTime = Math.max(0, options.offsetSeconds);
  await audio.play();
}

/** Small helper for AI/planner output: one event, one cue, one absolute timeline time. */
export type SfxTimelineEvent = {
  cueId: string;
  atSeconds: number;
  volume: number;
  reason: string;
};
