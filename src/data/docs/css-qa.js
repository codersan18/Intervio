// CSS interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('css', 'Selectors, cascade and sizing', [
  QA(B, 'What are the parts of a CSS rule?',
    `<p>A selector specifies which elements match. Inside the declaration block, each declaration sets a property to a value. For example, <code>.card</code> selects elements with that class and <code>padding: 1rem</code> sets their padding.</p>`),
  QA(B, 'How do padding, border and margin differ?',
    `<p>Padding separates the content from the border. The border surrounds both. Margin is external spacing between the element's border and surrounding boxes.</p>`),
  QA(B, 'How wide is a 200px box with 16px padding and a 2px border on both sides?',
    `<p>With <code>content-box</code>, the border box is 236px wide. With <code>border-box</code>, the border box is 200px and the content width is 164px. Margin is outside both measurements.</p>`),
  QA(B, 'What is the difference between inheritance and the cascade?',
    `<p>The cascade selects the winning applicable declaration for a property on an element. Inheritance supplies the parent's computed value for inherited properties when no declaration supplies a value, or when a declaration explicitly requests inheritance.</p>`),
  QA(I, 'Which selector wins if both rules match in the same normal author layer?\n#news .title { color: navy; }\n.article .title:hover { color: teal; }',
    `<p>The first selector wins. Its specificity is 1-1-0, compared with 0-3-0 for the second. Compare components from left to right, so the ID takes priority.</p>`),
  QA(I, 'How do :is() and :where() differ in specificity?',
    `<p>Both can match a list of selectors. <code>:is()</code> contributes the specificity of its most specific argument, even if a different argument matches the element. <code>:where()</code> contributes zero.</p>`),
  QA(A, 'Can a less specific selector override a more specific selector in another cascade layer?',
    `<p>Yes. Layer precedence is resolved before specificity. Among normal declarations from the same origin, later layers win over earlier layers and unlayered rules win over layered ones. Important declarations reverse layer precedence.</p>`),
]);

addQA('css', 'Layout and positioning', [
  QA(B, 'When would you choose Flexbox over Grid?',
    `<p>Flexbox is a good fit for distributing items along one axis, such as buttons in a toolbar. Grid is a good fit when tracks need to align across rows and columns, such as a dashboard. A Grid item can also contain a flex layout.</p>`),
  QA(B, 'How do you center a child on both Flexbox axes?',
    `<p>Give the parent available space, use <code>display: flex</code>, then set <code>justify-content: center</code> for the main axis and <code>align-items: center</code> for the cross axis.</p>`,
    `.frame {
  display: flex;
  min-height: 12rem;
  justify-content: center;
  align-items: center;
}`),
  QA(I, 'What do the values in flex: 1 1 12rem mean?',
    `<p>The item can grow, can shrink, and starts with a flex basis of 12rem. The browser distributes space among flex items, subject to their minimum and maximum sizes.</p>`),
  QA(I, 'Why might a flex item overflow even when flex-shrink is enabled?',
    `<p>Its automatic minimum size may keep it as wide as its content. In a horizontal flex row, try <code>min-inline-size: 0</code> on that item. Then decide whether its contents should wrap, scroll or truncate.</p>`),
  QA(I, 'What is the difference between auto-fit and auto-fill in Grid?',
    `<p>Both calculate how many repeated tracks fit. <code>auto-fit</code> collapses empty tracks after placement so occupied tracks can expand. <code>auto-fill</code> keeps the empty tracks available.</p>`),
  QA(A, 'Why can an element with z-index: 999 still appear behind a sibling with z-index: 2?',
    `<p>The values may belong to different stacking contexts. A descendant's <code>z-index</code> can order it within its own context. To resolve the overlap, inspect the ancestor contexts and change their order or where the overlay lives.</p>`),
  QA(A, 'What would you check when position: sticky appears to do nothing?',
    `<p>Check for an inset such as <code>top: 0</code>, identify the nearest scrolling ancestor, and verify that the item has room to move within its containing block. An ancestor with <code>overflow: hidden</code> or <code>auto</code> can change the scrolling context.</p>`),
]);

