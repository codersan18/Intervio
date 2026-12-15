// Angular documentation, part 2: services and DI, forms, routing, HTTP, RxJS, performance, SSR, testing and more.
// Examples that need the router or HttpClient define `appConfig`, like app.config.ts in a real project.
// HTTP examples use an interceptor that answers requests with sample data, so they work without a server.
addDocs('angular', 'Angular Services & DI', [
  {
    id: 'ng-services', title: 'Angular Services',
    body: [
      `<p>A <b>service</b> is a class that holds logic or state shared by several components: data access, a shopping cart, authentication, logging. Mark it with <code>@Injectable({ providedIn: 'root' })</code> and Angular creates <b>one shared instance</b> for the whole app the first time something asks for it (and leaves it out of the bundle if nothing does). Components get it with <code>inject(ServiceClass)</code>.</p>
<p>Services with signals are the simplest way to share state: keep the writable signal private and expose read-only signals and methods.</p>`,
      TRY(`
import { Component, Injectable, inject, signal, computed } from '@angular/core';

interface CartItem { id: number; name: string; price: number }

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly items = signal<CartItem[]>([]);
  readonly all = this.items.asReadonly();
  readonly count = computed(() => this.items().length);
  readonly total = computed(() => this.items().reduce((s, i) => s + i.price, 0));

  add(item: CartItem) { this.items.update(list => [...list, item]); }
  clear() { this.items.set([]); }
}

@Component({
  selector: 'app-product',
  template: \`<button (click)="cart.add(product)">Add {{ product.name }} ({{ product.price }} €)</button> \`,
})
export class ProductButton {
  cart = inject(CartService);
  product = { id: Math.random(), name: 'Book', price: 12 };
}

@Component({
  selector: 'app-cart-badge',
  template: \`<p>🛒 {{ cart.count() }} item(s), {{ cart.total() }} € <button (click)="cart.clear()">Clear</button></p>\`,
})
export class CartBadge {
  cart = inject(CartService);     // the same instance as in ProductButton
}

@Component({
  selector: 'app-root',
  imports: [ProductButton, CartBadge],
  template: \`<app-cart-badge /><app-product /><app-product />\`,
})
export class App {}`),
    ],
  },
  {
    id: 'ng-di', title: 'Angular Dependency Injection',
    body: [
      `<p><b>Dependency injection (DI)</b> means a class asks for what it needs instead of creating it. Angular keeps <b>injectors</b> that know how to create each dependency (a <b>provider</b>) and hand out instances. Benefits: loose coupling, easy swapping of implementations, and simple testing with fakes.</p>
<ul><li><code>inject(Token)</code> works in an <b>injection context</b>: constructors, field initializers, factory functions and route guards. The constructor-parameter style (<code>constructor(private api: Api) {}</code>) is equivalent.</li>
<li><code>inject(Token, { optional: true })</code> returns null instead of throwing when nothing is provided.</li></ul>
<p>Provider kinds, in <code>providers: [...]</code>:</p>
<table><tr><th>Provider</th><th>Meaning</th></tr>
<tr><td><code>Logger</code> or <code>{ provide: Logger, useClass: Logger }</code></td><td>Create an instance of a class.</td></tr>
<tr><td><code>{ provide: Logger, useClass: ConsoleLogger }</code></td><td>Swap in another class.</td></tr>
<tr><td><code>{ provide: API_URL, useValue: '/api' }</code></td><td>A fixed value.</td></tr>
<tr><td><code>{ provide: Clock, useFactory: () =&gt; ... }</code></td><td>Build the value with a function (which may call <code>inject</code>).</td></tr>
<tr><td><code>{ provide: OldName, useExisting: NewName }</code></td><td>An alias for another token.</td></tr></table>`,
      TRY(`
import { Component, Injectable, InjectionToken, inject } from '@angular/core';

// A token for a value that isn't a class.
export const API_URL = new InjectionToken<string>('API_URL');

export abstract class Logger { abstract log(msg: string): void; }

@Injectable()
export class ConsoleLogger extends Logger {
  log(msg: string) { console.log('[console logger] ' + msg); }
}

@Injectable()
export class SilentLogger extends Logger {
  lines: string[] = [];
  log(msg: string) { this.lines.push(msg); }
}

@Injectable({ providedIn: 'root' })
export class UserApi {
  private url = inject(API_URL);
  private logger = inject(Logger);
  load(id: number) {
    const full = this.url + '/users/' + id;
    this.logger.log('GET ' + full);
    return full;
  }
}

@Component({
  selector: 'app-root',
  template: \`<p>Requested: <code>{{ requested }}</code></p>\`,
})
export class App {
  requested = inject(UserApi).load(42);
}

// App-wide providers, as in app.config.ts. UserApi is created by the root injector, so it sees these.
export const appConfig = {
  providers: [
    { provide: API_URL, useValue: 'https://api.example.com' },
    { provide: Logger, useClass: ConsoleLogger },           // try SilentLogger instead
  ],
};`),
      `<div class="note">Where you provide something matters. A <code>providedIn: 'root'</code> service is created by the root injector, which sees <code>appConfig</code> providers but <b>not</b> providers declared on a component. Component <code>providers</code> are visible only to that component and its children (next page).</div>`,
    ],
  },
  {
    id: 'ng-di-hierarchy', title: 'Angular Hierarchical Injectors',
    body: [
      `<p>Injectors form a tree. When a component asks for a dependency, Angular looks in the component's own <b>element injector</b>, then its parents' up to the root component, then the <b>environment injectors</b> (route-level providers, then <code>appConfig</code> / <code>providedIn: 'root'</code>). The first provider found wins.</p>
<p>So <code>providers: [Service]</code> on a component gives <b>each instance of that component (and its children) its own copy</b>, while <code>providedIn: 'root'</code> gives one copy for the whole app. Modifiers: <code>{ self: true }</code>, <code>{ skipSelf: true }</code>, <code>{ host: true }</code>, <code>{ optional: true }</code>.</p>`,
      TRY(`
import { Component, Injectable, inject, input, signal } from '@angular/core';

@Injectable()   // no providedIn: each component that lists it in providers gets its own instance
export class CounterStore {
  count = signal(0);
  inc() { this.count.update(c => c + 1); }
}

@Component({
  selector: 'app-counter-button',
  template: \`<button (click)="store.inc()">+1 (sees {{ store.count() }})</button> \`,
})
export class CounterButton {
  store = inject(CounterStore);     // finds the nearest ancestor that provides CounterStore
}

@Component({
  selector: 'app-panel',
  imports: [CounterButton],
  providers: [CounterStore],        // a new store for each panel
  template: \`
    <fieldset>
      <legend>Panel {{ name() }}: {{ store.count() }}</legend>
      <app-counter-button /><app-counter-button />
    </fieldset>
  \`,
})
export class Panel {
  store = inject(CounterStore);
  name = input('');
}

@Component({
  selector: 'app-root',
  imports: [Panel],
  template: \`<app-panel name="A" /><app-panel name="B" />\`,
})
export class App {}`),
    ],
  },
]);

