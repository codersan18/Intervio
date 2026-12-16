// CSS reference with copyable stylesheet examples.
addDocs('css', 'Selectors and the cascade', [
  {
    id: 'css-start', title: 'Your first stylesheet',
    body: [
      `<p>CSS controls how a document looks and lays out. Link a stylesheet in the HTML head with <code>&lt;link rel="stylesheet" href="styles.css"&gt;</code>. A rule consists of a selector and a block of property-value declarations. This example styles any element with <code>class="notice"</code>.</p>`,
      CODE(`.notice {
  background-color: #eef5ff;
  color: #123157;
  padding: 1rem;
}`, 'css'),
    ],
  },
  {
    id: 'css-selectors', title: 'Selectors and combinators',
    body: [
      `<p>Type, class, ID and attribute selectors match elements by different features. A space selects descendants, <code>&gt;</code> selects direct children, <code>+</code> selects the next sibling, and <code>~</code> selects later siblings with the same parent. A comma groups independent selectors.</p>`,
      CODE(`.menu > li { padding-block: 0.5rem; }
.menu a[aria-current="page"] { font-weight: 700; }
h2 + p { margin-block-start: 0.5rem; }`, 'css'),
    ],
  },
  {
    id: 'css-pseudos', title: 'Pseudo-classes and pseudo-elements',
    body: [
      `<p>A pseudo-class matches a state or relationship, such as <code>:focus-visible</code> or <code>:nth-child()</code>. A pseudo-element targets a part of an element, such as <code>::first-line</code>, or adds a generated box, such as <code>::before</code>. Keep essential text in the document.</p>`,
      CODE(`.action:focus-visible { outline: 3px solid currentColor; }
.results > :nth-child(even) { background-color: #f1f5f9; }
.article p::first-line { font-weight: 600; }`, 'css'),
    ],
  },
  {
    id: 'css-specificity', title: 'Specificity, :is(), :where() and :has()',
    body: [
      `<p>Once cascade precedence ties, the browser compares ID selectors, then classes, attributes and pseudo-classes, then types and pseudo-elements. <code>:is()</code>, <code>:not()</code> and <code>:has()</code> take the specificity of their highest-specificity argument. <code>:where()</code> always contributes zero. Use <code>:has()</code> to select an element based on a relative selector, such as a field group containing an invalid input.</p>`,
      CODE(`:where(.content) h2 { margin-block-start: 2rem; }
:is(.notice, .warning) > strong { font-weight: 700; }
.field:has(input[aria-invalid="true"]) { border-color: #a52620; }`, 'css'),
    ],
  },
  {
    id: 'css-layers', title: 'Cascade order and layers',
    body: [
      `<p>The cascade considers relevance, origin and importance, specificity, scoping proximity when applicable, and source order. Layer precedence is resolved within an origin before specificity. For normal author rules, a later layer wins over an earlier layer and unlayered rules outrank layered rules. Important declarations reverse layer precedence.</p>`,
      CODE(`@layer base, components;

@layer base {
  .notice { color: #333; }
}
@layer components {
  .notice { color: #123157; }
}`, 'css'),
      `<p><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Introduction">MDN guide to the CSS cascade</a></p>`,
    ],
  },
  {
    id: 'css-inheritance', title: 'Inheritance and custom properties',
    body: [
      `<p>Properties such as <code>color</code> normally inherit from their parent. Properties such as <code>margin</code> have their own initial value. Custom properties declared with <code>--</code> inherit by default, follow the cascade, and can be read with <code>var()</code>. Provide a fallback for a missing value when needed.</p>`,
      CODE(`:root { --accent: #1b4e86; }
.notice {
  color: var(--accent, #123157);
  border-inline-start: 0.25rem solid currentColor;
}`, 'css'),
    ],
  },
]);

