import { findSfx, SFX_CATALOG, type SfxCue } from './catalog';

const ACTION_HINTS: Record<string, string[]> = {
  button_press: ['click', 'tick'],
  cursor_tap: ['tap', 'click'],
  scene_transition: ['whoosh', 'swipe'],
  element_appear: ['pop'],
  notification_appear: ['notification'],
  text_typing: ['keyboard'],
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
function inferAction(action: string): string {
  const value = action.toLowerCase();
  if (/(زر|متابعة|اشتراك|اضغط|انقر|ضغط)/.test(value)) return 'button_press';
  if (/(مؤشر|ماوس|لمس|نقرة)/.test(value)) return 'cursor_tap';
  if (/(انتقال|مشهد|ينتقل|سحب|انزلاق)/.test(value)) return 'scene_transition';
  if (/(ظهور|يظهر|إظهار|بطاقة|عنصر)/.test(value)) return 'element_appear';
  if (/(إشعار|اشعار|تنبيه|رسالة)/.test(value)) return 'notification_appear';
  if (/(كتابة|يكتب|نص|لوحة مفاتيح)/.test(value)) return 'text_typing';
  return action;
}

export function chooseSfx(event: PlannedSfx): SfxCue | undefined {
  if (event.enabled === false) return undefined;
  if (event.preferredCueId) {
    return SFX_CATALOG.find((cue) => cue.id === event.preferredCueId);
  }
  const action = inferAction(event.action);\n  const hints = ACTION_HINTS[action] ?? [];
  for (const hint of hints) {
    const match = SFX_CATALOG.find((cue) => cue.id === hint);
    if (match) return match;
  }
  return findSfx(event.action)[0];
}
