// Runs after all content files: tags the original tracks with a category and turns every
// technology track that has an interview bank into a mock-interview role.
(() => {
  const legacy = {
    javascript: { category: 'fundamentals', icon: 'JS', roleId: 'javascript' },
    python: { category: 'fundamentals', icon: 'Py', roleId: 'python' },
    dsa: { category: 'fundamentals', icon: 'DSA', roleId: 'dsa', color: '#22c55e' },
  };
  for (const [trackId, lessons, after] of window.EXTRA_LESSONS) {
    const t = window.TRACKS.find(x => x.id === trackId);
    if (!t) throw new Error('addLessons: unknown track ' + trackId);
    const at = after ? t.lessons.findIndex(l => l.id === after) : -1;
    if (after && at < 0) throw new Error('addLessons: unknown lesson ' + after);
    t.lessons.splice(after ? at + 1 : t.lessons.length, 0, ...lessons);
    // A lesson may also name its own position with `after: '<lesson id>'`.
    for (const l of lessons.filter(x => x.after)) {
      t.lessons.splice(t.lessons.indexOf(l), 1);
      const i = t.lessons.findIndex(x => x.id === l.after);
      if (i < 0) throw new Error('lesson ' + l.id + ': unknown after ' + l.after);
      t.lessons.splice(i + 1, 0, l);
    }
  }
  const allLessons = window.TRACKS.flatMap(t => t.lessons);
  for (const [lessonId, quiz] of Object.entries(window.EXTRA_QUIZZES)) {
    const l = allLessons.find(x => x.id === lessonId);
    if (!l) throw new Error('addQuiz: unknown lesson ' + lessonId);
    l.quiz = (l.quiz || []).concat(quiz);
  }
  // Chapters: reorder lessons to the outline and tag each with its chapter.
  for (const [trackId, chapters] of Object.entries(window.TRACK_OUTLINES)) {
    const t = window.TRACKS.find(x => x.id === trackId);
    if (!t) throw new Error('setOutline: unknown track ' + trackId);
    const byId = new Map(t.lessons.map(l => [l.id, l]));
    const ordered = [];
    for (const [chapter, ids] of chapters) for (const id of ids) {
      const l = byId.get(id);
      if (!l) throw new Error(`setOutline(${trackId}): unknown or repeated lesson ${id}`);
      byId.delete(id);
      l.chapter = chapter;
      ordered.push(l);
    }
    if (byId.size) throw new Error(`setOutline(${trackId}): lessons missing from outline: ${[...byId.keys()].join(', ')}`);
    t.lessons = ordered;
  }
  for (const t of window.TRACKS) {
    if (legacy[t.id]) Object.assign(t, legacy[t.id]);
    t.lessons.forEach(l => { l.minutes = l.minutes || 6; });
  }
  // Order tracks by category order.
  const catOrder = window.CATEGORIES.map(c => c.id);
  window.TRACKS.sort((a, b) => catOrder.indexOf(a.category) - catOrder.indexOf(b.category));

  const roleMeta = {
    frontend: { category: 'frontend', icon: 'FE', color: '#8b5cf6' },
    backend: { category: 'backend', icon: 'BE', color: '#0ea5e9' },
    python: { category: 'fundamentals', icon: 'Py', color: '#3776ab' },
    java: { category: 'backend', icon: 'Jv', color: '#f89820' },
    dsa: { category: 'fundamentals', icon: 'DSA', color: '#22c55e' },
    sql: { category: 'data', icon: 'SQL', color: '#38bdf8' },
    behavioral: { category: 'general', icon: 'HR', color: '#f59e0b' },
  };
  for (const r of window.INTERVIEW_ROLES) Object.assign(r, roleMeta[r.id] || {});
  for (const t of window.TRACKS) {
    if (!t.interview) continue;
    window.INTERVIEW_ROLES.push({
      id: t.id, name: t.name, icon: t.icon, color: t.color, category: t.category,
      desc: t.blurb, topics: t.interview.topics, questions: t.interview.questions,
    });
    t.roleId = t.id;
  }
  window.INTERVIEW_CATEGORIES = [
    { id: 'general', name: 'General' },
    ...window.CATEGORIES.map(c => ({ id: c.id, name: c.name })),
  ];
})();
