// Angular documentation, part 1: tutorial, templates and signals.
// Runnable examples define a standalone component class App with selector 'app-root'; the preview bootstraps it live
// (Angular 22, zoneless). An example can also define `appConfig` ({ providers: [...] }), as in a real app's app.config.ts.
addDocs('angular', 'Angular Tutorial', [
  {
    id: 'ng-home', title: 'Angular Home',
    body: [
      `<p><b>Angular</b> is a complete, TypeScript-first framework from Google for building web applications. Where a library like React gives you the view layer, Angular ships the whole toolkit: components, a template language, dependency injection, a router, forms, an HTTP client, testing tools, server-side rendering and a CLI that wires everything together.</p>
<p>This documentation covers Angular from A to Z: components and templates, the built-in control flow, signals, inputs and outputs, services and dependency injection, forms (template-driven, reactive and signal forms), routing, HTTP, RxJS, change detection, performance, SSR, testing and interview topics. Every example below is editable: change the code and press <b>Run</b> (or Ctrl+Enter) to see the result.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <h2>Hello, Angular!</h2>
    <p>You clicked {{ count() }} times.</p>
    <button (click)="count.set(count() + 1)">Click me</button>
  \`,
})
export class App {
  count = signal(0);
}`),
      `<div class="note">The examples run in a sandboxed frame that downloads Angular the first time, so an internet connection is needed. Each example defines a component called <code>App</code> with the selector <code>app-root</code>, exactly like the root component of a new Angular project.</div>`,
    ],
  },
  {
    id: 'ng-intro', title: 'Angular Introduction',
    body: [
      `<p>An Angular app is a <b>tree of components</b>. Each component is a TypeScript class with a <code>@Component</code> decorator that gives it a <b>selector</b> (the HTML tag that places it), a <b>template</b> (its HTML) and optional <b>styles</b>.</p>
<ul><li><b>Templates</b> extend HTML with bindings: <code>{{ value }}</code>, <code>[property]</code>, <code>(event)</code> and control flow blocks (<code>@if</code>, <code>@for</code>, <code>@switch</code>).</li>
<li><b>Signals</b> hold state; when a signal changes, Angular updates exactly the parts of the page that read it.</li>
<li><b>Dependency injection</b> gives components the services they need (data access, logging, state) instead of creating them.</li>
<li><b>Batteries included</b>: router, forms, HTTP client, i18n, animations, testing and SSR are official packages that are released and versioned together.</li></ul>
<p>Angular is popular for large, long-lived applications (banking, enterprise dashboards, internal tools) because its conventions make big codebases and big teams consistent.</p>`,
      TRY(`
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-greeting',
  template: \`<p>Welcome back, <b>{{ name() }}</b>!</p>\`,
})
export class Greeting {
  name = input.required<string>();
}

@Component({
  selector: 'app-root',
  imports: [Greeting],               // components used in the template must be imported
  template: \`
    <h3>A tree of components</h3>
    @for (user of users; track user) {
      <app-greeting [name]="user" />
    }
  \`,
})
export class App {
  users = ['Ada', 'Linus', 'Grace'];
}`),
    ],
  },
  {
    id: 'ng-get-started', title: 'Angular Get Started',
    body: [
      `<p>Install the <b>Angular CLI</b> (needs Node.js), create a project and start the development server. The CLI asks a few questions (stylesheet format, whether to enable server-side rendering) and generates a ready-to-run app.</p>`,
      CODE(`
npm install -g @angular/cli
ng new my-app            # creates the project (standalone components, zoneless change detection, Vitest)
cd my-app
ng serve --open          # dev server on http://localhost:4200 with live reload

ng generate component product-card    # or: ng g c product-card
ng generate service cart              # ng g s cart
ng build                              # production build into dist/
ng test                               # unit tests
ng update                             # update Angular and run migrations`, 'shell'),
      `<p>The app starts in <code>src/main.ts</code>, which bootstraps the root component with the app-wide configuration:</p>`,
      CODE(`
// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig).catch(err => console.error(err));

// src/app/app.config.ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
};`, 'ts'),
    ],
  },
  {
    id: 'ng-project-structure', title: 'Angular Project Structure',
    body: [
      `<p>A new project looks like this. Recent versions of the CLI name files after what they contain (<code>app.ts</code>, <code>product-card.ts</code>) instead of the older <code>app.component.ts</code> style; both work.</p>`,
      CODE(`
my-app/
├─ angular.json          # build, serve and test configuration for the CLI
├─ package.json
├─ tsconfig.json         # TypeScript settings (strict mode on by default)
├─ public/               # static files copied as-is (favicon, images)
└─ src/
   ├─ index.html         # the page that contains <app-root>
   ├─ main.ts            # bootstraps the app
   ├─ styles.css         # global styles
   └─ app/
      ├─ app.ts          # root component class
      ├─ app.html        # its template (templateUrl)
      ├─ app.css         # its styles (styleUrl)
      ├─ app.spec.ts     # its unit test
      ├─ app.config.ts   # app-wide providers (router, HTTP, ...)
      └─ app.routes.ts   # route definitions`, 'text'),
      `<p>Templates and styles can be inline (<code>template</code>, <code>styles</code>) or in separate files (<code>templateUrl</code>, <code>styleUrl</code>). Separate files are the norm in real projects; the examples here use inline templates so each fits in one box.</p>`,
      CODE(`
@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {}`, 'ts'),
    ],
  },
  {
    id: 'ng-components', title: 'Angular Components',
    body: [
      `<p>A component is a class plus metadata. The most important metadata fields:</p>
<table><tr><th>Field</th><th>Purpose</th></tr>
<tr><td><code>selector</code></td><td>The tag (or attribute) that places the component: <code>'app-user-card'</code> → <code>&lt;app-user-card /&gt;</code>. Prefix selectors (app-, acme-) to avoid clashing with HTML elements.</td></tr>
<tr><td><code>template</code> / <code>templateUrl</code></td><td>The HTML, inline or in a file.</td></tr>
<tr><td><code>styles</code> / <code>styleUrl</code></td><td>CSS scoped to this component.</td></tr>
<tr><td><code>imports</code></td><td>Components, directives and pipes the template uses.</td></tr>
<tr><td><code>changeDetection</code></td><td><code>ChangeDetectionStrategy.OnPush</code> to check the component only when needed.</td></tr>
<tr><td><code>host</code></td><td>Bindings and listeners on the component's own element.</td></tr></table>
<p>Components are <b>standalone</b> by default: each one declares what it needs in <code>imports</code>. (Older apps grouped components into <code>NgModule</code>s; see the NgModules page.)</p>`,
      TRY(`
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-user-card',
  template: \`
    <div class="card">
      <b>{{ name() }}</b>
      <span>{{ role() }}</span>
    </div>
  \`,
  styles: \`
    .card { display: inline-flex; flex-direction: column; gap: 2px; padding: 10px 14px; margin: 4px;
            border: 1px solid #3a4259; border-radius: 10px; }
    span { color: #9aa3b8; font-size: 13px; }
  \`,
})
export class UserCard {
  name = input('Unknown');
  role = input('Member');
}

@Component({
  selector: 'app-root',
  imports: [UserCard],
  template: \`
    <app-user-card name="Ada" role="Engineer" />
    <app-user-card name="Grace" role="Admiral" />
    <app-user-card />
  \`,
})
export class App {}`),
    ],
  },
  {
    id: 'ng-interpolation', title: 'Angular Templates & Interpolation',
    body: [
      `<p><b>Interpolation</b> <code>{{ expression }}</code> renders a value as text. Template expressions look like TypeScript and can read the component's properties, call its methods and signals, and use operators, but they can't create variables with <code>let</code>, use <code>new</code> or assign with <code>=</code> (except in event bindings). Values are always inserted as text, so HTML in a string is escaped, which protects against XSS.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <p>Name: {{ user.first + ' ' + user.last }}</p>
    <p>Signal value: {{ score() }} (doubled: {{ score() * 2 }})</p>
    <p>Method call: {{ greet('Angular') }}</p>
    <p>Ternary: {{ score() > 50 ? 'pass' : 'fail' }}</p>
    <p>Optional chaining: {{ user.address?.city ?? 'no city' }}</p>
    <p>Escaped HTML: {{ html }}</p>
  \`,
})
export class App {
  user: { first: string; last: string; address?: { city: string } } = { first: 'Ada', last: 'Lovelace' };
  score = signal(72);
  html = '<b>not bold</b>';
  greet(who: string) { return 'Hello, ' + who + '!'; }
}`),
      `<div class="note">Keep template expressions cheap and free of side effects. A method call in a template runs every time Angular checks the component; prefer a <code>computed()</code> signal for derived values.</div>`,
    ],
  },
  {
    id: 'ng-property-binding', title: 'Angular Property & Attribute Binding',
    body: [
      `<p><b>Property binding</b> <code>[property]="expression"</code> sets a DOM property (or a component input) from an expression. Without brackets, the value is a plain string.</p>
<ul><li><code>[src]="imageUrl"</code>, <code>[disabled]="isSaving()"</code>, <code>[value]="name"</code>: DOM properties.</li>
<li><code>[attr.aria-label]="label"</code>, <code>[attr.colspan]="2"</code>: HTML <b>attributes</b> that have no matching property.</li>
<li><code>[class.active]="isActive"</code>, <code>[style.width.px]="width"</code>: single classes and styles.</li></ul>`,
      TRY(`
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <p><input [value]="name()" [disabled]="locked()" [attr.aria-label]="'Name field'" /></p>
    <p [class.warning]="locked()">The field is {{ locked() ? 'locked' : 'editable' }}.</p>
    <div class="bar" [style.width.%]="progress()"></div>
    <p>
      <button (click)="locked.set(!locked())">Toggle lock</button>
      <button (click)="progress.set(progress() >= 100 ? 10 : progress() + 30)">Progress +30</button>
    </p>
  \`,
  styles: \`
    .warning { color: #fbbf24; }
    .bar { height: 10px; background: #7c6cff; border-radius: 5px; transition: width .3s; }
  \`,
})
export class App {
  name = signal('Ada');
  locked = signal(true);
  progress = signal(40);
}`),
    ],
  },
  {
    id: 'ng-event-binding', title: 'Angular Event Binding',
    body: [
      `<p><b>Event binding</b> <code>(event)="statement"</code> runs a statement when the event fires. <code>$event</code> is the event object (or the value an output emits). Key events can be filtered: <code>(keyup.enter)</code>, <code>(keydown.shift.a)</code>, <code>(keydown.escape)</code>.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <p><input placeholder="Type, then press Enter" (input)="draft.set(text($event))" (keyup.enter)="add()" /></p>
    <p>Draft: {{ draft() }}</p>
    <button (click)="add()" [disabled]="!draft()">Add</button>
    <button (dblclick)="items.set([])">Double-click to clear</button>
    <ul>
      @for (item of items(); track $index) { <li>{{ item }}</li> }
    </ul>
  \`,
})
export class App {
  draft = signal('');
  items = signal<string[]>(['First item']);

  text(event: Event) { return (event.target as HTMLInputElement).value; }

  add() {
    if (!this.draft()) return;
    this.items.update(list => [...list, this.draft()]);
    console.log('Added', this.draft());
  }
}`),
    ],
  },
  {
    id: 'ng-two-way-binding', title: 'Angular Two-Way Binding',
    body: [
      `<p>Two-way binding <code>[(x)]="value"</code> ("banana in a box") combines a property binding and an event binding: <code>[x]="value" (xChange)="value = $event"</code>. With forms, <code>[(ngModel)]</code> (from <code>FormsModule</code>) keeps an input and a property or signal in sync. Your own components support it with <code>model()</code> (see Inputs, Outputs & Model).</p>`,
      TRY(`
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: \`
    <p><input [(ngModel)]="name" placeholder="Your name" /></p>
    <p><label><input type="checkbox" [(ngModel)]="subscribed" /> Subscribe</label></p>
    <p>
      <select [(ngModel)]="size">
        @for (s of sizes; track s) { <option [value]="s">{{ s }}</option> }
      </select>
    </p>
    <p>Hello {{ name() || 'stranger' }}: size {{ size() }}, {{ subscribed() ? 'subscribed' : 'not subscribed' }}.</p>
  \`,
})
export class App {
  name = signal('');          // ngModel works with signals as well as plain properties
  subscribed = signal(true);
  size = signal('M');
  sizes = ['S', 'M', 'L'];
}`),
    ],
  },
  {
    id: 'ng-if', title: 'Angular @if',
    body: [
      `<p>The built-in control flow blocks replace the older <code>*ngIf</code>, <code>*ngFor</code> and <code>*ngSwitch</code> directives (which still work, but new code uses blocks). <code>@if</code> adds or removes content; <code>@else if</code> and <code>@else</code> chain conditions, and <code>as</code> stores the result of the condition in a variable.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

interface User { name: string; admin: boolean }

@Component({
  selector: 'app-root',
  template: \`
    @if (user(); as u) {
      <p>Signed in as <b>{{ u.name }}</b></p>
      @if (u.admin) {
        <p>You can manage users.</p>
      } @else {
        <p>You have read-only access.</p>
      }
      <button (click)="user.set(null)">Sign out</button>
    } @else {
      <p>Please sign in.</p>
      <button (click)="user.set({ name: 'Ada', admin: false })">Sign in as Ada</button>
      <button (click)="user.set({ name: 'Root', admin: true })">Sign in as admin</button>
    }
  \`,
})
export class App {
  user = signal<User | null>({ name: 'Ada', admin: false });
}`),
    ],
  },
  {
    id: 'ng-for', title: 'Angular @for',
    body: [
      `<p><code>@for (item of items; track expression)</code> repeats a block for each item. <b><code>track</code> is required</b>: it tells Angular how to identify each item (usually a unique id), so when the list changes it moves, adds or removes only the affected DOM nodes. Use <code>track $index</code> only for static lists of primitives. <code>@empty</code> renders when the list is empty.</p>
<p>Inside the block you can use <code>$index</code>, <code>$count</code>, <code>$first</code>, <code>$last</code>, <code>$even</code> and <code>$odd</code>, and alias them: <code>let i = $index</code>.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

interface Task { id: number; title: string }

@Component({
  selector: 'app-root',
  template: \`
    <ol>
      @for (task of tasks(); track task.id; let i = $index, last = $last) {
        <li [class.last]="last">
          {{ task.title }} <small>(#{{ task.id }}, position {{ i }})</small>
          <button (click)="remove(task.id)">✕</button>
        </li>
      } @empty {
        <p>Nothing to do!</p>
      }
    </ol>
    <button (click)="add()">Add task</button>
    <button (click)="reverse()">Reverse</button>
  \`,
  styles: \`.last { color: #a99dff; }\`,
})
export class App {
  private nextId = 4;
  tasks = signal<Task[]>([
    { id: 1, title: 'Write docs' }, { id: 2, title: 'Review PR' }, { id: 3, title: 'Ship it' },
  ]);
  add() { const id = this.nextId++; this.tasks.update(t => [...t, { id, title: 'Task ' + id }]); }
  remove(id: number) { this.tasks.update(t => t.filter(x => x.id !== id)); }
  reverse() { this.tasks.update(t => [...t].reverse()); }
}`),
    ],
  },
  {
    id: 'ng-switch', title: 'Angular @switch',
    body: [
      `<p><code>@switch</code> picks one of several blocks by comparing a value with each <code>@case</code> (using <code>===</code>); <code>@default</code> handles the rest. There is no fall-through.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

type Status = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-root',
  template: \`
    @switch (status()) {
      @case ('loading') { <p>⏳ Loading…</p> }
      @case ('success') { <p>✅ Saved!</p> }
      @case ('error') { <p>❌ Something went wrong.</p> }
      @default { <p>Press a button.</p> }
    }
    @for (s of all; track s) {
      <button (click)="status.set(s)">{{ s }}</button>
    }
  \`,
})
export class App {
  all: Status[] = ['idle', 'loading', 'success', 'error'];
  status = signal<Status>('idle');
}`),
    ],
  },
  {
    id: 'ng-let-refs', title: 'Angular @let & Template Variables',
    body: [
      `<p><code>@let name = expression;</code> declares a read-only local variable in the template, handy for a value used several times. A <b>template reference variable</b> <code>#name</code> gives the template a reference to an element (or to a component or directive instance).</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    @let total = price() * qty();
    @let discounted = total > 100 ? total * 0.9 : total;
    <p>{{ qty() }} × {{ price() }} = {{ total }}; you pay {{ discounted }}</p>
    <button (click)="qty.set(qty() + 1)">One more</button>

    <p>
      <input #box placeholder="Type something" />
      <button (click)="echo.set(box.value); box.value = ''; box.focus()">Copy</button>
    </p>
    <p>Copied: {{ echo() }}</p>
  \`,
})
export class App {
  price = signal(30);
  qty = signal(3);
  echo = signal('');
}`),
    ],
  },
  {
    id: 'ng-class-style', title: 'Angular Class & Style Binding',
    body: [
      `<p>Bind one class with <code>[class.name]="condition"</code>, or several at once with <code>[class]</code> and an object, string or array. Styles work the same way: <code>[style.color]</code>, <code>[style.width.px]</code> or <code>[style]="{ ... }"</code>. Prefer these bindings over the older <code>NgClass</code> and <code>NgStyle</code> directives.</p>`,
      TRY(`
import { Component, signal, computed } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <div class="box" [class]="classes()" [style.opacity]="dim() ? 0.5 : 1" [style.border-radius.px]="radius()">
      {{ level() }}
    </div>
    <p>
      @for (l of levels; track l) { <button (click)="level.set(l)">{{ l }}</button> }
      <button (click)="dim.set(!dim())">Dim</button>
      <button (click)="radius.set(radius() === 4 ? 20 : 4)">Round</button>
    </p>
  \`,
  styles: \`
    .box { padding: 12px; border: 2px solid; margin-bottom: 8px; }
    .info { border-color: #60a5fa; } .warn { border-color: #fbbf24; } .danger { border-color: #f87171; }
    .bold { font-weight: 700; }
  \`,
})
export class App {
  levels = ['info', 'warn', 'danger'];
  level = signal('info');
  dim = signal(false);
  radius = signal(4);
  classes = computed(() => ({ [this.level()]: true, bold: this.level() === 'danger' }));
}`),
    ],
  },
  {
    id: 'ng-pipes', title: 'Angular Pipes',
    body: [
      `<p><b>Pipes</b> format values in templates: <code>{{ value | pipeName:arg1:arg2 }}</code>. Built-in pipes include <code>DatePipe</code>, <code>CurrencyPipe</code>, <code>DecimalPipe</code>, <code>PercentPipe</code>, <code>UpperCasePipe</code>, <code>LowerCasePipe</code>, <code>TitleCasePipe</code>, <code>SlicePipe</code>, <code>JsonPipe</code>, <code>KeyValuePipe</code> and <code>AsyncPipe</code>. Import the ones a component uses.</p>`,
      TRY(`
import { Component } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe, PercentPipe, UpperCasePipe, TitleCasePipe,
         SlicePipe, JsonPipe, KeyValuePipe } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, PercentPipe, UpperCasePipe, TitleCasePipe, SlicePipe, JsonPipe, KeyValuePipe],
  template: \`
    <p>{{ price | currency }} · {{ price | currency:'EUR' }} · {{ price | currency:'JPY':'symbol':'1.0-0' }}</p>
    <p>{{ launched | date }} · {{ launched | date:'yyyy-MM-dd HH:mm' : 'UTC' }}</p>
    <p>{{ pi | number:'1.2-3' }} · {{ ratio | percent:'1.1-1' }}</p>
    <p>{{ name | uppercase }} · {{ 'hello angular world' | titlecase }} · {{ name | slice:0:3 }}</p>
    <p>{{ settings | json }}</p>
    <ul>@for (entry of settings | keyvalue; track entry.key) { <li>{{ entry.key }} = {{ entry.value }}</li> }</ul>
  \`,
})
export class App {
  price = 1234.5;
  launched = new Date(Date.UTC(2016, 8, 14, 9, 30));
  pi = Math.PI;
  ratio = 0.4567;
  name = 'angular';
  settings = { theme: 'dark', fontSize: 14 };
}`),
    ],
  },
  {
    id: 'ng-custom-pipe', title: 'Angular Custom Pipes',
    body: [
      `<p>Create a pipe with <code>@Pipe</code> and a <code>transform</code> method. Pipes are <b>pure</b> by default: Angular calls <code>transform</code> again only when an input value changes (by reference for objects and arrays), which makes them cheap. Use them instead of method calls for formatting in templates.</p>`,
      TRY(`
import { Component, Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit = 20, ending = '…'): string {
    return value.length > limit ? value.slice(0, limit).trimEnd() + ending : value;
  }
}

@Pipe({ name: 'fileSize' })
export class FileSizePipe implements PipeTransform {
  transform(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    while (bytes >= 1024 && i < units.length - 1) { bytes /= 1024; i++; }
    return bytes.toFixed(i ? 1 : 0) + ' ' + units[i];
  }
}

@Component({
  selector: 'app-root',
  imports: [TruncatePipe, FileSizePipe],
  template: \`
    <p>{{ text | truncate }}</p>
    <p>{{ text | truncate:35:' [more]' }}</p>
    @for (size of sizes; track size) { <p>{{ size }} bytes = {{ size | fileSize }}</p> }
  \`,
})
export class App {
  text = 'Angular pipes transform values right inside the template.';
  sizes = [512, 2048, 5_400_000, 3_221_225_472];
}`),
    ],
  },
  {
    id: 'ng-styles', title: 'Angular Component Styles',
    body: [
      `<p>Component styles are <b>encapsulated</b>: Angular rewrites the selectors so they apply only to that component's template (<code>ViewEncapsulation.Emulated</code>, the default). Other options are <code>ShadowDom</code> (real shadow DOM) and <code>None</code> (global styles). Special selectors:</p>
<ul><li><code>:host</code> styles the component's own element; <code>:host(.active)</code> when it has a class.</li>
<li><code>:host-context(.dark)</code> applies when an ancestor has a class.</li>
<li><code>::ng-deep</code> pierces encapsulation (deprecated; avoid it and prefer CSS custom properties).</li></ul>`,
      TRY(`
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-chip',
  template: \`<ng-content />\`,
  styles: \`
    :host { display: inline-block; padding: 3px 10px; margin: 3px; border-radius: 999px;
            background: var(--chip-bg, #232838); border: 1px solid #3a4259; }
    :host(.primary) { --chip-bg: #4c3fd1; border-color: #7c6cff; }
  \`,
  host: { '[class.primary]': 'primary()' },
})
export class Chip {
  primary = input(false);
}

@Component({
  selector: 'app-root',
  imports: [Chip],
  template: \`
    <p>These paragraphs are not affected by the chip's styles.</p>
    <app-chip>Default</app-chip>
    <app-chip [primary]="true">Primary</app-chip>
    <app-chip style="--chip-bg: #14532d">Custom property</app-chip>
  \`,
})
export class App {}`),
    ],
  },
]);

