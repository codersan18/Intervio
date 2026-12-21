// Each check uses a new standalone component, driven through the DOM or a public Angular input/output.
(() => {
  const check = (label, read, expected, options = {}) => ({ label, read, expected, ...options });
  const text = selector => ['text', selector];
  const value = selector => ['value', selector];
  const disabled = selector => ['disabled', selector];
  const click = selector => ['click', selector];
  const type = (selector, text) => ['input', selector, text];
  const render = props => ['render', props];
  const quote = String.fromCharCode(96);

  function source(core, template, fields, { imports = '', standaloneImports = [] } = {}) {
    return 'import { Component, ' + core + ' } from "@angular/core";\n' +
      (imports ? imports + '\n' : '') + '\n' +
      '@Component({\n  selector: "app-root",\n  standalone: true,\n' +
      (standaloneImports.length ? '  imports: [' + standaloneImports.join(', ') + '],\n' : '') +
      '  template: ' + quote + '\n    ' + template.join('\n    ') + '\n  ' + quote + '\n' +
      '})\nexport class App {\n  ' + fields.join('\n  ') + '\n}\n';
  }

  function exercise(id, title, difficulty, tags, description, hint, fixture, starter, solution, tests) {
    return {
      id: 'angular-' + id, title, difficulty, tags, description, hint, fixture, tests,
      starter: { angular: starter }, solution: { angular: solution },
    };
  }

  const seatsSource = subtitle => source('input', subtitle, ['seats = input.required<number>();']);
  const cartSource = contents => source('computed, input, signal', [
    '<p id="cart-count">{{ count() }}</p>',
    '<p id="cart-total">{{ total() }}</p>',
    '<button id="cart-add" (click)="add()">Add</button>',
    '<button id="cart-remove" (click)="remove()">Remove</button>',
  ], [
    'unitPrice = input.required<number>();',
    'count = signal(1);',
    'total = computed(() => ' + contents + ');',
    'add() { this.count.update(n => n + 1); }',
    'remove() { this.count.update(n => Math.max(0, n - 1)); }',
  ]);
  const notesSource = track => source('input', [
    '<ul id="notes">',
    '  @for (note of notes(); track ' + track + ') {',
    '    <li [attr.data-note]="note.id">',
    '      <label>{{ note.title }} <input [value]="note.title" /></label>',
    '    </li>',
    '  } @empty {',
    '    <li id="notes-empty">No notes</li>',
    '  }',
    '</ul>',
  ], ['notes = input<{ id: string; title: string }[]>([]);']);
  const pickerSource = action => source('input, output', [
    '@for (option of options(); track option.id) {',
    '  <button [attr.data-option]="option.id" (click)="choose(option.id)">{{ option.label }}</button>',
    '}',
  ], [
    'options = input<{ id: string; label: string }[]>([]);',
    'selected = output<string>();',
    'choose(id: string) { ' + action + ' }',
  ]);
  const formSource = validators => source('signal', [
    '<label>Access code <input id="access-code" [formControl]="code" /></label>',
    '<button id="check-code" [disabled]="code.invalid" (click)="confirmed.set(code.value)">Confirm</button>',
    '<p id="confirmed-code">{{ confirmed() }}</p>',
  ], [
    'code = new FormControl("", { nonNullable: true, validators: [' + validators + '] });',
    'confirmed = signal("");',
  ], {
    imports: 'import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";',
    standaloneImports: ['ReactiveFormsModule'],
  });
  const currencySource = expression => source('input', ['<p id="invoice-price">{{ ' + expression + ' }}</p>'], [
    'amount = input.required<number>();',
  ], {
    imports: 'import { CurrencyPipe } from "@angular/common";',
    standaloneImports: ['CurrencyPipe'],
  });

  const release = { id: 'release', title: 'Release notes' };
  const roadmap = { id: 'roadmap', title: 'Roadmap' };
  const archive = { id: 'archive', title: 'Archive' };
  const options = [{ id: 'slow', label: 'Standard' }, { id: 'fast', label: 'Express' }];
  const watch = ['selected'];
  const selected = ['output', 'selected'];
  const fields = { props: { options }, watch };
  const problems = [
    exercise('seat-status', 'Render availability from a signal input', 'Easy', ['Signal inputs', 'Control flow'],
      '<p>Use the <code>seats</code> input to show <code>N seats available</code> when it is positive and <code>Sold out</code> when it is zero. Keep <code>id="seat-status"</code> on the displayed message. The input can change after mounting.</p>',
      'Read the input signal with seats() and choose the message using @if and @else.',
      'Angular input: { seats: 4 }\nExpected #seat-status text: 4 seats available',
      seatsSource(['<p id="seat-status">Seats available</p>']),
      seatsSource([
        '@if (seats() > 0) {',
        '  <p id="seat-status">{{ seats() }} seats available</p>',
        '} @else {',
        '  <p id="seat-status">Sold out</p>',
        '}',
      ]), [
        check('Displays the number of available seats', text('#seat-status'), '4 seats available', { props: { seats: 4 } }),
        check('Shows the sold-out message at zero', text('#seat-status'), 'Sold out', { props: { seats: 0 } }),
        check('Responds to a new input on the same component', text('#seat-status'), '2 seats available', {
          props: { seats: 0 }, steps: [render({ seats: 2 })],
        }),
      ]),
    exercise('cart-total', 'Derive a cart total with a computed signal', 'Easy', ['Signals', 'computed'],
      '<p>Derive <code>total</code> from the current <code>count</code> signal and <code>unitPrice</code> input. The starter begins with one item and prevents negative counts. Keep the IDs on both buttons and outputs.</p>',
      'Read both signals inside computed so total changes when either value changes.',
      'Input: { unitPrice: 4 }\nClicking #cart-add twice should produce #cart-count 3 and #cart-total 12.',
      cartSource('this.unitPrice()'), cartSource('this.count() * this.unitPrice()'), [
        check('Displays the starting total for one item', text('#cart-total'), '4', { props: { unitPrice: 4 } }),
        check('Recomputes the total after repeated clicks', text('#cart-total'), '12', {
          props: { unitPrice: 4 }, steps: [click('#cart-add'), click('#cart-add')],
        }),
        check('Keeps the count at zero after removing extra items', text('#cart-count'), '0', {
          props: { unitPrice: 4 }, steps: [click('#cart-remove'), click('#cart-remove')],
        }),
        check('Recomputes the total when the price changes', text('#cart-total'), '18', {
          props: { unitPrice: 4 }, steps: [click('#cart-add'), render({ unitPrice: 9 })],
        }),
      ]),
    exercise('track-notes', 'Keep each draft with its note', 'Medium', ['@for', 'Track expressions'],
      '<p>Change the <code>@for</code> track expression so a typed draft stays with the same note after notes move or new notes are inserted. Keep the existing <code>data-note</code> attributes, input elements, and empty message.</p>',
      'Track each note by its ID so Angular can move the existing DOM node with the item.',
      'Angular input: { notes: [{ id: "release", title: "Release notes" }, { id: "roadmap", title: "Roadmap" }] }\nThe check edits one input, then updates the order.',
      notesSource('$index'), notesSource('note.id'), [
        check('Renders the empty message for an empty list', text('#notes-empty'), 'No notes'),
        check('Keeps a draft with its note on reorder', value('[data-note="release"] input'), 'Release notes draft', {
          props: { notes: [release, roadmap] }, steps: [
            type('[data-note="release"] input', 'Release notes draft'), render({ notes: [roadmap, release] }),
          ],
        }),
        check('Keeps a draft when a new note is inserted first', value('[data-note="roadmap"] input'), 'Updated roadmap', {
          props: { notes: [release, roadmap] }, steps: [
            type('[data-note="roadmap"] input', 'Updated roadmap'), render({ notes: [archive, release, roadmap] }),
          ],
        }),
      ]),
    exercise('delivery-output', 'Emit a delivery option ID', 'Medium', ['output', 'Events'],
      '<p>Emit the selected option’s ID through the Angular <code>selected</code> output when its button is clicked. Each click should emit exactly one ID. Mounting the component or replacing <code>options</code> should emit nothing.</p>',
      'Call this.selected.emit(id) in choose, which receives the ID from the template.',
      'Options use { id, label }. Clicking Express should emit "fast" on selected.',
      pickerSource(''), pickerSource('this.selected.emit(id);'), [
        check('Emits nothing on mount or when inputs change', selected, [], {
          ...fields, steps: [render({ options: [...options].reverse() })],
        }),
        check('Emits the clicked option ID', selected, ['fast'], {
          ...fields, steps: [click('[data-option="fast"]')],
        }),
        check('Emits one ID per selection in click order', selected, ['slow', 'fast', 'slow'], {
          ...fields, steps: [click('[data-option="slow"]'), click('[data-option="fast"]'), click('[data-option="slow"]')],
        }),
      ]),
    exercise('reactive-code', 'Validate a code with a reactive form control', 'Medium', ['Reactive forms', 'Validators'],
      '<p>Configure <code>code</code> to require a value of at least three characters. Keep the Confirm button disabled while the control is invalid and show the confirmed code after a valid click. Keep the supplied IDs.</p>',
      'Combine Validators.required with Validators.minLength(3) on the existing FormControl.',
      'Input: #access-code\nButton: #check-code\nResult: #confirmed-code',
      formSource('Validators.required'), formSource('Validators.required, Validators.minLength(3)'), [
        check('Disables the button when the control is empty', disabled('#check-code'), true),
        check('Disables the button for two characters', disabled('#check-code'), true, {
          steps: [type('#access-code', 'AB')],
        }),
        check('Enables the button for a three-character code', disabled('#check-code'), false, {
          steps: [type('#access-code', 'ZX9')],
        }),
        check('Shows the confirmed code after a valid click', text('#confirmed-code'), 'ZX9', {
          steps: [type('#access-code', 'ZX9'), click('#check-code')],
        }),
        check('Disables confirmation again after clearing the input', disabled('#check-code'), true, {
          steps: [type('#access-code', 'ZX9'), type('#access-code', '')],
        }),
      ]),
    exercise('invoice-currency', 'Format invoice amounts with CurrencyPipe', 'Easy', ['Pipes', 'Formatting'],
      '<p>Use Angular’s currency pipe to display <code>amount</code> as US dollars. Use the standard dollar symbol, the <code>en-US</code> locale, and two fraction digits. Keep <code>id="invoice-price"</code>.</p>',
      'Pass USD, symbol, 1.2-2, and en-US to the currency pipe in that order.',
      'Angular input: { amount: 1234.5 }\nExpected #invoice-price text: $1,234.50',
      currencySource('amount()'), currencySource('amount() | currency:"USD":"symbol":"1.2-2":"en-US"'), [
        check('Formats separators and pads cents', text('#invoice-price'), '$1,234.50', { props: { amount: 1234.5 } }),
        check('Formats zero with two fraction digits', text('#invoice-price'), '$0.00', { props: { amount: 0 } }),
        check('Formats a negative amount after the input changes', text('#invoice-price'), '-$7.25', {
          props: { amount: 20 }, steps: [render({ amount: -7.25 })],
        }),
      ]),
  ];

  window.AngularPractice = { problems };
})();
