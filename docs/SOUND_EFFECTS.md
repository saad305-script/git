# مكتبة المؤثرات الصوتية

هذه المكتبة مخصصة للأصوات المرتبطة **بالفعل المرئي** داخل الفيديو، وليست موسيقى خلفية:
- Click / Tick عند ضغط زر أو متابعة.
- Tap عند تفاعل المؤشر.
- Whoosh / Swipe عند انتقال أو سحب.
- Pop عند ظهور بطاقة أو عنصر.
- Notification عند ظهور تنبيه.
- Keyboard عند كتابة نص.

## الملفات
- `public/sfx/*.wav`: 8 أصوات أصلية قصيرة مولّدة خصيصاً لهذا المشروع.
- `public/sfx/manifest.json`: فهرس الملفات والتصنيفات والكلمات المفتاحية.
- `src/audio/catalog.ts`: فهرس TypeScript والبحث بالكلمات المفتاحية.
- `src/audio/selector.ts`: اختيار مبدئي للصوت من وصف الحركة بالعربية أو الإنجليزية.
- `src/audio/playback.ts`: تشغيل معاينة الصوت في المتصفح.
- `src/audio/cloudinary.ts`: دالة رفع صوت واحدة إلى Cloudinary.
- `scripts/upload-sfx-cloudinary.mjs`: رفع الحزمة كاملة إلى Cloudinary.
- `scripts/mix-sfx.mjs`: مزج أحداث المؤثرات مع فيديو يحتوي على التعليق الصوتي.

## رفع الحزمة إلى Cloudinary
1. أنشئ Upload Preset مخصصاً للمؤثرات، واجعل وضعه **Unsigned**.
2. قيّد الصيغ إلى WAV وMP3 وOGG وM4A وAAC، وحدد مجلد `motion-studio/sfx`.
3. جهّز متغيري البيئة:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_UNSIGNED_UPLOAD_PRESET`
4. شغّل `npm run sfx:cloudinary`. سيرفع ملفات WAV الثمانية وينشئ `public/sfx/cloudinary-manifest.json`.

لا نحتاج API Secret في هذا المسار. لا تضعه في الواجهة أو في GitHub. اسم unsigned preset ظاهر للعميل، لذلك يجب تقييد أنواع الملفات في إعدادات Cloudinary. الرفع الإنتاجي المحمي يحتاج توقيعاً يولّده خادم خلفي.

## كيف يخطط الوكيل للمؤثر؟
مثال على حدث ضغط زر المتابعة:
```json
{
  "events": [
    {
      "cueId": "click",
      "file": "public/sfx/click.wav",
      "atSeconds": 8.42,
      "volume": 0.48,
      "enabled": true
    }
  ]
}
```

خادم MCP يوفّر `search_sfx` للعثور على الصوت و`write_sfx_timeline` لحفظ التوقيتات. التوقيت بالثواني من بداية الفيديو. بعد رفع الحزمة إلى Cloudinary، يفضّل البحث رابط Cloudinary تلقائياً، ويمكن وضعه في الحدث كحقل `url` بدلاً من `file`.

## مزج المؤثرات في MP4
بعد تصيير فيديو يحتوي على التعليق الصوتي، استخدم:
```bash
npm run mix:sfx -- --input narration-video.mp4 --timeline sfx-timeline.json --output final.mp4
```
هذا الأمر يحتاج FFmpeg مثبتاً في بيئة التشغيل. يحافظ على مسار الفيديو ويخلط المؤثرات فوق صوت الفيديو الأصلي. المعاينة داخل المتصفح وحدها لا تعني أن Motion Canvas يدمج هذه المؤثرات تلقائياً أثناء الرندر.

## حدود الحالة الحالية
المكتبة وأدوات التخطيط والرفع والمزج أضيفت إلى المستودع. رفع Cloudinary الفعلي ينتظر اسم السحابة واسم unsigned preset من حسابك، ولم يتم اختبار مزج MP4 في بيئة Codespaces بعد.
