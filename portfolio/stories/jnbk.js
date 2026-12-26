import { gh } from './shared.js'
const shot = name => `/art/files/jnbk-${name}.jpg`
export default {
  id: 'jnbk-sa', links: [['GitHub', gh('jnbk-marketplace')]],
  en: {
    title: 'JNBK.sa', tag: 'A marketplace I built alone',
    lead: 'A Saudi marketplace for products and services, in Arabic and English. I designed it, built it and hosted it by myself.',
    picture: [shot('home'), 'The homepage in dark mode'],
    sections: [
      { title: 'The idea', text: 'I wanted an alternative to Haraj where you could pay and ship without leaving the site. Sellers list their products or services, and buyers message them right there.' },
      { title: 'How it went', text: 'The first version connected payments and shipping. Then I rebuilt the whole platform from scratch, with everything I had learned.', points: ['Buyers can browse, search and filter in both languages, in light or dark mode.', 'People who sell services set up packages, each with its own price and contents.', 'Messages between buyers and sellers arrive live, using Socket.IO.'], pics: [[shot('listings'), 'Products on the homepage'], [shot('services'), 'Services and their providers'], [shot('service-packages'), 'A seller setting up service packages']] },
      { title: 'What I connected', text: 'A marketplace leans on many other companies. I read each one’s documentation and connected it myself.', cards: [
        ['Payments', 'Neoleap, the payment gateway from Al Rajhi Bank, in the first version.'],
        ['Shipping', 'OTO and SMSA, in the first version.'],
        ['Phone check', 'Authentica sends the one-time code that proves a phone number is yours.'],
        ['Sign-in', 'Auth0, with an extra check before sensitive changes.'],
        ['Email', 'Resend sends the messages the site needs to send.'],
        ['Edge and files', 'Cloudflare handles the domain and its firewall (WAF), and R2 stores the files.'],
      ] },
      { title: 'My own server', text: 'I built a Linux server at home and ran the site on it with Docker Compose, so every part starts the same way each time.' },
      { title: 'Keeping it safe', text: 'A marketplace holds people’s personal details, so I followed OWASP’s guidance from the start.', points: ['Bank details are encrypted, and private data stays out of the logs.', 'Forms are protected against forged requests, and repeated attempts are limited.', 'Every REST API checks what it receives and who is asking, not only the page.', 'I tested the pages with Google’s browser tools as I built them.'] },
      { title: 'Where it stopped', text: 'I stopped before launch, because the bank contract cost too much for a student project. Everything in the pictures is made up.' },
      { title: 'Built with', text: 'Next.js, React, TypeScript, MongoDB, Auth0, Socket.IO, Tailwind CSS, Docker and Cloudflare.' },
    ],
  },
  ar: {
    title: 'JNBK.sa', tag: 'سوق إلكتروني بنيته وحدي',
    lead: 'سوق سعودي للمنتجات والخدمات بالعربية والإنجليزية. صممته وبرمجته واستضفته بنفسي.',
    picture: [shot('home'), 'الصفحة الرئيسية بالمظهر الداكن'],
    sections: [
      { title: 'الفكرة', text: 'أردت بديلًا لحراج تدفع فيه وتشحن دون أن تخرج من الموقع. يعرض البائع منتجاته أو خدماته، ويراسله المشتري من المكان نفسه.' },
      { title: 'كيف سار العمل', text: 'ربطت النسخة الأولى بالدفع والشحن، ثم أعدت بناء المنصة كاملة من الصفر بكل ما تعلمته.', points: ['يتصفح المشتري ويبحث ويرشّح النتائج باللغتين، بالمظهر الفاتح أو الداكن.', 'يجهّز مقدم الخدمة باقات، لكل باقة سعرها ومحتواها.', 'تصل الرسائل بين البائع والمشتري مباشرة باستخدام Socket.IO.'], pics: [[shot('listings'), 'منتجات في الصفحة الرئيسية'], [shot('services'), 'الخدمات ومقدموها'], [shot('service-packages'), 'بائع يجهّز باقات خدمته']] },
      { title: 'ما الذي ربطته', text: 'يعتمد السوق على شركات كثيرة. قرأت وثائق كل شركة وربطتها بنفسي.', cards: [
        ['الدفع', 'نيوليب، بوابة الدفع من مصرف الراجحي، في النسخة الأولى.'],
        ['الشحن', 'OTO وSMSA، في النسخة الأولى.'],
        ['التحقق من الجوال', 'ترسل Authentica رمزًا لمرة واحدة يثبت أن الرقم لك.'],
        ['تسجيل الدخول', 'Auth0، مع تحقق إضافي قبل التغييرات الحساسة.'],
        ['البريد', 'يرسل Resend الرسائل التي يحتاجها الموقع.'],
        ['الحماية والملفات', 'تدير Cloudflare النطاق وجدار الحماية (WAF)، وتُحفظ الملفات في R2.'],
      ] },
      { title: 'خادمي الخاص', text: 'بنيت خادم Linux في البيت وشغّلت الموقع عليه باستخدام Docker Compose، فيبدأ كل جزء بالطريقة نفسها كل مرة.' },
      { title: 'الحماية', text: 'السوق يحفظ بيانات الناس، لذلك اتبعت إرشادات OWASP من البداية.', points: ['بيانات البنك مشفّرة، والبيانات الخاصة لا تظهر في السجلات.', 'النماذج محمية من الطلبات المزوّرة، والمحاولات المتكررة لها حد.', 'كل واجهة REST API تتحقق مما يصلها ومن صاحب الطلب، وليس الصفحة فقط.', 'اختبرت الصفحات بأدوات متصفح Google أثناء البناء.'] },
      { title: 'أين توقف', text: 'توقفت قبل الإطلاق، لأن تكلفة العقد مع البنك كانت عالية على مشروع طالب. كل ما في الصور غير حقيقي.' },
      { title: 'التقنيات', text: 'Next.js وReact وTypeScript وMongoDB وAuth0 وSocket.IO وTailwind CSS وDocker وCloudflare.' },
    ],
  },
}
