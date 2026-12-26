import type { Language } from '../types/report'

const STRICT_SCHEMA_BLOCK = `{
  "sections": [
    { "type": "h1", "text": "..." },
    { "type": "h2", "text": "..." },
    { "type": "paragraph", "text": "..." },
    { "type": "list", "items": ["...", "..."] },
    { "type": "table", "headers": ["..."], "rows": [["..."]] },
    { "type": "code", "language": "python", "content": "..." },
    { "type": "image", "id": "img_1", "caption": "..." }
  ],
  "references": ["..."]
}`

export function generateAcademicPrompt(
  rawTopic: string,
  language: Language,
  includeImages: boolean,
): string {
  const topic = rawTopic.trim()

  if (language === 'ar') {
    const resolvedTopic = topic || '[أدخل عنوان التقرير هنا]'
    const imageRule = includeImages
      ? '5. بخصوص الصور ("type": "image"): عناصر الصور اختيارية تماماً في المخطط ولا تُضاف إلا عند الطلب. ولأنني قمت بتفعيل خيار اقتراحات الصور لهذا التقرير، أضف من 1 إلى 3 عناصر "image" مفيدة أكاديمياً مع معرّفات متسلسلة ("img_1"، "img_2"، ...) ووصف علمي واضح في "caption".'
      : '5. بخصوص الصور ("type": "image"): عناصر الصور اختيارية تماماً في المخطط ولا تُضاف إلا عند الطلب الصريح. في هذا التقرير لم يتم طلب صور، لذا يُمنع تضمين أي عنصر من نوع "image" داخل مصفوفة "sections".'

    return `أنت باحث أكاديمي محترف. اكتب محتوى تقرير جامعي شامل ومنظم ودقيق علمياً باللغة العربية الفصحى حول الموضوع التالي:
"${resolvedTopic}"

التزم التزاماً صارماً بالقواعد التالية:
1. قدّم الناتج النهائي كملف \`.json\` جاهز للتحميل المباشر (مثل \`report.json\`) لرفعه فوراً دون نسخ ولصق؛ ولا تطبع الكود كنص عادي إلا إذا لم تدعم بيئتك إنشاء الملفات (وعندها أرجع كتلة JSON نظيفة واحدة فقط بدون أي نص إضافي).
2. يجب أن يطابق الناتج المخطط التالي حرفياً بأسماء المفاتيح والأنواع نفسها:

\`\`\`json
${STRICT_SCHEMA_BLOCK}
\`\`\`

3. استخدم أنواع العناصر المناسبة أكاديمياً:
   - "h1" للعناوين الرئيسية (مثل: المقدمة، الإطار النظري، المنهجية، المناقشة، الخاتمة).
   - "h2" للعناوين الفرعية.
   - "paragraph" للفقرات الأكاديمية الرصينة والمتماسكة.
   - "list" للنقاط والتعدادات المهمة.
   - "table" للمقارنات أو البيانات المنظمة عند الحاجة (يجب أن يتطابق عدد أعمدة كل صف في "rows" مع "headers").
   - "code" فقط إذا كان الموضوع تقنياً أو برمجياً ويحتاج إلى مثال عملي.
4. أضف مصادر ومراجع أكاديمية موثوقة ومصاغة بأسلوب علمي (مثل APA أو IEEE) داخل مصفوفة "references".
${imageRule}
6. التزم بتدفق دلالي نظيف لكل عنصر (كل عنوان "h1" أو "h2" يتبعه مباشرة نص أو فقرة متماسكة دون دمج أقسام طويلة في كتلة واحدة ودون تضمين وسوم HTML ثابتة الارتفاع أو فواصل صفحات يدوية).
7. تأكد من صحة تنسيق JSON بالكامل (لا فواصل زائدة، وعلامات تنصيص مزدوجة صحيحة) ومن كتابة كل المحتوى النصي باللغة العربية.`
  }

  const resolvedTopic = topic || '[Enter Report Title / Topic Here]'
  const imageRule = includeImages
    ? '5. Image blocks ("type": "image") are strictly optional in this schema and should only be included when requested. Because image suggestions ARE requested for this report, include 1 to 3 relevant "image" blocks using sequential IDs ("img_1", "img_2", ...) and concise academic figure captions.'
    : '5. Image blocks ("type": "image") are strictly optional in this schema and should only be included when explicitly requested. Image suggestions are NOT requested for this report, so DO NOT include any "type": "image" blocks in "sections".'

  return `You are an expert university academic writer. Write a comprehensive, well-structured, scholarly report in clear academic English on the following topic:
"${resolvedTopic}"

Follow these rules strictly:
1. Deliver the final output as a downloadable \`.json\` file (e.g., \`report.json\`) ready to upload directly—do NOT print it as plain text unless file generation is unavailable in your environment (in which case fall back to a single clean JSON code block with zero extra text).
2. Match this exact JSON schema and key names:

\`\`\`json
${STRICT_SCHEMA_BLOCK}
\`\`\`

3. Structure the academic content thoughtfully:
   - Use "h1" for major sections (e.g., Abstract/Introduction, Literature Review, Methodology, Analysis & Discussion, Conclusion).
   - Use "h2" for subsections.
   - Use "paragraph" for cohesive scholarly prose.
   - Use "list" for key findings, principles, or structured points.
   - Use "table" for structured comparisons or quantitative summaries when helpful (every row in "rows" must match the column count of "headers").
   - Use "code" only if the topic is technical/computational and benefits from a concrete snippet.
4. Populate "references" with realistic, properly formatted academic citations (APA or IEEE style).
${imageRule}
6. Keep every section clean, flat, and block-level so interior pages flow naturally during print pagination (always follow each "h1"/"h2" with cohesive paragraph blocks, never embed raw fixed-height HTML page wrappers or manual page breaks).
7. Validate that the JSON is 100% syntactically valid (proper double quotes, escaped newlines inside strings, no trailing commas) and write all report text in English.`
}
