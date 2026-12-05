# استوديو موشن جرافيكس

مشروع Motion Canvas مفتوح المصدر لتصميم موشن جرافيكس ثنائي الأبعاد، مع معاينة مباشرة وتصدير فيديو MP4 عبر FFmpeg.

## تشغيله في بيئة سحابية من الجوال

1. افتح المستودع: https://github.com/saad305-script/git
2. من زر **Code** اختر **Codespaces** ثم **Create codespace on main**.
3. بعد فتح بيئة العمل، افتح Terminal واكتب:

```bash
npm start
```

4. افتح المنفذ **9000** من تبويب Ports، ثم افتح رابط المنفذ في المتصفح.

قد تختلف حصص Codespaces المجانية حسب حساب GitHub؛ لا تبدأ أي استخدام مدفوع إذا ظهرت لك مطالبة بالدفع.

## تصدير MP4

داخل محرر Motion Canvas:
1. افتح إعدادات الفيديو.
2. اختر **Video (FFmpeg)** كمصدّر.
3. حدّد الأبعاد ومعدل الإطارات.
4. اضغط **RENDER** وانتظر اكتمال التصدير.

حزمة FFmpeg الرسمية مضافة إلى المشروع، ولا تحتاج إلى مفتاح API لتشغيل المحرر أو التصدير.

## مكتبة المؤثرات الصوتية

- حزمة أولية من 8 أصوات WAV أصلية: Click وTick وTap وPop وWhoosh وSwipe وNotification وKeyboard.
- فهرس وتصنيفات وكلمات مفتاحية لاختيار الصوت حسب الحركة.
- أدوات MCP: `list_sfx` و`search_sfx` و`write_sfx_timeline`.
- أمر مزج صوتي: `npm run mix:sfx -- --input video.mp4 --timeline sfx-timeline.json --output final.mp4` (يتطلب FFmpeg مثبتاً).
- رفع الحزمة إلى Cloudinary: اضبط `CLOUDINARY_CLOUD_NAME` و`CLOUDINARY_UNSIGNED_UPLOAD_PRESET` ثم شغّل `npm run sfx:cloudinary`. لا تضع API Secret في المستودع.

## الموجود حالياً

- محرر Motion Canvas ومعاينة مباشرة.
- تكامل مصدّر FFmpeg الرسمي.
- مشهد تجريبي في `src/scenes/intro.tsx`.
- إعداد Dev Container لتجهيز بيئة Codespaces.
- GitHub Actions لفحص بناء المشروع وحفظ ملفات البناء كـ artifact.
- خادم MCP محلي لإدارة المشاهد ومكتبة المؤثرات الصوتية، مع أدوات للبحث عن المؤثرات وحفظ توقيتاتها.

## حدود مهمة بوضوح

- هذا المستودع يجهّز بيئة العمل السحابية عبر Codespaces؛ ليس رابط تطبيق مستضافاً دائماً ومتاحاً للجميع.
- سير عمل GitHub Actions الحالي يفحص البناء فقط، ولا يدّعي أنه يصيّر MP4 تلقائياً.
- خادم MCP الموجود في `mcp/` يعمل عبر stdio محلياً. لم يتم نشره كخادم MCP بعيد يمكن لـ Claude Web الاتصال به.
- لم نتحقق بعد من نجاح أول تشغيل أو تصدير MP4؛ يلزم تشغيل البيئة واختبارها.

## بنية المشروع

- `src/project.ts` — مدخل مشروع Motion Canvas.
- `src/scenes/` — ملفات المشاهد والأنيميشن.
- `mcp/server.ts` — أدوات MCP محلية لقراءة وكتابة ملفات المشاهد.
- `.devcontainer/` — إعداد البيئة السحابية.
- `.github/workflows/` — فحص البناء عبر GitHub Actions.

للتوثيق الرسمي:
- https://motioncanvas.io/docs/quickstart/
- https://motioncanvas.io/docs/rendering/video/
