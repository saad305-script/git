export type VisualStoryboardScene = {
  id: string;
  kicker: string;
  title: string;
  description: string;
  visualUrl: string;
  visualKind: 'icon' | 'photo' | 'fallback';
  sourceTitle?: string;
  sourceUrl?: string;
  author?: string;
  license?: string;
  licenseUrl?: string;
};

export type VisualStoryboard = {
  version: 1;
  concept: string;
  language: 'ar' | 'en';
  createdAt: string;
  sourcePolicy: string;
  scenes: VisualStoryboardScene[];
};

export const EMPTY_STORYBOARD: VisualStoryboard = {
  version: 1,
  concept: 'Your idea will appear here',
  language: 'en',
  createdAt: '',
  sourcePolicy: 'Use locally stored Tabler SVG icons and individually license-checked Wikimedia Commons assets.',
  scenes: [
    {id: 'hook', kicker: 'THE BIG IDEA', title: 'Your idea starts here', description: 'A visual story is ready to be planned from your concept and narration.', visualUrl: '', visualKind: 'fallback'},
    {id: 'concept', kicker: 'THE CONCEPT', title: 'Make the idea visible', description: 'Use clear visual metaphors, concise titles and deliberate motion.', visualUrl: '', visualKind: 'fallback'},
    {id: 'mechanism', kicker: 'HOW IT WORKS', title: 'Show the moving parts', description: 'Build the explanation from connected visual elements.', visualUrl: '', visualKind: 'fallback'},
    {id: 'takeaway', kicker: 'THE TAKEAWAY', title: 'Leave one clear message', description: 'End with a memorable visual summary.', visualUrl: '', visualKind: 'fallback'},
  ],
};

export function detectStoryboardLanguage(value: string): 'ar' | 'en' {
  return /[\u0600-\u06FF]/.test(value) ? 'ar' : 'en';
}

export function makeSceneTitles(concept: string, language: 'ar' | 'en') {
  const clean = concept.replace(/\s+/g, ' ').trim();
  if (language === 'ar') {
    return [
      {id: 'hook', kicker: 'الفكرة الرئيسية', title: clean, description: 'نبدأ بلقطة افتتاحية تلفت الانتباه وتقدم الفكرة بصرياً.'},
      {id: 'concept', kicker: 'ما المقصود؟', title: 'خلّنا نفهم الفكرة', description: 'نحوّل المفهوم إلى عناصر مرئية بسيطة وواضحة.'},
      {id: 'mechanism', kicker: 'كيف تعمل؟', title: 'ما الذي يحدث خلف الكواليس؟', description: 'نشرح الأجزاء والعلاقات بينها بحركة موشن جرافيكس.'},
      {id: 'takeaway', kicker: 'الخلاصة', title: 'الفكرة التي تستحق أن تتذكرها', description: 'نختتم بصورة مركزة تلخص الرسالة.'},
    ];
  }
  return [
    {id: 'hook', kicker: 'THE BIG IDEA', title: clean, description: 'Open with a bold visual that introduces the idea.'},
    {id: 'concept', kicker: 'THE CONCEPT', title: 'Make the idea clear', description: 'Turn the concept into simple visual metaphors.'},
    {id: 'mechanism', kicker: 'HOW IT WORKS', title: 'Reveal what happens inside', description: 'Explain the moving parts with motion graphics.'},
    {id: 'takeaway', kicker: 'THE TAKEAWAY', title: 'One idea to remember', description: 'Finish with a focused visual summary.'},
  ];
}
