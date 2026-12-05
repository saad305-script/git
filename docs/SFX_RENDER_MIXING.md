# مزج المؤثرات مع الفيديو النهائي

بعد أن ينتج محرر الفيديو ملف MP4 يحتوي على التعليق الصوتي، أنشئ ملف JSON لأحداث المؤثرات:

```json
{
  "events": [
    { "cueId": "click", "file": "public/sfx/click.wav", "atSeconds": 8.42, "volume": 0.48 },
    { "cueId": "whoosh", "file": "public/sfx/whoosh.wav", "atSeconds": 12.1, "volume": 0.32 }
  ]
}
```

ثم شغّل:

```bash
npm run mix:sfx -- --input narration-video.mp4 --timeline sfx-timeline.json --output final.mp4
```

يتطلب هذا الأمر وجود FFmpeg في بيئة التشغيل. يحافظ على مسار الفيديو ويخلط المؤثرات مع صوت الفيديو الأصلي. ملف الفيديو المدخل يجب أن يحتوي بالفعل على التعليق الصوتي. هذا المسار منفصل عن معاينة Motion Canvas، ولا يعني أن محرر Motion Canvas نفسه صار يضيف المؤثرات تلقائياً إلى كل رندر.