addDocs('angular', 'Angular Forms', [
  {
    id: 'ng-forms', title: 'Angular Forms Overview',
    body: [
      `<p>Angular has three ways to build forms:</p>
<table><tr><th>Approach</th><th>Model lives in</th><th>Good for</th></tr>
<tr><td><b>Signal forms</b> (<code>@angular/forms/signals</code>, stable since Angular 22)</td><td>A signal holding your data; <code>form()</code> builds a field tree with schema-based validation.</td><td>New code: type-safe, reactive, little boilerplate.</td></tr>
<tr><td><b>Reactive forms</b> (<code>ReactiveFormsModule</code>)</td><td><code>FormGroup</code> / <code>FormControl</code> objects in the class.</td><td>Complex, dynamic forms; the long-standing standard in large apps.</td></tr>
<tr><td><b>Template-driven forms</b> (<code>FormsModule</code>)</td><td>The template, through <code>ngModel</code>.</td><td>Small, simple forms.</td></tr></table>
<p>All three track the same states for each field: value, <b>valid/invalid</b>, <b>touched</b> (the user left the field), <b>dirty</b> (the user changed it) and errors, and add CSS classes such as <code>ng-invalid</code> and <code>ng-touched</code> to inputs.</p>`,
    ],
  },
  {
    id: 'ng-template-forms', title: 'Angular Template-Driven Forms',
    body: [
      `<p>Template-driven forms use <code>[(ngModel)]</code> on each input and HTML validation attributes (<code>required</code>, <code>minlength</code>, <code>email</code>, <code>pattern</code>). A template variable such as <code>#email="ngModel"</code> exposes the field's state; <code>#f="ngForm"</code> exposes the whole form. Each input inside a form needs a <code>name</code>.</p>`,
      TRY(`
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: \`
    <form #f="ngForm" (ngSubmit)="submit(f)">
      <p><input name="name" [(ngModel)]="model.name" required minlength="2" #name="ngModel" placeholder="Name" />
        @if (name.invalid && name.touched) { <small class="err">At least 2 characters.</small> }</p>
      <p><input name="email" type="email" [(ngModel)]="model.email" required email #email="ngModel" placeholder="Email" />
        @if (email.invalid && email.touched) { <small class="err">Enter a valid email.</small> }</p>
      <p><label><input type="checkbox" name="terms" [(ngModel)]="model.terms" required /> I accept the terms</label></p>
      <button [disabled]="f.invalid">Sign up</button>
    </form>
    <p>Form valid: {{ f.valid }} · dirty: {{ f.dirty }}</p>
  \`,
  styles: \`.err { color: #f87171; } input.ng-invalid.ng-touched { border-color: #f87171; }\`,
})
export class App {
  model = { name: '', email: '', terms: false };
  submit(form: NgForm) {
    console.log('Submitted', JSON.stringify(this.model));
    form.resetForm();
  }
}`),
    ],
  },
  {
    id: 'ng-reactive-forms', title: 'Angular Reactive Forms',
    body: [
      `<p>Reactive forms build the form model in code: <code>FormControl</code> (one value), <code>FormGroup</code> (named controls), <code>FormArray</code> (a list). The template connects inputs with <code>[formGroup]</code>, <code>formControlName</code> and <code>formArrayName</code>. <code>NonNullableFormBuilder</code> keeps the types strict (reset returns to the initial values instead of null). Every control exposes <code>valueChanges</code> and <code>statusChanges</code> Observables.</p>`,
      TRY(`
import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, JsonPipe],
  template: \`
    <form [formGroup]="form" (ngSubmit)="save()">
      <p><input formControlName="title" placeholder="Event title" />
        @if (form.controls.title.hasError('required') && form.controls.title.touched) { <small class="err">Required</small> }</p>
      <p><input type="number" formControlName="seats" /> seats
        @if (form.controls.seats.hasError('max')) { <small class="err">Max 100</small> }</p>
      <div formArrayName="speakers">
        @for (s of form.controls.speakers.controls; track $index) {
          <p><input [formControlName]="$index" placeholder="Speaker {{ $index + 1 }}" />
             <button type="button" (click)="form.controls.speakers.removeAt($index)">✕</button></p>
        }
      </div>
      <button type="button" (click)="addSpeaker()">+ Speaker</button>
      <button [disabled]="form.invalid">Save</button>
    </form>
    <pre>{{ form.getRawValue() | json }}</pre>
  \`,
  styles: \`.err { color: #f87171; }\`,
})
export class App {
  private fb = inject(NonNullableFormBuilder);
  form = this.fb.group({
    title: ['', Validators.required],
    seats: [20, [Validators.min(1), Validators.max(100)]],
    speakers: this.fb.array([this.fb.control('Ada')]),
  });

  constructor() {
    this.form.controls.seats.valueChanges.subscribe(v => console.log('seats changed to', v));
  }
  addSpeaker() { this.form.controls.speakers.push(this.fb.control('')); }
  save() { console.log('Saving', JSON.stringify(this.form.getRawValue())); }
}`),
    ],
  },
  {
    id: 'ng-validators', title: 'Angular Custom Validators',
    body: [
      `<p>A validator is a function that receives a control and returns <code>null</code> (valid) or an <b>error object</b> such as <code>{ weakPassword: true }</code>. Put it on a control for field rules, or on a <code>FormGroup</code> for rules across fields (passwords match, end date after start date). Async validators return an Observable or Promise, for checks like "username taken".</p>`,
      TRY(`
import { Component } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

function strongPassword(control: AbstractControl): ValidationErrors | null {
  const v: string = control.value ?? '';
  const missing = [/[A-Z]/.test(v) ? '' : 'an uppercase letter', /\\d/.test(v) ? '' : 'a digit'].filter(Boolean);
  return missing.length ? { strongPassword: { missing } } : null;
}

const matching = (a: string, b: string): ValidatorFn => (group) =>
  group.get(a)?.value === group.get(b)?.value ? null : { mismatch: true };

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: \`
    <form [formGroup]="form">
      <p><input type="password" formControlName="password" placeholder="Password" /></p>
      @if (form.controls.password.errors?.['minlength']) { <p class="err">At least 8 characters.</p> }
      @if (form.controls.password.errors?.['strongPassword']; as e) { <p class="err">Needs {{ e.missing.join(' and ') }}.</p> }
      <p><input type="password" formControlName="confirm" placeholder="Repeat password" /></p>
      @if (form.hasError('mismatch') && form.controls.confirm.dirty) { <p class="err">Passwords don't match.</p> }
      <p>Form is <b>{{ form.valid ? 'valid ✓' : 'invalid' }}</b></p>
    </form>
  \`,
  styles: \`.err { color: #f87171; margin: 0 0 6px; }\`,
})
export class App {
  form = new FormGroup({
    password: new FormControl('abc', { nonNullable: true, validators: [Validators.required, Validators.minLength(8), strongPassword] }),
    confirm: new FormControl('', { nonNullable: true }),
  }, { validators: matching('password', 'confirm') });
}`),
    ],
  },
  {
    id: 'ng-signal-forms', title: 'Angular Signal Forms',
    body: [
      `<p><b>Signal forms</b> start from your data in a signal. <code>form(model, schema)</code> returns a <b>field tree</b> with the same shape as the data: <code>f.email</code>, <code>f.address.city</code>. Each field is callable and returns its state as signals: <code>value()</code>, <code>valid()</code>, <code>errors()</code>, <code>touched()</code>, <code>dirty()</code>, <code>disabled()</code>. The <code>[formField]</code> directive connects an input to a field, two-way.</p>
<p>The schema function declares rules: <code>required</code>, <code>email</code>, <code>min</code>, <code>max</code>, <code>minLength</code>, <code>maxLength</code>, <code>pattern</code>, custom <code>validate()</code>, plus <code>disabled()</code>, <code>hidden()</code> and <code>readonly()</code>, all reactive to other fields. <code>submit(form, action)</code> marks every field touched and runs the action only when the form is valid.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';
import { form, FormField, required, email, min, validate, disabled, submit } from '@angular/forms/signals';

interface Booking { name: string; email: string; guests: number; pets: boolean; petCount: number }

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: \`
    <form (submit)="$event.preventDefault(); book()">
      <p><input [formField]="f.name" placeholder="Name" /> <small>{{ firstError(f.name) }}</small></p>
      <p><input [formField]="f.email" placeholder="Email" /> <small>{{ firstError(f.email) }}</small></p>
      <p><input type="number" [formField]="f.guests" /> guests <small>{{ firstError(f.guests) }}</small></p>
      <p><label><input type="checkbox" [formField]="f.pets" /> Bringing pets</label>
         <input type="number" [formField]="f.petCount" style="width: 60px" /> <small>{{ firstError(f.petCount) }}</small></p>
      <button>Book</button>
    </form>
    <p>Valid: {{ f().valid() }} · Model: {{ booking().name || '…' }}, {{ booking().guests }} guest(s)</p>
  \`,
  styles: \`small { color: #f87171; }\`,
})
export class App {
  booking = signal<Booking>({ name: '', email: '', guests: 2, pets: false, petCount: 0 });

  f = form(this.booking, (path) => {
    required(path.name, { message: 'Name is required' });
    required(path.email, { message: 'Email is required' });
    email(path.email, { message: 'Not a valid email' });
    min(path.guests, 1, { message: 'At least one guest' });
    disabled(path.petCount, ({ valueOf }) => !valueOf(path.pets));        // reacts to another field
    validate(path.petCount, ({ value, valueOf }) =>
      valueOf(path.pets) && value() < 1 ? { kind: 'pets', message: 'How many pets?' } : null);
  });

  firstError(field: any) {
    const state = field();
    return state.touched() ? state.errors()[0]?.message ?? '' : '';
  }

  book() {
    submit(this.f, async () => {
      console.log('Booking', JSON.stringify(this.booking()));
    });
  }
}`),
    ],
  },
]);

