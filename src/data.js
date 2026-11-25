export const links = {
  email: 'bouhayabakr@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bakrbouhaya/',
  github: 'https://github.com/bakr1233',
  resume: './Bakr_Bouhaya_Resume.pdf',
}

export const projects = [
  {
    name: 'Signa', kind: 'iOS · Computer Vision', date: 'Jun – Aug 2026',
    tagline: 'Real-time American Sign Language translator for iPhone, in both directions.',
    points: [
      'Real-time ASL translator built with Apple Vision and CoreML, recognizing 24+ signs using 7/10-frame voting.',
      'Bidirectional: a 3D SceneKit avatar turns English text into animated gestures across an 82-entry lexicon.',
      'Selected for the 2026 Code + Create App Accelerator.',
    ],
    links: [{ label: 'GitHub', href: 'https://github.com/bakr1233/Signa' }],
  },
  {
    name: 'WiseAI', kind: 'iOS app', date: 'Jun – Aug 2025',
    tagline: 'Reads your mood, then picks quotes for it.',
    short: ['iOS app with a Python backend and a mood-analysis engine, drawing on a 500k+ quote dataset.', 'I led a team in Everyone Can Code ML that made mood detection 15% more accurate.', 'We showed it among 40+ teams at the 2025 Code + Create Competition.'],
    video: true, // the demo plays from the summer25 stop
    links: [{ label: 'GitHub', href: 'https://github.com/bakr1233/Everyone_can_code' }, { label: 'Demo video', href: 'https://drive.google.com/file/d/1yit1jmvzQuUpT3sqxoGGjA628mN6LmNq/view?usp=sharing' }],
  },
  {
    name: 'Fed funds forecast', kind: 'ML model', date: 'Jun – Aug 2025',
    tagline: 'Predicts the U.S. federal funds rate.',
    slides: [
      { file: 'effr-1.jpg', caption: 'Title slide' },
      { file: 'effr-2.jpg', caption: 'How the features were built' },
      { file: 'effr-3.jpg', caption: 'Results: CatBoost scored best on all three metrics' },
      { file: 'effr-4.jpg', caption: 'Which features mattered most' },
    ],
    short: ['Built with Anastasia Galkova. CatBoost, XGBoost and Random Forest, checked with time-series cross-validation.', 'CatBoost did best: RMSE 0.7097 and MAE 0.5541, about 9% lower RMSE than Random Forest (0.7785).', 'CPI and inflation lags turned out to be the strongest predictors.'],
    links: [{ label: 'GitHub', href: 'https://github.com/ageefox/effr-forecasting-ml' }],
  },
]

export const certificates = [
  { file: 'cert-interview.jpg', name: 'Technical Interview Prep', by: 'CodePath', when: 'Summer 2025', caption: 'CodePath · Intermediate Technical Interview Prep · Summer 2025' },
  { file: 'cert-ios.jpg', name: 'Intro to iOS Development', by: 'CodePath · Honors', when: 'Spring 2025', caption: 'CodePath · Intro to iOS Development (Honors) · Spring 2025' },
  { file: 'cert-web.jpg', name: 'Intermediate Web Development', by: 'CodePath · Honors', when: 'Spring 2025', caption: 'CodePath · Intermediate Web Development (Honors) · Spring 2025' },
  { file: 'cert-google.jpg', name: 'Project Management', by: 'Google · 6 courses', when: 'Jan 2024', caption: 'Google Project Management Professional Certificate · January 2024' },
]

export const skills = [
  ['Programming', ['Python', 'C++', 'C', 'JavaScript', 'Swift', 'HTML/CSS']],
  ['ML tools', ['scikit-learn', 'pandas', 'NumPy', 'XGBoost', 'CatBoost', 'Google Colab', 'Ollama', 'ChromaDB', 'CoreML', 'Apple Vision']],
  ['Dev tools', ['React', 'Angular', 'Node.js', 'Git', 'SceneKit']],
  ['Certifications', ['Google Project Management', 'CodePath iOS', 'CodePath Web', 'CodePath Interview Prep']],
  ['Language skills', ['English', 'French', 'Arabic']],
]