addDocs('css', 'The box model and layout', [
  {
    id: 'css-box-model', title: 'Box model and box-sizing',
    body: [
      `<p>A box has content, padding, border and margin. With <code>content-box</code>, declared width measures the content. With <code>border-box</code>, declared width includes padding and border. Margin is outside either measurement.</p>`,
      CODE(`*, *::before, *::after { box-sizing: border-box; }

.panel {
  inline-size: min(100%, 24rem);
  padding: 1rem;
  border: 1px solid #a8b4c2;
  margin-block: 1rem;
}`, 'css'),
    ],
  },
  {
    id: 'css-display-flow', title: 'Display and normal flow',
    body: [
      `<p>In normal flow, block boxes stack along the block axis and inline boxes flow with text. An inline-block participates in inline layout while accepting box dimensions. <code>display: none</code> removes an element and its subtree from layout.</p>`,
      CODE(`.tag {
  display: inline-block;
  padding: 0.25em 0.6em;
  border: 1px solid currentColor;
  border-radius: 999px;
}`, 'css'),
    ],
  },
  {
    id: 'css-positioning', title: 'Relative, absolute, fixed and sticky position',
    body: [
      `<p>Relative positioning can offset a box while preserving its place in flow. Absolute positioning removes it from flow and uses its containing block, often established by a positioned ancestor. Fixed positioning usually uses the viewport. Sticky positioning stays in flow and can stick within its scrolling context when it reaches a specified inset.</p>`,
      CODE(`.card { position: relative; }
.card-badge { position: absolute; inset: 0.5rem 0.5rem auto auto; }

.page-toolbar {
  position: sticky;
  inset-block-start: 0;
  background-color: white;
}`, 'css'),
    ],
  },
  {
    id: 'css-overflow', title: 'Overflow, scrolling and long content',
    body: [
      `<p>Use <code>overflow: auto</code> on a constrained box to allow scrolling when content exceeds it. For long unbroken text, <code>overflow-wrap: anywhere</code> adds break opportunities. When an item in a flex row refuses to shrink, inspect its automatic minimum size and consider <code>min-inline-size: 0</code>.</p>`,
      CODE(`.message-body {
  min-inline-size: 0;
  overflow-wrap: anywhere;
}
.code-sample {
  max-inline-size: 100%;
  overflow: auto;
}`, 'css'),
    ],
  },
  {
    id: 'css-stacking', title: 'z-index and stacking contexts',
    body: [
      `<p><code>z-index</code> orders eligible boxes within a stacking context. A positioned element with a non-auto <code>z-index</code>, a transform, or opacity below 1 can create a new context. Its descendants stack together relative to elements outside that context.</p>`,
      CODE(`.banner  { position: relative; z-index: 2; }
.content { position: relative; z-index: 1; }
.tooltip { position: absolute; z-index: 999; }

/* A tooltip inside .content still stacks below .banner. */`, 'css'),
      `<p><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/z-index">MDN z-index reference</a></p>`,
    ],
  },
  {
    id: 'css-logical', title: 'Logical properties and writing direction',
    body: [
      `<p>Logical properties follow the writing mode and text direction. Inline follows the direction of text within a line, and block follows the direction in which lines stack. Use logical spacing and borders when a layout should adapt to right-to-left or vertical writing.</p>`,
      CODE(`.callout {
  margin-block: 1rem;
  padding-inline: 1rem;
  border-inline-start: 0.25rem solid currentColor;
  text-align: start;
}`, 'css'),
    ],
  },
]);

addDocs('css', 'Flexbox, Grid and responsive design', [
  {
    id: 'css-flexbox', title: 'Flexbox axes, alignment and wrapping',
    body: [
      `<p>The main axis follows <code>flex-direction</code> and the cross axis runs perpendicular to it. <code>justify-content</code> distributes space on the main axis. <code>align-items</code> aligns items on the cross axis. Turn on wrapping when items may need multiple lines.</p>`,
      CODE(`.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}`, 'css'),
    ],
  },
  {
    id: 'css-flex-sizing', title: 'Flex grow, shrink and basis',
    body: [
      `<p>The <code>flex</code> shorthand sets grow, shrink and basis. Basis sets the starting main size. Grow allocates positive free space. Shrink helps distribute a shortage, weighted by the starting size. An item's minimum size can limit how far it shrinks.</p>`,
      CODE(`.split { display: flex; flex-wrap: wrap; gap: 1rem; }
.sidebar { flex: 0 1 16rem; }
.article { flex: 1 1 24rem; min-inline-size: 0; }`, 'css'),
    ],
  },
  {
    id: 'css-grid', title: 'Grid tracks, fr units and placement',
    body: [
      `<p>Grid controls rows and columns together. Tracks are defined with properties such as <code>grid-template-columns</code>. The <code>fr</code> unit divides available space between flexible tracks. <code>minmax(0, 1fr)</code> allows a track to shrink below the intrinsic minimum imposed by the usual automatic minimum.</p>`,
      CODE(`.dashboard {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}
.dashboard-title { grid-column: 1 / -1; }`, 'css'),
    ],
  },
  {
    id: 'css-grid-auto', title: 'Responsive grids with auto-fit and minmax',
    body: [
      `<p>Combine <code>repeat()</code>, <code>auto-fit</code> and <code>minmax()</code> to fit as many columns as the container allows. Empty repeated tracks collapse under <code>auto-fit</code>. Use <code>auto-fill</code> to retain space for those empty tracks.</p>`,
      CODE(`.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1rem;
}`, 'css'),
    ],
  },
  {
    id: 'css-media-queries', title: 'Media queries and mobile-first styles',
    body: [
      `<p>Write base styles for the smallest useful layout. Add a media query when the content has room to change arrangement. Media queries can also react to device or user preferences such as hover capability, color scheme or reduced motion.</p>`,
      CODE(`.layout { display: grid; gap: 1rem; }
@media (min-width: 48rem) {
  .layout { grid-template-columns: 16rem minmax(0, 1fr); }
}
@media (hover: hover) {
  .card-link:hover { text-decoration-thickness: 0.15em; }
}`, 'css'),
    ],
  },
  {
    id: 'css-container-queries', title: 'Container queries',
    body: [
      `<p>Size container queries let a component respond to space provided by an ancestor. Declare that ancestor as a query container with <code>container-type: inline-size</code> to query its inline dimension. The responsive rule applies to a descendant of the selected container.</p>`,
      CODE(`.card-slot { container: card / inline-size; }
.card { display: grid; gap: 1rem; }

@container card (inline-size >= 30rem) {
  .card { grid-template-columns: 10rem minmax(0, 1fr); }
}`, 'css'),
      `<p><a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries">MDN guide to CSS container queries</a></p>`,
    ],
  },
]);

