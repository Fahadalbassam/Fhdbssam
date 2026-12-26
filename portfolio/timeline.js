// The timeline: certificates, competitions, projects and additions to this site, newest first.
// To add one, put a line at the top: the month, what happened, a few words about it, and the file it opens (or null).
export const TIMELINE = [
  ['2026-12', 'Website estimates', 'Pick what you need, see a price, and send me your brief', '/estimate/'],
  ['2026-12', 'Design Work', 'Website samples and interface designs', '#files/designs'],
  ['2026-12', 'Added MockHub to the projects', 'An unofficial mockup, live at mockhub.space', '#projects/mockhub'],
  ['2026-12', 'Added Selah to the projects', 'My graduation project, with a consulting company', '#projects/selah'],
  ['2026-12', 'Put this portfolio and my 3D room online', 'fhdbssam.com and room.fhdbssam.com', null],
  ['2026-12', 'Consulting Championship', 'Top 200 teams, 2026', '#hackathons/consulting-championship'],
  ['2026-11', 'Student Planner', 'Android app, mobile apps course', '#projects/student-planner'],
  ['2026-11', 'Regi', 'Timetable builder, automata course', '#projects/regi'],
  ['2026-10', 'FARQ Hackathon', 'Finalist, 7th of 170 teams, with Jadwal', '#hackathons/jadwal'],
  ['2026-10', 'agentX hackathon', 'Finalist, with Suhail', '#hackathons/suhail'],
  ['2026-09', 'JNBK.sa', 'Marketplace I built alone, personal project', '#projects/jnbk-sa'],
  ['2026-05', 'Option pricing', 'Algorithms course', '#projects/option-pricing'],
  ['2026-05', 'Gulf Parts', 'Web course', '#projects/gulf-parts'],
  ['2026-05', 'Scrum Foundation', 'Certificate from Certiprof', '#certificates/scrum-foundation'],
  ['2026-05', 'CareerFinder.ai', 'AI course', '#projects/careerfinder-ai'],
  ['2025-06', 'PCEP', 'Python certificate from Python Institute', '#certificates/pcep'],
  ['2023-08', 'IELTS Academic', 'Band 7.0, C1', '#certificates/ielts-academic'],
].map(([month, title, note, href]) => ({ month, title, note, href }))
