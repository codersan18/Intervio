// Next.js App Router exercises with fixtures for the JavaScript worker.
(() => {
  const test = (label, args, expected) => ({ label, args, expected });
  const problems = [
    {
      id: 'nextjs-route-params',
      title: "Resolve a dynamic product route",
      difficulty: 'Easy',
      tags: ["Dynamic routes","Async params"],
      description: `<p>Complete <code>findProduct</code>, a helper for <code>app/products/[slug]/page.js</code>. Await <code>params</code>, find the matching product, and return its title. Return <code>null</code> if it is missing so the page can call <code>notFound()</code>.</p>`,
      hint: "Next.js supplies page params as a promise. Compare the resolved slug exactly.",
      starter: { nextjs: `async function findProduct(params, products) {
  return null; // TODO: find the product.
}` },
      solution: { nextjs: `async function findProduct(params, products) {
  const { slug } = await params;
  return products.find(product => product.slug === slug)?.title ?? null;
}` },
      harness: `function checkPractice(slug, products) {
  return findProduct(Promise.resolve({ slug }), products);
}`,
      tests: [
        test("Resolves an existing product", ["atlas",[{"slug":"atlas","title":"Atlas"}]], "Atlas"),
        test("Selects by slug among several products", ["pencil",[{"slug":"paper","title":"Paper"},{"slug":"pencil","title":"Pencil"}]], "Pencil"),
        test("Returns null for an unknown slug", ["missing",[{"slug":"atlas","title":"Atlas"}]], null),
        test("Returns null for an empty catalogue", ["atlas",[]], null),
      ],
    },
    {
      id: 'nextjs-search-params',
      title: "Read filters from search params",
      difficulty: 'Easy',
      tags: ["Search params","Pagination"],
      description: `<p>Await <code>searchParams</code> and return <code>{ query, page }</code>. Use the first value for a repeated parameter. Trim <code>q</code> and default it to an empty string. Accept <code>page</code> only as a positive safe integer written with digits and without leading zeros. Default other page values to <code>1</code>.</p>`,
      hint: "Each search parameter may be a string, an array of strings or absent.",
      starter: { nextjs: `async function readFilters(searchParams) {
  return { query: '', page: 1 }; // TODO
}` },
      solution: { nextjs: `async function readFilters(searchParams) {
  const { q, page } = await searchParams;
  const first = value => Array.isArray(value) ? value[0] : value;
  const rawPage = first(page) ?? '';
  const number = Number(rawPage);
  return {
    query: (first(q) ?? '').trim(),
    page: /^[1-9]\\d*$/.test(rawPage) && Number.isSafeInteger(number) ? number : 1,
  };
}` },
      harness: `async function checkPractice(params) {
  const { query, page } = await readFilters(Promise.resolve(params));
  return [query, page];
}`,
      tests: [
        test("Trims the query and parses the page", [{"q":" Atlas ","page":"3"}], ["Atlas",3]),
        test("Uses the first repeated parameter", [{"q":["Books","Games"],"page":["2","4"]}], ["Books",2]),
        test("Defaults absent parameters", [{}], ["",1]),
        test("Rejects a partial number", [{"q":"Guide","page":"2abc"}], ["Guide",1]),
        test("Rejects an unsafe integer", [{"page":"9007199254740992"}], ["",1]),
        test("Rejects a leading zero", [{"page":"01"}], ["",1]),
      ],
    },
    {
      id: 'nextjs-static-params',
      title: "Choose pages to prerender",
      difficulty: 'Easy',
      tags: ["generateStaticParams","Prerendering"],
      description: `<p>Build the list a <code>generateStaticParams</code> function returns for <code>app/articles/[slug]</code>. Include only published articles. Return one <code>{ slug }</code> object for each distinct slug, keeping the first published occurrence in catalogue order.</p>`,
      hint: "Use a Set to remove duplicate slugs while keeping insertion order.",
      starter: { nextjs: `function buildStaticParams(articles) {
  return []; // TODO: select the published slugs.
}` },
      solution: { nextjs: `function buildStaticParams(articles) {
  const slugs = articles.filter(article => article.published).map(article => article.slug);
  return Array.from(new Set(slugs), slug => ({ slug }));
}` },
      harness: `function checkPractice(articles) {
  return buildStaticParams(articles);
}`,
      tests: [
        test("Includes published pages and excludes drafts", [[{"slug":"intro","published":true},{"slug":"draft","published":false},{"slug":"deploy","published":true}]], [{"slug":"intro"},{"slug":"deploy"}]),
        test("Deduplicates while keeping published order", [[{"slug":"first","published":false},{"slug":"second","published":true},{"slug":"first","published":true},{"slug":"second","published":true}]], [{"slug":"second"},{"slug":"first"}]),
        test("Returns no paths for a draft-only catalogue", [[{"slug":"draft","published":false}]], []),
        test("Returns no paths for an empty catalogue", [[]], []),
      ],
    },
    {
      id: 'nextjs-metadata',
      title: "Build metadata for an article",
      difficulty: 'Medium',
      tags: ["Metadata","Dynamic routes"],
      description: `<p>Complete the helper a page can call from <code>generateMetadata</code>. Await <code>params</code> and <code>getArticle(slug)</code>. For a found article, append <code> | Intervio</code> to its title and use its summary as <code>description</code>. For a missing article, use the title <code>Article not found | Intervio</code> and an empty description.</p>`,
      hint: "Await both the route parameters and the article lookup before choosing the title.",
      starter: { nextjs: `async function metadataForArticle(params, getArticle) {
  return { title: 'Article not found | Intervio', description: '' }; // TODO
}` },
      solution: { nextjs: `async function metadataForArticle(params, getArticle) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'Article not found | Intervio', description: '' };

  return { title: article.title + ' | Intervio', description: article.summary };
}` },
      harness: `async function checkPractice(slug, articles) {
  const lookup = async id => articles.find(article => article.slug === id) ?? null;
  const { title, description } = await metadataForArticle(Promise.resolve({ slug }), lookup);
  return [title, description];
}`,
      tests: [
        test("Uses the found article title and summary", ["routing",[{"slug":"routing","title":"Routing notes","summary":"Plan your routes."}]], ["Routing notes | Intervio","Plan your routes."]),
        test("Uses the requested article among several", ["cache",[{"slug":"routing","title":"Routing notes","summary":"Plan your routes."},{"slug":"cache","title":"Cache notes","summary":"Choose a cache policy."}]], ["Cache notes | Intervio","Choose a cache policy."]),
        test("Uses the fallback for an unknown slug", ["missing",[]], ["Article not found | Intervio",""]),
      ],
    },
    {
      id: 'nextjs-route-handler',
      title: "Validate JSON in a Route Handler",
      difficulty: 'Medium',
      tags: ["Route Handler","Request and Response"],
      description: `<p>Complete <code>POST(request)</code> for a book preview endpoint. Read the JSON body and trim <code>title</code>. If the title is a string with 1 to 120 characters after trimming, return status <code>200</code> and JSON <code>{ preview: title }</code>. For malformed JSON or an invalid title, return <code>400</code> and <code>{ error: 'Invalid title' }</code>.</p>`,
      hint: "Use request.json() in a try block and return Response.json with the intended status.",
      starter: { nextjs: `async function POST(request) {
  return Response.json({ error: 'Invalid title' }, { status: 400 }); // TODO
}` },
      solution: { nextjs: `async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid title' }, { status: 400 });
  }

  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  if (!title || title.length > 120) {
    return Response.json({ error: 'Invalid title' }, { status: 400 });
  }
  return Response.json({ preview: title });
}` },
      harness: `async function checkPractice(body) {
  const request = new Request('https://example.test/api/books', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  });
  const response = await POST(request);
  if (!(response instanceof Response)) throw new Error('Return a Response object.');
  const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') throw new Error('Return JSON with an application/json content type.');
  return [response.status, await response.json()];
}`,
      tests: [
        test("Returns a trimmed preview", ["{\"title\":\"  Field Guide \"}"], [200,{"preview":"Field Guide"}]),
        test("Accepts a title of exactly 120 characters", ["{\"title\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}"], [200,{"preview":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}]),
        test("Rejects malformed JSON", ["{"], [400,{"error":"Invalid title"}]),
        test("Rejects a blank title", ["{\"title\":\" \\t \"}"], [400,{"error":"Invalid title"}]),
        test("Rejects a non-string title", ["{\"title\":4}"], [400,{"error":"Invalid title"}]),
        test("Rejects a title over 120 characters", ["{\"title\":\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\"}"], [400,{"error":"Invalid title"}]),
      ],
    },
    {
      id: 'nextjs-server-action',
      title: "Save a form and revalidate the page",
      difficulty: 'Medium',
      tags: ["Server Actions","Revalidation"],
      description: `<p>Complete <code>saveNote</code>, a helper for a Server Action. Read and trim <code>title</code> from <code>formData</code>. Return <code>false</code> for a missing or blank title or more than 80 characters. Otherwise await the supplied <code>save(title)</code>, call <code>revalidatePath('/notes')</code>, and return <code>true</code>. Let a save error propagate before revalidation.</p>`,
      hint: "Validate first. Await the write before calling the revalidation callback.",
      starter: { nextjs: `async function saveNote(formData, { save, revalidatePath }) {
  return false; // TODO: validate, save and revalidate.
}` },
      solution: { nextjs: `async function saveNote(formData, { save, revalidatePath }) {
  const input = formData.get('title');
  const title = typeof input === 'string' ? input.trim() : '';
  if (!title || title.length > 80) return false;

  await save(title);
  revalidatePath('/notes');
  return true;
}` },
      harness: `async function checkPractice(input, fail = false) {
  const form = new FormData();
  if (input !== null) form.set('title', input);

  const calls = [];
  const save = async title => {
    await Promise.resolve();
    calls.push(['save', title]);
    if (fail) throw new Error('Save failed');
  };
  const revalidatePath = path => calls.push(['revalidate', path]);

  try {
    const result = await saveNote(form, { save, revalidatePath });
    return [result, calls];
  } catch (error) {
    return [error.message, calls];
  }
}`,
      tests: [
        test("Saves the trimmed title before revalidating", ["  Release notes "], [true,[["save","Release notes"],["revalidate","/notes"]]]),
        test("Invalid input makes no changes", ["   "], [false,[]]),
        test("A missing title makes no changes", [null], [false,[]]),
        test("A long title makes no changes", ["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"], [false,[]]),
        test("A failed save propagates and skips invalidation", ["Launch",true], ["Save failed",[["save","Launch"]]]),
      ],
    },
  ];

  window.NextPractice = {
    problems,
    payload(code, problem) {
      return {
        mode: 'test',
        code: code + '\n;\n' + problem.harness,
        fnName: 'checkPractice',
        tests: problem.tests,
      };
    },
  };
})();
