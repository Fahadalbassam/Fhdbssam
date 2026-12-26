import { gh } from './shared.js'
const shot = name => `/art/files/${name}.jpg`
export default {
  id: 'this-portfolio', links: [['GitHub', gh('Fhdbssam')]],
  en: {
    title: 'This portfolio', tag: 'The site you are on, and my room',
    lead: 'Two sites in Arabic and English: this one, and the room I grew up in, rebuilt in 3D.',
    picture: [shot('portfolio-cover-bag'), 'The bag it opens with'],
    sections: [
      { title: 'The idea', text: 'I wanted a white, simple site that was not boring. So everything sits in folders on one page, and when you open one, the rest moves out of the way.' },
      { title: 'The bag', text: 'The site opens with a messenger bag. Press it, and everything I have made falls out. I made it in Blender.', points: ['I animated the fall there too: the bag lands on its back, the flap opens and the strap drops to the side.', 'I saved the fall as a set of ready pictures, so your device only plays them and does not have to draw it in 3D.', 'The folders and papers are part of the page itself. They come out from behind the front of the bag, land on the ground, then lift to their places as the bag is pulled away.', 'The order is what makes it feel real: the bag lands, the strap drops, and only then does anything come out.'] },
      { title: 'How the folders move', text: 'Nothing here is a new page. Every folder, file and paper has a place, and opening something only gives each one a new place to go to.', points: ['The movement is a spring, so things slow down softly instead of stopping dead.', 'You can drag anything around. Changing the size of the window puts it all back in order.', 'The folders try every number of columns and keep the one that makes them largest, on any screen.', 'What is open is written in the address, so the Back button and shared links work.'] },
      { title: 'The room', text: 'I started with plain grey boxes, just to see if moving around felt good. It did, so I kept going. It is built in code, and you can use what is in it: open the PC, turn on the TV, pick up a medal or play a record. Each thing has its own camera position, so nobody gets lost walking around.', pics: [[shot('room-3d'), 'The room'], [shot('room-tv-corner'), 'The TV corner']] },
      { title: 'What broke, and how I fixed it', table: { head: ['', 'The problem', 'The fix'], rows: [
        ['The strap', 'It stayed standing while the bag fell, and the bag went right through it.', 'I made it part of the fall, so it drops to the left with everything else.'],
        ['The folders', 'They flew through the bag instead of coming out of it.', 'They start behind its front, clear the opening, and land before they lift.'],
        ['The opening', 'It was choppy, because everything was prepared in the moment you pressed.', 'Everything is drawn while the bag is still standing, so the press has nothing left to prepare.'],
      ] } },
      { title: 'Keeping it smooth', points: ['The room only redraws when something moves.', 'If a device is struggling, the quality drops a little instead of the speed.', 'In Arabic the whole page flips, not just the words.'] },
      { title: 'Built with', text: 'HTML, CSS and JavaScript without a framework, Three.js and GSAP for the room, Blender for the bag, and Cloudflare Pages to host it.' },
    ],
  },
  ar: {
    title: 'هذا الموقع', tag: 'الموقع الذي تتصفحه، وغرفتي',
    lead: 'موقعان بالعربية والإنجليزية: هذا الموقع، والغرفة التي كبرت فيها بعد أن أعدت بناءها بشكل ثلاثي الأبعاد.',
    picture: [shot('portfolio-cover-bag'), 'الحقيبة التي يفتتح بها الموقع'],
    sections: [
      { title: 'الفكرة', text: 'أردت موقعًا أبيض وبسيطًا لكن غير ممل. لذلك وضعت كل شيء في مجلدات على صفحة واحدة، وعندما تفتح مجلدًا يبتعد الباقي.' },
      { title: 'الحقيبة', text: 'يفتتح الموقع بحقيبة كتف. اضغط عليها فيقع منها كل ما صنعته. صممتها في Blender.', points: ['حرّكت السقوط فيه أيضًا: تقع الحقيبة على ظهرها، وينفتح غطاؤها، ويسقط الحزام إلى جانبها.', 'حفظت السقوط كصور جاهزة، فجهازك يعرضها فقط ولا يضطر إلى رسمها بشكل ثلاثي الأبعاد.', 'المجلدات والأوراق جزء من الصفحة نفسها. تخرج من خلف واجهة الحقيبة، وتقع على الأرض، ثم ترتفع إلى أماكنها بينما تُسحب الحقيبة.', 'الترتيب هو ما يجعلها تبدو حقيقية: تقع الحقيبة، ثم يسقط الحزام، وبعدها فقط يخرج ما فيها.'] },
      { title: 'كيف تتحرك المجلدات', text: 'لا توجد صفحات جديدة هنا. لكل مجلد وملف وورقة مكان، وعندما تفتح شيئًا يحصل كل واحد على مكان جديد يذهب إليه.', points: ['الحركة تشبه النابض، فتبطئ الأشياء بنعومة بدل أن تتوقف فجأة.', 'يمكنك سحب أي شيء. وعندما يتغير حجم النافذة يعود كل شيء إلى ترتيبه.', 'تجرّب المجلدات كل عدد من الأعمدة وتختار ما يجعلها أكبر، على أي شاشة.', 'ما هو مفتوح مكتوب في العنوان، فيعمل زر الرجوع والروابط المرسلة.'] },
      { title: 'الغرفة', text: 'بدأت بصناديق رمادية فقط، لأعرف إن كان التنقل فيها ممتعًا. كان كذلك، فأكملت. الغرفة مبنية بالكود، ويمكنك استخدام ما فيها: افتح الكمبيوتر، أو شغّل التلفزيون، أو أمسك ميدالية، أو شغّل أسطوانة. لكل شيء موضع خاص للكاميرا، فلا يضيع أحد وهو يتجول.', pics: [[shot('room-3d'), 'الغرفة'], [shot('room-tv-corner'), 'ركن التلفزيون']] },
      { title: 'ما تعطّل، وكيف أصلحته', table: { head: ['', 'المشكلة', 'الحل'], rows: [
        ['الحزام', 'كان يبقى واقفًا والحقيبة تسقط، فتمر من خلاله.', 'صار جزءًا من السقوط، فيقع إلى اليسار مع البقية.'],
        ['المجلدات', 'كانت تطير عبر الحقيبة بدل أن تخرج منها.', 'تبدأ خلف واجهتها، وتخرج من الفتحة، وتقع قبل أن ترتفع.'],
        ['الافتتاح', 'كان متقطعًا، لأن كل شيء يُجهّز لحظة الضغط.', 'يُرسم كل شيء والحقيبة واقفة، فلا يبقى ما يُجهّز عند الضغط.'],
      ] } },
      { title: 'لتبقى سلسة', points: ['لا يعاد رسم الغرفة إلا عندما يتحرك شيء.', 'إذا تعب الجهاز تنخفض الجودة قليلًا بدل السرعة.', 'بالعربية تنعكس الصفحة كاملة، لا الكلمات فقط.'] },
      { title: 'التقنيات', text: 'HTML وCSS وJavaScript دون إطار عمل، وThree.js وGSAP للغرفة، وBlender للحقيبة، وCloudflare Pages للنشر.' },
    ],
  },
}