addDocs('angular', 'Angular Routing', [
  {
    id: 'ng-router', title: 'Angular Router',
    body: [
      `<p>The router maps URLs to components. Define <b>routes</b> (<code>path</code> → <code>component</code>), register them with <code>provideRouter(routes)</code>, place a <code>&lt;router-outlet /&gt;</code> where the routed component appears, and link with <code>routerLink</code> (not <code>href</code>, which reloads the page). <code>routerLinkActive</code> adds a class to the link for the current route.</p>
<ul><li><code>{ path: '', component: Home }</code>: the default route; <code>{ path: '**', component: NotFound }</code>: everything else (keep it last).</li>
<li><code>{ path: 'old', redirectTo: 'new' }</code> redirects; <code>title: 'Products'</code> sets the browser tab title.</li>
<li>Navigate from code with <code>inject(Router).navigate(['/products', id])</code> or <code>navigateByUrl('/cart')</code>.</li></ul>`,
      TRY(`
import { Component, inject } from '@angular/core';
import { provideRouter, Router, RouterLink, RouterLinkActive, RouterOutlet, Routes, withHashLocation } from '@angular/router';

@Component({ template: \`<h3>Home</h3><p>Welcome to the shop.</p>\` })
export class Home {}

@Component({ template: \`<h3>About</h3><p>We sell things.</p>\` })
export class About {}

@Component({ template: \`<h3>404</h3><p>Page not found.</p>\` })
export class NotFound {}

const routes: Routes = [
  { path: '', component: Home, title: 'Home' },
  { path: 'about', component: About, title: 'About us' },
  { path: 'info', redirectTo: 'about' },
  { path: '**', component: NotFound },
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: \`
    <nav>
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a> ·
      <a routerLink="/about" routerLinkActive="active">About</a> ·
      <a routerLink="/info">/info (redirects)</a> ·
      <a routerLink="/nope">Broken link</a> ·
      <button (click)="router.navigateByUrl('/about')">Go to About from code</button>
    </nav>
    <router-outlet />
  \`,
  styles: \`.active { font-weight: 700; text-decoration: none; }\`,
})
export class App {
  router = inject(Router);
}

// The preview uses hash URLs (#/about); a real app usually uses normal paths: provideRouter(routes).
export const appConfig = { providers: [provideRouter(routes, withHashLocation())] };`),
    ],
  },
  {
    id: 'ng-route-params', title: 'Angular Route Parameters',
    body: [
      `<p>A route like <code>products/:id</code> captures part of the URL. With <code>withComponentInputBinding()</code>, route parameters, query parameters and route <code>data</code> are passed straight into <b>inputs with the same name</b>. (The older way is <code>inject(ActivatedRoute).paramMap</code>, an Observable.) Child routes nest with <code>children: [...]</code> and their own <code>&lt;router-outlet /&gt;</code>.</p>`,
      TRY(`
import { Component, computed, input } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet, Routes, withComponentInputBinding, withHashLocation } from '@angular/router';

const PRODUCTS = [
  { id: '1', name: 'Mechanical keyboard', price: 89 },
  { id: '2', name: 'Wireless mouse', price: 35 },
  { id: '3', name: '4K monitor', price: 329 },
];

@Component({
  imports: [RouterLink],
  template: \`
    <h3>Products</h3>
    <ul>@for (p of products; track p.id) { <li><a [routerLink]="['/products', p.id]" [queryParams]="{ ref: 'list' }">{{ p.name }}</a></li> }</ul>
  \`,
})
export class ProductList { products = PRODUCTS; }

@Component({
  imports: [RouterLink],
  template: \`
    @if (product(); as p) {
      <h3>{{ p.name }}</h3>
      <p>{{ p.price }} € · id from the URL: {{ id() }} · came from: {{ ref() ?? 'direct link' }}</p>
    } @else {
      <p>No product {{ id() }}.</p>
    }
    <a routerLink="/products">← All products</a>
  \`,
})
export class ProductDetail {
  id = input.required<string>();     // from :id
  ref = input<string>();             // from ?ref=...
  product = computed(() => PRODUCTS.find(p => p.id === this.id()));
}

const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  { path: 'products', component: ProductList },
  { path: 'products/:id', component: ProductDetail },
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: \`<router-outlet />\`,
})
export class App {}

export const appConfig = { providers: [provideRouter(routes, withComponentInputBinding(), withHashLocation())] };`),
    ],
  },
  {
    id: 'ng-guards', title: 'Angular Route Guards & Resolvers',
    body: [
      `<p><b>Guards</b> are functions that decide whether navigation may continue. They run in an injection context, so they can <code>inject()</code> services. Return <code>true</code>, <code>false</code>, or a <code>UrlTree</code> to redirect (also as a Promise or Observable).</p>
<ul><li><code>canActivate</code>: may the route be entered? (authentication, roles)</li>
<li><code>canActivateChild</code>: the same for all child routes.</li>
<li><code>canDeactivate</code>: may the user leave? (unsaved changes)</li>
<li><code>canMatch</code>: should this route definition be used at all? (feature flags, role-specific routes; also stops lazy loading)</li>
<li><b>Resolvers</b> (<code>resolve: { user: userResolver }</code>) load data before the route activates.</li></ul>`,
      TRY(`
import { Component, Injectable, inject, signal } from '@angular/core';
import { CanActivateFn, provideRouter, Router, RouterLink, RouterOutlet, withHashLocation } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class Auth {
  user = signal<string | null>(null);
}

const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  if (auth.user()) return true;
  console.log('Blocked', state.url, '→ redirecting to /login');
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

@Component({ template: \`<h3>Public page</h3>\` })
export class Public {}

@Component({ template: \`<h3>Account</h3><p>Only signed-in users see this.</p>\` })
export class Account {}

@Component({
  template: \`<h3>Login</h3><button (click)="login()">Sign in as Ada</button>\`,
})
export class Login {
  private auth = inject(Auth);
  private router = inject(Router);
  login() {
    this.auth.user.set('Ada');
    const returnUrl = this.router.parseUrl(this.router.url).queryParams['returnUrl'] ?? '/';
    this.router.navigateByUrl(returnUrl);
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: \`
    <nav><a routerLink="/">Public</a> · <a routerLink="/account">Account (guarded)</a> ·
      {{ auth.user() ? 'Signed in as ' + auth.user() : 'Signed out' }}
      @if (auth.user()) { <button (click)="auth.user.set(null)">Sign out</button> }</nav>
    <router-outlet />
  \`,
})
export class App {
  auth = inject(Auth);
}

export const appConfig = {
  providers: [provideRouter([
    { path: '', component: Public },
    { path: 'login', component: Login },
    { path: 'account', component: Account, canActivate: [authGuard] },
  ], withHashLocation())],
};`),
    ],
  },
  {
    id: 'ng-lazy-loading', title: 'Angular Lazy Loading',
    body: [
      `<p><b>Lazy loading</b> splits the app into chunks that download only when a route is first visited, which keeps the initial bundle small. Use <code>loadComponent</code> for one component and <code>loadChildren</code> for a whole set of routes. The CLI's build creates a separate file for each dynamic <code>import()</code>.</p>`,
      CODE(`
// app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home/home').then(m => m.Home) },
  {
    path: 'admin',
    canMatch: [authGuard],                                     // the chunk isn't even downloaded when denied
    loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES),
  },
  { path: '**', loadComponent: () => import('./not-found/not-found').then(m => m.NotFound) },
];

// admin/admin.routes.ts
export const ADMIN_ROUTES: Routes = [
  { path: '', component: AdminDashboard },
  { path: 'users', component: AdminUsers, providers: [AdminUsersStore] },   // route-level providers
];

// app.config.ts: preload lazy chunks in the background after the app starts
provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding())`, 'ts'),
      `<p>Inside templates, <code>@defer</code> lazy-loads <b>parts of a page</b> in the same way (see Deferrable Views).</p>`,
    ],
  },
]);