addDocs('css', 'Sizing, effects and accessibility', [
  {
    id: 'css-units', title: 'Units, calc() and clamp()',
    body: [
      `<p><code>rem</code> follows the root font size. <code>em</code> follows the element's font size for properties such as padding, and the parent's font size when used for <code>font-size</code>. A percentage's reference depends on the property. Use <code>clamp()</code> to bound a fluid value.</p>`,
      CODE(`h1 { font-size: clamp(1.75rem, 1rem + 3vw, 3.5rem); }
.reading-column {
  inline-size: min(100% - 2rem, 65ch);
  margin-inline: auto;
}`, 'css'),
    ],
  },
  {
    id: 'css-type', title: 'Typography and readable line lengths',
    body: [
      `<p>Provide a font stack ending in a generic fallback. Unitless <code>line-height</code> is multiplied by each element's own font size, including where the value is inherited. A maximum line length keeps text readable on wide screens. Test with zoom and larger browser text sizes.</p>`,
      CODE(`body {
  font-family: system-ui, sans-serif;
  font-size: 1rem;
  line-height: 1.6;
}
.prose { max-inline-size: 65ch; }`, 'css'),
    ],
  },
  {
    id: 'css-media-fit', title: 'Fluid images, aspect-ratio and object-fit',
    body: [
      `<p>Limit images to the width available and let their height adjust. When a design requires a specific crop, give the image box an <code>aspect-ratio</code> and use <code>object-fit: cover</code> to fill it. Check whether the crop preserves the important subject.</p>`,
      CODE(`img { max-inline-size: 100%; block-size: auto; }

.card-photo {
  display: block;
  inline-size: 100%;
  aspect-ratio: 3 / 2;
  object-fit: cover;
}`, 'css'),
    ],
  },
  {
    id: 'css-motion', title: 'Transitions, animations and reduced motion',
    body: [
      `<p>A transition interpolates between property values when a state changes. A keyframe animation can define several steps and run without a state change. Respect the reduced-motion preference and keep state feedback available when movement is reduced.</p>`,
      CODE(`.action { transition: transform 150ms ease-out; }
.action:active { transform: translateY(2px); }

@media (prefers-reduced-motion: reduce) {
  .action { transition: none; }
  .action:active { transform: none; }
}`, 'css'),
    ],
  },
  {
    id: 'css-focus', title: 'Focus indicators and accessible states',
    body: [
      `<p>Keep keyboard focus easy to see and do not rely on color alone to communicate information. Use <code>:focus-visible</code> for an indicator when the browser determines it should be shown. Pair error colors with text and make selected states recognizable by shape, weight or underlining.</p>`,
      CODE(`.menu a:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 3px;
}
.menu a[aria-current="page"] {
  font-weight: 700;
  text-decoration: underline;
}`, 'css'),
    ],
  },
  {
    id: 'css-debugging', title: 'Debugging styles and layout',
    body: [
      `<p>Inspect the element in browser DevTools. Check matched declarations to see why one lost, then check computed values and the box model. Toggle the Grid or Flex overlay to inspect tracks and axes. For a responsive bug, resize the viewport and identify the box whose content or minimum size first causes overflow.</p>`,
      CODE(`/* Temporary outline for inspecting this box without changing its size. */
.suspect { outline: 2px dashed #a52620; }`, 'css'),
    ],
  },
]);
