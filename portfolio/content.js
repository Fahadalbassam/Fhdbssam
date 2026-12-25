// Everything written about Fahad's work, in one place, for the TV, the PC and the portfolio page.
const gh = repo => ['Code on GitHub', `https://github.com/Fahadalbassam/${repo}`]
export const PROJECTS = {
  suhail: {
    name: 'Suhail', color: '#eef6f2', logo: '/art/suhail.png', logoW: 0.78,
    place: 'agentX finalist', track: 'Logistics & Ports track, 2026',
    text: 'AI agents that investigate a stuck shipment before it becomes a complaint. Low-risk steps can run on their own, and a person decides the rest.',
    facts: [['Under 1 min', 'instead of up to 5 working days'], ['~46 sec', 'for one agent to finish a case'], ['4 agents', 'investigate in parallel']],
    role: 'Infrastructure, synthetic data, testing, UI/UX and the logo',
  },
  farq: {
    name: 'Jadwal', arabic: 'جدول', short: 'Jadwal, FARQ Hackathon', color: '#e8621f', logo: '/art/farq-word.png', logoW: 0.74,
    place: '7th of 170 teams', track: 'FARQ Hackathon finalist with team MegaByters, October 2026',
    text: 'University registration offices still build timetables mostly by hand, and students end up with clashes and long breaks between classes. Jadwal builds the timetables and fixes both.',
    facts: [['Under 5 min', 'instead of about 2 weeks'], ['Shorter gaps', 'aimed at the usual 3-hour breaks']],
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

// img, pic or logo is the front of the card; mark is a short text used when there is no picture; shots are [picture, name], seen once the file is open
export const FOLDERS = [
  ['Hackathons', '#e2674a', [
    { title: 'Suhail', tag: 'agentX 2026, finalist', img: 'suhail', text: suhail.text, points: [...facts(suhail), `My part: ${suhail.role}`] },
    { title: 'Jadwal', tag: 'FARQ 2026, 7th of 170 teams', img: 'farq', text: farq.text, points: [...facts(farq), 'Certificate: finalist, among the top 25 teams from more than 650 participants', `My part: ${farq.role}`] },
    { title: 'Consulting Championship', tag: 'Top 200 teams, 2026', img: 'champ', text: 'A consulting case competition, held with Aramco, Strategic Gears, Deloitte, Accenture and AlixPartners.', points: ['Advanced to the top 200 teams', '8 CPD hours', 'December 2026'] },
    { title: 'agentX certificate', tag: 'Logistics & Ports track', img: 'agentx', text: 'Recognition for taking part in the in-person stage of the agentX 2026 AI hackathon, where we built Suhail.', points: [] },
  ]],
  ['Projects', '#e0a53a', [
    { title: 'JNBK.sa', tag: 'Personal project', logo: '/art/jnbk.png', bg: '#f7efe2', shots: [['/art/files/jnbk-home.jpg', 'Homepage'], ['/art/files/jnbk-listings.jpg', 'Listings'], ['/art/files/jnbk-services.jpg', 'Services'], ['/art/files/jnbk-service-packages.jpg', 'Seller dashboard']],
      text: jnbk.text, points: ['Next.js with Auth0', 'Neoleap payments and shipping companies including SMSA and OTO in the first version, integrated from their documentation', 'OWASP Top 10 security practices', 'Learned Socket.IO, Docker, CI/CD, least privilege and secure infrastructure', 'Email workflows with Resend'], link: gh('jnbk-marketplace') },
    { title: 'Selah', tag: 'Consulting platform', pic: '/pictures/selah.svg', bg: '#e9edf3', shots: [['/art/files/selah-light.jpg', 'Project progress, light'], ['/art/files/selah-review.jpg', 'Reviewing an action'], ['/art/files/selah-assistant.jpg', 'AI assistant'], ['/art/files/selah-dark.jpg', 'Meeting page, dark']],
      text: 'A platform where a consulting firm and its clients follow each recommendation through to finished work: owner, deadline, evidence, review and sign-off.', points: ['Arabic first, with English on every screen, in light and dark', 'Each person sees only what they are allowed to, checked again inside the database', 'An AI assistant on a local model that answers from permitted files and cites them', 'Next.js, PostgreSQL, FastAPI and Docker', 'Graduation project by a team of six, tested on made-up data and not in use by real clients'], link: gh('selah-platform') },
    { title: 'MockHub', tag: 'Personal project', img: 'mockhub-city', bg: '#eee9e1', shots: [['/art/files/mockhub-home.jpg', 'Group homepage'], ['/art/files/mockhub-home-ar.jpg', 'Group homepage, in Arabic'], ['/art/files/mockhub-jobs.jpg', 'Jobs site, in Arabic'], ['/art/files/mockhub-card.jpg', 'Career card site']],
      text: 'An unofficial mockup of five connected sites for Faeda, a Saudi company working in jobs, careers and startups.', points: ['Five sites from one Next.js app, each on its own address', 'Arabic first, with English, in light and dark', 'Separate workspaces for job seekers, students, companies, universities and investors', 'Everything in it is made up', 'Live at mockhub.space'], link: gh('mockhub-site') },
    { title: 'Student Planner', tag: 'Mobile apps course', img: 'planner', bg: '#e4ecf7', shots: [['/art/files/planner-screens.jpg', 'Today, schedule and tasks'], ['/art/files/planner-reminders.jpg', 'Reminders and widget']],
      text: 'An Android app that keeps tasks, deadlines and the weekly class schedule in one place, and reminds you before each one.', points: ['Java and XML, with data stored on the phone in SQLite', 'Reminders with Done and Snooze buttons', 'Home-screen widget with the next class', 'Team project'], link: gh('Mobile') },
    { title: 'Regi', tag: 'Automata course', pic: '/pictures/regi.svg', bg: '#dfe9f6', shots: [['/art/files/regi-timetable.jpg', 'A group timetable'], ['/art/files/regi-compare.jpg', 'By hand against Regi']],
      text: 'Builds group timetables from the registration office’s own workbook, including rooms and doctors.', points: ['Under a minute, against about two weeks by hand', 'Finds clash-free timetables for irregular students', 'Explains anything it could not do as asked', 'Python'], link: gh('Regi') },
    { title: 'CareerFinder.ai', tag: 'AI course', pic: '/pictures/careerfinder.svg', bg: '#10131b', shots: [['/art/files/career-home.jpg', 'Homepage'], ['/art/files/career-chat.jpg', 'Matches from a chat'], ['/art/files/career-match.jpg', 'Why it matches']],
      text: 'Recommends co-ops and internships to Saudi computing students by major, skills and interests.', points: ['Ranks each opening with a weighted score, with a trained gradient boosting model to compare', 'Dataset we built ourselves', 'FastAPI and Next.js'], link: gh('careerfinder-ai') },
    { title: 'Option pricing', tag: 'Algorithms course', img: 'algo', bg: '#fff', shots: [['/art/files/option-app.jpg', 'Entering an option'], ['/art/files/option-results.jpg', 'Both prices side by side'], ['/art/files/option-runtime.jpg', 'Runtime chart']],
      text: 'Compares two ways of pricing European call options: the Black-Scholes formula and Monte Carlo simulation.', points: ['Measures both runtime and accuracy', '44,816 cleaned SPY option records', 'FastAPI and Next.js'], link: gh('option-pricing') },
    { title: 'Gulf Parts', tag: 'Web course', img: 'gulf-cover', bg: '#050505', shots: [['/art/files/gulf-shop.jpg', 'Shop'], ['/art/files/gulf-product.jpg', 'Product page'], ['/art/files/gulf-cart.jpg', 'Cart'], ['/art/files/gulf-admin-products.jpg', 'Admin products']],
      text: 'A demo car parts store where customers browse, fill a cart and check out, and admins manage products and orders.', points: ['Next.js storefront and admin pages', 'PHP backend with MongoDB', 'Protected cookies and hashed passwords'], link: gh('gulf-parts-store') },
  ]],
  ['Certificates', '#4f8a6d', [
    { title: 'PCEP', tag: 'Python Institute, 2025', img: 'pcep', text: 'Certified Entry-Level Python Programmer.', points: ['June 2025'] },
    { title: 'Scrum Foundation', tag: 'Certiprof, 2026', img: 'scrum', text: 'Scrum Foundation Professional Certification (SFPC).', points: ['May 2026, valid to May 2027'] },
    { title: 'IELTS Academic', tag: 'Band 7.0, C1', mark: '7.0', bg: '#f6dfd8', bands, text: 'Overall band 7.0, CEFR level C1.', points: ['August 2023'] },
  ]],
  ['About', '#4a6fb5', [
    { title: 'Studying', tag: 'Computer science', mark: 'CS', bg: '#dfe6f3', text: 'B.S. in Computer Science at Imam Abdulrahman Bin Faisal University.', points: ['Expected graduation: June 2027', 'Experience leading university project teams', 'Interested in software engineering, infrastructure and financial technology'] },
    { title: 'Looking for', tag: 'Summer 2027 co-op', mark: '2027', bg: '#f7e6c8', text: 'An internship or cooperative training of eight weeks or longer.', points: ['DevOps and cloud engineering', 'Infrastructure engineering', 'DevSecOps and application security', 'Full-stack and backend development', 'Financial technology and trading systems'] },
    { title: 'Freelancing', tag: 'Available for projects', mark: '</>', bg: '#dcebe2', text: 'I take on independent projects alongside my university studies.', points: ['Website design and development', 'Landing pages and personal portfolios', 'UI/UX design and prototyping', 'Business websites and web applications', 'API and third-party integrations', 'Domain, hosting and deployment setup', 'Workflow automation', 'Logo and visual identity design'] },
  ]],
]