addDocs('angular', 'Angular HTTP', [
  {
    id: 'ng-httpclient', title: 'Angular HttpClient',
    body: [
      `<p><code>HttpClient</code> (enabled with <code>provideHttpClient()</code>) makes HTTP requests and returns <b>Observables</b>: <code>get&lt;T&gt;(url)</code>, <code>post(url, body)</code>, <code>put</code>, <code>patch</code>, <code>delete</code>. It parses JSON, supports typed responses, headers and params, upload/download progress, and <b>interceptors</b>. The request is sent only when something subscribes, and it completes after one response.</p>
<p>Put HTTP calls in services, not components. In this example an interceptor answers the requests with sample data, so it works without a backend.</p>`,
      TRY(`
import { Component, Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpInterceptorFn, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { of, delay } from 'rxjs';

interface Todo { id: number; title: string; done: boolean }

// A pretend backend. In a real app, delete this and the requests go to the server.
let db: Todo[] = [{ id: 1, title: 'Learn HttpClient', done: false }];
const fakeBackend: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/todos')) return next(req);
  if (req.method === 'POST') db = [...db, { id: db.length + 1, ...(req.body as { title: string }), done: false }];
  return of(new HttpResponse({ status: 200, body: db })).pipe(delay(300));
};

@Injectable({ providedIn: 'root' })
export class TodoApi {
  private http = inject(HttpClient);
  list() { return this.http.get<Todo[]>('/api/todos', { params: { sort: 'id' } }); }
  add(title: string) { return this.http.post<Todo[]>('/api/todos', { title }); }
}

@Component({
  selector: 'app-root',
  template: \`
    @if (loading()) { <p>Loading…</p> }
    <ul>@for (t of todos(); track t.id) { <li>{{ t.title }}</li> }</ul>
    <button (click)="add()">Add a todo (POST)</button>
  \`,
})
export class App {
  private api = inject(TodoApi);
  todos = signal<Todo[]>([]);
  loading = signal(true);

  constructor() {
    this.api.list().subscribe({
      next: list => { this.todos.set(list); this.loading.set(false); },
      error: err => console.error('Request failed', err),
    });
  }

  add() {
    this.api.add('Todo #' + (this.todos().length + 1)).subscribe(list => this.todos.set(list));
  }
}

export const appConfig = { providers: [provideHttpClient(withInterceptors([fakeBackend]))] };`),
    ],
  },
  {
    id: 'ng-httpresource', title: 'Angular httpResource()',
    body: [
      `<p><code>httpResource()</code> combines <code>HttpClient</code> with signals: give it a function returning the URL (or a request object), and it fetches whenever the signals used in that function change, cancelling the previous request. The result has <code>value()</code>, <code>isLoading()</code>, <code>error()</code>, <code>status()</code> and <code>reload()</code>. Return <code>undefined</code> from the function to skip the request. It's the simplest way to <b>read</b> data; use <code>HttpClient</code> directly for writes (POST, PUT, DELETE).</p>`,
      TRY(`
import { Component, signal } from '@angular/core';
import { httpResource, HttpInterceptorFn, HttpResponse, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { of, delay, throwError } from 'rxjs';

interface User { id: number; name: string; email: string }

const USERS: User[] = [
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com' },
  { id: 2, name: 'Grace Hopper', email: 'grace@example.com' },
];
const fakeBackend: HttpInterceptorFn = (req) => {
  const user = USERS.find(u => req.url === '/api/users/' + u.id);
  return user
    ? of(new HttpResponse({ status: 200, body: user })).pipe(delay(400))
    : throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url }));
};

@Component({
  selector: 'app-root',
  template: \`
    <p>@for (id of [1, 2, 3]; track id) { <button (click)="userId.set(id)">User {{ id }}</button> }</p>
    @if (user.isLoading()) {
      <p>Loading user {{ userId() }}…</p>
    } @else if (user.error()) {
      <p style="color: #f87171">Could not load user {{ userId() }} (404).</p>
    } @else if (user.hasValue()) {
      <p><b>{{ user.value().name }}</b> · {{ user.value().email }}</p>
    }
  \`,
})
export class App {
  userId = signal(1);
  user = httpResource<User>(() => '/api/users/' + this.userId());   // refetches when userId changes
}

export const appConfig = { providers: [provideHttpClient(withInterceptors([fakeBackend]))] };`),
    ],
  },
  {
    id: 'ng-interceptors', title: 'Angular HTTP Interceptors',
    body: [
      `<p>An <b>interceptor</b> sits between your code and the network: it sees every request and can change it, short-circuit it, or handle the response. Common uses: adding an auth header, logging, retrying, showing a loading indicator, mapping errors. Functional interceptors are plain functions registered with <code>withInterceptors([...])</code> and run in order. Requests are immutable: use <code>req.clone({ ... })</code>.</p>`,
      TRY(`
import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpInterceptorFn, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { of, tap, finalize, delay } from 'rxjs';

const authInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { Authorization: 'Bearer demo-token' } }));

const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const started = Date.now();
  console.log('→', req.method, req.urlWithParams, '| auth:', req.headers.get('Authorization'));
  return next(req).pipe(
    tap(event => { if (event instanceof HttpResponse) console.log('←', event.status, req.url); }),
    finalize(() => console.log('  took about', Math.round((Date.now() - started) / 100) * 100, 'ms')),
  );
};

// Last in the chain: answers instead of the network (only for this demo).
const fakeBackend: HttpInterceptorFn = (req) =>
  of(new HttpResponse({ status: 200, body: { ok: true, echo: req.headers.get('Authorization') } })).pipe(delay(200));

@Component({
  selector: 'app-root',
  template: \`<button (click)="call()">Send a request</button> <p>{{ result() }}</p>\`,
})
export class App {
  private http = inject(HttpClient);
  result = signal('');
  call() {
    this.http.get<{ ok: boolean; echo: string }>('/api/me', { params: { v: 2 } })
      .subscribe(r => this.result.set('Server saw header: ' + r.echo));
  }
}

export const appConfig = {
  providers: [provideHttpClient(withInterceptors([authInterceptor, loggingInterceptor, fakeBackend]))],
};`),
    ],
  },
]);

