// Everything written about Fahad's work, in one place, for the TV, the PC and the portfolio page.
const gh = repo => ['Code on GitHub', `https://github.com/Fahadalbassam/${repo}`]
export const PROJECTS = {
  suhail: {
    name: 'Suhail', color: '#eef6f2', logo: '/art/suhail.png', logoW: 0.78,
    place: 'agentX finalist', track: 'Logistics & Ports track, 2026',
    text: 'AI agents that investigate a stuck shipment before it becomes a complaint. Low-risk steps can run on their own, and a person decides the rest.',
    facts: [['Under 1 min', 'to investigate, instead of up to 5 working days'], ['~46 sec', 'for one agent to investigate a case'], ['4 agents', 'investigate in parallel']],
    role: 'Infrastructure, synthetic data, testing, UI/UX and the logo',
  },
  farq: {
    name: 'Jadwal', arabic: 'جدول', short: 'Jadwal, FARQ Hackathon', color: '#e8621f', logo: '/art/farq-word.png', logoW: 0.74,
    place: '7th of 170 teams', track: 'FARQ Hackathon finalist with team MegaByters, October 2026',
    text: 'University registration offices still build timetables mostly by hand, and students end up with clashes and long breaks between classes. Jadwal builds the timetables and fixes both.',
    facts: [['Under 5 min', 'to build a timetable, instead of about 2 weeks by hand'], ['Shorter gaps', 'aimed at the usual 3-hour breaks']],
    role: 'UI/UX and user experience',
  },
  jnbk: {
    name: 'JNBK.sa', color: '#f6efe2', logo: '/art/jnbk.png', logoW: 0.62,
    place: 'Personal project', track: 'Full-stack developer',
    text: 'A marketplace for products and services, built alone as an alternative to Haraj, with payment inside the platform. Never launched to the public.',
    facts: [['Next.js', 'with Auth0'], ['Payments', 'and shipping APIs'], ['OWASP', 'Top 10 security practices']],
    role: 'Full-stack development, including the payment and shipping integrations',
  },
}
const facts = p => p.facts.map(([a, b]) => `${a} ${b}`)
const { suhail, farq, jnbk } = PROJECTS
const bands = [['Listening', 9], ['Reading', 6.5], ['Writing', 6], ['Speaking', 6.5]]

