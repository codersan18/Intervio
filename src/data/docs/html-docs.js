// HTML reference with copyable markup examples.
addDocs('html', 'Document and page structure', [
  {
    id: 'html-start', title: 'Your first HTML page',
    body: [
      `<p>HTML describes the content and structure of a web page. Save this example as <code>index.html</code> and open it in a browser. The head contains information about the page. The body contains the page's content.</p>`,
      CODE(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Community garden</title>
</head>
<body>
  <main>
    <h1>Community garden</h1>
    <p>Volunteer planting starts in April.</p>
  </main>
</body>
</html>`, 'html'),
    ],
  },
  {
    id: 'html-elements', title: 'Elements, attributes and nesting',
    body: [
      `<p>Most elements have opening and closing tags that enclose content. Attributes are written in the opening tag. Indentation helps you see the parent-child relationships. Void elements such as <code>img</code>, <code>input</code> and <code>br</code> have no closing tag or child content.</p>`,
      CODE(`<p>See our <strong>updated</strong> <a href="/schedule">schedule</a>.</p>
<img src="seedlings.jpg" alt="Seedlings in wooden trays">`, 'html'),
    ],
  },
  {
    id: 'html-attributes', title: 'Global and boolean attributes',
    body: [
      `<p>Use a unique <code>id</code> to identify an element and a reusable <code>class</code> for styling or selection. Custom <code>data-*</code> values are available to JavaScript through <code>dataset</code>. A boolean attribute such as <code>disabled</code> is true whenever it is present, even if its value is the string <code>false</code>.</p>`,
      CODE(`<p id="status" class="notice" data-state="closed">Bookings closed.</p>
<button type="button" disabled>Book a place</button>`, 'html'),
    ],
  },
  {
    id: 'html-landmarks', title: 'Landmarks and semantic elements',
    body: [
      `<p>Use <code>main</code> for the page's primary content and <code>nav</code> for major navigation groups. A self-contained piece such as a news story can use <code>article</code>. A thematic grouping can use <code>section</code> with a heading. Use <code>div</code> for a generic container.</p>`,
      CODE(`<header>
  <nav aria-label="Main">
    <a href="/">Home</a>
    <a href="/events">Events</a>
  </nav>
</header>
<main>
  <h1>Garden news</h1>
  <article>
    <h2>Spring planting</h2>
    <p>The first volunteer session is on Saturday.</p>
  </article>
</main>
<footer><a href="/contact">Contact us</a></footer>`, 'html'),
    ],
  },
  {
    id: 'html-text', title: 'Headings, paragraphs and emphasis',
    body: [
      `<p>Use heading levels to express the page hierarchy, with the main title usually at <code>h1</code>. Use CSS for visual size. Use <code>p</code> for paragraphs, <code>strong</code> for importance, <code>em</code> for stress emphasis and <code>pre</code> when whitespace must be preserved.</p>`,
      CODE(`<h1>Volunteer guide</h1>
<h2>What to bring</h2>
<p><strong>Bring gloves.</strong> Wear shoes you can get <em>really</em> muddy.</p>
<p>Use <code>garden</code> as your calendar tag.</p>`, 'html'),
    ],
  },
  {
    id: 'html-meta', title: 'Page titles, metadata and stylesheets',
    body: [
      `<p>Give each page a descriptive <code>title</code>. Declare UTF-8 near the start of the document. The viewport declaration helps mobile browsers lay out the page at the device width. A meta description gives search engines a summary they may use for a result snippet.</p>`,
      CODE(`<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Dates and details for garden workshops.">
  <title>Workshops | Community garden</title>
  <link rel="stylesheet" href="/styles.css">
</head>`, 'html'),
    ],
  },
]);

addDocs('html', 'Links, lists and media', [
  {
    id: 'html-links', title: 'Links, buttons and fragments',
    body: [
      `<p>A link with <code>href</code> navigates to a location, including a fragment identified by an element's <code>id</code>. A button performs an action. Write link text that identifies the destination when read on its own.</p>`,
      CODE(`<a href="/events">Browse upcoming events</a>
<a href="#schedule">Jump to the workshop schedule</a>
<button type="button">Show filters</button>
<h2 id="schedule">Workshop schedule</h2>`, 'html'),
    ],
  },
  {
    id: 'html-lists', title: 'Ordered, unordered and description lists',
    body: [
      `<p>Use <code>ol</code> for a sequence and <code>ul</code> for items whose order is flexible. Both use <code>li</code> children. Use <code>dl</code> with <code>dt</code> and <code>dd</code> for terms and their descriptions.</p>`,
      CODE(`<ol>
  <li>Choose a workshop.</li>
  <li>Reserve a place.</li>
</ol>
<dl>
  <dt>Location</dt>
  <dd>Greenhouse entrance</dd>
  <dt>Duration</dt>
  <dd>45 minutes</dd>
</dl>`, 'html'),
    ],
  },
  {
    id: 'html-tables', title: 'Data tables and headers',
    body: [
      `<p>Use a table for data with row and column relationships. Give it a <code>caption</code> and mark header cells with <code>th</code>. For a simple table, set <code>scope="col"</code> or <code>scope="row"</code> to associate a header with its data cells.</p>`,
      CODE(`<table>
  <caption>Workshop places</caption>
  <thead>
    <tr><th scope="col">Workshop</th><th scope="col">Places left</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Composting</th><td>4</td></tr>
    <tr><th scope="row">Seed saving</th><td>8</td></tr>
  </tbody>
</table>`, 'html'),
    ],
  },
  {
    id: 'html-images', title: 'Images, alt text and captions',
    body: [
      `<p>Describe an informative image's purpose in <code>alt</code> and use <code>alt=""</code> for decorative images. Use <code>figure</code> and <code>figcaption</code> when the image needs a visible caption. Intrinsic <code>width</code> and <code>height</code> let the browser reserve space before loading the file.</p>`,
      CODE(`<figure>
  <img src="/images/greenhouse.jpg" width="800" height="600"
       alt="Raised planting beds line both sides of the greenhouse">
  <figcaption>The greenhouse in early spring.</figcaption>
</figure>`, 'html'),
    ],
  },
  {
    id: 'html-responsive-images', title: 'Responsive images and picture',
    body: [
      `<p>Provide several widths of the same image with <code>srcset</code> and tell the browser the intended display width with <code>sizes</code>. Use <code>picture</code> and conditional <code>source</code> elements when you need different crops or formats. Keep the fallback <code>img</code> inside <code>picture</code>.</p>`,
      CODE(`<img src="/images/garden-800.jpg"
     srcset="/images/garden-400.jpg 400w,
             /images/garden-800.jpg 800w,
             /images/garden-1200.jpg 1200w"
     sizes="(max-width: 600px) 100vw, 600px"
     alt="Rows of vegetables in the community garden">`, 'html'),
      `<p><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images">MDN guide to responsive images</a></p>`,
    ],
  },
  {
    id: 'html-video', title: 'Video, audio and captions',
    body: [
      `<p>Use built-in media controls unless your custom controls provide the same access. For prerecorded video with audio, provide captions with a <code>track</code> element and a WebVTT file. Provide a transcript alongside audio-only content.</p>`,
      CODE(`<video controls preload="metadata" width="640" height="360">
  <source src="/media/seed-saving.mp4" type="video/mp4">
  <track kind="captions" src="/media/seed-saving.en.vtt"
         srclang="en" label="English" default>
  <a href="/media/seed-saving.mp4">Download the video</a>
</video>`, 'html'),
    ],
  },
]);

addDocs('html', 'Forms and native controls', [
  {
    id: 'html-form-submission', title: 'Forms, methods and submitted values',
    body: [
      `<p>The <code>action</code> is the submission URL. A GET form puts named values in the URL query string and works well for searches. POST puts form data in the request body. Give each field a <code>name</code> so its value can be included.</p>`,
      CODE(`<form action="/events" method="get">
  <label for="event-query">Search events</label>
  <input type="search" id="event-query" name="q" required>
  <button type="submit">Search</button>
</form>`, 'html'),
    ],
  },
  {
    id: 'html-labels', title: 'Labels, groups and field instructions',
    body: [
      `<p>Associate a visible label with a control by matching the label's <code>for</code> to the control's <code>id</code>. Give related controls a group name with <code>fieldset</code> and <code>legend</code>. Use <code>aria-describedby</code> to connect extra instructions to an input.</p>`,
      CODE(`<fieldset>
  <legend>Contact details</legend>
  <label for="email">Email address</label>
  <input id="email" name="email" type="email"
         autocomplete="email" aria-describedby="email-hint">
  <p id="email-hint">We use this address for workshop reminders.</p>
</fieldset>`, 'html'),
      `<p><a href="https://www.w3.org/WAI/tutorials/forms/labels/">W3C WAI guide to labeling controls</a></p>`,
    ],
  },
  {
    id: 'html-input-types', title: 'Input types, autocomplete and inputmode',
    body: [
      `<p>Pick the input type that matches the data, such as <code>email</code>, <code>date</code> or <code>number</code>. Set <code>autocomplete</code> to describe common fields. Use <code>inputmode</code> to suggest a keyboard layout. Identifiers containing digits, such as postal codes, can still be text.</p>`,
      CODE(`<label for="zip">US ZIP code</label>
<input id="zip" name="zip" type="text" autocomplete="postal-code"
       inputmode="numeric" pattern="[0-9]{5}" maxlength="5">`, 'html'),
    ],
  },
  {
    id: 'html-choice-controls', title: 'Checkboxes, radios and selects',
    body: [
      `<p>Checkboxes represent independent choices. A set of radio buttons with the same <code>name</code> represents one choice. A <code>select</code> lists options in a menu. Give each choice a value the server can recognize.</p>`,
      CODE(`<fieldset>
  <legend>Preferred workshop time</legend>
  <label><input type="radio" name="time" value="morning" required> Morning</label>
  <label><input type="radio" name="time" value="afternoon"> Afternoon</label>
</fieldset>
<label><input type="checkbox" name="reminders" value="yes"> Send reminders</label>`, 'html'),
    ],
  },
  {
    id: 'html-validation', title: 'Constraint validation and error messages',
    body: [
      `<p>Use <code>required</code>, <code>min</code>, <code>max</code> and similar attributes to catch invalid input before submission. Server-side validation still applies. For a custom error, explain how to fix the problem, associate the message with the field and set <code>aria-invalid="true"</code> while the error is present.</p>`,
      CODE(`<label for="places">Number of places</label>
<input id="places" name="places" type="number" min="1" max="4" required>`, 'html'),
    ],
  },
  {
    id: 'html-file-uploads', title: 'File uploads and form encoding',
    body: [
      `<p>For a standard form that uploads files, use POST with <code>enctype="multipart/form-data"</code>. The <code>accept</code> attribute guides the file picker. The server checks the uploaded content and size.</p>`,
      CODE(`<form action="/photos" method="post" enctype="multipart/form-data">
  <label for="photo">Garden photo</label>
  <input id="photo" name="photo" type="file" accept="image/jpeg,image/png" required>
  <button type="submit">Upload photo</button>
</form>`, 'html'),
    ],
  },
]);

addDocs('html', 'Accessibility and browser behavior', [
  {
    id: 'html-keyboard', title: 'Keyboard focus and skip links',
    body: [
      `<p>Keep keyboard focus order aligned with the reading order. Links and buttons already support keyboard activation. Keep the focus indicator visible. A skip link lets users jump past repeated navigation to the main content.</p>`,
      CODE(`<a href="#content">Skip to main content</a>
<nav aria-label="Main"><a href="/events">Events</a></nav>
<main id="content" tabindex="-1">
  <h1>Volunteer resources</h1>
</main>`, 'html'),
    ],
  },
  {
    id: 'html-accessible-names', title: 'Accessible names and ARIA',
    body: [
      `<p>Use native elements for their roles and behavior. Text inside a button and an associated form label typically provide accessible names. For an icon-only button, give it a short name with <code>aria-label</code>. A changed ARIA role alone leaves keyboard behavior up to your code.</p>`,
      CODE(`<button type="button" aria-label="Close workshop details">
  <span aria-hidden="true">×</span>
</button>`, 'html'),
    ],
  },
  {
    id: 'html-details', title: 'Disclosure with details and summary',
    body: [
      `<p>Use <code>details</code> for content that can be expanded or collapsed. Put a short label in its first <code>summary</code> child. Add the boolean <code>open</code> attribute when the disclosure should start expanded.</p>`,
      CODE(`<details>
  <summary>What should I bring?</summary>
  <p>Bring gloves, water and closed-toe shoes.</p>
</details>`, 'html'),
    ],
  },
  {
    id: 'html-dialog', title: 'Modal dialogs',
    body: [
      `<p>Open a native <code>dialog</code> with <code>showModal()</code> to make the rest of the document inert. Give the dialog a name, provide a close button and choose a sensible starting focus. A form with <code>method="dialog"</code> can close it without submitting a network request.</p>`,
      CODE(`<button id="show-hours" type="button">Show garden hours</button>
<dialog id="hours" aria-labelledby="hours-title">
  <h2 id="hours-title">Garden hours</h2>
  <p>Open 8 a.m. to 6 p.m. on weekdays.</p>
  <form method="dialog"><button autofocus>Close</button></form>
</dialog>
<script>
  const dialog = document.querySelector('#hours');
  document.querySelector('#show-hours').addEventListener('click', () => {
    dialog.showModal();
  });
</script>`, 'html'),
      `<p><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog">MDN dialog reference</a></p>`,
    ],
  },
  {
    id: 'html-script-loading', title: 'Script loading with async, defer and modules',
    body: [
      `<p>A classic external script without <code>async</code> or <code>defer</code> pauses parsing when the parser reaches it. <code>defer</code> downloads in parallel and executes after parsing, in document order. <code>async</code> executes when ready, which can be before parsing finishes. Module scripts are deferred by default.</p>`,
      CODE(`<script defer src="/js/menu.js"></script>
<script async src="/js/independent-widget.js"></script>
<script type="module" src="/js/app.js"></script>`, 'html'),
      `<p><a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script">MDN script element reference</a></p>`,
    ],
  },
  {
    id: 'html-dom', title: 'The DOM and parser corrections',
    body: [
      `<p>The browser turns HTML source into a tree called the DOM. It can insert or move elements while parsing. For example, a table row written directly inside a table in source can appear under an inserted <code>tbody</code> in the DOM. Inspect the Elements panel when a selector behaves differently from what the source suggests.</p>`,
      CODE(`<table>
  <tbody>
    <tr><td>Workshop registration opens Friday.</td></tr>
  </tbody>
</table>`, 'html'),
    ],
  },
]);