addDocs('angular', 'Angular RxJS', [
  {
    id: 'ng-rxjs', title: 'Angular RxJS Basics',
    body: [
      `<p><b>RxJS</b> is the library of <b>Observables</b>: streams that emit values over time and then complete or error. Angular uses them for HTTP, router events, form <code>valueChanges</code> and more. An Observable does nothing until you <code>subscribe()</code>; each subscription starts its own execution (a "cold" Observable). <b>Subjects</b> are both Observable and observer, for multicasting; a <code>BehaviorSubject</code> also remembers its latest value.</p>
<p>Since signals arrived, the usual split is: signals for state, RxJS for <b>async event streams</b> (debouncing input, cancelling requests, websockets, combining sources).</p>`,
      TRY(`
import { Component, signal, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, interval, map, filter, take, BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-root',
  template: \`
    <p>Even ticks ×10: {{ evens().join(', ') }}</p>
    <p>Status: {{ status() }} <button (click)="status$.next('busy')">Busy</button> <button (click)="status$.next('idle')">Idle</button></p>
  \`,
})
export class App {
  evens = signal<number[]>([]);
  status = signal('');
  status$ = new BehaviorSubject('idle');

  constructor() {
    // A hand-made Observable, to show the contract.
    const greetings = new Observable<string>(subscriber => {
      subscriber.next('hello');
      subscriber.next('world');
      subscriber.complete();
      return () => console.log('teardown');
    });
    greetings.subscribe({ next: v => console.log('next', v), complete: () => console.log('complete') });

    interval(400).pipe(
      filter(n => n % 2 === 0),
      map(n => n * 10),
      take(5),
      takeUntilDestroyed(),        // unsubscribes when the component is destroyed
    ).subscribe(v => this.evens.update(list => [...list, v]));

    this.status$.pipe(takeUntilDestroyed()).subscribe(s => this.status.set(s));
  }
}`),
    ],
  },
  {
    id: 'ng-rxjs-operators', title: 'Angular RxJS Operators',
    body: [
      `<p>Operators transform streams inside <code>pipe()</code>. The ones you'll use in almost every Angular app:</p>
<table><tr><th>Operator</th><th>Use</th></tr>
<tr><td><code>map</code>, <code>filter</code>, <code>tap</code></td><td>Transform, filter, run side effects.</td></tr>
<tr><td><code>debounceTime</code>, <code>distinctUntilChanged</code></td><td>Wait for a pause in typing; skip repeated values.</td></tr>
<tr><td><code>switchMap</code></td><td>Map to a new inner Observable and <b>cancel the previous one</b>: search, route params.</td></tr>
<tr><td><code>mergeMap</code></td><td>Run inner Observables in parallel.</td></tr>
<tr><td><code>concatMap</code></td><td>Run them one after another, in order: queued saves.</td></tr>
<tr><td><code>exhaustMap</code></td><td>Ignore new values while one is running: a submit button clicked twice.</td></tr>
<tr><td><code>combineLatest</code>, <code>forkJoin</code></td><td>Combine latest values of several streams; wait for several requests to finish.</td></tr>
<tr><td><code>catchError</code>, <code>retry</code>, <code>shareReplay</code></td><td>Handle errors, retry, share one execution among subscribers (caching).</td></tr></table>`,
      TRY(`
import { Component, signal } from '@angular/core';
import { Subject, of, delay, switchMap, mergeMap, concatMap, exhaustMap, forkJoin, catchError } from 'rxjs';

const fakeRequest = (id: number, ms: number) => of('response ' + id).pipe(delay(ms));

@Component({
  selector: 'app-root',
  template: \`
    <p>Click a button several times quickly, then read the log below.</p>
    @for (op of ops; track op) { <button (click)="fire(op)">{{ op }}</button> }
    <button (click)="both()">forkJoin</button>
    <ul>@for (line of log(); track $index) { <li>{{ line }}</li> }</ul>
  \`,
})
export class App {
  ops = ['switchMap', 'mergeMap', 'concatMap', 'exhaustMap'] as const;
  log = signal<string[]>([]);
  private clicks = Object.fromEntries(this.ops.map(op => [op, new Subject<number>()])) as Record<string, Subject<number>>;
  private n = 0;

  constructor() {
    const ops = { switchMap, mergeMap, concatMap, exhaustMap };
    for (const name of this.ops) {
      this.clicks[name].pipe(
        ops[name]((id: number) => fakeRequest(id, 700)),
      ).subscribe(r => this.add(name + ' → ' + r));
    }
  }

  fire(op: string) { const id = ++this.n; this.add(op + ' click #' + id); this.clicks[op].next(id); }

  both() {
    forkJoin({ user: fakeRequest(1, 300), orders: fakeRequest(2, 600) }).pipe(
      catchError(() => of({ user: '?', orders: '?' })),
    ).subscribe(r => this.add('forkJoin → ' + JSON.stringify(r)));
  }

  private add(line: string) { this.log.update(l => [...l.slice(-11), line]); }
}`),
    ],
  },
  {
    id: 'ng-async-pipe', title: 'Angular Async Pipe',
    body: [
      `<p>The <code>async</code> pipe subscribes to an Observable (or Promise) in the template, renders the latest value and <b>unsubscribes automatically</b> when the component is destroyed. Combine it with <code>@if (obs$ | async; as value)</code> to subscribe once and use the value in several places. In new code, <code>toSignal()</code> is often simpler, but the async pipe is everywhere in existing apps.</p>`,
      TRY(`
import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { interval, map, of, delay, startWith } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe],
  template: \`
    <p>Seconds since start: {{ seconds$ | async }}</p>
    @if (profile$ | async; as profile) {
      <p>Loaded {{ profile.name }} ({{ profile.plan }} plan)</p>
    } @else {
      <p>Loading profile…</p>
    }
    <p>From a promise: {{ answer | async }}</p>
  \`,
})
export class App {
  seconds$ = interval(1000).pipe(map(n => n + 1), startWith(0));
  profile$ = of({ name: 'Ada', plan: 'Pro' }).pipe(delay(800));
  answer = new Promise(resolve => setTimeout(() => resolve(42), 500));
}`),
    ],
  },
]);