addDocs('angular', 'Angular Signals', [
  {
    id: 'ng-signals', title: 'Angular Signals',
    body: [
      `<p>A <b>signal</b> is a value that tells Angular when it changes. Read it by calling it (<code>count()</code>); change it with <code>set(value)</code> or <code>update(fn)</code>. When a template reads a signal, Angular knows exactly which views depend on it and updates only those. Signals are the foundation of modern Angular: inputs, queries, forms and resources are all signals.</p>
<ul><li><code>signal(initial)</code>: writable state. <code>asReadonly()</code> exposes it without the setters.</li>
<li><code>computed(fn)</code>: a derived, read-only signal (next page).</li>
<li><code>effect(fn)</code>: runs side effects when signals change.</li></ul>
<p>Treat signal values as immutable: <code>update(list =&gt; [...list, item])</code> rather than pushing into the existing array, because signals compare values with <code>Object.is</code> and the same array reference counts as "unchanged".</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

interface Item { name: string; qty: number }

@Component({
  selector: 'app-root',
  template: \`
    <p>Count: {{ count() }}
      <button (click)="count.update(c => c - 1)">−</button>
      <button (click)="count.update(c => c + 1)">+</button>
      <button (click)="count.set(0)">Reset</button>
    </p>
    <ul>@for (item of cart(); track item.name) { <li>{{ item.name }} × {{ item.qty }}</li> }</ul>
    <button (click)="addApple()">Add an apple</button>
  \`,
})
export class App {
  count = signal(0);
  cart = signal<Item[]>([{ name: 'Bread', qty: 1 }]);

  addApple() {
    this.cart.update(items => {
      const apple = items.find(i => i.name === 'Apple');
      return apple
        ? items.map(i => (i === apple ? { ...i, qty: i.qty + 1 } : i))   // new objects, not mutation
        : [...items, { name: 'Apple', qty: 1 }];
    });
    console.log('Cart now', JSON.stringify(this.cart()));
  }
}`),
    ],
  },
  {
    id: 'ng-computed', title: 'Angular computed()',
    body: [
      `<p><code>computed(() =&gt; ...)</code> derives a value from other signals. It is <b>lazy</b> (runs only when read) and <b>memoized</b> (re-runs only when a signal it read last time changes). Dependencies are tracked automatically: whatever signals the function reads become its dependencies, including ones read conditionally.</p>`,
      TRY(`
import { Component, signal, computed } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe],
  template: \`
    @for (line of lines(); track line.name; let i = $index) {
      <p>{{ line.name }}: {{ line.price | currency }} ×
        <input type="number" min="0" [value]="line.qty" (input)="setQty(i, $event)" style="width: 60px" />
      </p>
    }
    <p><label><input type="checkbox" (change)="member.set(!member())" /> Member (10% off)</label></p>
    <p>Subtotal {{ subtotal() | currency }} · Discount {{ discount() | currency }} · <b>Total {{ total() | currency }}</b></p>
  \`,
})
export class App {
  lines = signal([
    { name: 'Keyboard', price: 49.99, qty: 1 },
    { name: 'Mouse', price: 19.5, qty: 2 },
  ]);
  member = signal(false);

  subtotal = computed(() => this.lines().reduce((sum, l) => sum + l.price * l.qty, 0));
  discount = computed(() => (this.member() ? this.subtotal() * 0.1 : 0));
  total = computed(() => this.subtotal() - this.discount());

  setQty(index: number, event: Event) {
    const qty = Number((event.target as HTMLInputElement).value) || 0;
    this.lines.update(ls => ls.map((l, i) => (i === index ? { ...l, qty } : l)));
  }
}`),
    ],
  },
  {
    id: 'ng-effect', title: 'Angular effect()',
    body: [
      `<p><code>effect(() =&gt; ...)</code> runs a function whenever the signals it reads change, for <b>side effects</b>: logging, saving to localStorage, syncing with a non-Angular library. It must be created in an <b>injection context</b> (a constructor or field initializer) and is destroyed with its component. Effects run asynchronously, after the change that triggered them.</p>
<p>Use effects sparingly. To derive a value, use <code>computed()</code>, not an effect that sets another signal. Use <code>untracked()</code> to read a signal without depending on it, and the <code>onCleanup</code> parameter to cancel work before the next run.</p>`,
      TRY(`
import { Component, signal, effect, untracked } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <p><input [value]="query()" (input)="query.set(value($event))" placeholder="Search" /></p>
    <p>Theme: {{ theme() }} <button (click)="theme.set(theme() === 'dark' ? 'light' : 'dark')">Toggle</button></p>
    <p>Open the console below to see the effects run.</p>
  \`,
})
export class App {
  query = signal('');
  theme = signal('dark');

  constructor() {
    // Runs once now, then whenever query() changes. theme() is read untracked, so it doesn't re-trigger.
    effect((onCleanup) => {
      const q = this.query();
      const timer = setTimeout(() => console.log('Searching for "' + q + '" in ' + untracked(this.theme) + ' mode'), 300);
      onCleanup(() => clearTimeout(timer));   // typing fast cancels the previous search (a debounce)
    });

    effect(() => console.log('Theme is now', this.theme()));
  }

  value(e: Event) { return (e.target as HTMLInputElement).value; }
}`),
    ],
  },
  {
    id: 'ng-linked-signal', title: 'Angular linkedSignal()',
    body: [
      `<p><code>linkedSignal</code> is a <b>writable</b> signal whose value resets from a computation when its source changes. Typical use: a selection that should go back to a default when the list of options changes, but can still be changed by the user in between.</p>`,
      TRY(`
import { Component, signal, linkedSignal } from '@angular/core';

const SHIPPING = {
  EU: ['Standard', 'Express'],
  US: ['Ground', 'Two-day', 'Overnight'],
};
type Region = keyof typeof SHIPPING;

@Component({
  selector: 'app-root',
  template: \`
    <p>Region:
      @for (r of regions; track r) { <button (click)="region.set(r)" [disabled]="region() === r">{{ r }}</button> }
    </p>
    <p>Shipping:
      @for (o of options(); track o) {
        <label><input type="radio" name="ship" [checked]="choice() === o" (change)="choice.set(o)" /> {{ o }}</label>
      }
    </p>
    <p>Selected: <b>{{ region() }} / {{ choice() }}</b></p>
  \`,
})
export class App {
  regions = Object.keys(SHIPPING) as Region[];
  region = signal<Region>('EU');
  options = linkedSignal(() => SHIPPING[this.region()]);

  // Resets to the first option whenever the options change; set() still works in between.
  choice = linkedSignal({
    source: this.options,
    computation: (opts, previous) => (previous && opts.includes(previous.value) ? previous.value : opts[0]),
  });
}`),
    ],
  },
  {
    id: 'ng-resource', title: 'Angular resource()',
    body: [
      `<p><code>resource()</code> loads async data into signals. Give it <code>params</code> (a reactive function) and an async <code>loader</code>; whenever the params change, it calls the loader again and aborts the previous request through <code>abortSignal</code>. You get signals for <code>value()</code>, <code>status()</code>, <code>isLoading()</code>, <code>error()</code> and <code>hasValue()</code>, plus <code>reload()</code>. For HTTP, <code>httpResource()</code> does the same with <code>HttpClient</code> (see Angular HTTP).</p>`,
      TRY(`
import { Component, signal, resource } from '@angular/core';

// A fake API: resolves after a short delay, fails for id 4.
async function fetchUser(id: number, abortSignal: AbortSignal) {
  await new Promise(resolve => setTimeout(resolve, 600));
  if (abortSignal.aborted) throw new Error('aborted');
  if (id === 4) throw new Error('User 4 not found');
  return { id, name: ['Ada', 'Grace', 'Linus'][id - 1] };
}

@Component({
  selector: 'app-root',
  template: \`
    <p>@for (id of [1, 2, 3, 4]; track id) { <button (click)="userId.set(id)">User {{ id }}</button> }</p>
    <p>Status: <code>{{ user.status() }}</code></p>
    @if (user.isLoading()) {
      <p>Loading…</p>
    } @else if (user.error(); as err) {
      <p style="color: #f87171">{{ err.message }}</p>
    } @else if (user.hasValue()) {
      <p>#{{ user.value().id }}: <b>{{ user.value().name }}</b></p>
    }
    <button (click)="user.reload()">Reload</button>
  \`,
})
export class App {
  userId = signal(1);
  user = resource({
    params: () => ({ id: this.userId() }),
    loader: ({ params, abortSignal }) => fetchUser(params.id, abortSignal),
  });
}`),
    ],
  },
  {
    id: 'ng-signals-rxjs', title: 'Angular Signals & RxJS Interop',
    body: [
      `<p>Signals hold a <b>current value</b>; RxJS Observables model <b>events over time</b>. <code>@angular/core/rxjs-interop</code> bridges them:</p>
<ul><li><code>toSignal(observable$, { initialValue })</code>: subscribes and exposes the latest value as a signal (unsubscribes on destroy).</li>
<li><code>toObservable(signal)</code>: emits when the signal changes, so you can use operators like <code>debounceTime</code> and <code>switchMap</code>.</li>
<li><code>takeUntilDestroyed()</code>: completes a subscription when the component is destroyed.</li>
<li><code>outputFromObservable()</code> and <code>rxResource()</code> for outputs and resources built from Observables.</li></ul>`,
      TRY(`
import { Component, signal } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map, switchMap, of, delay } from 'rxjs';

const CITIES = ['Amsterdam', 'Athens', 'Berlin', 'Bern', 'Boston', 'Lisbon', 'London', 'Madrid', 'Paris'];

@Component({
  selector: 'app-root',
  template: \`
    <p><input placeholder="Search cities" (input)="query.set(value($event))" /></p>
    <p>{{ results().length }} result(s)</p>
    <ul>@for (c of results(); track c) { <li>{{ c }}</li> }</ul>
  \`,
})
export class App {
  query = signal('');

  // signal → Observable → operators → signal
  results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(250),
      map(q => q.trim().toLowerCase()),
      distinctUntilChanged(),
      switchMap(q => of(CITIES.filter(c => c.toLowerCase().includes(q))).pipe(delay(100))),  // a fake request
    ),
    { initialValue: CITIES },
  );

  value(e: Event) { return (e.target as HTMLInputElement).value; }
}`),
    ],
  },
]);

