// Next.js interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('nextjs', "App Router and navigation", [
  QA(B, "How does a folder become a page in the App Router?",
    `<p>A folder defines a route segment. Adding a page file exposes that segment as a UI route. A layout wraps its descendants, while a route file handles HTTP methods for an endpoint.</p>`),
  QA(B, "What belongs in the root layout?",
    `<p>The root layout supplies the HTML and body elements and can include document-wide structure and providers. Nested layouts can add shared UI for a route subtree.</p>`),
  QA(B, "When would you use Link instead of a button?",
    `<p>Use Link to navigate to another page, including internal transitions that can reuse route state. Use a button to perform an operation, such as submitting a form or toggling a setting.</p>`),
  QA(I, "How do you read a dynamic route parameter in Next.js 16?",
    `<p>Define a segment such as [slug] and await params before using its fields in a Server Component. Resolve the resource on the server and use notFound when the identifier does not map to an available item.</p>`),
  QA(I, "What does a route group do?",
    `<p>A parenthesized folder organizes routes and can supply a shared layout. Its folder name stays out of the URL. Distinct groups still need distinct public paths when both define pages.</p>`),
  QA(I, "How do loading.jsx and error.jsx help users?",
    `<p>A loading boundary provides a fallback during suspense. An error boundary handles failures while rendering a segment's children and can offer recovery. Use messages that describe what the user can do next.</p>`),
  QA(A, "What happens to shared layouts during client-side navigation?",
    `<p>The App Router can reuse layouts that both routes share. Keep genuinely shared state there and put request-sensitive query or path reads in pages or suitable Client Components to avoid stale navigation state.</p>`),
]);

addQA('nextjs', "Rendering and data access", [
  QA(B, "Why are pages Server Components by default in the App Router?",
    `<p>Server Components can access server data and render UI without sending that component's module to the browser. Client Components handle interaction that needs state, effects or browser APIs.</p>`),
  QA(B, "What does use client mark?",
    `<p>It marks a module as a boundary for client-side React code. Components it imports can enter the client bundle, so mark a focused interactive component and pass it the data it needs.</p>`),
  QA(I, "How should a Server Component access an application's own data?",
    `<p>Call the server-side data-access module directly when possible. Apply authentication and authorization there as needed. Pass only the required serializable fields into client-rendered UI or a public response.</p>`),
  QA(I, "How do you prevent unnecessary sequential data fetches?",
    `<p>Start independent operations together, for example with Promise.all when both results are needed for one UI region. Use separate Suspense boundaries when independent regions can become useful at different times.</p>`),
  QA(I, "What does generateStaticParams control?",
    `<p>It returns sets of dynamic segment parameters to prerender at build time. With the default rendering model, dynamicParams controls whether unlisted paths can render on demand. Decide how new items should become discoverable.</p>`),
  QA(I, "When is searchParams a good fit for application state?",
    `<p>Use it for filters, sorts and pagination the user should be able to share or restore. On the server, handle repeated and missing values and validate them before fetching data.</p>`),
  QA(A, "How does streaming affect failure handling and HTTP status?",
    `<p>Once a response begins streaming, the status and headers may already be committed. Keep work that must determine the status before that point, and use error boundaries and monitoring for failures that occur later.</p>`),
]);

addQA('nextjs', "Caching, mutations and APIs", [
  QA(B, "What do force-cache and no-store mean for a server fetch?",
    `<p>Force-cache opts into the Next.js Data Cache for that request. No-store asks for fresh data instead of reusing that cache entry. Browser HTTP caching and route rendering are separate concerns.</p>`),
  QA(B, "When would you define a Route Handler?",
    `<p>Use one to expose an HTTP endpoint to a caller, such as a webhook client or a separate frontend. Export the methods you handle and return explicit response status codes.</p>`),
  QA(I, "When would you use a Server Action for a form?",
    `<p>Use it when a Next.js UI submits an operation to server code. Receive the form values, validate them and check session and resource access for writes. Update the affected data and return or redirect to an appropriate result.</p>`),
  QA(I, "How do revalidatePath and cache tags differ?",
    `<p>Use revalidatePath when a particular route needs refreshed output or data. Use tags for shared cached data used by several routes. Choose invalidation according to how the affected data is consumed.</p>`),
  QA(I, "How can a user see their own inventory update immediately?",
    `<p>Commit the mutation first, then invalidate the affected tagged read in the Server Action with updateTag. Return UI state or render again from the refreshed data so the user can see the saved result.</p>`),
  QA(A, "What changes when Cache Components is enabled?",
    `<p>The configuration enables explicit caching with use cache. Declare cache lifetime and tags where appropriate. Put request-time and other uncached work behind Suspense to allow a static shell to render while it waits.</p>`),
  QA(A, "Where should you enforce access to an order or account record?",
    `<p>Verify the session server-side and enforce resource-level access where the data is read or changed. Apply that check from Route Handlers and Server Actions as well as page loads. Return a minimal DTO for an authorized caller.</p>`),
]);

addQA('nextjs', "Assets, configuration and deployment", [
  QA(B, "Why provide width and height on a Next.js image?",
    `<p>The dimensions establish the image's aspect ratio so the browser can reserve space before loading. Match the source proportions, use meaningful alt text for informative images and use responsive sizing when the display width varies.</p>`),
  QA(B, "What does NEXT_PUBLIC_ mean for an environment variable?",
    `<p>The prefix marks a value that can be inlined into browser code at build time. Use it for deliberately public settings. Keep credentials and private configuration in server-only code.</p>`),
  QA(I, "What belongs in proxy.js?",
    `<p>Use Proxy for narrow request-level behavior such as redirecting a legacy path or rewriting a URL. Keep matchers scoped and leave resource authorization in the server code that owns the data.</p>`),
  QA(I, "When is a static export a poor fit?",
    `<p>Request-time rendering, Server Actions and other server-dependent behavior need a compatible runtime. A static export fits routes that can produce their output ahead of time without those runtime features.</p>`),
  QA(I, "What would you verify after next build?",
    `<p>Start the production server and test representative routes, status codes, data mutations and runtime configuration. Use end-to-end tests for flows that depend on real navigation or browser hydration.</p>`),
  QA(A, "How would you debug stale content after a successful write?",
    `<p>Check whether the source of truth changed, then identify the cache layer that served the response. Verify fetch options, invalidation tags or affected paths, and reproduce with a production build to eliminate development-only caching effects.</p>`),
  QA(A, "How do you reduce layout shift and keep interactivity inexpensive?",
    `<p>Reserve space for media and loading states, keep Client Component boundaries focused, and measure what ships to the browser. Compare user-facing performance before and after changes using the production build.</p>`),
]);
})();
