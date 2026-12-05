export type SfxCategory =
  | 'ui-click'
  | 'cursor'
  | 'transition'
  | 'reveal'
  | 'typing'
  | 'notification';

export type SfxCue = {
  id: string;
  title: string;
  category: SfxCategory;
  tags: string[];
  description: string;
  src: string;
  recommendedFor: string[];
  cloudinaryPublicId?: string;
};

export const SFX_CATALOG: SfxCue[] = [
  { id: 'click', title: 'Click', category: 'ui-click', tags: ['click', 'button', 'press', 'mouse', 'follow', 'subscribe'], description: 'نقرة زر واضحة وقصيرة', src: '/sfx/click.wav', recommendedFor: ['ضغط زر', 'النقر على واجهة'] },
  { id: 'tick', title: 'Tick', category: 'ui-click', tags: ['tick', 'tap', 'confirm', 'select'], description: 'نقرة خفيفة وحادة', src: '/sfx/tick.wav', recommendedFor: ['تأكيد اختيار', 'لمسة واجهة'] },
  { id: 'tap', title: 'Tap', category: 'cursor', tags: ['tap', 'touch', 'cursor', 'pointer'], description: 'لمسة خفيفة مناسبة للمؤشر', src: '/sfx/tap.wav', recommendedFor: ['لمسة شاشة', 'حركة مؤشر'] },
  { id: 'pop', title: 'Pop', category: 'reveal', tags: ['pop', 'appear', 'show', 'reveal', 'element'], description: 'ظهور عنصر أو بطاقة', src: '/sfx/pop.wav', recommendedFor: ['ظهور عنصر', 'إبراز بطاقة'] },
  { id: 'whoosh', title: 'Whoosh', category: 'transition', tags: ['whoosh', 'transition', 'move', 'fast', 'camera'], description: 'انتقال سريع بين المشاهد', src: '/sfx/whoosh.wav', recommendedFor: ['انتقال مشهد', 'حركة سريعة'] },
  { id: 'swipe', title: 'Swipe', category: 'transition', tags: ['swipe', 'slide', 'drag', 'wipe'], description: 'سحب أو انزلاق عنصر', src: '/sfx/swipe.wav', recommendedFor: ['سحب عنصر', 'انتقال انزلاقي'] },
  { id: 'notification', title: 'Notification', category: 'notification', tags: ['notification', 'alert', 'message', 'bell', 'notify'], description: 'تنبيه قصير بنغمتين', src: '/sfx/notification.wav', recommendedFor: ['ظهور إشعار', 'رسالة جديدة'] },
  { id: 'keyboard', title: 'Keyboard', category: 'typing', tags: ['keyboard', 'type', 'typing', 'text', 'write'], description: 'ضغطة لوحة مفاتيح قصيرة', src: '/sfx/keyboard.wav', recommendedFor: ['كتابة نص', 'إظهار كتابة'] },
];

export function findSfx(query: string): SfxCue[] {
  const terms = query.toLowerCase().split(/[\\s,،]+/).filter(Boolean);
  return SFX_CATALOG
    .map((cue) => ({
      cue,
      score: terms.reduce((sum, term) =>
        sum + (cue.tags.some((tag) => tag.includes(term) || term.includes(tag)) ? 3 : 0)
          + (cue.title.toLowerCase().includes(term) ? 2 : 0)
          + (cue.description.includes(term) ? 1 : 0), 0),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.cue);
}
