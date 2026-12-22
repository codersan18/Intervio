// Catalogue structure + helpers used by the content files in src/data/tracks/.
// A track = one technology. Lessons either have a runnable `exercise` (js, ts, py, sql) or a `quiz`.
window.CATEGORIES = [
  { id: 'fundamentals', name: 'Fundamentals', desc: 'Core languages and the problem-solving patterns every interview uses.' },
  { id: 'frontend', name: 'Frontend', desc: 'Build user interfaces for the web.' },
  { id: 'backend', name: 'Backend', desc: 'Servers, APIs, services and how they scale.' },
  { id: 'data', name: 'Data & Databases', desc: 'Store, query and analyse data.' },
  { id: 'devops', name: 'Cloud & DevOps', desc: 'Ship, run and operate software in production.' },
  { id: 'ai', name: 'AI & Workflows', desc: 'Build with AI: LLMs, prompting, RAG, agents and automated workflows.' },
];

window.TRACKS = window.TRACKS || [];

// Compact builders so content files stay readable.
window.Q = (q, options, answer, explain, code) => ({ q, options, answer, explain, ...(code ? { code } : {}) }); // quiz question (code = optional snippet → "code challenge")
window.EX = (task, starter, solution, expected) => ({ task, starter, solution, expected });                     // runnable exercise
// Extra content attached by data/finalize.js, so courses can be extended from separate files.
window.EXTRA_LESSONS = window.EXTRA_LESSONS || [];   // [trackId, [lessons], afterLessonId?]
window.EXTRA_QUIZZES = window.EXTRA_QUIZZES || {};   // lessonId → [questions]
window.addLessons = (trackId, lessons, after) => window.EXTRA_LESSONS.push([trackId, lessons, after]); // after = lesson id to insert behind (default: end)
window.TRACK_OUTLINES = window.TRACK_OUTLINES || {}; // trackId → [[chapter, [lessonIds…]], …]
/** Orders a track's lessons into chapters. Every lesson of the track must appear exactly once. */
window.setOutline = (trackId, chapters) => { window.TRACK_OUTLINES[trackId] = chapters; };
// ---- Documentation (W3Schools-style reference) and interview question banks ----
window.DOCS = window.DOCS || {};       // trackId → [{ section, pages: [{ id, title, body: [html | TRY | CODE] }] }]
window.QA_BANK = window.QA_BANK || {}; // trackId → [{ topic, items: [{ level, q, a, code }] }]
/** Adds a documentation section. Page body = array of HTML strings, TRY(code) runnable examples and CODE(code, lang) listings. */
window.addDocs = (trackId, section, pages) => { (window.DOCS[trackId] ||= []).push({ section, pages }); };
window.TRY = (code) => ({ run: code.replace(/^\n+|\s+$/g, '') });
window.CODE = (code, lang = '') => ({ code: code.replace(/^\n+|\s+$/g, ''), lang });
/** Adds a topic of interview questions. level: 'Beginner' | 'Intermediate' | 'Advanced'. */
window.addQA = (trackId, topic, items) => { (window.QA_BANK[trackId] ||= []).push({ topic, items }); };
window.QA = (level, q, a, code) => ({ level, q, a, code });
window.addQuiz = (lessonId, quiz) => { window.EXTRA_QUIZZES[lessonId] = (window.EXTRA_QUIZZES[lessonId] || []).concat(quiz); };
window.IQ = (q, keywords, answer) => ({ q, keywords: keywords.split(';'), answer });     // interview question
window.practiceTestPayload = (code, problem) => ({
  mode: 'test',
  code: code + '\n;\n' + problem.harness,
  fnName: 'checkPractice',
  tests: problem.tests,
});
window.pythonPracticeTestPayload = (code, { fnName, tests, harness }) => ({
  mode: 'test',
  code: harness ? code + '\n\n' + harness : code,
  fnName: harness ? 'check_practice' : fnName,
  tests,
});
window.pythonPracticeExercise = (topic, id, title, difficulty, tags, signature, instructions, hint, starter, solution, tests, { harness, fixture } = {}) => {
  const [fnName, parameters] = signature.slice(0, -1).split('(');
  const sample = tests[0];
  const inputs = Object.fromEntries(parameters.split(', ').map((name, index) => [name, sample.args[index]]));
  const program = body => 'def ' + signature + ':\n' +
    body.split('\n').map(line => line ? '    ' + line : '').join('\n') + '\n';
  return {
    id: topic + '-' + id, title, difficulty, tags, fnName, hint, tests, harness,
    description: '<p>Complete <code>' + signature + '</code>.</p><p>' + instructions + '</p>',
    fixture: fixture ?? JSON.stringify({ inputs, expected: sample.expected }, null, 2),
    starter: { [topic]: program(starter) }, solution: { [topic]: program(solution) },
  };
};
window.addTrack = (t) => {
  t.lessons.forEach(l => { l.minutes = l.minutes || 6; });
  window.TRACKS.push(t);
};
