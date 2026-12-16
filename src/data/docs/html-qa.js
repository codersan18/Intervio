// HTML interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('html', 'Document structure and semantics', [
  QA(B, 'Why should a page start with <!doctype html>?',
    `<p>It triggers standards mode in modern browsers. An absent or legacy doctype can trigger quirks mode, where some layout rules imitate older browsers.</p>`),
  QA(B, 'What belongs in the head and what belongs in the body?',
    `<p>The head contains document metadata and resource declarations, such as the title, character encoding and stylesheet links. The body contains page content such as headings, links, forms and images.</p>`),
  QA(B, 'How do main, section and article differ?',
    `<p><code>main</code> identifies the page's dominant content. <code>section</code> groups related content around a theme. <code>article</code> represents a self-contained composition such as a post or news story.</p>`),
  QA(B, 'When should you use a link and when should you use a button?',
    `<p>Use a link with <code>href</code> to navigate to a URL or fragment. Use a button for an action on the page or form submission. The native controls provide the expected semantics and keyboard behavior.</p>`),
  QA(B, 'How do id and class differ?',
    `<p>An <code>id</code> identifies a single element in a document and can be a fragment target or a label reference. A <code>class</code> is a reusable token and an element can have several classes.</p>`),
  QA(I, 'Is this button enabled?\n<button disabled="false">Save</button>',
    `<p>The button is disabled. HTML boolean attributes are true when present. Remove the attribute or assign <code>button.disabled = false</code> in JavaScript to enable it.</p>`),
  QA(I, 'How can the DOM differ from the source HTML?',
    `<p>The browser builds a tree and applies parser rules while it reads the source. It can insert elements such as <code>tbody</code>, automatically close a paragraph before some other elements, or move content out of a misnested table. Inspect the live DOM to see what selectors match.</p>`),
]);

addQA('html', 'Forms and validation', [
  QA(B, 'What is the difference between a form field’s id and name?',
    `<p>The <code>id</code> identifies the element for labels, scripts and fragment links. The <code>name</code> supplies the form data key. A field with only an <code>id</code> generally contributes no value to a normal submission.</p>`),
  QA(B, 'How do you connect a label to an input?',
    `<p>Set the label's <code>for</code> to the input's unique <code>id</code>, or put the input inside the label. This gives the input an accessible name and makes clicking the label activate or focus the control.</p>`,
    `<label for="contact-email">Email</label>
<input id="contact-email" name="email" type="email">`),
  QA(I, 'How do GET and POST forms send their values?',
    `<p>GET encodes values in the URL query and suits searches users can bookmark. POST sends values in the request body and is typically used for changes or uploads. Use HTTPS to protect the request in transit.</p>`),
  QA(I, 'What form data do disabled inputs and unchecked checkboxes contribute?',
    `<p>Disabled fields and unchecked checkboxes are omitted. A named, enabled read-only field can still be submitted. Handle missing checkbox keys explicitly when interpreting form data.</p>`),
  QA(I, 'Why can a button inside a form submit unexpectedly?',
    `<p>A button in an ordinary form defaults to a submit button when its type is omitted. Declare <code>type="button"</code> for in-page actions and <code>type="submit"</code> for the submit control.</p>`),
  QA(I, 'How do you send a file using an HTML form?',
    `<p>Use a named <code>input type="file"</code> in a form with <code>method="post"</code> and <code>enctype="multipart/form-data"</code>. Check the file's content and size on the server.</p>`),
  QA(A, 'How do you show a server-side field error accessibly?',
    `<p>Keep the field's label and any appropriate entered value, show a message that describes the fix, connect it to the field with <code>aria-describedby</code>, and mark the field with <code>aria-invalid="true"</code>. For several errors, provide an error summary with links to the affected fields.</p>`),
]);

addQA('html', 'Accessibility and media', [
  QA(B, 'What alt text should informative and decorative images have?',
    `<p>Give an informative image text that conveys its purpose in context. Give a decorative image an empty <code>alt</code> so assistive technology can skip it. If an image is the only content of a link, describe the link's destination or action.</p>`),
  QA(B, 'Why declare the document language?',
    `<p><code>lang</code> helps assistive technology choose the appropriate pronunciation rules. Set the main language on <code>html</code> and identify passages written in another language on their nearest suitable element.</p>`),
  QA(I, 'How do you make a simple data table accessible?',
    `<p>Give it a caption and use <code>th</code> for header cells. Add <code>scope="col"</code> or <code>scope="row"</code> to clarify which cells each header describes.</p>`),
  QA(I, 'When would you use aria-label or aria-describedby?',
    `<p><code>aria-label</code> supplies a name, such as for an icon-only button. <code>aria-describedby</code> points to elements that provide additional detail, such as field instructions or an error message. Prefer native text and labels where they fit.</p>`),
  QA(I, 'How would you check keyboard access on a page?',
    `<p>Navigate with Tab and Shift+Tab, check visible focus and logical order, and activate controls with their expected keys. Try a skip link, verify that dialogs have a clear exit and check where focus goes after closing them.</p>`),
  QA(A, 'What makes a modal dialog accessible?',
    `<p>Give it an accessible name and a clear close control. Move focus inside on open, keep background content inert while it is modal, support Escape and restore focus to the invoking control when appropriate. A native dialog opened with <code>showModal()</code> supplies core modal behavior.</p>`),
  QA(A, 'When do you need picture instead of srcset on img?',
    `<p>Use <code>srcset</code> and <code>sizes</code> on an image when the browser can choose among different sizes of the same image. Use <code>picture</code> when you need conditional crops or alternate formats. The inner <code>img</code> carries the alternative text and fallback source.</p>`),
]);

addQA('html', 'Loading and page behavior', [
  QA(B, 'What does the viewport meta tag do on mobile?',
    `<p><code>width=device-width</code> asks mobile browsers to use the device width as the layout viewport. <code>initial-scale=1</code> sets the initial zoom, helping responsive styles work as intended.</p>`),
  QA(I, 'What is the difference between async and defer?',
    `<p>Both can download a classic external script while HTML parses. A deferred script executes after parsing and follows document order with other deferred classic scripts. An async script executes when ready and can run before or after its neighbors.</p>`),
  QA(I, 'Why set width and height on an image that is sized by CSS?',
    `<p>The intrinsic dimensions give the browser an aspect ratio before the image downloads, which helps reserve space. Responsive CSS can still scale the image while preserving that ratio.</p>`),
  QA(I, 'What is the difference between the title and the main heading?',
    `<p>The document <code>title</code> labels the page in browser tabs and bookmarks and can inform search results. The <code>h1</code> is a visible heading that helps readers understand the page's content.</p>`),
  QA(A, 'Does DOMContentLoaded wait for images and async scripts?',
    `<p>It fires after the HTML is parsed and deferred scripts and default module scripts have run. Images and async scripts are outside the event's wait conditions. Use the relevant resource event when you need a specific resource to finish loading.</p>`),
  QA(A, 'When would you enable native lazy loading for an image?',
    `<p>Use <code>loading="lazy"</code> for off-screen images that can wait until the user scrolls near them. Keep an important above-the-fold image eager so lazy loading does not delay the initial visual content. Give both images dimensions so the layout can reserve space.</p>`),
  QA(A, 'What is the purpose of a template element?',
    `<p>It holds an inert fragment that is not displayed as part of the page. JavaScript can clone <code>template.content</code>, fill in values and insert the clone into the document.</p>`),
]);
})();