addDocs('angular', 'Angular Performance', [
  {
    id: 'ng-change-detection', title: 'Angular Change Detection',
    body: [
      `<p><b>Change detection</b> is how Angular keeps the DOM in sync with your data. Historically, the <b>zone.js</b> library patched browser APIs (events, timers, promises) and Angular checked the <b>whole component tree</b> after any of them. New apps are <b>zoneless</b> (the default since Angular 21, configured with <code>provideZonelessChangeDetection()</code>): Angular re-renders when a <b>signal</b> read by a template changes, an event bound in a template fires, an input changes, an <code>async</code> pipe emits, or you call <code>markForCheck()</code>.</p>
<p><code>ChangeDetectionStrategy.OnPush</code> tells Angular to check a component only when one of those happens <b>for that component</b>, instead of every time anything changes. With signals it is safe and makes large trees much cheaper; use it everywhere. A plain property changed from a <code>setTimeout</code> will <b>not</b> update the view; a signal will.</p>`,
      TRY(`
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <p>Signal: {{ fromSignal() }} · plain property: {{ plain }}</p>
    <button (click)="later()">Update both in 500 ms</button>
    <button (click)="plain = plain + 1">Update the property in a click handler</button>
  \`,
})
export class App {
  fromSignal = signal(0);
  plain = 0;

  later() {
    setTimeout(() => {
      this.fromSignal.update(v => v + 1);   // schedules a render: the view updates
      this.plain++;                          // nothing tells Angular: it appears only on the next render
      console.log('Both incremented; plain is now', this.plain);
    }, 500);
  }
}`),
      `<div class="note">The template's own event handlers trigger a render, so the second button updates the plain property. Changes from timers, promises and third-party callbacks need a signal (or <code>ChangeDetectorRef.markForCheck()</code>).</div>`,
    ],
  },
  {
    id: 'ng-defer', title: 'Angular Deferrable Views (@defer)',
    body: [
      `<p><code>@defer</code> lazy-loads a block of the template: the components, directives and pipes used <b>only</b> inside it go into a separate chunk that downloads when a <b>trigger</b> fires. Optional blocks show other content meanwhile: <code>@placeholder</code> (before loading starts), <code>@loading</code> (while loading) and <code>@error</code>.</p>
<p>Triggers: <code>on idle</code> (default), <code>on viewport</code>, <code>on interaction</code>, <code>on hover</code>, <code>on immediate</code>, <code>on timer(2s)</code>, and <code>when condition</code>. Add <code>prefetch on ...</code> to download earlier than you show. With SSR, <b>incremental hydration</b> (<code>hydrate on ...</code>) keeps server HTML and hydrates deferred blocks only when needed.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-comments',
  template: \`<ul><li>Great article!</li><li>Thanks for sharing.</li></ul>\`,
})
export class Comments {}

@Component({
  selector: 'app-root',
  imports: [Comments],
  template: \`
    <h3>An article</h3>
    <p>Comments load when you click the button below (the chunk would download then).</p>
    @defer (on interaction(showBtn); prefetch on hover(showBtn)) {
      <app-comments />
    } @placeholder {
      <button #showBtn>Show comments</button>
    } @loading (minimum 300ms) {
      <p>Loading comments…</p>
    }

    @defer (on timer(1500ms)) {
      <p>✅ Shown 1.5 s after the page loaded.</p>
    } @placeholder {
      <p>⏳ Waiting for the timer…</p>
    }

    <p><button (click)="ready.set(true)">Set condition</button></p>
    @defer (when ready()) { <p>Rendered once ready() became true.</p> }
  \`,
})
export class App {
  ready = signal(false);
}`),
    ],
  },
  {
    id: 'ng-performance', title: 'Angular Performance Tips',
    body: [
      `<p>A checklist for fast Angular apps:</p>
<ul><li><b>Signals + OnPush + zoneless</b>: the fewest and smallest re-renders.</li>
<li><b><code>track</code> by a stable id</b> in <code>@for</code>, so list updates move nodes instead of recreating them.</li>
<li><b>No heavy work in templates</b>: no method calls that compute; use <code>computed()</code> or pure pipes.</li>
<li><b>Lazy load</b> routes (<code>loadComponent</code>, <code>loadChildren</code>) and heavy page parts (<code>@defer</code>).</li>
<li><b>NgOptimizedImage</b> (<code>&lt;img ngSrc="..." width height priority&gt;</code>): lazy loading, <code>srcset</code>, priority hints for the LCP image, warnings for missing sizes.</li>
<li><b>SSR with hydration</b> for faster first paint and SEO; <b>incremental hydration</b> for large pages.</li>
<li><b>Virtual scrolling</b> (CDK <code>cdk-virtual-scroll-viewport</code>) for very long lists.</li>
<li><b>Bundle budgets</b> in angular.json and <code>ng build --stats-json</code> with a bundle analyser to watch bundle size.</li>
<li><b>Unsubscribe</b> (<code>takeUntilDestroyed</code>, <code>async</code> pipe, <code>toSignal</code>) to avoid memory leaks.</li>
<li>Profile with <b>Angular DevTools</b> (browser extension): the component tree, the profiler and the injector tree.</li></ul>`,
      CODE(`
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-hero',
  imports: [NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <img ngSrc="/images/hero.jpg" width="1200" height="600" priority alt="Product hero" />
    @for (p of products(); track p.id) {
      <img [ngSrc]="p.thumbnail" width="200" height="200" [alt]="p.name" />   <!-- lazy by default -->
    }
  \`,
})
export class Hero {
  products = input.required<Product[]>();
}`, 'ts'),
    ],
  },
]);