/* Every stop of the time machine, oldest first.
   bg = flat sky colour of that era, a = accent on the dark sky, m = marker colour on paper.
   Photos: put files in public/photos and list them on the stop as photos: [{ file, caption }]. */
export const stops = [
  { id: 'launch', tick: 'START', date: 'T-MINUS 0', place: 'LAUNCH PAD', fx: 'zoom', bg: '#12163F', a: '#C4B5FD', m: '#5B49C9' },
  {
    id: 'rabat', tick: 'MAR ’23', date: 'MAR 2023', place: 'RABAT, MOROCCO', fx: 'iris', bg: '#3B1B12', a: '#FFA366', m: '#D9541E',
    year: '2023', stamp: ['Rabat, Morocco', 'Mar – Apr 2023'],
    grid: 'md:grid-cols-[.82fr_1.18fr]', pile: 'w-[46%] sm:w-[30%] max-w-[200px]',
    photos: [{ file: 'dna-1.jpg', caption: 'the finished helix' }], // the nine parts live in the grid beside it
    // the renders in assembly order for the "build it" demo: bases → pairs → backbone → whole
    build: [
      { file: 'dna-5.jpg', label: 'adenine', caption: 'adenine' },
      { file: 'dna-6.jpg', label: 'thymine', caption: 'thymine' },
      { file: 'dna-7.jpg', label: 'guanine', caption: 'guanine' },
      { file: 'dna-8.jpg', label: 'cytosine', caption: 'cytosine' },
      { file: 'dna-3.jpg', label: 'T + A pair', caption: 'thymine + adenine pair' },
      { file: 'dna-4.jpg', label: 'G + C pair', caption: 'guanine + cytosine pair' },
      { file: 'dna-2.jpg', label: 'backbone', caption: 'sugar-phosphate backbone' },
      { file: 'dna-9.jpg', label: 'simple helix', caption: 'simplified helix model' },
      { file: 'dna-1.jpg', label: 'full helix', caption: 'the full double helix, in Blender' },
    ],
    title: 'Led 15 students building a DNA model in Blender',
    text: ['A high school project in Rabat, and I was the group leader. We designed a 3D model of a DNA molecule in Blender and built it as 9 separate modules that fit together.', 'It earned top recognition in a regional competition.'],
  },
  {
    id: 'uic', tick: 'AUG ’24', date: 'AUG 2024', place: 'CHICAGO, ILLINOIS', fx: 'doors', bg: '#0E2244', a: '#FF8272', m: '#C8372D',
    year: '2024', stamp: ['Chicago, Illinois', 'Aug 2024 – May 2028'],
    clipWide: true, clip: { file: 'uic-succeeds.jpg', caption: 'my SUCCEEDS cohort at UIC' }, // a wide photo taped above the demo
    links: [{ label: 'About SUCCEEDS', href: 'https://s-stem.lab.uic.edu/' }],
    portrait: { file: 'grad.jpg', caption: 'Taft High School, class of 2024' },
    title: 'Graduated from Taft, then started CS at UIC',
    text: ['I graduated from Taft High School in 2024 and started at the University of Illinois Chicago that August, for a Bachelor of Engineering in Computer Science with a Software Engineering concentration. I’ll graduate in May 2028.', 'I received the SUCCEEDS Award, a $60,000 scholarship over four years: I was one of 18 students selected out of about 1,000 applicants. SUCCEEDS is UIC Engineering’s NSF-funded S-STEM program, and it pairs the money with a student mentor, a faculty mentor and an industry mentor. On campus I’m a member of the Association for Computing Machinery and on the secretary committee of the Muslim Students Association.'],
    courses: 'Program Design II, Data Structures, Programming Practicum, Linear Algebra, Differential Equations',
  },
  {
    id: 'research', tick: 'JAN ’25', date: 'JAN 2025', place: 'ALGOVERSE + UIC', fx: 'flip', bg: '#0A3836', a: '#5FE8CE', m: '#0E8F7E',
    year: '2025', stamp: ['Algoverse + UIC', 'Jan – Aug 2025'],
    dwell: 40, // seconds before flying on: the most text on the site
    clip: { file: 'aof-paper.png', caption: 'our paper · COLM 2025 Workshop' }, // a wide clipping taped above the demo
    title: 'Researched how language models write riddles',
    text: ['On a team of 4 student researchers at Algoverse (7 co-authors with our mentors), I built the Python pipeline that generates and scores riddles with GPT-4o and MiniLM embeddings, across 5 languages and 3 LLMs.', 'I created Adaptive Originality Filtering, which rejects a new riddle when it is too similar to known riddles and makes the model try again, and RiddleScore, which agreed with human ratings at 0.83 correlation. The paper was accepted at the COLM 2025 Workshop (WMDQS).', 'During the same months I was an NLP research intern at UIC: I reviewed 25+ papers and 10+ datasets in English, French, Arabic dialects and Tamazight for Prof. Natalie Parde.'],
    links: [{ label: 'Read the paper', href: 'https://arxiv.org/abs/2508.18709' }],
  },
  {
    id: 'summer25', tick: 'JUN ’25', date: 'JUN 2025', place: 'CHICAGO + REMOTE', fx: 'spin', bg: '#14351F', a: '#FFD466', m: '#B97F00',
    year: '2025', stamp: ['Chicago + remote', 'Jun – Aug 2025'],
    wide: true,
    video: { file: 'wiseai-demo.mp4', poster: 'wiseai-poster.jpg', caption: 'click to watch the demo', title: 'WiseAI demo', start: 13 }, // start: where the silent preview begins, in seconds
    title: 'Built WiseAI and a rate-forecasting model',
    text: ['Two projects in one summer. WiseAI is an iOS app that reads your mood and picks quotes for it. The other is a machine-learning pipeline that forecasts the federal funds rate.', 'Watch the WiseAI demo, open the forecast slides, or flip the cards for the details.'],
  },
  {
    id: 'abbvie', tick: 'JAN ’26', links: [{ label: 'See the code', href: 'https://github.com/bakr1233/Abbvie-Project' }], date: 'JAN 2026', place: 'ABBVIE · CHICAGO', fx: 'zoom', bg: '#241A4D', a: '#AEBBFF', m: '#3D4FCF',
    year: '2026', stamp: ['AbbVie · Chicago', 'Jan – May 2026'],
    dwell: 40, // seconds before flying on: three paragraphs and a demo
    stampBeside: true, grid: 'md:grid-cols-[.88fr_1.12fr] xl:grid-cols-[.8fr_1.2fr]', pile: 'w-[86%] sm:w-[42%] xl:w-[47%] max-w-[270px] xl:max-w-[320px]', wide: true,
    photos: [
      { file: 'abbvie-team.jpg', caption: 'my Tech in Residence team' },
      { file: 'abbvie-cohort.jpg', caption: 'the whole AbbVie cohort' },
      { file: 'abbvie-app.png', caption: 'the app’s Query screen' },
    ],
    title: 'Built a multi-agent AI app with AbbVie',
    text: ['Tech in Residence is a semester-long program at UIC sponsored by a company. Ours was AbbVie. As an ML Student Developer, I built an application that lets their R&D teams synthesize and query medical reports.', 'Before building, I interviewed 10 Business Technology Solutions employees about what slows them down with reports. The feedback pipeline I engineered uses React, Python, ChromaDB and 2 Ollama agents, and people refine reports 5–10x faster with it.', 'We presented it in person and online at the midterm and final showcases.'],
  },
  {
    id: 'signa', tick: 'JUN ’26', date: 'JUN 2026', place: 'SIGNA · CHICAGO', fx: 'iris', bg: '#451033', a: '#FF96DC', m: '#C2298F',
    year: '2026', stamp: ['Chicago, Illinois', 'Jun – Aug 2026'],
    grid: 'md:grid-cols-[1.08fr_.92fr]', // the demo (real recordings) gets a little more room than the text
    title: 'Built Signa, a live sign language translator',
    text: ['Signa is an iPhone app that translates American Sign Language into English from the camera, live. It uses Apple Vision and CoreML and recognizes 24+ signs.', 'It also goes the other way. Type English and a 3D SceneKit avatar signs it back, from an 82-entry lexicon.', 'It was selected for the 2026 Code + Create App Accelerator.'],
    links: [{ label: 'See the code', href: 'https://github.com/bakr1233/Signa' }],
  },
  {
    id: 'yc', tick: 'AUG ’26', date: 'AUG 2026', place: 'SAN FRANCISCO, CA', fx: 'doors', bg: '#4A1F08', a: '#FFB35C', m: '#DB5A0B',
    year: '2026', stamp: ['San Francisco, CA', 'August 2026'],
    photos: [
      { file: 'yc-1.jpg', caption: 'Startup School, San Francisco' },
      { file: 'yc-2.jpg', caption: 'outside the venue' },
      { file: 'yc-3.jpg', caption: 'Sam Altman on the main stage' },
      { file: 'yc-4.jpg', caption: 'with other attendees' },
      { file: 'yc-5.jpg', caption: 'Jensen Huang, same stage' },
    ],
    title: 'Went to Y Combinator Startup School',
    text: ['I was one of 6,000 people selected out of 30,000+ applicants.', 'It was two days in San Francisco, working alongside founders and YC partners.'],
  },
  { id: 'next', tick: 'NEXT', date: 'NOW', place: 'THE PRESENT', fx: 'zoom', bg: '#0B0C1A', a: '#9BF6FF', m: '#0E7F8F' },
]

