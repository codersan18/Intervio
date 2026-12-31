// Short paths reuse the same lessons, exercises, and progress as the rest of Intervio.
window.LEARNING_GOALS = [
  {
    id: 'javascript-basics',
    title: 'Learn JavaScript basics',
    description: 'Start with variables, loops, and functions, then solve a first JavaScript problem.',
    steps: [
      { trackId: 'javascript', lessonId: 'js-intro' },
      { trackId: 'javascript', lessonId: 'js-variables' },
      { trackId: 'javascript', lessonId: 'js-control' },
      { trackId: 'javascript', lessonId: 'js-functions' },
      { problemId: 'fizzbuzz', language: 'js' }
    ]
  },
  {
    id: 'python-basics',
    title: 'Learn Python basics',
    description: 'Write functions, work with lists, and practise sorting data in Python.',
    steps: [
      { trackId: 'python', lessonId: 'py-basics' },
      { trackId: 'python', lessonId: 'py-control' },
      { trackId: 'python', lessonId: 'py-functions' },
      { trackId: 'python', lessonId: 'py-lists' },
      { trackId: 'python', lessonId: 'py-sorting' },
      { problemId: 'python-team-badges' }
    ]
  },
  {
    id: 'first-web-page',
    title: 'Build a first web page',
    description: 'Structure a page with HTML and learn how to lay it out with CSS.',
    steps: [
      { trackId: 'html', lessonId: 'html-structure' },
      { problemId: 'html-semantic-article' },
      { trackId: 'css', lessonId: 'css-cascade' },
      { trackId: 'css', lessonId: 'css-layout' },
      { problemId: 'css-flex-toolbar' }
    ]
  },
  {
    id: 'sql-queries',
    title: 'Query data with SQL',
    description: 'Filter and sort records, then summarise groups with aggregate queries.',
    steps: [
      { trackId: 'sql', lessonId: 'sql-select' },
      { problemId: 'sql-ticket-priority' },
      { trackId: 'sql', lessonId: 'sql-aggregates' },
      { trackId: 'sql', lessonId: 'sql-joins' },
      { problemId: 'sql-paid-sales' }
    ]
  },
  {
    id: 'coding-interviews',
    title: 'Prepare for coding interviews',
    description: 'Learn how to reason about running time, use hash maps, and search sorted data.',
    steps: [
      { trackId: 'dsa', lessonId: 'dsa-bigo' },
      { trackId: 'dsa', lessonId: 'dsa-hashmap' },
      { problemId: 'two-sum' },
      { trackId: 'dsa', lessonId: 'dsa-binary-search' },
      { problemId: 'binary-search' }
    ]
  }
];
