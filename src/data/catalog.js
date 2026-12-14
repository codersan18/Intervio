// Catalogue structure + helpers used by the content files in src/data/tracks/.
// A track = one technology. Lessons either have a runnable `exercise` (js, ts, py, sql) or a `quiz`.
window.CATEGORIES = [
  { id: 'fundamentals', name: 'Fundamentals', desc: 'Core languages and the problem-solving patterns every interview uses.' },
  { id: 'frontend', name: 'Frontend', desc: 'Build user interfaces for the web.' },
  { id: 'backend', name: 'Backend', desc: 'Servers, APIs, services and how they scale.' },
  { id: 'data', name: 'Data & Databases', desc: 'Store, query and analyse data.' },
  { id: 'devops', name: 'Cloud & DevOps', desc: 'Ship, run and operate software in production.' },
];

window.TRACKS = window.TRACKS || [];

// Compact builders so content files stay readable.
window.Q = (q, options, answer, explain) => ({ q, options, answer, explain });          // quiz question
window.IQ = (q, keywords, answer) => ({ q, keywords: keywords.split(';'), answer });     // interview question
window.addTrack = (t) => {
  t.lessons.forEach(l => { l.minutes = l.minutes || 6; });
  window.TRACKS.push(t);
};