// When each stop happened, as a decimal year, for the odometer that rolls while you fly between stops.
// launch and next are "now".
const d = new Date(), NOWT = d.getFullYear() + d.getMonth() / 12
export const times = [NOWT, 2023 + 2 / 12, 2024 + 7 / 12, 2025, 2025 + 5 / 12, 2026, 2026 + 5 / 12, 2026 + 7 / 12, NOWT]

/* Everything in one list, newest first. It feeds three things:
   the "jump to the best parts" cards on the first screen (entries with `top`, in that order),
   the quick list ("everything on one page"), and the names that show when you hover the time rail.
   `to` is a stop id. */
export const index = [
  { to: 'yc', when: 'Aug 2026', name: 'Y Combinator Startup School', short: 'YC Startup School', line: 'Selected as 1 of 6,000 attendees out of 30,000+ applicants.', top: 4, hl: '1 of 6,000 selected from 30,000+', thumb: 'yc-1.jpg' },
  { to: 'signa', when: 'Jun – Aug 2026', name: 'Signa', line: 'Real-time sign language translator for iPhone, built with Apple Vision and CoreML. Selected for the 2026 Code + Create App Accelerator.', top: 1, hl: 'Live sign language translator for iPhone', thumb: 'signa-hello.jpg' },
  { to: 'abbvie', when: 'Jan – May 2026', name: 'AbbVie Tech in Residence', short: 'AbbVie', line: 'Multi-agent AI app that lets R&D teams query medical reports. Reports get refined 5–10x faster.', top: 2, hl: 'Multi-agent AI app for R&D teams', thumb: 'abbvie-team.jpg' },
  { to: 'summer25', when: 'Jun – Aug 2025', name: 'WiseAI and a Fed funds forecast', short: 'WiseAI + forecast', line: 'An iOS app that picks quotes for your mood, and an ML model that forecasts the federal funds rate.', thumb: 'wiseai-poster.jpg' },
  { to: 'research', when: 'Jan – Aug 2025', name: 'LLM research at Algoverse and UIC', short: 'Research paper', line: 'Created Adaptive Originality Filtering and RiddleScore. Paper accepted at the COLM 2025 Workshop (WMDQS).', top: 3, hl: 'Accepted at the COLM 2025 Workshop', thumb: 'aof-paper.png' },
  { to: 'uic', when: 'Aug 2024 – May 2028', name: 'Graduated Taft, started CS at UIC', short: 'UIC', line: 'Software Engineering concentration, 3.61 GPA, SUCCEEDS Award: a $60,000 NSF-funded scholarship over four years, 18 selected out of about 1,000 applicants.', thumb: 'uic-succeeds.jpg' },
  { to: 'rabat', when: 'Mar – Apr 2023', name: '3D DNA model in Blender', short: 'DNA model', line: 'A high school project in Rabat: led 15 students, top recognition in a regional competition.', thumb: 'dna-1.jpg' },
]
