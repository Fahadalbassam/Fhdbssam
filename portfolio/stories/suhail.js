import { pic } from './shared.js'
const s = name => pic('suhail-' + name)
export default {
  id: 'suhail', links: [],
  en: {
    title: 'Suhail', tag: 'An AI investigator for stuck shipments',
    lead: 'When a parcel stops moving, someone has to find out why. Suhail looks into it before the customer complains, and suggests a safe next step.',
    facts: [['Where', 'agentX 2026, finalist in the Logistics & Ports track'], ['My part', 'Infrastructure, synthetic data, testing, UI/UX and the logo'], ['Data', 'All made up for the hackathon']],
    picture: [s('hero-case-workspace'), 'One case: the steps on top, the route and the linked records below'],
    sections: [
      { title: 'The problem', text: 'Is the parcel lost, late, or just not recorded? To answer, someone opens several systems and pieces together scans, handovers and vehicle locations by hand. And the clues can fool you.', points: ['A missing scan does not mean the parcel is lost.', 'A driver being assigned a parcel does not mean they have it.', 'A van’s location shows where the van is, not the parcel.'], nums: [['Under 1 min', 'instead of up to 5 working days'], ['~46 sec', 'for one agent to finish a case'], ['4 agents', 'investigate in parallel']] },
      { title: 'How it works', text: 'AI is only used where judgement is needed. Everything else is plain rules.', steps: [['Detect', '15 rules spot a shipment going wrong'], ['Investigate', 'an agent reads the linked records'], ['Review', 'a second check of what it found'], ['Decide', 'rules say if it may act, or a person must'], ['Verify', 'closed only when new evidence arrives']], pics: [[s('operations-dashboard'), 'Shipments that need attention'], [s('investigation-running'), 'An investigation in progress']] },
      { title: 'The person stays in charge', text: 'Low-risk steps, such as asking for a new scan, can run on their own. A person decides the rest.', points: ['The agent suggests, and the code decides what it is allowed to do.', 'Every fact it uses must come from a record it really read, or the finding is rejected.', 'If the model fails or runs out of time, the case goes to a person with everything found so far.'], pics: [[s('work-order-decision-view'), 'What happened, what to do next and who is responsible'], [s('canopus-assistant'), 'The assistant answers from that case’s own records']] },
      { title: 'Four at once', text: 'Up to four agents work side by side. Each case belongs to one agent only, so nothing is done twice.', pics: [[s('four-parallel-workers'), 'Four agents working, on the left'], [s('awaiting-verification'), 'A case waiting for new evidence before it can close']] },
      { title: 'What we learned', points: ['Check your own test first. An early version did well because the answer was hidden in what it was given. We threw that result away and measured again.', 'Finishing an investigation is not the same as solving the problem, so the screens keep the two apart.'], note: 'Every shipment, place and person in the pictures is made up.' },
      { title: 'Built with', text: 'GPT-OSS 120B, LangGraph, Neo4j, FastAPI, React and TypeScript, in English and Arabic.' },
    ],
  },
  ar: {
    title: 'سهيل', tag: 'محقق ذكي للشحنات المتعثرة',
    lead: 'عندما تتوقف شحنة، يجب أن يعرف أحد السبب. يبحث سهيل فيه قبل أن يشتكي العميل، ويقترح خطوة تالية آمنة.',
    facts: [['أين', 'agentX 2026، متأهل للنهائي في مسار الخدمات اللوجستية والموانئ'], ['دوري', 'البنية التحتية والبيانات الاصطناعية والاختبار وتصميم الواجهات والشعار'], ['البيانات', 'كلها غير حقيقية، أُعدّت للهاكاثون']],
    picture: [s('hero-case-workspace'), 'حالة واحدة: الخطوات في الأعلى، والمسار والسجلات المرتبطة في الأسفل'],
    sections: [
      { title: 'المشكلة', text: 'هل الشحنة مفقودة، أم متأخرة، أم لم تُسجل فقط؟ للإجابة يفتح الموظف عدة أنظمة ويجمع عمليات المسح والتسليم ومواقع المركبات يدويًا. وقد تخدعك الأدلة.', points: ['غياب المسح لا يعني أن الشحنة مفقودة.', 'إسناد الشحنة إلى سائق لا يعني أنها معه.', 'موقع المركبة يدل على المركبة، لا على الشحنة.'], nums: [['أقل من دقيقة', 'بدلًا من 5 أيام عمل كحد أقصى'], ['46 ثانية تقريبًا', 'لينهي وكيل واحد حالة'], ['4 وكلاء', 'يحققون في وقت واحد']] },
      { title: 'كيف يعمل', text: 'نستخدم الذكاء الاصطناعي فقط حيث نحتاج إلى حكم. الباقي قواعد بسيطة.', steps: [['رصد', '15 قاعدة تلاحظ الشحنة التي تتعثر'], ['تحقيق', 'يقرأ وكيل السجلات المرتبطة'], ['مراجعة', 'فحص ثانٍ لما وجده'], ['قرار', 'تحدد القواعد إن كان يتصرف أو يلزم شخص'], ['تأكد', 'لا تُغلق إلا بدليل جديد']], pics: [[s('operations-dashboard'), 'الشحنات التي تحتاج إلى انتباه'], [s('investigation-running'), 'تحقيق جارٍ']] },
      { title: 'القرار يبقى للإنسان', text: 'الخطوات قليلة المخاطر، مثل طلب مسح جديد، يمكن أن تعمل وحدها. والباقي يقرره شخص.', points: ['يقترح الوكيل، والكود يحدد ما يُسمح له بفعله.', 'كل معلومة يستخدمها يجب أن تأتي من سجل قرأه فعلًا، وإلا رُفضت النتيجة.', 'إذا تعطل النموذج أو انتهى وقته، تذهب الحالة إلى شخص مع كل ما وُجد.'], pics: [[s('work-order-decision-view'), 'ماذا حدث، وما الخطوة التالية، ومن المسؤول'], [s('canopus-assistant'), 'يجيب المساعد من سجلات الحالة نفسها']] },
      { title: 'أربعة في وقت واحد', text: 'يعمل حتى أربعة وكلاء معًا. كل حالة لوكيل واحد فقط، فلا يتكرر أي عمل.', pics: [[s('four-parallel-workers'), 'أربعة وكلاء يعملون، إلى اليسار'], [s('awaiting-verification'), 'حالة تنتظر دليلًا جديدًا قبل إغلاقها']] },
      { title: 'ما تعلمناه', points: ['افحص اختبارك أولًا. نجحت نسخة مبكرة لأن الإجابة كانت مخفية فيما أُعطيت. تركنا تلك النتيجة وقسنا من جديد.', 'إنهاء التحقيق لا يعني حل المشكلة، لذلك تفصل الشاشات بينهما.'], note: 'كل الشحنات والأماكن والأشخاص في الصور غير حقيقية.' },
      { title: 'التقنيات', text: 'GPT-OSS 120B وLangGraph وNeo4j وFastAPI وReact وTypeScript، بالعربية والإنجليزية.' },
    ],
  },
}