// img, pic or logo is the front of the card; mark is a short text used when there is no picture; shots are [picture, caption], seen once the file is open; how is the id of its write-up in write-ups.js
// demo is a site to try, link its code, and see are other places on this site: [label, address]
const shot = (name, caption) => [`/art/files/${name}.jpg`, caption], how = (name, caption) => [`/art/how/${name}.jpg`, caption]
const DESIGN = id => ['See its design', '#files/designs/' + id]
export const FOLDERS = [
  ['Hackathons', '#e2674a', [
    { title: 'Suhail', tag: 'agentX 2026, finalist', img: 'suhail', how: 'suhail', bg: '#fff', text: suhail.text, see: [['agentX certificate', '#hackathons/agentx-certificate']],
      shots: [how('suhail-work-order-decision-view', 'A person decides: what happened, the next step and who is responsible'), how('suhail-investigation-running', 'The agent works through the case, step by step'), how('suhail-awaiting-verification', 'A finished investigation still waits for new evidence before the case closes'), ['/art/files/suhail.jpg', 'The finalist certificate']],
      points: [...facts(suhail), 'The times are for the investigation. The shipment itself is only resolved when new evidence arrives', 'Every shipment and person in it is made up', `My part: ${suhail.role}`] },
    { title: 'Jadwal', tag: 'FARQ 2026, 7th of 170 teams', img: 'farq', text: farq.text, see: [['Regi, a separate project on the same problem', '#projects/regi']],
      points: ['7th of 170 teams, with team MegaByters', `My part: ${farq.role}`, ...facts(farq), 'The two weeks are how our university’s registration office does it today, by hand', 'Certificate: finalist, among the top 25 teams from more than 650 participants'] },
    { title: 'Consulting Championship', tag: 'Top 200 teams, 2026', img: 'champ', text: 'A consulting case competition, held with Aramco, Strategic Gears, Deloitte, Accenture and AlixPartners.', points: ['Advanced to the top 200 teams', '8 CPD hours', 'December 2026'] },
    { title: 'agentX certificate', tag: 'Logistics & Ports track', img: 'agentx', text: 'Recognition for taking part in the in-person stage of the agentX 2026 AI hackathon, where we built Suhail.', points: [], see: [['See Suhail', '#hackathons/suhail']] },
  ]],
  ['Projects', '#e0a53a', [
    { title: 'JNBK.sa', how: 'jnbk-sa', tag: 'Marketplace, built alone', img: 'jnbk-service-packages', bg: '#fff', shots: [shot('jnbk-service-packages', 'A seller sets a price and what each package includes'), shot('jnbk-listings', 'A buyer browses listings and adds one to the cart'), shot('jnbk-services', 'Services and the people who offer them'), shot('jnbk-home', 'The homepage')],
      text: jnbk.text, points: ['It never launched. The listings and prices in the pictures are sample data', 'First version: Neoleap payments, and shipping with SMSA and OTO, connected from their documentation', 'Second version: rebuilt from scratch, without payments or shipping', 'Next.js, MongoDB, Auth0, Socket.IO and Docker, following OWASP guidance'], link: gh('jnbk-marketplace') },
    { title: 'Selah', how: 'selah', tag: 'Consulting platform', pic: '/pictures/selah.svg', bg: '#e9edf3', see: [DESIGN('selah')], shots: [how('selah-action-review-light', 'A consultant checks what the client sent, then signs off or asks for changes'), shot('selah-light', 'How far a project has come'), shot('selah-assistant', 'The assistant answers from permitted files and cites them'), shot('selah-dark', 'A meeting page, in dark mode')],
      text: 'A platform where a consulting firm and its clients follow each recommendation through to finished work: owner, deadline, evidence, review and sign-off.', points: ['Graduation project by a team of six, with a consulting firm as the client', 'My part: much of the infrastructure, the UI/UX, the workflow for each role and data security', 'Each person sees only what they are allowed to, checked again inside the database', 'Next.js, PostgreSQL, FastAPI and Docker', 'Made-up data only, and still in development'], link: gh('selah-platform') },
    { title: 'MockHub', how: 'mockhub', tag: 'Independent redesign', img: 'mockhub-city', bg: '#eee9e1', demo: 'https://mockhub.space', see: [DESIGN('mockhub')], shots: [how('mockhub-new-jobs-desk', 'The jobs page, in Arabic'), shot('mockhub-home', 'The group homepage'), how('mockhub-new-desk', 'The jobs homepage, in Arabic'), shot('mockhub-card', 'The career card site')],
      text: 'A real jobs site, redesigned and rebuilt, then grown into five connected sites for a made-up Saudi group.', points: ['Independent and unofficial. The company, jobs and figures are all made up', 'Five sites from one Next.js app, each on its own address', 'Arabic first, with English, in light and dark', 'Separate workspaces for job seekers, students, companies, universities and investors'], link: gh('mockhub-site') },
    { title: 'Stockbot', how: 'stockbot', tag: 'Personal project, my homelab', pic: '/pictures/stockbot.svg', bg: '#17150f', shots: [shot('stockbot-dashboard', 'What ran, what failed and how the server is doing'), shot('stockbot-how-it-fits', 'From collecting data to a report on my phone'), shot('stockbot-backtest', 'A long test on past prices'), shot('stockbot-go-live', 'The checks an idea has to pass')],
      text: 'More than 40 scheduled jobs on my home server collect market news and prices, test trading ideas on them, and tell me when one does not work. Simulated money only.', points: ['A private dashboard and Telegram show what ran and what failed', 'One test showed 19.5% a year because it used facts not yet known at the time. Fixed, it made 10.3%, less than the market', 'No idea has passed every check, so it stays on simulated money', 'Python, SQLite, Linux and Docker'] },
    { title: 'Student Planner', tag: 'Mobile apps course', img: 'planner', bg: '#e4ecf7', shots: [shot('planner-reminders', 'Finish or snooze a task from the reminder, without opening the app. The widget shows what is next'), shot('planner-screens', 'Today, the week and the tasks')],
      text: 'An Android app that keeps tasks, deadlines and the weekly class schedule in one place, and reminds you before each one.', points: ['Reminders are set again after the phone restarts', 'It needs no account and no internet: everything stays on the phone', 'Java, XML and SQLite', 'Team project, tested on an emulator'], link: gh('Mobile') },
    { title: 'Regi', tag: 'Automata course', pic: '/pictures/regi.svg', bg: '#dfe9f6', see: [['Jadwal, my hackathon project on the same problem', '#hackathons/jadwal']], shots: [shot('regi-setup', 'The start: a workbook of courses, teachers, rooms and enrolments'), shot('regi-timetable', 'The result: a group’s week. Noon to 1 is kept free, because a rule says so'), shot('regi-compare', 'Regi against a model of scheduling by hand')],
      text: 'Turns a university’s Excel workbook into weekly timetables, and explains anything it could not place.', points: ['13 to 34 seconds for a made-up college of 840 students, on my laptop', 'Every irregular student got a week without clashes. The simple method managed 19.8%', 'Rules are written in a small language that I built the reader for', 'Regi is a course project in Python. Jadwal was a separate team project for a hackathon'], link: gh('Regi') },
    { title: 'CareerFinder.ai', tag: 'AI course', pic: '/pictures/careerfinder.svg', bg: '#10131b', shots: [shot('career-match', 'One match and why it ranked: major, city, program and a shared skill'), shot('career-chat', 'Matches from one message'), shot('career-home', 'The homepage')],
      text: 'Recommends co-ops and internships to computing students in Saudi Arabia, and says why each one fits.', points: ['The ranking is a weighted score: major counts 35%, skills 20% and role 15%', 'We also trained a gradient boosting model. It learned from only 48 made-up profiles, so it is there to compare and does not rank', '173 openings we collected from career pages and LinkedIn for the course. Some may be out of date', 'Team project in FastAPI and Next.js'], link: gh('careerfinder-ai') },
    { title: 'Option pricing', tag: 'Algorithms course', img: 'algo', bg: '#fff', shots: [shot('option-runtime', 'Average time for one price. Up and down: milliseconds. Across: number of simulations, from 1,000 to 100,000'), shot('option-results', 'Both prices side by side'), shot('option-app', 'Entering an option')],
      text: 'Compares two ways of pricing European call options: the Black-Scholes formula and Monte Carlo simulation.', points: ['Black-Scholes took about 0.2 ms every time', 'Monte Carlo took 0.09 ms with 1,000 simulations and 3.44 ms with 100,000', 'Its average error fell from $0.42 to $0.04, measured against Black-Scholes and not the market price', '9 SPY options, 20 runs at each size, 900 runs in all. Times depend on the computer', 'FastAPI and Next.js'], link: gh('option-pricing') },
    { title: 'Gulf Parts', tag: 'Web course', img: 'gulf-cover', bg: '#050505', shots: [shot('gulf-product', 'A buyer checks the stock and which cars a part fits'), shot('gulf-cart', 'The cart does not let them order more than is in stock'), shot('gulf-admin-products', 'An admin finds a product, edits it or hides it'), shot('gulf-shop', 'The shop')],
      text: 'A demo car parts store where customers browse, fill a cart and check out, and admins manage products and orders.', points: ['Team coursework. It is not a real shop, and no payment is taken', 'Next.js, with a PHP and MongoDB backend'], link: gh('gulf-parts-store') },
  ]],
  ['Certificates', '#4f8a6d', [
    { title: 'PCEP', tag: 'Python Institute, 2025', img: 'pcep', text: 'Certified Entry-Level Python Programmer.', points: ['Python Institute, June 2025'] },
    { title: 'Scrum Foundation', tag: 'Certiprof, 2026', img: 'scrum', text: 'Scrum Foundation Professional Certification (SFPC).', points: ['Certiprof, May 2026, valid to May 2027'] },
    { title: 'IELTS Academic', tag: 'Band 7.0, C1', mark: '7.0', bg: '#f6dfd8', bands, text: 'Overall band 7.0, CEFR level C1.', points: ['August 2023'] },
  ]],
  ['About', '#4a6fb5', [
    { title: 'Studying', tag: 'Computer science', mark: 'CS', bg: '#dfe6f3', text: 'B.S. in Computer Science at Imam Abdulrahman Bin Faisal University, in Dammam.', points: ['Expected graduation: June 2027', 'Experience leading university project teams', 'Interested in software engineering, infrastructure and financial technology', 'I use AI tools while I build. I choose what to make and how, then check and test the result myself'] },
    { title: 'Looking for', tag: 'Summer 2027 co-op', mark: '2027', bg: '#f7e6c8', text: 'A co-op for Summer 2027, eight weeks at least.', points: ['DevOps and cloud engineering', 'Infrastructure engineering', 'DevSecOps and application security', 'Full-stack and backend development', 'Financial technology and trading systems'], see: [['Open my CV', '#cv'], ['Projects', '#projects']], mail: ['Email me', 'Summer 2027 co-op'] },
    { title: 'Freelancing', tag: 'Websites, Arabic first', mark: '</>', bg: '#dcebe2', text: 'I design and build websites alongside my studies, in Arabic first or in both languages.', lists: [
      ['What I make', ['Landing pages, in Arabic or both languages', 'Websites for services and businesses', 'Personal portfolios', 'Redesigns with a clear scope']],
      ['What I can add', ['Custom interactions and prototypes', 'Simple registration or booking', 'Connecting services that have clear documentation', 'Domain, hosting and launch setup']],
    ], points: [], see: [['See website samples', '#files/designs/website-samples']], estimate: true, mail: ['Email me', 'A website'], chat: 'Hi Fahad, I want to ask about a website.' },
  ]],
]
