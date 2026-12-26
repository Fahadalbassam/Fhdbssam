import { gh, pic } from './shared.js'
const now = (name, ar) => pic('mockhub-new-' + name + (ar ? '' : '-en'))
const old = name => pic('mockhub-old-' + name)
const scene = (id, caption) => [`/art/files/scene-${id}.jpg`, caption, `/scenes/${id}.svg`]
export default {
  id: 'mockhub', links: [['mockhub.space', 'https://mockhub.space'], ['GitHub', gh('mockhub-site')]],
  en: {
    title: 'MockHub', tag: 'A jobs site, before and after',
    lead: 'I took a real jobs site, checked what was wrong with it, then designed and built a new version for computer and phone, in Arabic and English.',
    sections: [
      { compare: { before: old('desk'), after: now('desk'), labels: ['Before', 'After'], ask: 'Show more of the new or the old page', alts: ['Old home page: white and blue text on dark blue, with an empty video box', 'New home page: a drawn city, one headline and two buttons'] }, note: 'Drag the handle to compare.' },
      { title: 'The phone version was designed for a phone', text: 'The old one was the computer page made narrow. The new one has its own layout, with the main pages in a bar at the bottom.', phones: true, pics: [[old('phone'), 'Before: home'], [now('phone'), 'After: home'], [now('phone-jobs'), 'After: job list'], [now('phone-market'), 'After: salaries']] },
      { title: 'What was wrong, and what I did', table: { head: ['', 'Before', 'After'], rows: [
        ['Hard to read', 'Small blue text on dark blue. Its contrast was about 2.4 to 1, and 4.5 to 1 is the usual minimum.', 'Dark text on a light page. Colour is kept for things that need it.'],
        ['Looked like a template', 'Glowing boxes, small badges and the same icons as everyone else.', 'A drawn city made for this site. Each building is one part of the service.'],
        ['No clear first step', 'A badge, two buttons, six search tags, a video and a chat button, all on the first screen.', 'One message and two buttons: start your profile, or register your university.'],
        ['Squeezed on phones', 'The campaigns page slid sideways, and the home page jumped by itself.', 'A layout made for phones, with a menu you can reach with your thumb.'],
        ['Small things were broken', 'The job count showed “NaN”, and refreshing the jobs page gave a blank “Not Found”.', 'The count works, and any page opens from its own link.'],
      ] } },
      { title: 'Faster on phones, and easier to read', nums: [['91', 'speed score out of 100, from 56'], ['100', 'accessibility score out of 100, from 88']], note: 'Google Lighthouse, home page on a phone, December 2026. The two were tested on different setups, so it is a rough comparison.' },
      { title: 'Arabic and English, each in its own direction', text: 'Filters, prices and menus change sides with the language.', pics: [[now('jobs-desk'), 'English job list'], [now('jobs-desk', true), 'Arabic job list']] },
      { title: 'Then it grew into five sites', text: 'A main site, jobs, a career card, a startup incubator and an admin panel. One app runs all five, so they share the same design and one account.', points: ['You can look around and try things first. It only asks you to sign in when you save or send something, then finishes what you were doing.', 'Four calm colours, and a drawn scene for each site. In the jobs city, press a cloud and it rains.', 'The city only loads when you scroll near it, and scenes pause when they are off the screen, so the pages stay light.'], pics: [scene('city', 'The jobs city'), scene('towers', 'The towers'), scene('office', 'The office'), scene('stand', 'The stand that reads the career card')] },
      { title: 'What is real and what is not', text: 'I made this on my own. MockHub is a stand-in name, and the jobs and figures are made up. Accounts are saved in your own browser, and no payment goes anywhere.', note: 'The old site’s name is blurred in the pictures, and its video had not loaded.' },
      { title: 'Built with', text: 'Next.js, React, TypeScript, Tailwind CSS, shadcn/ui and Motion.' },
    ],
  },
  ar: {
    title: 'MockHub', tag: 'موقع وظائف، قبل وبعد',
    lead: 'أخذت موقع وظائف حقيقيًا وراجعت مشاكله، ثم صممت وبنيت نسخة جديدة منه للكمبيوتر والجوال، بالعربية والإنجليزية.',
    sections: [
      { compare: { before: old('desk'), after: now('desk', true), labels: ['قبل', 'بعد'], ask: 'اعرض أكثر من الصفحة الجديدة أو القديمة', alts: ['الصفحة القديمة: نص أبيض وأزرق على خلفية كحلية ومربع فيديو فارغ', 'الصفحة الجديدة: مدينة مرسومة وعنوان واحد وزران'] }, note: 'اسحب المقبض للمقارنة.' },
      { title: 'نسخة الجوال مصممة للجوال', text: 'القديمة كانت صفحة الكمبيوتر نفسها لكن أضيق. للجديدة ترتيبها الخاص، والصفحات الرئيسية في شريط أسفل الشاشة.', phones: true, pics: [[old('phone'), 'قبل: الرئيسية'], [now('phone', true), 'بعد: الرئيسية'], [now('phone-jobs', true), 'بعد: قائمة الوظائف'], [now('phone-market', true), 'بعد: الرواتب']] },
      { title: 'ما الخطأ، وماذا فعلت', table: { head: ['', 'قبل', 'بعد'], rows: [
        ['صعب القراءة', 'نص أزرق صغير على خلفية كحلية. كان التباين نحو 2.4 إلى 1، والحد الأدنى المعتاد 4.5 إلى 1.', 'نص غامق على صفحة فاتحة، واللون فقط لما يحتاجه.'],
        ['يشبه القوالب الجاهزة', 'مربعات مضيئة وشارات صغيرة والأيقونات الموجودة في كل مكان.', 'مدينة مرسومة لهذا الموقع، وكل مبنى فيها جزء من الخدمة.'],
        ['الخطوة الأولى غير واضحة', 'شارة وزران وستة وسوم بحث وفيديو وزر محادثة، كلها في الشاشة الأولى.', 'رسالة واحدة وزران: ابدأ ملفك، أو سجّل جامعتك.'],
        ['مضغوط على الجوال', 'صفحة الحملات تتحرك جانبيًا، والرئيسية تقفز وحدها.', 'ترتيب صُمم للجوال، وقائمة تصل إليها بإبهامك.'],
        ['أشياء صغيرة معطلة', 'عدد الوظائف يظهر «NaN»، وتحديث صفحة الوظائف يعطي صفحة فارغة مكتوبًا فيها «Not Found».', 'العدد يظهر صحيحًا، وكل صفحة تفتح من رابطها.'],
      ] } },
      { title: 'أسرع على الجوال، وأسهل في القراءة', nums: [['91', 'درجة السرعة من 100، وكانت 56'], ['100', 'درجة سهولة الوصول من 100، وكانت 88']], note: 'اختبار Google Lighthouse للصفحة الرئيسية على الجوال، ديسمبر 2026. طريقة فحص الموقعين مختلفة، فالمقارنة تقريبية.' },
      { title: 'عربي وإنجليزي، وكل لغة باتجاهها', text: 'تتغير جهة التصفية والأسعار والقوائم مع اللغة.', pics: [[now('jobs-desk', true), 'قائمة الوظائف بالعربية'], [now('jobs-desk'), 'قائمة الوظائف بالإنجليزية']] },
      { title: 'ثم كبر إلى خمسة مواقع', text: 'موقع رئيسي، والوظائف، وبطاقة مهنية، وحاضنة للشركات الناشئة، ولوحة إدارة. تطبيق واحد يشغّلها كلها، فتشترك في التصميم وفي حساب واحد.', points: ['تتصفح وتجرّب أولًا. لا يطلب منك تسجيل الدخول إلا عند الحفظ أو الإرسال، ثم يكمل ما كنت تفعله.', 'أربعة ألوان هادئة، ومشهد مرسوم لكل موقع. في مدينة الوظائف اضغط على غيمة فتمطر.', 'لا تُحمّل المدينة إلا عندما تقترب منها، وتتوقف المشاهد إذا خرجت من الشاشة، فتبقى الصفحات خفيفة.'], pics: [scene('city', 'مدينة الوظائف'), scene('towers', 'الأبراج'), scene('office', 'المكتب'), scene('stand', 'الحامل الذي يقرأ البطاقة')] },
      { title: 'ما الحقيقي وما التجريبي', text: 'صممته من نفسي. MockHub اسم بديل، والوظائف والأرقام غير حقيقية. الحسابات محفوظة في متصفحك، ولا توجد مدفوعات فعلية.', note: 'اسم الموقع القديم مموّه في الصور، ولم يكن الفيديو قد حُمّل.' },
      { title: 'التقنيات', text: 'Next.js وReact وTypeScript وTailwind CSS وshadcn/ui وMotion.' },
    ],
  },
}