addQA('css', 'Responsive design and styling', [
  QA(B, 'What does mobile-first CSS mean?',
    `<p>Start with styles that work in a narrow layout. Add rules as the content has room for more columns or detail, typically through <code>min-width</code> media queries.</p>`),
  QA(B, 'What is the difference between em and rem?',
    `<p><code>rem</code> uses the root font size. <code>em</code> ordinarily uses the element's own font size. In its <code>font-size</code> declaration, <code>em</code> instead uses the inherited size.</p>`),
  QA(I, 'When would you use a container query instead of a media query?',
    `<p>Use a size container query when a component can appear in different-width regions of the same viewport. Use a media query when styles depend on the viewport or a device or user preference.</p>`),
  QA(I, 'What do the three arguments to clamp() represent?',
    `<p>They are the minimum, preferred and maximum values. For <code>clamp(1rem, 0.75rem + 2vw, 2rem)</code>, the preferred value grows with the viewport and stays within the declared bounds.</p>`),
  QA(I, 'How do contain and cover differ for object-fit?',
    `<p><code>contain</code> preserves the whole image and can leave unused space inside its box. <code>cover</code> fills the box and can crop the image. Both preserve the source aspect ratio.</p>`),
  QA(I, 'What problem do logical properties solve?',
    `<p>They position and size content relative to the writing direction. For example, <code>margin-inline-start</code> maps to the left in left-to-right horizontal text and to the right in right-to-left horizontal text.</p>`),
  QA(A, 'Why can 1fr columns overflow with long unbroken content?',
    `<p>A bare <code>1fr</code> track has an automatic minimum that can be influenced by its contents. Use <code>minmax(0, 1fr)</code> when the track should be able to shrink, and handle wrapping or overflow inside the item.</p>`),
]);

addQA('css', 'Accessibility, motion and debugging', [
  QA(B, 'Why preserve a visible keyboard focus indicator?',
    `<p>It shows keyboard users where their next action will apply. Preserve the browser's indicator or replace it with a clearly visible alternative. Test states against the backgrounds they appear on.</p>`),
  QA(B, 'What is the difference between a transition and a keyframe animation?',
    `<p>A transition interpolates between values when a property changes. A keyframe animation defines its own sequence of states, can start when applied, and can repeat.</p>`),
  QA(I, 'How do display: none, visibility: hidden and opacity: 0 differ?',
    `<p><code>display: none</code> removes boxes from layout. <code>visibility: hidden</code> keeps their space but hides them. <code>opacity: 0</code> makes the element transparent while it can still receive pointer events and keyboard focus if otherwise interactive.</p>`),
  QA(I, 'How should a component respond to prefers-reduced-motion?',
    `<p>Reduce or remove nonessential movement and keep state changes apparent. A list can appear immediately, or a control can change color or text without sliding across the page.</p>`),
  QA(I, 'How would you debug a CSS declaration that appears crossed out?',
    `<p>Check whether its selector matches, its value is valid, and any layer or media query applies. Then inspect the winning declaration, including origin, importance, specificity and source order. The Computed panel shows the browser's resolved value.</p>`),
  QA(A, 'Why can animating transform be cheaper than animating width?',
    `<p>Changing width may require layout and paint as surrounding boxes move. Browsers can often update a transform during compositing without recalculating layout. Measure in the Performance panel, since layer creation and rendering costs depend on the page.</p>`),
  QA(A, 'Why can CSS order create a keyboard navigation problem?',
    `<p>In ordinary layouts, moving items visually with <code>order</code> or explicit Grid placement can leave keyboard focus following document order. Keep the DOM order aligned with the intended reading and interaction sequence, then test actual keyboard navigation.</p>`),
]);
})();
