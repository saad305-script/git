import { findSfx, SFX_CATALOG, type SfxCue } from './catalog';

const ACTION_HINTS: Record<string, string[]> = {
  button_press: ['click', 'tick'],
  cursor_tap: ['tap', 'click'],
  scene_transition: ['whoosh', 'swipe'],
  element_appear: ['pop'],
  notification_appear: ['notification'],
  text_typing: ['keyboard'],
  swipe: ['swipe', 'whoosh'],
};

export type PlannedSfx = {
  action: string;
  atSeconds: number;
  enabled?: boolean;
  preferredCueId?: string;
  volume?: number;
};

/** Deterministic starter selector. An AI planner can provide action/preferredCueId; this function resolves it to a real library asset. */
export function chooseSfx(event: PlannedSfx): SfxCue | undefined {
  if (event.enabled === false) return undefined;
  if (event.preferredCueId) {
    return SFX_CATALOG.find((cue) => cue.id === event.preferredCueId);
  }
  const hints = ACTION_HINTS[event.action] ?? [];
  for (const hint of hints) {
    const match = SFX_CATALOG.find((cue) => cue.id === hint);
    if (match) return match;
  }
  return findSfx(event.action)[0];
}