addDocs('angular', 'Angular Advanced', [
  {
    id: 'ng-ssr', title: 'Angular SSR & Hydration',
    body: [
      `<p><b>Server-side rendering (SSR)</b> renders pages to HTML on the server (Node.js), so users see content before JavaScript loads and search engines can index it. <b>Static site generation (SSG, prerendering)</b> renders pages at build time. <b>Hydration</b> lets the browser app reuse the server's DOM instead of rebuilding it; <b>event replay</b> records clicks made before hydration and replays them after.</p>
<ul><li>Add it with <code>ng new --ssr</code> or <code>ng add @angular/ssr</code>.</li>
<li>Choose per route how to render: <code>RenderMode.Server</code>, <code>RenderMode.Prerender</code> or <code>RenderMode.Client</code>.</li>
<li>Code runs on the server too: no <code>window</code>, <code>document</code> or <code>localStorage</code> there. Put browser-only work in <code>afterNextRender</code>, or check <code>isPlatformBrowser(inject(PLATFORM_ID))</code>.</li>
<li><code>HttpClient</code> caches responses made during SSR in the page (<b>transfer state</b>), so the browser doesn't request them again.</li></ul>`,
      CODE(`
// app.config.ts
import { provideClientHydration, withEventReplay, withIncrementalHydration } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withFetch()),
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
  ],
};

// app.routes.server.ts
import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },              // built once, served as static HTML
  { path: 'products/:id', renderMode: RenderMode.Server },     // rendered per request
  { path: 'account/**', renderMode: RenderMode.Client },       // browser only
];

// Browser-only code in a component
constructor() {
  afterNextRender(() => {
    this.chart = new ChartLibrary(this.canvas().nativeElement);  // never runs on the server
  });
}`, 'ts'),
    ],
  },
  {
    id: 'ng-testing', title: 'Angular Testing',
    body: [
      `<p>The CLI sets up unit tests with <b>Vitest</b> in new projects (older projects use Karma and Jasmine; Jest is also common). <code>TestBed</code> creates a testing module where you configure providers and create components; a <code>ComponentFixture</code> gives you the component instance and its DOM.</p>
<ul><li>Test what the user sees: query the DOM, click, then assert. Call <code>await fixture.whenStable()</code> to let zoneless change detection render.</li>
<li>Replace dependencies with fakes: <code>providers: [{ provide: Api, useValue: fakeApi }]</code>.</li>
<li>HTTP: <code>provideHttpClientTesting()</code> and <code>HttpTestingController</code> to expect and answer requests.</li>
<li>Router: <code>RouterTestingHarness</code>. Material components: <b>component harnesses</b>.</li>
<li>End-to-end tests: Playwright or Cypress.</li></ul>`,
      CODE(`
// counter.spec.ts
import { TestBed } from '@angular/core/testing';
import { Counter } from './counter';

describe('Counter', () => {
  it('increments when the button is clicked', async () => {
    const fixture = TestBed.createComponent(Counter);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    el.querySelector('button')!.click();
    await fixture.whenStable();

    expect(el.querySelector('p')!.textContent).toContain('Count: 1');
  });

  it('accepts a start value', async () => {
    const fixture = TestBed.createComponent(Counter);
    fixture.componentRef.setInput('start', 5);           // sets a signal input
    await fixture.whenStable();
    expect(fixture.componentInstance.count()).toBe(5);
  });
});

// user.service.spec.ts: HTTP
beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }));

it('loads users', () => {
  const service = TestBed.inject(UserService);
  const http = TestBed.inject(HttpTestingController);
  let result: User[] = [];
  service.list().subscribe(users => (result = users));

  http.expectOne('/api/users').flush([{ id: 1, name: 'Ada' }]);
  expect(result.length).toBe(1);
  http.verify();                                          // no unexpected requests
});`, 'ts'),
    ],
  },
  {
    id: 'ng-animations', title: 'Angular Animations',
    body: [
      `<p>Angular animates elements entering and leaving the page with <code>animate.enter</code> and <code>animate.leave</code>: Angular adds the CSS class you name when the element is inserted, and when it is removed it adds the leave class and <b>waits for the animation to finish</b> before taking the element out of the DOM. The animation itself is plain CSS (<code>@keyframes</code> or transitions). The older <code>@angular/animations</code> package (<code>trigger</code>, <code>state</code>, <code>transition</code>) is deprecated in favour of this.</p>`,
      TRY(`
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <button (click)="add()">Add a notification</button>
    @for (n of notes(); track n.id) {
      <div class="note" animate.enter="slide-in" animate.leave="fade-out" (click)="remove(n.id)">
        {{ n.text }} <small>(click to dismiss)</small>
      </div>
    }
  \`,
  styles: \`
    .note { margin-top: 8px; padding: 8px 12px; border-radius: 8px; background: #232838; cursor: pointer; }
    .slide-in { animation: slide-in .3s ease-out; }
    .fade-out { animation: fade-out .3s ease-in forwards; }
    @keyframes slide-in { from { opacity: 0; transform: translateX(-30px); } }
    @keyframes fade-out { to { opacity: 0; transform: scale(.9); } }
  \`,
})
export class App {
  private id = 0;
  notes = signal([{ id: 0, text: 'Welcome!' }]);
  add() { const id = ++this.id; this.notes.update(n => [...n, { id, text: 'Notification #' + id }]); }
  remove(id: number) { this.notes.update(n => n.filter(x => x.id !== id)); }
}`),
    ],
  },
  {
    id: 'ng-security', title: 'Angular Security',
    body: [
      `<p>Angular protects against <b>cross-site scripting (XSS)</b> by default: interpolation escapes text, and values bound to <code>[innerHTML]</code>, <code>[href]</code>, <code>[src]</code> and <code>[style]</code> are <b>sanitized</b> (dangerous parts like <code>&lt;script&gt;</code>, event-handler attributes and <code>javascript:</code> URLs are removed). Templates are compiled ahead of time, so user input never becomes template code.</p>
<ul><li>Never build templates from user input, and avoid <code>ElementRef.nativeElement.innerHTML = ...</code>, which bypasses sanitization.</li>
<li><code>DomSanitizer.bypassSecurityTrustHtml(...)</code> disables the protection: use it only for content you fully trust.</li>
<li>Enable a <b>Content Security Policy</b> and <b>Trusted Types</b>; <code>autoCsp</code> in angular.json generates a hash-based CSP.</li>
<li><code>HttpClient</code> supports the <b>XSRF</b> cookie-to-header pattern (<code>withXsrfConfiguration</code>).</li>
<li>Route guards only hide UI: <b>always authorise on the server</b>.</li></ul>`,
      TRY(`
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <p><b>Interpolated</b> (shown as text): {{ comment }}</p>
    <p><b>[innerHTML]</b> (sanitized): <span [innerHTML]="comment"></span></p>
    <p>The bold text survives; the image's <code>onerror</code> handler and the script are removed.</p>
  \`,
})
export class App {
  comment = '<b>Nice</b> post! <img src="x" onerror="alert(1)"><script>alert(2)</script>';
}`),
      `<div class="note">When Angular strips something, it logs a warning ("sanitizing HTML stripped some content"), which you'll see in the console under the result.</div>`,
    ],
  },
  {
    id: 'ng-i18n', title: 'Angular Internationalization (i18n)',
    body: [
      `<p>Angular's built-in i18n marks text in templates with the <code>i18n</code> attribute and in code with <code>$localize</code>. <code>ng extract-i18n</code> extracts messages to a translation file (XLIFF, XMB, JSON), and the build produces <b>one bundle per locale</b>, with translations compiled in. Pipes such as <code>date</code>, <code>currency</code> and <code>number</code> format by locale. ICU expressions handle plurals and selects. Libraries like Transloco or ngx-translate switch languages at runtime instead.</p>`,
      CODE(`
<h1 i18n="site header|Welcome message@@homeTitle">Welcome to our shop</h1>
<img [src]="logo" i18n-alt alt="Company logo" />

<span i18n>
  {itemCount, plural, =0 {Your cart is empty} =1 {One item in your cart} other {{{itemCount}} items in your cart}}
</span>

// In TypeScript
const message = $localize\`:@@saved:Your changes were saved.\`;`, 'html'),
      CODE(`
ng add @angular/localize
ng extract-i18n --output-path src/locale
ng build --localize                 # one build per locale configured in angular.json`, 'shell'),
    ],
  },
  {
    id: 'ng-modules', title: 'Angular NgModules (Legacy)',
    body: [
      `<p>Before standalone components (the default since Angular 19), every component had to be <b>declared</b> in an <code>NgModule</code>, which also imported other modules and listed providers. You'll still meet them in existing codebases and some libraries. Standalone components and NgModules work together: a standalone component can import an NgModule, and a module can import standalone components.</p>`,
      CODE(`
// The legacy style
@NgModule({
  declarations: [AppComponent, ProductListComponent],     // components that belong to this module
  imports: [BrowserModule, FormsModule, HttpClientModule, AppRoutingModule],
  providers: [CartService],
  bootstrap: [AppComponent],
})
export class AppModule {}

platformBrowserDynamic().bootstrapModule(AppModule);

// The modern equivalent
bootstrapApplication(App, {
  providers: [provideRouter(routes), provideHttpClient()],
});`, 'ts'),
      CODE(`
ng generate @angular/core:standalone           # migrates a project from NgModules to standalone
ng generate @angular/core:control-flow         # *ngIf / *ngFor  →  @if / @for
ng generate @angular/core:signal-input-migration
ng generate @angular/core:inject               # constructor injection  →  inject()`, 'shell'),
    ],
  },
  {
    id: 'ng-state-management', title: 'Angular State Management',
    body: [
      `<p>Where should state live?</p>
<ul><li><b>Component state</b>: a <code>signal()</code> in the component, for UI state (open/closed, the current tab).</li>
<li><b>Shared state</b>: a service with signals (see Angular Services), provided in root or on a feature route. Enough for most apps.</li>
<li><b>Server state</b>: <code>httpResource</code>/<code>resource</code>, or TanStack Query for Angular, for caching and refetching.</li>
<li><b>Large apps</b>: <b>NgRx</b>. <b>NgRx SignalStore</b> is a lightweight signal-based store (state, computed, methods, plugins); the classic <b>NgRx Store</b> is Redux-style (actions, reducers, selectors, effects) with DevTools and strict one-way flow, at the cost of boilerplate.</li></ul>`,
      CODE(`
// NgRx SignalStore
import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';

export const TodoStore = signalStore(
  { providedIn: 'root' },
  withState({ todos: [] as Todo[], filter: 'all' as 'all' | 'done' }),
  withComputed(({ todos, filter }) => ({
    visible: computed(() => filter() === 'done' ? todos().filter(t => t.done) : todos()),
  })),
  withMethods((store) => ({
    add(title: string) { patchState(store, s => ({ todos: [...s.todos, { title, done: false }] })); },
    setFilter(filter: 'all' | 'done') { patchState(store, { filter }); },
  })),
);

// In a component
store = inject(TodoStore);   // template: @for (t of store.visible(); track t.title) { ... }`, 'ts'),
    ],
  },
]);

