// Assignment result checks use the outcome already reviewed for each guide.
// Fixed questions take precedence where an outcome has several parts or needs explicit wording.
window.DocAssignments = (() => {
  const fieldsByPage = {
    'javascript/functions': [
      ['Total for 8, 3, and 5', '29'], ['Total for 8, 0, and 0', '0']
    ],
    'javascript/arithmetic': [['Number of full groups', '4'], ['Items left over', '1']],
    'javascript/output': [['Product for price 4 and quantity 3', '12']],
    'javascript/let': [['First value logged', '5'], ['Second value logged', '2']],
    'javascript/numbers': [
      ['Result using exact equality', 'false', 'no'], ['Result using a small tolerance', 'true', 'yes']
    ],
    'python/py-intro': [['Total for the revised input', '10']],
    'dsa/dsa-doc-complexity': [['Final count that grows linearly', '8'], ['Final count that grows quadratically', '64']],
    'dsa/dsa-doc-linked-lists': [['Nodes visited from A in order', 'A, B, C', 'A B C', 'A → B → C']],
    'html/html-elements': [['What semantic emphasis does the strong element give the chosen words?', 'strong', 'strong emphasis', 'importance', 'strong importance']],
    'angular/ng-intro': [['What controls the displayed heading text?', 'component property', 'property', 'component field']],
    'api-design/api-doc-methods': [['First HTTP method', 'GET'], ['Second HTTP method', 'PUT'], ['Third HTTP method', 'POST']],
    'spring-boot/spring-boot-doc-start': [['Text returned from your own local route', 'Ready']],
    'git/git-doc-areas': [['Option that displays the staged edit', '--staged', '--cached', 'git diff --staged', 'git diff --cached']],
    'system-design/system-design-doc-latency': [['Approximate p50 in milliseconds', '80', '80 ms'], ['Approximate p95 in milliseconds', '300', '300 ms']],
    'python/py-for': [['Sum for [4, 1, 6, 0]', '10'], ['Sum for an empty list', '0']],
    'dsa/dsa-doc-prefix-sums': [['Inclusive sum from 0 to 3', '14'], ['Inclusive sum from 2 to 2', '3']],
    'html/html-labels': [['Which label attribute must match the input’s id?', 'for']],
    'css/css-flexbox': [
      ['Value of flex-direction while the links stack', 'column'], ['Number of gaps', '2', 'two']
    ],
    'typescript/ts-union-types': [
      ['Label for queued', 'Waiting'], ['Label for done', 'Ready'], ['Label for failed', 'Try again'],
      ['Does the type checker accept "unknown"?', 'No', 'false', 'rejects it', 'rejected']
    ],
    'react/react-props': [['Ada’s displayed role', 'Designer'], ['Lin’s displayed role', 'Developer']],
    'angular/ng-interpolation': [['Displayed book quantity', '3'], ['Displayed cost', '15']],
    'nextjs/nextjs-doc-handlers': [
      ['HTTP status', '200', '200 OK'], ['JSON count', '3'], ['JSON category', 'movies']
    ],
    'java/java-doc-methods': [['Total after the discount', '19'], ['Total without a discount', '24']],
    'spring-boot/spring-boot-doc-properties': [['Port shown in the startup log', '8082']],
    'nodejs/node-path': [['Printed filename', 'notes.txt'], ['Printed extension, including the dot', '.txt']],
    'csharp/csharp-doc-methods': [['Total including the fee', '17'], ['Total for the empty order', '0']],
    'golang/go-doc-functions': [
      ['Whole minutes for 125 seconds', '2'], ['Seconds left over from 125', '5'],
      ['Whole minutes for 60 seconds', '1'], ['Seconds left over from 60', '0']
    ],
    'api-design/api-doc-status': [
      ['Status for a newly created book', '201', '201 Created'],
      ['Status when an existing book is returned', '200', '200 OK'],
      ['Status for a missing book ID', '404', '404 Not Found']
    ],
    'system-design/system-design-doc-capacity': [
      ['Average requests per second', '20', '20 rps'], ['Peak requests per second', '80', '80 rps']
    ],
    'sql/sql-filter': [
      ['First book title', 'Field Guide'], ['First book’s page count', '80'],
      ['Second book title', 'Atlas'], ['Second book’s page count', '120']
    ],
    'postgresql/pg-doc-aggregate': [
      ['Team in the first row', 'North'], ['South’s total', '17'], ['South’s sale_count', '2']
    ],
    'mongodb/mongo-doc-query': [
      ['First book title', 'Field Guide'], ['Second book title', 'Atlas'],
      ['Which default field must the projection hide?', '_id']
    ],
    'pandas/pandas-doc-filter': [
      ['Title in the first sorted row', 'Field Guide'], ['Title in the second sorted row', 'Atlas']
    ],
    'git/git-doc-stage': [
      ['File in the staged list', 'notes.txt'], ['Status of ideas.txt', 'untracked', '??']
    ],
    'linux/linux-doc-sort-uniq': [
      ['Most frequent fruit', 'pear'], ['Count for that fruit', '3'], ['Count for each other fruit', '1']
    ],
    'docker/docker-doc-dockerfile': [['Line printed by the container', 'Ready to learn']],
    'kubernetes/k8s-doc-labels': [
      ['Pod matched by both labels', 'notes-web'], ['Additional pod matched by tier=web alone', 'shop-web']
    ],
    'cloud/cloud-doc-backups': [
      ['Target missed by the drill', 'RPO', 'recovery point objective'],
      ['Target met by the drill', 'RTO', 'recovery time objective']
    ],
    'cicd/cicd-doc-matrix': [['Number of matrix jobs', '4', 'four']],
    'ai-engineering/ai-structured-output': [
      ['Is a billing response with a boolean valid?', 'yes', 'true', 'valid', 'pass', 'passes'],
      ['Is a JSON string in the urgent field valid?', 'no', 'false', 'invalid', 'fail', 'fails'],
      ['Is a response with an unknown category valid?', 'no', 'false', 'invalid', 'fail', 'fails']
    ],
    'ai-workflows/aw-routing': [
      ['Queue for returns', 'refunds'], ['Queue for billing', 'payments'], ['Queue for an empty category', 'human review']
    ]
  };

  const codeByPage = {
    'html/html-labels': {
      lang: 'html', instruction: 'Submit the markup for both fields. The checker inspects the labels, ids, and names.',
      checks: [
        ['The email input keeps a visible label', root => labelledInput(root, 'Email address')?.type === 'email'],
        ['The Display name label points to an input', root => labelledInput(root, 'Display name')?.type === 'text'],
        ['Both fields have different names', root => {
          const names = ['Email address', 'Display name'].map(label => labelledInput(root, label)?.name);
          return names.every(Boolean) && names[0] !== names[1];
        }]
      ]
    },
    'css/css-flexbox': {
      lang: 'css', instruction: 'Enter CSS for the three-link menu. The Contact link is already included in this check’s preview.',
      starter: '.menu {\n  display: flex;\n  gap: 12px;\n}',
      fixture: '<nav class="menu"><a href="#home">Home</a><a href="#about">About</a><a href="#contact">Contact</a></nav>',
      checks: [
        ['The menu uses flexbox', ({ style }) => ['flex', 'inline-flex'].includes(style('.menu').display)],
        ['The links are arranged in a column', ({ style }) => style('.menu').flexDirection === 'column'],
        ['The vertical gap stays at 12 pixels', ({ style }) => style('.menu').rowGap === '12px']
      ]
    },
    'javascript/functions': {
      lang: 'js', instruction: 'Keep the name ticketTotal and return the total. The checker calls it with several inputs.',
      fnName: 'ticketTotal', tests: [
        { label: 'Adds the delivery fee once', args: [8, 3, 5], expected: 29 },
        { label: 'Handles an empty order', args: [8, 0, 0], expected: 0 },
        { label: 'Handles a different price and quantity', args: [5, 2, 4], expected: 14 }
      ]
    },
    'javascript/arithmetic': {
      lang: 'js', instruction: 'Print the number of full groups, then the remainder, on separate lines.',
      starter: 'const items = 17;\nconst groupSize = 4;\n// Print the number of full groups and the remainder.',
      output: ['4', '1']
    },
    'python/py-for': {
      lang: 'py', instruction: 'Put your loop in qualifying_total(points) and return the sum. The checker passes in each list.',
      starter: 'def qualifying_total(points):\n    total = 0\n    # Add only the qualifying points.\n    return total',
      fnName: 'qualifying_total', tests: [
        { label: 'Includes qualifying scores', args: [[4, 1, 6, 0]], expected: 10 },
        { label: 'Handles an empty list', args: [[]], expected: 0 },
        { label: 'Includes scores of exactly four', args: [[3, 4, 4, 2]], expected: 8 }
      ]
    },
    'dsa/dsa-doc-prefix-sums': {
      lang: 'js', instruction: 'Add sumRange(start, end) to the example and return the inclusive total.',
      fnName: 'sumRange', tests: [
        { label: 'Whole range', args: [0, 3], expected: 14 },
        { label: 'Single position', args: [2, 2], expected: 3 },
        { label: 'Middle range', args: [1, 2], expected: 8 }
      ]
    },
    'typescript/ts-union-types': {
      lang: 'ts', instruction: 'Keep the function name label. These tests check the labels it returns for the three valid values.',
      fnName: 'label', tests: [
        { label: 'Queued status', args: ['queued'], expected: 'Waiting' },
        { label: 'Done status', args: ['done'], expected: 'Ready' },
        { label: 'Failed status', args: ['failed'], expected: 'Try again' }
      ]
    },
    'nodejs/node-path': {
      lang: 'node', instruction: 'Print the filename on the first line and the extension on the second.',
      output: ['notes.txt', '.txt']
    },
    'system-design/system-design-doc-capacity': {
      lang: 'js', instruction: 'Print the average and peak rates as numbers on separate lines.',
      output: ['20', '80']
    },
    'sql/sql-filter': {
      lang: 'sql', instruction: 'Keep the sample books and return the title and pages columns in page-count order.',
      columns: ['title', 'pages'], output: ['Field Guide | 80', 'Atlas | 120']
    },
    'pandas/pandas-doc-filter': {
      lang: 'pandas', instruction: 'Keep the sample DataFrame and print the sorted title and pages using to_string(index=False).',
      output: ['title pages', 'Field Guide 80', 'Atlas 120']
    },
    'ai-workflows/aw-routing': {
      lang: 'py', instruction: 'Keep the name route and return a queue name for each category.',
      fnName: 'route', tests: [
        { label: 'Returns route to refunds', args: ['returns'], expected: 'refunds' },
        { label: 'Billing keeps its route', args: ['billing'], expected: 'payments' },
        { label: 'Empty categories go to review', args: [''], expected: 'human review' },
        { label: 'Shipping keeps its route', args: ['shipping'], expected: 'delivery' }
      ]
    }
  };

  function labelledInput(root, text) {
    const label = [...root.querySelectorAll('label[for]')].find(node => node.textContent.trim().toLowerCase() === text.toLowerCase());
    const id = label?.htmlFor;
    if (!id) return null;
    const elements = [...root.querySelectorAll('[id]')].filter(element => element.id === id);
    return elements.length === 1 && elements[0].matches('input:not(:disabled)') ? elements[0] : null;
  }

  const ordinary = new Set((
    'a an after again all also and are as at be before both but by can could did do does each either for from had has have ' +
    'here how if in into is it its may more must next nor of on one only or other out over per same should so some such than ' +
    'that the their them then there these they this those through to too two up use used using was were what when where which ' +
    'while who will with without would your you output result produces gives returns shows appears remains first second value ' +
    'values change changed changing correct expected still keeps works lists work run runs running reading appear appearing ' +
    'include includes including contains containing identify identifies come comes seen see stays retain retains gives maps ' +
    'map uses displays display prints print show needs remains local selected original new named another repeated revised ' +
    'number count line lines step list message program way action phase project file'
  ).split(' '));

  function fromOutcome(outcome, task) {
    // Prefer concrete numbers, named strings and code identifiers, then a term in context.
    const taskWords = new Set(normalize(task).split(/[^\w.-]+/));
    const candidates = [...outcome.matchAll(/"([^"\n]+)"|“([^”\n]+)”|(?<=\[)[−-]?\d+(?:,\s*[−-]?\d+)+(?=\])|(?<![\w.])[−-]?\d+(?:(?:,\d{3}(?!\d))+)?(?:[./]\d+)*(?:%|[a-z]\b)?|\$?[A-Za-z_][\w$]*(?:[./:-][\w$]+)*/g)]
      .map(match => {
        const literal = match[1] ?? match[2];
        const answer = literal ?? match[0];
        let priority = 0;
        if (literal) priority = 4;
        else if (/^[−-]?\d/.test(answer)) priority = 5;
        else if (/[$_.:/-]/.test(answer) || /[a-z][A-Z]/.test(answer) || /^[A-Z]{2,}$/.test(answer)) priority = 3;
        else if (answer.length > 2 && !ordinary.has(answer.toLowerCase())) priority = 1;
        const inTask = taskWords.has(normalize(answer));
        const score = priority * 4 + (inTask ? 0 : 2) + Math.min(answer.length, 20) / 20;
        return { start: match.index + (literal ? 1 : 0), answer, priority, score };
      })
      .sort((a, b) => b.score - a.score);
    const best = candidates[0];
    if (!best) return [{ label: 'Expected result', answers: [outcome] }];
    const maskRepeated = context => context.replace(
      new RegExp('(?<![\\w$])' + best.answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w$])', 'gi'),
      '____'
    );
    return [{
      before: maskRepeated(outcome.slice(0, best.start)),
      after: maskRepeated(outcome.slice(best.start + best.answer.length)),
      answers: [best.answer]
    }];
  }

  function normalize(value) {
    const text = value.trim().normalize('NFKC').replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
      .replace(/\u2212/g, '-').replace(/\s+/g, ' ');
    const unquoted = text.replace(/^(["'])(.+)\1$/, '$2');
    // Retain punctuation that is part of a filename, expression, decimal, or command.
    return unquoted.replace(/([a-z0-9])\.$/i, '$1').replace(/\s*,\s*/g, ',').toLowerCase();
  }

  function agrees(submission, expected) {
    const actual = normalize(submission);
    const answer = normalize(expected);
    if (actual === answer) return true;
    const number = /^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/;
    if (!number.test(actual) || !number.test(answer)) return false;
    const canonical = value => {
      const [signed, fraction = ''] = value.replaceAll(',', '').split('.');
      const integer = signed.replace(/^[+-]/, '').replace(/^0+(?=\d)/, '');
      const decimals = fraction.replace(/0+$/, '');
      return (signed.startsWith('-') && (integer !== '0' || decimals) ? '-' : '') + integer + (decimals ? '.' + decimals : '');
    };
    return canonical(actual) === canonical(answer);
  }

  function fields(trackId, pageId, outcome, task) {
    const authored = fieldsByPage[trackId + '/' + pageId];
    return authored ? authored.map(([label, ...answers]) => ({ label, answers })) : fromOutcome(outcome, task);
  }

  function codeCheck(trackId, pageId) {
    const key = trackId + '/' + pageId;
    return codeByPage[key] || window.DocCodeExercises[key];
  }

  return { fields, agrees, codeCheck, authoredPages: Object.keys(fieldsByPage), codePages: [...Object.keys(codeByPage), ...Object.keys(window.DocCodeExercises)] };
})();
