// PROTOTYPE. The Toolkit folder: what Fahad works with, and which projects used it.
// Each tool is [name, logo file in public/logos, ids of the projects that used it]. "also" is for things without a logo.
const jnbk = 'jnbk-sa', planner = 'student-planner', regi = 'regi', career = 'careerfinder-ai', pricing = 'option-pricing', parts = 'gulf-parts', ferrari = 'ferrari-dealership'
export const TOOLKIT = ['Toolkit', null, [
  { title: 'Languages', tag: 'What I write in', tools: [
    ['TypeScript', 'typescript', [career, pricing, parts]], ['JavaScript', 'javascript', [regi, parts]], ['Python', 'python', [regi, career, pricing]], ['Java', 'java', [planner]],
    ['C++', 'cplusplus'], ['C#', 'csharp'], ['PHP', 'php', [parts]], ['HTML', 'html5', [regi]], ['CSS', 'css', [regi, career, pricing, parts]],
  ], also: ['SQL'] },
  { title: 'Websites and apps', tag: 'Frameworks and styling', tools: [
    ['Next.js', 'nextjs', [jnbk, career, pricing, parts, ferrari]], ['React', 'react', [jnbk, career, pricing, parts, ferrari]], ['Node.js', 'nodejs'], ['Socket.IO', 'socketio'],
    ['FastAPI', 'fastapi', [career, pricing]], ['Three.js', 'threejs', [ferrari]], ['Android', 'android', [planner]], ['Tailwind CSS', 'tailwindcss', [career, parts]], ['shadcn/ui', 'shadcnui', [career, parts]],
  ], also: ['Animate UI'] },
  { title: 'Databases', tag: 'Where the data lives', tools: [['MongoDB', 'mongodb', [parts]], ['PostgreSQL', 'postgresql'], ['MySQL', 'mysql'], ['SQLite', 'sqlite', [planner]]], also: ['MongoDB Atlas'] },
  { title: 'Infrastructure', tag: 'Hosting and networking', tools: [
    ['Docker', 'docker'], ['Linux', 'linux'], ['Ubuntu', 'ubuntu'], ['Nginx', 'nginx'], ['Caddy', 'caddy'], ['Cloudflare', 'cloudflare', [jnbk]], ['GitHub Actions', 'githubactions'], ['GitLab CI/CD', 'gitlab'],
  ], also: ['Docker Compose', 'DNS', 'S3-compatible storage'] },
  { title: 'Code and testing', tag: 'Editors, checks and services', tools: [
    ['Git', 'git'], ['GitHub', 'github'], ['GitLab', 'gitlab'], ['VS Code', 'vscode'], ['Postman', 'postman'], ['Jupyter', 'jupyter', [career]], ['Playwright', 'playwright'], ['ESLint', 'eslint', [career, parts]], ['Swagger', 'swagger'], ['Resend', 'resend', [jnbk]],
  ], also: ['Authentica'] },
  { title: 'Design and planning', tag: 'Before and around the code', tools: [['Figma', 'figma'], ['Canva', 'canva'], ['Notion', 'notion'], ['Jira', 'jira'], ['Microsoft Office', 'office']], also: [] },
  { title: 'AI', tag: 'Building with it, and building it', tools: [['Cursor', 'cursor'], ['Claude', 'claude'], ['ChatGPT', 'openai'], ['OpenAI Codex', 'openai'], ['Gemini', 'gemini'], ['scikit-learn', 'scikitlearn', [career]]], also: [] },
]]
