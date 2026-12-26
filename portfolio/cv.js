// The CV as a page. The phone number is left out on purpose: this file is public.
export const CV = {
  en: {
    name: 'Fahad Al-Bassam', place: 'Dammam, Saudi Arabia', portfolio: 'Portfolio',
    summary: 'Final-year Computer Science student with an interest in finance. Strong at using AI tools to build faster, integrating APIs and services, and working well in teams. Freelancing and competing alongside university; seeking an internship or co-op of 8 weeks or more.',
    sections: [
      { title: 'Education', items: [{ title: 'Imam Abdulrahman Bin Faisal University', note: 'B.S. Computer Science, expected June 2027' }] },
      { title: 'Hackathons and competitions', items: [
        { title: 'FARQ Hackathon 2026, finalist, 7th of 170 teams', note: 'Team MegaByters, October 2026. UI/UX and user experience', points: ['Turned a manual scheduling process of about 2 weeks into under 5 minutes, with fewer conflicts and shorter gaps between classes.'] },
        { title: 'agentX 2026 AI Hackathon, finalist', note: 'Logistics & Ports track, October 2026. Infrastructure, synthetic data, testing, UI/UX and logo', points: ['A hybrid model flags faulty, lost or late shipments for AI agents to investigate. Recommendations go to human review or are resolved automatically under company regulations.', 'Resolved more than 500 cases in minutes with parallel agents, tested on real TGA Q2 shipment figures.'] },
      ] },
      { title: 'Projects', items: [
        { title: 'Selah, graduation project', note: 'Next.js, PostgreSQL, FastAPI, Docker. Our client is a Saudi consulting firm', points: ['An Arabic-first platform where the firm and its clients follow each recommendation: owner, deadline, evidence, review and sign-off.', 'Each role has its own workspace, and permissions are checked in the app and again in the database.', 'An AI assistant on a local model answers in Arabic and English and links to its sources.', 'My part: much of the infrastructure, the UI/UX, each user’s workflow and data security.'] },
        { title: 'JNBK.sa, full-stack developer', note: 'Next.js, MongoDB, Auth0, Socket.IO, Cloudflare', points: ['Integrated payment and shipping APIs from their documentation, then rebuilt the platform.', 'Built email workflows and one-time code verification, following practices based on the OWASP Top 10.'] },
        { title: 'CareerFinder.ai, university AI course', note: 'FastAPI, Next.js, machine learning', points: ['Ranks internships with a weighted score, on a dataset we built of Saudi companies, job descriptions and fields. We also trained a gradient boosting model to compare.'] },
      ] },
      { short: true, title: 'Technical skills', items: [
        { title: 'Languages', note: 'TypeScript, JavaScript, Python, Java, SQL, HTML/CSS' }, { title: 'Frameworks and libraries', note: 'Next.js, React, Node.js, Socket.IO, FastAPI' }, { title: 'Databases', note: 'PostgreSQL, MongoDB' },
        { title: 'Tools and platforms', note: 'Docker, Nginx, Linux, GitHub, GitLab, Cloudflare, Cursor, Codex, Claude, VS Code' }, { title: 'Testing', note: 'Playwright, ESLint, TypeScript type-checking' }, { title: 'Concepts', note: 'REST APIs, authentication, schema design, web security fundamentals' },
      ] },
      { title: 'Activities', items: [{ points: ['Led university course projects as team leader, organizing tasks and responsibilities.', 'Created study guides and explained technical concepts to classmates.'] }] },
      { short: true, title: 'Languages and certifications', items: [{ title: 'Languages', note: 'Arabic (native), English (professional working proficiency)' }, { title: 'Certifications', note: 'PCEP, Python Institute. Scrum Foundation, Certiprof. IELTS, C1' }] },
    ],
  },
  ar: {
    name: 'فهد البسام', place: 'الدمام، المملكة العربية السعودية', portfolio: 'معرض أعمالي',
    summary: 'طالب علوم حاسب في السنة الأخيرة، مهتم بالمجال المالي. أجيد استخدام أدوات الذكاء الاصطناعي لتسريع البناء، وربط الواجهات البرمجية والخدمات، والعمل ضمن فريق. أعمل لحسابي الخاص وأشارك في المنافسات إلى جانب الجامعة، وأبحث عن تدريب صيفي أو تعاوني لمدة 8 أسابيع أو أكثر.',
    sections: [
      { title: 'التعليم', items: [{ title: 'جامعة الإمام عبدالرحمن بن فيصل', note: 'بكالوريوس علوم الحاسب، التخرج المتوقع يونيو 2027' }] },
      { title: 'الهاكاثونات والمنافسات', items: [
        { title: 'هاكاثون فرق 2026، متأهل للنهائي، المركز 7 من 170 فريقًا', note: 'فريق MegaByters، أكتوبر 2026. تصميم الواجهة وتجربة المستخدم', points: ['حوّلنا عملية جدولة يدوية تستغرق أسبوعين تقريبًا إلى أقل من 5 دقائق، بتعارضات أقل وفراغات أقصر بين المحاضرات.'] },
        { title: 'هاكاثون agentX 2026 للذكاء الاصطناعي، متأهل للنهائي', note: 'مسار الخدمات اللوجستية والموانئ، أكتوبر 2026. البنية التحتية والبيانات الاصطناعية والاختبار وتصميم الواجهة والشعار', points: ['نموذج هجين يرصد الشحنات التالفة أو المفقودة أو المتأخرة ليحقق فيها وكلاء ذكاء اصطناعي، ثم تذهب التوصيات إلى مراجعة بشرية أو تُعالج تلقائيًا وفق أنظمة الشركة.', 'معالجة أكثر من 500 حالة خلال دقائق بوكلاء يعملون بالتوازي، والاختبار على أرقام هيئة النقل للربع الثاني.'] },
      ] },
      { title: 'المشاريع', items: [
        { title: 'صلة، مشروع التخرج', note: 'Next.js وPostgreSQL وFastAPI وDocker. العميل شركة استشارات سعودية', points: ['منصة عربية أولًا، تتابع فيها الشركة وعملاؤها كل توصية: المسؤول والموعد والإثبات والمراجعة والاعتماد.', 'لكل دور مساحة عمل خاصة، وتُفحص الصلاحيات في التطبيق ثم في قاعدة البيانات.', 'مساعد ذكاء اصطناعي بنموذج محلي، يجيب بالعربية والإنجليزية ويربط إجاباته بمصادرها.', 'دوري: جزء كبير من البنية التحتية، وتصميم الواجهة، وسير عمل كل مستخدم، وأمان البيانات.'] },
        { title: 'JNBK.sa، مطور Full-Stack', note: 'Next.js وMongoDB وAuth0 وSocket.IO وCloudflare', points: ['ربط بوابة الدفع وواجهات الشحن اعتمادًا على وثائقها، ثم إعادة بناء المنصة.', 'بناء رسائل البريد والتحقق برمز لمرة واحدة، وفق ممارسات مبنية على OWASP Top 10.'] },
        { title: 'CareerFinder.ai، مقرر الذكاء الاصطناعي', note: 'FastAPI وNext.js وتعلم الآلة', points: ['ترتيب فرص التدريب بدرجة موزونة، على بيانات جمعناها عن الشركات السعودية والوظائف والتخصصات، مع تدريب نموذج Gradient Boosting للمقارنة.'] },
      ] },
      { short: true, title: 'المهارات التقنية', items: [
        { title: 'اللغات', note: 'TypeScript وJavaScript وPython وJava وSQL وHTML/CSS' }, { title: 'الأطر والمكتبات', note: 'Next.js وReact وNode.js وSocket.IO وFastAPI' }, { title: 'قواعد البيانات', note: 'PostgreSQL وMongoDB' },
        { title: 'الأدوات والمنصات', note: 'Docker وNginx وLinux وGitHub وGitLab وCloudflare وVS Code وCursor وClaude' }, { title: 'الاختبار', note: 'Playwright وESLint وفحص الأنواع في TypeScript' }, { title: 'المفاهيم', note: 'واجهات REST، والمصادقة، وتصميم قواعد البيانات، وأساسيات أمن الويب' },
      ] },
      { title: 'الأنشطة', items: [{ points: ['قيادة فرق في مشاريع المقررات الجامعية وتنظيم المهام والمسؤوليات.', 'إعداد ملخصات دراسية وشرح المفاهيم التقنية للزملاء.'] }] },
      { short: true, title: 'اللغات والشهادات', items: [{ title: 'اللغات', note: 'العربية (اللغة الأم)، الإنجليزية (إجادة مهنية)' }, { title: 'الشهادات', note: 'PCEP من Python Institute، وأساسيات سكرم من Certiprof، وآيلتس بمستوى C1' }] },
    ],
  },
}