addDocs('angular', 'Angular Components In Depth', [
  {
    id: 'ng-inputs', title: 'Angular Inputs',
    body: [
      `<p><code>input()</code> declares a property a parent can set with a binding. Inputs are <b>signals</b>: read them with <code>name()</code> and derive values with <code>computed()</code>. Options:</p>
<ul><li><code>input(defaultValue)</code> or <code>input&lt;Type&gt;()</code> (undefined until set).</li>
<li><code>input.required&lt;Type&gt;()</code>: the parent must bind it (checked at compile time).</li>
<li><code>{ alias: 'name' }</code> exposes it under another name; <code>{ transform: booleanAttribute }</code> converts the bound value (so <code>&lt;app-x disabled /&gt;</code> means true).</li></ul>
<p>Older code uses the <code>@Input()</code> decorator on a plain property; it works the same way for the parent.</p>`,
      TRY(`
import { Component, input, computed, booleanAttribute, numberAttribute } from '@angular/core';

@Component({
  selector: 'app-rating',
  template: \`
    <span [style.opacity]="disabled() ? 0.4 : 1">
      {{ stars() }} <small>{{ label() }} ({{ value() }}/{{ max() }})</small>
    </span>
  \`,
})
export class Rating {
  value = input.required<number>();
  max = input(5, { transform: numberAttribute });         // max="10" (a string) becomes 10
  label = input('', { alias: 'caption' });                 // set as caption="..."
  disabled = input(false, { transform: booleanAttribute }); // <app-rating disabled /> → true
  stars = computed(() => '★'.repeat(this.value()) + '☆'.repeat(this.max() - this.value()));
}

@Component({
  selector: 'app-root',
  imports: [Rating],
  template: \`
    <p><app-rating [value]="4" caption="Great" /></p>
    <p><app-rating [value]="7" max="10" caption="Out of ten" /></p>
    <p><app-rating [value]="2" caption="Disabled" disabled /></p>
  \`,
})
export class App {}`),
    ],
  },
  {
    id: 'ng-outputs', title: 'Angular Outputs',
    body: [
      `<p><code>output&lt;T&gt;()</code> declares an event a component emits to its parent. The child calls <code>emit(value)</code>; the parent listens with <code>(name)="handler($event)"</code>. This is how data flows back up: <b>inputs down, outputs up</b>. (Older code: <code>@Output() changed = new EventEmitter&lt;T&gt;()</code>.)</p>`,
      TRY(`
import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-todo-item',
  template: \`
    <li>
      <label><input type="checkbox" [checked]="done()" (change)="toggled.emit(!done())" /> {{ title() }}</label>
      <button (click)="deleted.emit()">Delete</button>
    </li>
  \`,
})
export class TodoItem {
  title = input.required<string>();
  done = input(false);
  toggled = output<boolean>();
  deleted = output<void>();
}

@Component({
  selector: 'app-root',
  imports: [TodoItem],
  template: \`
    <ul>
      @for (t of todos(); track t.id) {
        <app-todo-item [title]="t.title" [done]="t.done" (toggled)="setDone(t.id, $event)" (deleted)="remove(t.id)" />
      }
    </ul>
    <p>{{ remaining() }} left</p>
  \`,
})
export class App {
  todos = signal([
    { id: 1, title: 'Learn inputs', done: true },
    { id: 2, title: 'Learn outputs', done: false },
    { id: 3, title: 'Build something', done: false },
  ]);
  remaining = () => this.todos().filter(t => !t.done).length;
  setDone(id: number, done: boolean) { this.todos.update(ts => ts.map(t => (t.id === id ? { ...t, done } : t))); }
  remove(id: number) { this.todos.update(ts => ts.filter(t => t.id !== id)); }
}`),
    ],
  },
  {
    id: 'ng-model-inputs', title: 'Angular Model Inputs',
    body: [
      `<p><code>model()</code> creates a <b>two-way</b> input: the parent binds it with <code>[(value)]="signal"</code> and the child can both read it and <code>set()</code> it. Behind the scenes it is an input <code>value</code> plus an output <code>valueChange</code>. Use it for custom form-like controls: toggles, steppers, rating pickers.</p>`,
      TRY(`
import { Component, model, input, signal } from '@angular/core';

@Component({
  selector: 'app-stepper',
  template: \`
    <button (click)="value.set(value() - step())" [disabled]="value() <= 0">−</button>
    <b style="display: inline-block; min-width: 36px; text-align: center">{{ value() }}</b>
    <button (click)="value.set(value() + step())">+</button>
  \`,
})
export class Stepper {
  value = model(0);      // two-way: [(value)]
  step = input(1);
}

@Component({
  selector: 'app-root',
  imports: [Stepper],
  template: \`
    <p>Adults: <app-stepper [(value)]="adults" /></p>
    <p>Bags (step 2): <app-stepper [(value)]="bags" [step]="2" /></p>
    <p>The parent sees: {{ adults() }} adult(s), {{ bags() }} bag(s)
      <button (click)="adults.set(1); bags.set(0)">Reset from the parent</button></p>
  \`,
})
export class App {
  adults = signal(2);
  bags = signal(0);
}`),
    ],
  },
  {
    id: 'ng-content-projection', title: 'Angular Content Projection',
    body: [
      `<p><code>&lt;ng-content /&gt;</code> marks where content placed <b>between a component's tags</b> appears, so you can build wrappers like cards, dialogs and layouts. Multiple slots use <code>select</code> with a CSS selector; content inside <code>&lt;ng-content&gt;</code> is a fallback shown when nothing is projected. (Similar to <code>children</code> in React or slots in Vue and web components.)</p>`,
      TRY(`
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: \`
    <section class="card">
      <header><ng-content select="[card-title]">Untitled</ng-content></header>
      <div class="body"><ng-content /></div>
      <footer><ng-content select="app-card-actions, [card-actions]" /></footer>
    </section>
  \`,
  styles: \`
    .card { border: 1px solid #3a4259; border-radius: 10px; margin-bottom: 10px; overflow: hidden; }
    header { padding: 8px 12px; background: #232838; font-weight: 600; }
    .body { padding: 10px 12px; }
    footer { padding: 0 12px 10px; }
  \`,
})
export class Card {}

@Component({
  selector: 'app-root',
  imports: [Card],
  template: \`
    <app-card>
      <span card-title>Order #1024</span>
      <p>2 items, shipped yesterday.</p>
      <div card-actions><button>Track</button> <button>Return</button></div>
    </app-card>
    <app-card>
      <p>A card with no title uses the fallback content.</p>
    </app-card>
  \`,
})
export class App {}`),
    ],
  },
  {
    id: 'ng-queries', title: 'Angular viewChild & Queries',
    body: [
      `<p><b>Queries</b> give a component references to elements, components or directives:</p>
<ul><li><code>viewChild('ref')</code> / <code>viewChild(ChildComponent)</code>: one match in the component's own template; <code>viewChildren(...)</code> for all matches.</li>
<li><code>contentChild(...)</code> / <code>contentChildren(...)</code>: matches in the <b>projected</b> content.</li>
<li>They are signals, so they update when the matches change; <code>viewChild.required(...)</code> when the match always exists.</li></ul>
<p>Use them sparingly, for things like focusing an input or calling a child's method; prefer inputs and outputs for data.</p>`,
      TRY(`
import { Component, ElementRef, viewChild, viewChildren, signal, afterNextRender } from '@angular/core';

@Component({
  selector: 'app-timer',
  template: \`<span>{{ seconds() }}s </span>\`,
})
export class Timer {
  seconds = signal(0);
  tick() { this.seconds.update(s => s + 1); }
}

@Component({
  selector: 'app-root',
  imports: [Timer],
  template: \`
    <p><input #nameInput placeholder="I get focused on start" /></p>
    <p><app-timer /><app-timer /><app-timer /></p>
    <button (click)="tickAll()">Tick all timers</button>
    <button (click)="nameInput().nativeElement.focus()">Focus the input</button>
  \`,
})
export class App {
  nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');
  timers = viewChildren(Timer);

  constructor() {
    afterNextRender(() => {
      this.nameInput().nativeElement.focus();
      console.log('Found', this.timers().length, 'timers');
    });
  }

  tickAll() { this.timers().forEach(t => t.tick()); }
}`),
    ],
  },
  {
    id: 'ng-lifecycle', title: 'Angular Lifecycle Hooks',
    body: [
      `<p>Angular calls lifecycle methods at specific moments in a component's life. The ones you'll use most:</p>
<table><tr><th>Hook</th><th>When</th></tr>
<tr><td><code>constructor</code></td><td>Class created; use for <code>inject()</code> and setting up signals/effects. Inputs are not set yet.</td></tr>
<tr><td><code>ngOnInit</code></td><td>Once, after the first inputs are set. Classic place for initial loading.</td></tr>
<tr><td><code>ngOnChanges(changes)</code></td><td>Before ngOnInit and whenever a decorator-based <code>@Input</code> changes. With signal inputs, use <code>computed</code>/<code>effect</code> instead.</td></tr>
<tr><td><code>ngAfterViewInit</code></td><td>Once, after the component's view (and child views) are created.</td></tr>
<tr><td><code>ngOnDestroy</code></td><td>Just before the component is removed: clean up timers and subscriptions. <code>inject(DestroyRef).onDestroy(fn)</code> does the same from anywhere.</td></tr></table>
<p>For DOM work after rendering, use <code>afterNextRender</code> (once) and <code>afterEveryRender</code> (each render); they also run only in the browser, not during server-side rendering.</p>`,
      TRY(`
import { Component, OnInit, OnDestroy, DestroyRef, inject, signal, input } from '@angular/core';

@Component({
  selector: 'app-clock',
  template: \`<p>{{ label() }}: {{ seconds() }}s</p>\`,
})
export class Clock implements OnInit, OnDestroy {
  label = input('Clock');
  seconds = signal(0);
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    console.log('constructor');
    inject(DestroyRef).onDestroy(() => console.log('DestroyRef.onDestroy'));
  }
  ngOnInit() {
    console.log('ngOnInit, label =', this.label());
    this.timer = setInterval(() => this.seconds.update(s => s + 1), 1000);
  }
  ngOnDestroy() {
    clearInterval(this.timer);              // without this the interval would keep running
    console.log('ngOnDestroy');
  }
}

@Component({
  selector: 'app-root',
  imports: [Clock],
  template: \`
    <button (click)="show.set(!show())">{{ show() ? 'Remove' : 'Add' }} the clock</button>
    @if (show()) { <app-clock label="Stopwatch" /> }
  \`,
})
export class App {
  show = signal(true);
}`),
    ],
  },
  {
    id: 'ng-host', title: 'Angular Host Bindings',
    body: [
      `<p>The <code>host</code> property binds attributes, classes, styles and event listeners on the component's (or directive's) <b>own element</b>. It replaces the older <code>@HostBinding</code> and <code>@HostListener</code> decorators. Keys use template syntax: <code>'[class.active]'</code>, <code>'[attr.role]'</code>, <code>'(click)'</code>, <code>'(document:keydown.escape)'</code>.</p>`,
      TRY(`
import { Component, model, signal } from '@angular/core';

@Component({
  selector: 'app-toggle',
  template: \`<span class="knob"></span>\`,
  host: {
    role: 'switch',
    tabindex: '0',
    '[attr.aria-checked]': 'on()',
    '[class.on]': 'on()',
    '(click)': 'on.set(!on())',
    '(keydown.space)': '$event.preventDefault(); on.set(!on())',
  },
  styles: \`
    :host { display: inline-block; width: 44px; height: 24px; border-radius: 12px; background: #3a4259;
            position: relative; cursor: pointer; vertical-align: middle; transition: background .2s; }
    :host(.on) { background: #7c6cff; }
    .knob { position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%;
            background: white; transition: left .2s; }
    :host(.on) .knob { left: 23px; }
  \`,
})
export class Toggle {
  on = model(false);
}

@Component({
  selector: 'app-root',
  imports: [Toggle],
  template: \`<p><app-toggle [(on)]="wifi" /> Wi-Fi is {{ wifi() ? 'on' : 'off' }} (click it, or Tab to it and press Space)</p>\`,
})
export class App {
  wifi = signal(true);
}`),
    ],
  },
  {
    id: 'ng-directives', title: 'Angular Attribute Directives',
    body: [
      `<p>A <b>directive</b> adds behaviour to an existing element, without a template of its own. Create one with <code>@Directive</code> and an attribute selector like <code>[appHighlight]</code>. Directives can have inputs, outputs, host bindings and injected services; components are directives with a template. Built-in examples: <code>ngModel</code>, <code>routerLink</code>, <code>formControl</code>.</p>`,
      TRY(`
import { Component, Directive, ElementRef, inject, input, signal, afterNextRender } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '(mouseenter)': 'hover.set(true)',
    '(mouseleave)': 'hover.set(false)',
    '[style.background]': 'hover() ? appHighlight() : null',
  },
})
export class Highlight {
  appHighlight = input('#4c3fd1');   // the directive's main input has the same name as its selector
  hover = signal(false);
}

@Directive({ selector: '[appAutofocus]' })
export class Autofocus {
  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    afterNextRender(() => el.focus());   // after the first render, in the browser only
  }
}

@Component({
  selector: 'app-root',
  imports: [Highlight, Autofocus],
  template: \`
    <p appHighlight>Hover me (default colour)</p>
    <p [appHighlight]="'#14532d'">Hover me (green)</p>
    <input appAutofocus placeholder="Focused by a directive" />
  \`,
})
export class App {}`),
    ],
  },
  {
    id: 'ng-templates', title: 'Angular ng-template & Template Outlets',
    body: [
      `<p><code>&lt;ng-template&gt;</code> defines a chunk of template that is <b>not rendered until something asks for it</b>. <code>NgTemplateOutlet</code> renders it, optionally with a context object whose properties become template variables (<code>let-name</code>). Components can accept templates as inputs to let the parent customise how items render. <code>&lt;ng-container&gt;</code> groups elements without adding a DOM element.</p>`,
      TRY(`
import { Component, input, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'app-list',
  imports: [NgTemplateOutlet],
  template: \`
    <ul>
      @for (item of items(); track $index) {
        <li>
          <ng-container *ngTemplateOutlet="itemTemplate() ?? plain; context: { $implicit: item, index: $index }" />
        </li>
      }
    </ul>
    <ng-template #plain let-item>{{ item }}</ng-template>
  \`,
})
export class List {
  items = input<string[]>([]);
  itemTemplate = input<TemplateRef<unknown>>();
}

@Component({
  selector: 'app-root',
  imports: [List],
  template: \`
    <app-list [items]="fruits" />
    <app-list [items]="fruits" [itemTemplate]="fancy" />

    <ng-template #fancy let-fruit let-i="index">
      <b>{{ i + 1 }}.</b> <i>{{ fruit }}</i> ({{ fruit.length }} letters)
    </ng-template>
  \`,
})
export class App {
  fruits = ['Apple', 'Banana', 'Cherry'];
}`),
    ],
  },
  {
    id: 'ng-dynamic-components', title: 'Angular Dynamic Components',
    body: [
      `<p>To choose which component to render at runtime, use <code>NgComponentOutlet</code> in the template (<code>*ngComponentOutlet="type; inputs: {...}"</code>), or <code>ViewContainerRef.createComponent(Type)</code> in code. Typical uses: dashboards with configurable widgets, dialogs, and CMS-driven pages.</p>`,
      TRY(`
import { Component, Type, input, signal } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

@Component({ selector: 'app-weather', template: \`<p>☀️ {{ city() }}: 21°C</p>\` })
export class WeatherWidget { city = input('Paris'); }

@Component({ selector: 'app-stocks', template: \`<p>📈 {{ symbol() }} +1.8%</p>\` })
export class StocksWidget { symbol = input('ACME'); }

@Component({ selector: 'app-notes', template: \`<p>📝 Remember to stretch.</p>\` })
export class NotesWidget {}

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: \`
    @for (w of widgets(); track $index) {
      <ng-container *ngComponentOutlet="w.type; inputs: w.inputs" />
    }
    <button (click)="add(weather, { city: 'Oslo' })">+ Weather</button>
    <button (click)="add(stocks, { symbol: 'NG' })">+ Stocks</button>
    <button (click)="add(notes, {})">+ Notes</button>
  \`,
})
export class App {
  weather = WeatherWidget; stocks = StocksWidget; notes = NotesWidget;
  widgets = signal<{ type: Type<unknown>; inputs: Record<string, unknown> }[]>([
    { type: WeatherWidget, inputs: { city: 'Lisbon' } },
  ]);
  add(type: Type<unknown>, inputs: Record<string, unknown>) {
    this.widgets.update(ws => [...ws, { type, inputs }]);
  }
}`),
    ],
  },
]);
