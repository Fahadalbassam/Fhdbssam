// The Toolkit folder: what Fahad works with, and which projects used it.
// Each tool is [name, logo file in public/logos, ids of the projects that used it]. "also" is for things without a logo.
const jnbk = 'jnbk-sa', planner = 'student-planner', regi = 'regi', career = 'careerfinder-ai', pricing = 'option-pricing', parts = 'gulf-parts', selah = 'selah', mock = 'mockhub', bot = 'stockbot', room = 'my-room'
export const TOOLKIT = ['Toolkit', null, [
  { title: 'Languages', tag: 'What I write in', tools: [
    ['TypeScript', 'typescript', [jnbk, selah, mock, career, pricing, parts]], ['JavaScript', 'javascript', [regi, parts]], ['Python', 'python', [selah, bot, regi, career, pricing]], ['Java', 'java', [planner]],
    ['C++', 'cplusplus'], ['C#', 'csharp'], ['PHP', 'php', [parts]], ['HTML', 'html5', [regi]], ['CSS', 'css', [regi, career, pricing, parts]],
  ], also: ['SQL'] },
  { title: 'Websites and apps', tag: 'Frameworks and styling', tools: [
    ['Next.js', 'nextjs', [jnbk, selah, mock, career, pricing, parts]], ['React', 'react', [jnbk, selah, mock, career, pricing, parts]], ['Node.js', 'nodejs', [jnbk]], ['Socket.IO', 'socketio', [jnbk]],
    ['FastAPI', 'fastapi', [selah, career, pricing]], ['Three.js', 'threejs', [room]], ['Android', 'android', [planner]], ['Tailwind CSS', 'tailwindcss', [jnbk, selah, mock, career, parts]], ['shadcn/ui', 'shadcnui', [selah, mock, career, parts]],
  ], also: ['Animate UI'] },
  { title: 'Databases', tag: 'Where the data lives', tools: [['MongoDB', 'mongodb', [jnbk, parts]], ['PostgreSQL', 'postgresql', [selah]], ['MySQL', 'mysql'], ['SQLite', 'sqlite', [bot, planner, regi]]], also: ['MongoDB Atlas'] },
  { title: 'Infrastructure', tag: 'Hosting and networking', tools: [
    ['Docker', 'docker', [jnbk, selah, bot]], ['Linux', 'linux', [jnbk, bot]], ['Ubuntu', 'ubuntu'], ['Nginx', 'nginx'], ['Caddy', 'caddy'], ['Cloudflare', 'cloudflare', [jnbk]], ['GitHub Actions', 'githubactions', [selah]], ['GitLab CI/CD', 'gitlab'],
  ], also: ['Docker Compose', 'DNS', 'S3-compatible storage'] },
  { title: 'Code and testing', tag: 'Editors, checks and services', tools: [
    ['Git', 'git'], ['GitHub', 'github'], ['GitLab', 'gitlab'], ['VS Code', 'vscode'], ['Postman', 'postman'], ['Jupyter', 'jupyter', [career]], ['Playwright', 'playwright', [selah, career]], ['ESLint', 'eslint', [career, parts]], ['Swagger', 'swagger'], ['Resend', 'resend', [jnbk]],
  ], also: ['Authentica'] },
  { title: 'Design and planning', tag: 'Before and around the code', tools: [['Figma', 'figma'], ['Canva', 'canva'], ['Notion', 'notion'], ['Jira', 'jira'], ['Microsoft Office', 'office']], also: [] },
  { title: 'AI', tag: 'Building with it, and building it', tools: [['Cursor', 'cursor'], ['Claude', 'claude'], ['ChatGPT', 'openai'], ['OpenAI Codex', 'openai'], ['Gemini', 'gemini'], ['scikit-learn', 'scikitlearn', [career]]], also: [] },
]]