addDocs('angular', 'Angular Best Practices & Versions', [
  {
    id: 'ng-best-practices', title: 'Angular Best Practices',
    body: [
      `<p>The style most teams follow today, in line with the official style guide:</p>
<ul><li><b>Standalone components</b>, <code>inject()</code> for dependencies, the new control flow (<code>@if</code>, <code>@for</code>), and <b>signals</b> for state (<code>input()</code>, <code>output()</code>, <code>model()</code>, <code>computed()</code>).</li>
<li><b>OnPush</b> everywhere, zoneless change detection, and immutable updates.</li>
<li><b>Small, focused components</b>: "smart" container components fetch data through services; "presentational" components only get inputs and emit outputs.</li>
<li><b>Feature folders</b> (<code>products/</code>, <code>cart/</code>) rather than folders by type, with lazy-loaded routes per feature.</li>
<li><b>Business logic in services</b>, not in components or templates. Keep templates simple.</li>
<li><b>Strict TypeScript</b> and strict templates (on by default), and typed forms.</li>
<li><b>Prefix selectors</b> (<code>app-</code>, your company prefix) and name files after what they contain.</li>
<li><b>Clean up</b>: <code>takeUntilDestroyed</code>, <code>DestroyRef</code>, async pipe or <code>toSignal</code>.</li>
<li><b>Accessibility</b>: semantic HTML, labels, keyboard support; the Angular CDK has a11y helpers and Angular Aria provides accessible headless directives.</li>
<li><b>Stay current</b>: run <code>ng update</code> each major version (every 6 months); the migrations do most of the work.</li></ul>`,
    ],
  },
  {
    id: 'ng-versions', title: 'Angular Versions',
    body: [
      `<p><b>AngularJS</b> (1.x, 2010) was a different, JavaScript-based framework; it reached end of life in 2021. <b>Angular</b> (2+, 2016) is a complete rewrite in TypeScript. Since then, a new major version ships roughly <b>every six months</b>, and each major gets 18 months of support (6 active, 12 long-term). Highlights:</p>
<table><tr><th>Version</th><th>Year</th><th>Highlights</th></tr>
<tr><td>2 – 8</td><td>2016–2019</td><td>Components, DI, RxJS, the CLI, AOT compilation, Angular Material.</td></tr>
<tr><td>9 – 13</td><td>2020–2021</td><td>The Ivy compiler and renderer becomes the default (smaller bundles, faster builds); View Engine removed.</td></tr>
<tr><td>14 – 15</td><td>2022</td><td>Standalone components, typed reactive forms, the <code>inject()</code> function, functional guards, directive composition.</td></tr>
<tr><td>16</td><td>2023</td><td>Signals (developer preview), required inputs, non-destructive hydration, esbuild-based builds.</td></tr>
<tr><td>17</td><td>2023</td><td>Built-in control flow (<code>@if</code>, <code>@for</code>), deferrable views (<code>@defer</code>), new docs site angular.dev, Vite and esbuild by default.</td></tr>
<tr><td>18</td><td>2024</td><td>Experimental zoneless change detection, stable control flow and defer, <code>@let</code> (18.1).</td></tr>
<tr><td>19</td><td>2024</td><td>Standalone by default, <code>linkedSignal</code>, <code>resource()</code>, incremental hydration, route-level render modes.</td></tr>
<tr><td>20</td><td>2025</td><td>Stable signal APIs (<code>effect</code>, <code>linkedSignal</code>, <code>toSignal</code>), stable zoneless (20.2), experimental <code>httpResource</code>, native <code>animate.enter</code>/<code>animate.leave</code>.</td></tr>
<tr><td>21</td><td>2025</td><td>Zoneless by default for new apps, Vitest as the default test runner, experimental Signal Forms, Angular Aria.</td></tr>
<tr><td>22</td><td>2026</td><td>Stable Signal Forms, <code>resource()</code> and <code>httpResource()</code>. The version these examples run on (22.3).</td></tr></table>`,
      CODE(`
ng version                         # versions of Angular, the CLI, Node and TypeScript
ng update                          # shows what can be updated
ng update @angular/core @angular/cli          # update to the next major and run its migrations`, 'shell'),
    ],
  },
  {
    id: 'ng-vs', title: 'Angular vs React vs Vue',
    body: [
      `<table><tr><th></th><th>Angular</th><th>React</th><th>Vue</th></tr>
<tr><td>Type</td><td>Full framework</td><td>UI library</td><td>Progressive framework</td></tr>
<tr><td>Language</td><td>TypeScript (required)</td><td>JavaScript or TypeScript, JSX</td><td>JavaScript or TypeScript, templates</td></tr>
<tr><td>Templates</td><td>HTML with Angular syntax</td><td>JSX</td><td>HTML templates (or JSX)</td></tr>
<tr><td>Reactivity</td><td>Signals (and RxJS)</td><td>Re-render on state change; hooks</td><td>Proxies and refs (signals-like)</td></tr>
<tr><td>Built in</td><td>Router, forms, HTTP, DI, i18n, testing, SSR</td><td>Pick from the ecosystem or a framework (Next.js)</td><td>Official router and Pinia; Nuxt for SSR</td></tr>
<tr><td>Typical fit</td><td>Large enterprise apps, big teams</td><td>Anything; the largest ecosystem</td><td>Small to large apps; gentle learning curve</td></tr></table>
<p>Angular's strengths are consistency (one way to do most things), strong TypeScript integration, DI, and a predictable upgrade path with automated migrations. Its costs are a steeper learning curve and more concepts to learn up front.</p>`,
    ],
  },
  {
    id: 'ng-references', title: 'Angular References',
    body: [
      `<p>Quick reference of the template syntax and the core APIs.</p>
<table><tr><th>Syntax</th><th>Meaning</th></tr>
<tr><td><code>{{ expr }}</code></td><td>Interpolation (text)</td></tr>
<tr><td><code>[prop]="expr"</code>, <code>[attr.x]</code>, <code>[class.x]</code>, <code>[style.x]</code></td><td>Property, attribute, class and style binding</td></tr>
<tr><td><code>(event)="stmt"</code>, <code>(keyup.enter)</code></td><td>Event binding</td></tr>
<tr><td><code>[(x)]="signalOrProp"</code></td><td>Two-way binding</td></tr>
<tr><td><code>#ref</code>, <code>#f="ngForm"</code></td><td>Template reference variable</td></tr>
<tr><td><code>@if / @else if / @else</code>, <code>@for (...; track ...) / @empty</code>, <code>@switch / @case / @default</code></td><td>Control flow</td></tr>
<tr><td><code>@let x = expr;</code></td><td>Template variable</td></tr>
<tr><td><code>@defer (on ...) / @placeholder / @loading / @error</code></td><td>Deferrable views</td></tr>
<tr><td><code>value | pipe:arg</code></td><td>Pipe</td></tr>
<tr><td><code>&lt;ng-content select="..." /&gt;</code>, <code>&lt;ng-template&gt;</code>, <code>&lt;ng-container&gt;</code></td><td>Projection, templates, grouping</td></tr></table>
<table><tr><th>API</th><th>Purpose</th></tr>
<tr><td><code>signal</code>, <code>computed</code>, <code>effect</code>, <code>linkedSignal</code>, <code>untracked</code></td><td>Reactivity</td></tr>
<tr><td><code>input</code>, <code>input.required</code>, <code>output</code>, <code>model</code></td><td>Component API</td></tr>
<tr><td><code>viewChild</code>, <code>viewChildren</code>, <code>contentChild</code>, <code>contentChildren</code></td><td>Queries</td></tr>
<tr><td><code>inject</code>, <code>InjectionToken</code>, <code>DestroyRef</code></td><td>Dependency injection</td></tr>
<tr><td><code>resource</code>, <code>httpResource</code>, <code>toSignal</code>, <code>toObservable</code></td><td>Async data</td></tr>
<tr><td><code>afterNextRender</code>, <code>afterEveryRender</code>, <code>ngOnInit</code>, <code>ngOnDestroy</code></td><td>Lifecycle</td></tr>
<tr><td><code>provideRouter</code>, <code>provideHttpClient</code>, <code>provideZonelessChangeDetection</code>, <code>provideClientHydration</code></td><td>App configuration</td></tr></table>
<p>Official documentation: <a href="https://angular.dev" target="_blank" rel="noopener">angular.dev</a>. Then practise in the <b>Interview Q&amp;A</b> tab.</p>`,
    ],
  },
]);
