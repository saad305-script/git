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


## مكتبة الأصول البصرية الجاهزة للموشن جرافيكس

أضيفت طبقة أولى لمكتبة مرئية جاهزة، وليست مولّداً للصور:

- أكثر من 6,000 أيقونة SVG من Tabler Icons تعمل محلياً دون طلب API، بترخيص MIT.
- بحث عربي/إنجليزي عن الأيقونات مع مرادفات لمفاهيم الذكاء الاصطناعي مثل الروبوتات، الدماغ، الشبكات، الشرائح، البيانات، والأنظمة.
- بحث عن صور جاهزة في Wikimedia Commons، مع تصفية نتائج البحث إلى Public Domain وCC0 وCC BY وCC BY-SA فقط؛ تُستبعد تراخيص الاستخدام غير التجاري.
- أداة MCP لحفظ الأيقونات المختارة محلياً، وأداة لتنزيل الصور بعد إعادة التحقق من الترخيص ونوع الملف وحجم 10 MB كحد أقصى.
- سجل للأصول المحفوظة في `public/assets/visual-assets.json` يتضمن المصدر والمؤلف والترخيص.

### أدوات مكتبة الصور في MCP

- `visual_library_stats` — إحصاء المكتبة المحلية.
- `search_visual_icons` — البحث في أيقونات SVG الجاهزة.
- `save_visual_icon` — حفظ أيقونة محلية قابلة لإعادة الاستخدام.
- `search_commons_images` — البحث عن صور فوتوغرافية ورسومات جاهزة.
- `download_commons_image` — تنزيل صورة مرخّصة وإضافة بيانات نسبها إلى سجل المكتبة.

المصادر والتراخيص:
- Tabler Icons: https://github.com/tabler/tabler-icons — MIT.
- Wikimedia Commons: https://commons.wikimedia.org/ — لكل ملف ترخيصه الخاص، ويُحفظ اسم المؤلف ورابط المصدر والترخيص.
- OpenMoji مرشح لإضافة لاحقة، لكنه يتطلب Attribution وShareAlike؛ لم نخلطه مع مجموعة MIT.

**الربط الحالي:** أضيف مشهد `Auto Story` يقرأ `src/data/visual-storyboard.json` ويعرض أربع لقطات موشن جرافيكس متحركة. أداة MCP باسم `plan_visual_storyboard` تحلل الفكرة والنص الصوتي المكتوب اختيارياً، تختار أيقونات جاهزة، تبحث عن صورة مرخصة وتحفظها محلياً، ثم تكتب مخطط المشاهد الذي يقرأه Motion Canvas. بحث Wikimedia يحتاج اتصال إنترنت؛ أيقونات Tabler والملفات التي سبق حفظها محلياً لا تحتاج اتصالاً أثناء المعاينة. لا يزال تحليل ملف الصوت نفسه تلقائياً، واختيار الصور من واجهة مرئية، وربط التصدير النهائي بزر واحد، مراحل لاحقة.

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
- خادم MCP الموجود في `mcp/` يعمل عبر stdio محلياً، ويتضمن الآن `plan_visual_storyboard` لتوليد مخطط المشاهد الذي يقرأه مشهد Auto Story. لم يتم نشره كخادم MCP بعيد يمكن لـ Claude Web الاتصال به.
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


## ربط Claude المجاني عبر MCP سحابي

أُضيف خادم MCP بعيد يعمل على Cloudflare Workers باستخدام Streamable HTTP، وهو المسار الذي يستطيع Claude Web الوصول إليه. لا يحتاج هذا الربط إلى Anthropic API Key أو اشتراك Claude مدفوع. خطة Claude Free تسمح بموصل مخصص واحد.

### النشر المجاني لأول مرة

1. أنشئ حساب Cloudflare واختر Workers Free.
2. من Workers & Pages اختر Create application ثم GitHub، واربط المستودع `saad305-script/git`.
3. اجعل مجلد المشروع هو الجذر، وأمر النشر `npm run mcp:deploy`. ملف `wrangler.toml` يحدد ملف الخادم تلقائياً.
4. بعد إنشاء Worker، افتح Settings ثم Variables and Secrets، وأضف السرّين التاليين:
   - `MCP_ACCESS_TOKEN`: رمز عشوائي قوي خاص باتصال Claude.
   - `GITHUB_TOKEN`: Fine-grained Personal Access Token من GitHub، مقيّد بهذا المستودع وحده، وصلاحية Contents: Read and write فقط.
5. أعد النشر بعد إضافة الأسرار، ثم اختبر رابط `https://اسم-العامل.اسم-حسابك.workers.dev/health`. يجب أن يرجع `ok: true`.
6. رابط MCP هو نفس العنوان مع المسار `/mcp`.

لا ترسل أي رمز أو Token في المحادثة، ولا تضع الأسرار داخل ملفات المستودع. إذا لم يكن لديك Cloudflare بعد، يلزمك أنت تسجيل الدخول والموافقة على ربط GitHub؛ لا يمكن تنفيذ موافقات الحساب نيابة عنك.

### إضافة الخادم إلى Claude Free

1. في Claude افتح Settings ثم Connectors.
2. اختر Add custom connector ثم Custom / Web.
3. الاسم: `Motion Graphics Studio`.
4. عنوان الخادم: رابط Worker متبوعاً بـ `/mcp`.
5. اختر مصادقة API Key / Bearer، واجعل ترويسة الطلب `Authorization` وقيمتها `Bearer YOUR_MCP_ACCESS_TOKEN` باستخدام نفس قيمة السر التي وضعتها في Cloudflare.
6. احفظ الاتصال وفعّله في المحادثة.

### الأدوات البعيدة المتاحة

- قراءة وكتابة مشاهد Motion Canvas وحفظ التعديلات مباشرة في GitHub.
- البحث في مكتبة Tabler الجاهزة (أكثر من 6,000 SVG) وحفظ الأيقونات المختارة في المستودع.
- البحث في Wikimedia Commons عن صور جاهزة مع قبول التراخيص المسموح بها فقط.
- إنشاء مخطط من أربع لقطات من الفكرة ونص التعليق الصوتي، وحفظ المخطط والأيقونات المختارة في GitHub.
- قراءة مؤثرات الصوت وحفظ جدول توقيتها.

ملاحظة الأصول: صور Commons في هذا المسار تُسجّل كرابط مرجعي خارجي مع المؤلف والترخيص والمصدر؛ لا تُنسخ بايتات الصورة إلى GitHub بواسطة Worker. أما أيقونات SVG فتُحفظ داخل المستودع.

### حدود المجاني

- Cloudflare Workers Free: حتى 100,000 طلب يومياً، و10 ms CPU لكل استدعاء.
- Claude Free: موصل MCP مخصص واحد، وتظل حدود استخدام Claude المعتادة سارية.
- لا توجد تكلفة Anthropic API في هذا التصميم. قد تتغير حصص الخدمات المجانية وشروطها؛ لا تفعّل أي خطة مدفوعة إذا ظهرت مطالبة بالترقية.
