// PROTOTYPE. The CV as a page. The phone number and email are left out on purpose: this file is public.
export const CV = {
  en: {
    name: 'Fahad Al-Bassam', place: 'Dammam, Saudi Arabia',
    summary: 'Final-year Computer Science student with an interest in finance. Strong at using AI tools to build faster, integrating APIs and services, and working well in teams. Freelancing and competing alongside university; seeking an internship or co-op of 8 weeks or more.',
    sections: [
      { title: 'Education', items: [{ title: 'Imam Abdulrahman Bin Faisal University', note: 'B.S. Computer Science, expected June 2027' }] },
      { title: 'Hackathons and competitions', items: [
        { title: 'FARQ Hackathon 2026, finalist, 7th of 170 teams', note: 'Team MegaByters, October 2026. UI/UX and user experience', points: ['Turned a manual scheduling process of about 2 weeks into under 5 minutes, with fewer conflicts and shorter gaps between classes.'] },
        { title: 'agentX 2026 AI Hackathon, finalist', note: 'Logistics & Ports track, October 2026. Infrastructure, synthetic data, testing, UI/UX and logo', points: ['A hybrid model flags faulty, lost or late shipments for AI agents to investigate. Recommendations go to human review or are resolved automatically under company regulations.', 'Resolved more than 500 cases in minutes with parallel agents, tested on real TGA Q2 shipment figures.'] },
      ] },
      { title: 'Projects', items: [
        { title: 'JNBK.sa, full-stack developer', note: 'Next.js, Auth.js, Resend, Cloudflare', points: ['Integrated payment gateway and shipping APIs, working with the providers’ IT support teams.', 'Built email workflows and one-time code verification, following practices based on the OWASP Top 10.'] },
        { title: 'CareerFinder.ai, university AI course', note: 'FastAPI, Next.js, machine learning', points: ['Trained a supervised model (TF-IDF text features and logistic regression) on a dataset we built of Saudi companies, job descriptions and fields.'] },
      ] },
      { short: true, title: 'Technical skills', items: [
        { title: 'Languages', note: 'TypeScript, JavaScript, NoSQL, HTML/CSS' }, { title: 'Frameworks and libraries', note: 'Next.js, React, Node.js, Socket.IO, FastAPI' }, { title: 'Databases', note: 'MongoDB' },
        { title: 'Tools and platforms', note: 'Docker, Nginx, Linux, GitHub, GitLab CI/CD, Cloudflare, Cursor, Codex, Claude, VS Code' }, { title: 'Testing', note: 'Playwright, ESLint, TypeScript type-checking' }, { title: 'Concepts', note: 'REST APIs, authentication, schema design, web security fundamentals' },
      ] },
      { title: 'Activities', items: [{ points: ['Led university course projects as team leader, organizing tasks and responsibilities.', 'Created study guides and explained technical concepts to classmates.'] }] },
      { title: 'Languages', items: [{ note: 'Arabic (native), English (professional working proficiency)' }] },
      { title: 'Certifications', items: [{ note: 'PCEP, Python Institute. Scrum Foundation, Certiprof. IELTS, C1' }] },
    ],
  },
  ar: {
    name: 'فهد البسام', place: 'الدمام، المملكة العربية السعودية',
    summary: 'طالب علوم حاسب في السنة الأخيرة، مهتم بالمالية. أجيد استخدام أدوات الذكاء الاصطناعي لتسريع البناء، وربط الواجهات البرمجية والخدمات، والعمل ضمن فريق. أعمل عملًا حرًا وأشارك في المنافسات إلى جانب الجامعة، وأبحث عن تدريب صيفي أو تعاوني لمدة 8 أسابيع أو أكثر.',
    sections: [
      { title: 'التعليم', items: [{ title: 'جامعة الإمام عبدالرحمن بن فيصل', note: 'بكالوريوس علوم الحاسب، التخرج المتوقع يونيو 2027' }] },
      { title: 'الهاكاثونات والمنافسات', items: [
        { title: 'هاكاثون فرق 2026، متأهل للنهائي، المركز 7 من 170 فريقًا', note: 'فريق MegaByters، أكتوبر 2026. تصميم الواجهة وتجربة المستخدم', points: ['حوّلنا عملية جدولة يدوية تستغرق أسبوعين تقريبًا إلى أقل من 5 دقائق، بتعارضات أقل وفراغات أقصر بين المحاضرات.'] },
        { title: 'هاكاثون agentX 2026 للذكاء الاصطناعي، متأهل للنهائي', note: 'مسار الخدمات اللوجستية والموانئ، أكتوبر 2026. البنية التحتية والبيانات الاصطناعية والاختبار وتصميم الواجهة والشعار', points: ['نموذج هجين يرصد الشحنات التالفة أو المفقودة أو المتأخرة ليحقق فيها وكلاء ذكاء اصطناعي، ثم تذهب التوصيات إلى مراجعة بشرية أو تُعالج تلقائيًا وفق أنظمة الشركة.', 'معالجة أكثر من 500 حالة خلال دقائق بوكلاء يعملون بالتوازي، مع الاختبار على أرقام شحن حقيقية من الهيئة العامة للنقل للربع الثاني.'] },
      ] },
      { title: 'المشاريع', items: [
        { title: 'JNBK.sa، مطور متكامل', note: 'Next.js وAuth.js وResend وCloudflare', points: ['ربط بوابة الدفع وواجهات الشحن، بالعمل مع فرق الدعم التقني لدى المزودين.', 'بناء رسائل البريد والتحقق برمز لمرة واحدة، وفق ممارسات مبنية على OWASP Top 10.'] },
        { title: 'CareerFinder.ai، مقرر الذكاء الاصطناعي', note: 'FastAPI وNext.js وتعلم الآلة', points: ['تدريب نموذج خاضع للإشراف (خصائص نصية TF-IDF وانحدار لوجستي) على بيانات جمعناها عن الشركات السعودية والأوصاف الوظيفية والتخصصات.'] },
      ] },
      { short: true, title: 'المهارات التقنية', items: [
        { title: 'اللغات', note: 'TypeScript وJavaScript وNoSQL وHTML/CSS' }, { title: 'الأطر والمكتبات', note: 'Next.js وReact وNode.js وSocket.IO وFastAPI' }, { title: 'قواعد البيانات', note: 'MongoDB' },
        { title: 'الأدوات والمنصات', note: 'Docker وNginx وLinux وGitHub وGitLab CI/CD وCloudflare وCursor وCodex وClaude وVS Code' }, { title: 'الاختبار', note: 'Playwright وESLint وفحص الأنواع في TypeScript' }, { title: 'المفاهيم', note: 'واجهات REST، والمصادقة، وتصميم قواعد البيانات، وأساسيات أمن الويب' },
      ] },
      { title: 'الأنشطة', items: [{ points: ['قيادة فرق في مشاريع المقررات الجامعية وتنظيم المهام والمسؤوليات.', 'إعداد ملخصات دراسية وشرح المفاهيم التقنية للزملاء.'] }] },
      { title: 'اللغات', items: [{ note: 'العربية (اللغة الأم)، الإنجليزية (إجادة مهنية)' }] },
      { title: 'الشهادات', items: [{ note: 'PCEP من Python Institute، وأساسيات سكرم من Certiprof، وآيلتس بمستوى C1' }] },
    ],
  },
}
