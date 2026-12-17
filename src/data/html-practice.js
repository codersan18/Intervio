// Predicates receive a detached HTML fragment. They inspect markup without rendering it.
(() => {
  const text = (node) => node?.textContent.replace(/\s+/g, ' ').trim() || '';
  function hasLabel(root, control) {
    return [...root.querySelectorAll('label')].some(label => {
      if (!text(label)) return false;
      const target = label.getAttribute('for');
      if (target !== null) return Boolean(target) && root.getElementById(target) === control;
      return label.querySelector('button, input:not([type="hidden" i]), meter, output, progress, select, textarea') === control;
    });
  }
  const registrationForm = (root) => root.querySelector('form[action="/register"][method="post" i]');
  const formControls = (root) => Array.from(registrationForm(root)?.elements || []);
  const labeledField = (root, selector) => formControls(root).some(control =>
    control.matches(selector) && !control.matches(':disabled') && hasLabel(root, control));
  const submitControl = (root) => formControls(root).some(control => {
    if (control.type !== 'submit' || control.matches(':disabled')) return false;
    return control.localName === 'button' ? text(control) : (control.getAttribute('value') ?? 'Submit').trim();
  });

  window.HTML_PROBLEMS = [
    {
      id: 'html-semantic-article',
      title: 'Structure a semantic article',
      difficulty: 'Easy',
      tags: ['Landmarks', 'Headings'],
      description: `<p>Mark up a short article called <strong>City gardens</strong>. Add a page-level <code>&lt;header&gt;</code> and <code>&lt;footer&gt;</code> outside the main content. Put the article and its heading and paragraph inside one <code>&lt;main&gt;</code>.</p>`,
      hint: 'Use article for a self-contained piece of writing, and main for the dominant content of the page.',
      starter: { html: `<div>Community journal</div>
<div>
  <h2>City gardens</h2>
  <p>Small gardens can make room for pollinators.</p>
</div>
<div>Community journal archive</div>` },
      solution: { html: `<header>Community journal</header>
<main>
  <article>
    <h1>City gardens</h1>
    <p>Small gardens can make room for pollinators.</p>
  </article>
</main>
<footer>Community journal archive</footer>` },
      checks: [
        ['A page-level header and footer sit outside the main content', root =>
          ['header', 'footer'].every(tag => [...root.querySelectorAll(tag)].some(element =>
            !element.closest('main, article, section, aside, nav') && text(element)))],
        ['One main element contains an article', root =>
          root.querySelectorAll('main').length === 1 && root.querySelector('main article')],
        ['The article contains the only h1, titled City gardens', root =>
          root.querySelectorAll('h1').length === 1 && text(root.querySelector('main article h1')) === 'City gardens'],
        ['The article has a paragraph with text', root =>
          [...root.querySelectorAll('main article p')].some(paragraph => text(paragraph))],
      ],
    },
    {
      id: 'html-page-navigation',
      title: 'Link to sections on a page',
      difficulty: 'Easy',
      tags: ['Navigation', 'Fragment links'],
      description: `<p>Put two descriptive links in a <code>&lt;nav&gt;</code>. Link to <code>#schedule</code> and <code>#location</code>. Give each destination section the matching unique ID and a heading.</p>`,
      hint: 'The part after # in a link must match the destination element’s id.',
      starter: { html: `<div>Schedule | Location</div>
<section><h2>Schedule</h2><p>Saturday at 10 am.</p></section>
<section><h2>Location</h2><p>Library meeting room.</p></section>` },
      solution: { html: `<nav aria-label="Workshop">
  <a href="#schedule">Schedule</a>
  <a href="#location">Location</a>
</nav>
<section id="schedule"><h2>Schedule</h2><p>Saturday at 10 am.</p></section>
<section id="location"><h2>Location</h2><p>Library meeting room.</p></section>` },
      checks: [
        ['A nav contains a named link to #schedule', root =>
          [...root.querySelectorAll('nav a[href="#schedule"]')].some(link => text(link))],
        ['A nav contains a named link to #location', root =>
          [...root.querySelectorAll('nav a[href="#location"]')].some(link => text(link))],
        ['Each fragment points to exactly one section with a heading', root =>
          ['schedule', 'location'].every(id => root.querySelectorAll(`[id="${id}"]`).length === 1 &&
            text(root.querySelector(`section[id="${id}"] :is(h1, h2, h3, h4, h5, h6)`)))],
      ],
    },
    {
      id: 'html-accessible-images',
      title: 'Describe meaningful and decorative images',
      difficulty: 'Easy',
      tags: ['Images', 'Alternative text'],
      description: `<p>Place <code>bicycle.jpg</code>, which shows a red bicycle beside a brick wall, in a <code>&lt;figure&gt;</code> with nonempty alt text and a caption. Give the decorative <code>divider.svg</code> an explicitly empty <code>alt=""</code>.</p>`,
      hint: 'An empty alt attribute is intentional for decoration. An informative image needs a short description.',
      starter: { html: `<img src="bicycle.jpg">
<p>From the neighborhood photo walk.</p>
<img src="divider.svg">` },
      solution: { html: `<figure>
  <img src="bicycle.jpg" alt="A red bicycle beside a brick wall">
  <figcaption>From the neighborhood photo walk.</figcaption>
</figure>
<img src="divider.svg" alt="">` },
      checks: [
        ['The bicycle image is inside a figure and has nonempty alt text', root =>
          [...root.querySelectorAll('figure img[src="bicycle.jpg"]')].some(image => image.alt.trim())],
        ['The bicycle figure has a caption with text', root =>
          [...root.querySelectorAll('figure:has(img[src="bicycle.jpg"]) > figcaption')].some(caption => text(caption))],
        ['The decorative image has an explicitly empty alt attribute', root =>
          root.querySelector('img[src="divider.svg"][alt=""]')],
      ],
    },
    {
      id: 'html-registration-form',
      title: 'Build a labeled registration form',
      difficulty: 'Medium',
      tags: ['Forms', 'Labels', 'Validation'],
      description: `<p>Make a form that uses POST to submit to <code>/register</code>. Add a required email input named <code>email</code> and a required checkbox named <code>terms</code>. Give each input an associated label with text and add an enabled submit control with a label.</p>`,
      hint: 'A label can wrap its input or use for with the input’s unique id. Required and name belong on the input.',
      starter: { html: `<form>
  <input placeholder="Email address">
  <input type="checkbox">
  <button type="button">Register</button>
</form>` },
      solution: { html: `<form action="/register" method="post">
  <label for="registration-email">Email address</label>
  <input id="registration-email" name="email" type="email" required>
  <label><input type="checkbox" name="terms" required> I accept the terms</label>
  <button type="submit">Register</button>
</form>` },
      checks: [
        ['The form submits a POST request to /register', registrationForm],
        ['A labeled, required email input submits as email', root =>
          labeledField(root, 'input[type="email" i][name="email"][required]')],
        ['A labeled, required checkbox submits as terms', root =>
          labeledField(root, 'input[type="checkbox" i][name="terms"][required]')],
        ['The form has an enabled, labeled submit control', submitControl],
      ],
    },
    {
      id: 'html-schedule-table',
      title: 'Make a table with row and column headers',
      difficulty: 'Medium',
      tags: ['Tables', 'Header scope'],
      description: `<p>Build a workshop table with a caption. Use a header row in <code>&lt;thead&gt;</code> with two column headers marked <code>scope="col"</code>. Put at least two rows in <code>&lt;tbody&gt;</code>. Each needs a row header marked <code>scope="row"</code> followed by a time cell.</p>`,
      hint: 'Use th for headers and td for data. Scope tells assistive technology whether the header applies to a row or column.',
      starter: { html: `<table>
  <tr><td>Workshop</td><td>Time</td></tr>
  <tr><td>HTML</td><td>10:00</td></tr>
  <tr><td>CSS</td><td>11:00</td></tr>
</table>` },
      solution: { html: `<table>
  <caption>Workshop schedule</caption>
  <thead>
    <tr><th scope="col">Workshop</th><th scope="col">Time</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">HTML</th><td>10:00</td></tr>
    <tr><th scope="row">CSS</th><td>11:00</td></tr>
  </tbody>
</table>` },
      checks: [
        ['The table has a caption with text', root => text(root.querySelector('table')?.caption)],
        ['The header row has two column headers with text', root => {
          const cells = [...(root.querySelector('table')?.tHead?.rows[0]?.cells || [])];
          return cells.length === 2 && cells.every(cell => cell.matches('th[scope="col" i]') && text(cell));
        }],
        ['At least two body rows have a scoped row header and a time cell', root => {
          const rows = [...(root.querySelector('table')?.tBodies || [])].flatMap(body => [...body.rows]);
          return rows.length >= 2 && rows.every(({ cells }) =>
            cells.length === 2 && cells[0].matches('th[scope="row" i]') && text(cells[0]) &&
            cells[1].localName === 'td' && text(cells[1]));
        }],
      ],
    },
    {
      id: 'html-native-disclosure',
      title: 'Make a native FAQ disclosure',
      difficulty: 'Easy',
      tags: ['Details', 'Summary'],
      description: `<p>Turn each FAQ entry into a <code>&lt;details&gt;</code> disclosure. Put the question in a <code>&lt;summary&gt;</code> as the first element inside it, then put the answer in a paragraph. Leave both entries collapsed initially.</p>`,
      hint: 'A details element starts collapsed unless it has the open attribute.',
      starter: { html: `<h2>What should I bring?</h2>
<p>Bring a notebook.</p>
<h2>When do doors open?</h2>
<p>Doors open at 9:30 am.</p>` },
      solution: { html: `<details>
  <summary>What should I bring?</summary>
  <p>Bring a notebook.</p>
</details>
<details>
  <summary>When do doors open?</summary>
  <p>Doors open at 9:30 am.</p>
</details>` },
      checks: [
        ['There are two details disclosures', root => root.querySelectorAll('details').length === 2],
        ['Each disclosure begins with a summary containing a question', root =>
          root.querySelectorAll('details').length === 2 && [...root.querySelectorAll('details')].every(details =>
            details.firstElementChild?.localName === 'summary' && text(details.firstElementChild))],
        ['Each disclosure has an answer paragraph and starts collapsed', root =>
          root.querySelectorAll('details').length === 2 && [...root.querySelectorAll('details')].every(details =>
            !details.open && [...details.children].some(child => child.localName === 'p' && text(child)))],
      ],
    },
  ];
})();
