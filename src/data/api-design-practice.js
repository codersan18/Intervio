// REST API and microservices exercises use in-memory request and service fixtures.
(() => {
  const test = (label, args, expected) => ({ label, args, expected });
  window.ApiPractice = [
    {
      id: 'api-design-lookup',
      title: "Look up a resource over HTTP",
      difficulty: 'Easy',
      tags: ["HTTP status","JSON"],
      description: `<p>Implement <code>getBook(request, books)</code>. Read the first <code>id</code> query parameter. Return JSON with status <code>400</code> and <code>{ error: 'Missing id' }</code> if it is missing or empty. Return <code>404</code> and <code>{ error: 'Book not found' }</code> if it has no match. For a match, return status <code>200</code> with the matching book.</p>`,
      hint: "Use new URL(request.url).searchParams.get('id'), then find a matching string identifier.",
      starter: { 'api-design': `function getBook(request, books) {
  return Response.json({ error: 'Missing id' }, { status: 400 });
}` },
      solution: { 'api-design': `function getBook(request, books) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return Response.json({ error: 'Missing id' }, { status: 400 });
  const book = books.find(item => item.id === id);
  if (!book) return Response.json({ error: 'Book not found' }, { status: 404 });
  return Response.json(book);
}` },
      harness: `async function checkPractice(query, books) {
  const response = await getBook(new Request('https://example.test/books' + query), books);
  if (!(response instanceof Response)) throw new Error('Return a Response object.');
  if (response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new Error('Return application/json.');
  }
  const body = await response.json();
  return [response.status, body.id ?? null, body.title ?? null, body.error ?? null];
}`,
      tests: [
        test("Returns the requested book", ["?id=2",[{"id":"1","title":"Atlas"},{"id":"2","title":"Field Guide"}]], [200,"2","Field Guide",null]),
        test("Decodes the id from the URL", ["?id=a%20b",[{"id":"a b","title":"Notes"}]], [200,"a b","Notes",null]),
        test("Returns 404 for a missing resource", ["?id=9",[]], [404,null,null,"Book not found"]),
        test("Returns 400 when the id is absent", ["",[]], [400,null,null,"Missing id"]),
        test("Returns 400 for an empty id", ["?id=",[]], [400,null,null,"Missing id"]),
      ],
    },
    {
      id: 'api-design-pagination',
      title: "Build a cursor-paginated response",
      difficulty: 'Easy',
      tags: ["Pagination","Stable ordering"],
      description: `<p>Complete <code>pageOrders(orders, after, limit)</code>. Order IDs are unique positive integers and <code>limit</code> is a positive integer. Return up to that many IDs strictly above the cursor in ascending order as <code>{ ids, nextCursor }</code>. A <code>null</code> cursor starts at the beginning. If more rows remain, use the last returned ID as the next cursor. Otherwise return <code>null</code> for it. Keep the input array in its original order.</p>`,
      hint: "Filter into a new array, sort numerically and check for one extra item before building the response.",
      starter: { 'api-design': `function pageOrders(orders, after, limit) {
  return { ids: [], nextCursor: null };
}` },
      solution: { 'api-design': `function pageOrders(orders, after, limit) {
  const eligible = orders.map(order => order.id)
    .filter(id => after === null || id > after)
    .sort((a, b) => a - b);
  const ids = eligible.slice(0, limit);
  return { ids, nextCursor: eligible.length > limit ? ids.at(-1) : null };
}` },
      harness: `function checkPractice(ids, after, limit) {
  const orders = ids.map(id => ({ id }));
  const result = pageOrders(orders, after, limit);
  return [result.ids, result.nextCursor, orders.map(order => order.id)];
}`,
      tests: [
        test("Sorts numerically and finds the next cursor", [[12,2,5],null,2], [[2,5],5,[12,2,5]]),
        test("Starts strictly after the cursor", [[7,3,5,1],3,1], [[5],5,[7,3,5,1]]),
        test("Ends without a cursor on a full final page", [[5,3,1],1,2], [[3,5],null,[5,3,1]]),
        test("Returns an empty page after the last row", [[1,2],2,2], [[],null,[1,2]]),
      ],
    },
    {
      id: 'api-design-problem-details',
      title: "Return a Problem Details response",
      difficulty: 'Easy',
      tags: ["Problem Details","Media types"],
      description: `<p>Implement <code>toProblem(kind)</code> using the Problem Details shape. Map <code>invalid</code> to status <code>400</code> and title <code>Bad Request</code>, <code>missing</code> to <code>404</code> and <code>Not Found</code>, and other values to <code>500</code> and <code>Internal Server Error</code>. Return a Response with media type <code>application/problem+json</code> and JSON fields <code>type: 'about:blank'</code>, <code>title</code> and <code>status</code>. The body status must match the HTTP status.</p>`,
      hint: "Set the status and content type when building the Response. Use the standard title for about:blank.",
      starter: { 'api-design': `function toProblem(kind) {
  return Response.json({ title: 'Something went wrong' }, { status: 500 });
}` },
      solution: { 'api-design': `function toProblem(kind) {
  const problems = new Map([
    ['invalid', [400, 'Bad Request']],
    ['missing', [404, 'Not Found']],
  ]);
  const [status, title] = problems.get(kind) ?? [500, 'Internal Server Error'];
  return Response.json({ type: 'about:blank', title, status }, {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  });
}` },
      harness: `async function checkPractice(kind) {
  const response = await toProblem(kind);
  if (!(response instanceof Response)) throw new Error('Return a Response object.');
  const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  const body = await response.json();
  return [response.status, type, body.type, body.title, body.status];
}`,
      tests: [
        test("Maps invalid input to a 400 problem", ["invalid"], [400,"application/problem+json","about:blank","Bad Request",400]),
        test("Maps a missing resource to a 404 problem", ["missing"], [404,"application/problem+json","about:blank","Not Found",404]),
        test("Uses a generic 500 for an unknown kind", ["unexpected"], [500,"application/problem+json","about:blank","Internal Server Error",500]),
        test("Treats an object property name as an unknown kind", ["constructor"], [500,"application/problem+json","about:blank","Internal Server Error",500]),
      ],
    },
    {
      id: 'api-design-idempotency',
      title: "Replay a repeated create request",
      difficulty: 'Medium',
      tags: ["Idempotency","Request replay"],
      description: `<p>Complete <code>createOrder(key, item, cache, save)</code> for sequential requests from one caller. Use the supplied <code>Map</code> to remember the item and saved ID for each idempotency key. A new key calls <code>save(item)</code> and returns <code>{ status: 201, id }</code>. A repeat with the same item replays the same result. Reusing the key for a different item returns <code>{ status: 409 }</code> without saving. The exercise uses an in-memory cache and a synchronous store.</p>`,
      hint: "Keep the request data alongside the saved ID so you can distinguish a retry from a conflicting request.",
      starter: { 'api-design': `function createOrder(key, item, cache, save) {
  return { status: 201, id: save(item) };
}` },
      solution: { 'api-design': `function createOrder(key, item, cache, save) {
  const previous = cache.get(key);
  if (previous) {
    if (previous.item !== item) return { status: 409 };
    return { status: 201, id: previous.id };
  }
  const id = save(item);
  cache.set(key, { item, id });
  return { status: 201, id };
}` },
      harness: `async function checkPractice(requests) {
  const cache = new Map();
  const saved = [];
  const save = item => { saved.push(item); return saved.length; };
  const results = [];
  for (const [key, item] of requests) {
    const result = await createOrder(key, item, cache, save);
    results.push([result.status, result.id ?? null]);
  }
  return [results, saved];
}`,
      tests: [
        test("Creates once and replays the saved ID", [[["one","Pen"],["one","Pen"]]], [[[201,1],[201,1]],["Pen"]]),
        test("Rejects a different payload under the same key", [[["one","Pen"],["one","Pad"],["one","Pen"]]], [[[201,1],[409,null],[201,1]],["Pen"]]),
        test("Creates separate orders for different keys", [[["one","Pen"],["two","Pen"]]], [[[201,1],[201,2]],["Pen","Pen"]]),
      ],
    },
    {
      id: 'api-design-retries',
      title: "Retry a read with bounded backoff",
      difficulty: 'Medium',
      tags: ["Retries","Resilience"],
      description: `<p>Implement <code>readWithRetry(read, wait)</code> for a read-only request. Await <code>read()</code> and return the final response. Retry only statuses <code>502</code>, <code>503</code> and <code>504</code>, with at most three reads total. Await <code>wait(100)</code> before the second attempt and <code>wait(200)</code> before the third. The supplied wait records delays without sleeping.</p>`,
      hint: "Count the first read as an attempt. Wait only when there is a retryable response and another attempt remains.",
      starter: { 'api-design': `async function readWithRetry(read, wait) {
  return read();
}` },
      solution: { 'api-design': `async function readWithRetry(read, wait) {
  const retryable = new Set([502, 503, 504]);
  let response = await read();
  for (const delay of [100, 200]) {
    if (!retryable.has(response.status)) break;
    await wait(delay);
    response = await read();
  }
  return response;
}` },
      harness: `async function checkPractice(statuses) {
  const calls = [];
  let index = 0;
  const read = async () => {
    if (index >= statuses.length) throw new Error('Too many reads.');
    const status = statuses[index++];
    calls.push(['read', status]);
    return { status };
  };
  const wait = async delay => {
    await Promise.resolve();
    calls.push(['wait', delay]);
  };
  const { status } = await readWithRetry(read, wait);
  return [status, calls];
}`,
      tests: [
        test("Returns a successful read without waiting", [[200]], [200,[["read",200]]]),
        test("Waits before retrying a transient failure", [[503,200]], [200,[["read",503],["wait",100],["read",200]]]),
        test("Stops after three transient failures", [[502,504,503]], [503,[["read",502],["wait",100],["read",504],["wait",200],["read",503]]]),
        test("Does not retry a client error", [[404]], [404,[["read",404]]]),
      ],
    },
    {
      id: 'api-design-event-delivery',
      title: "Acknowledge events after recording them",
      difficulty: 'Medium',
      tags: ["Message delivery","Idempotent consumer"],
      description: `<p>Implement <code>handleEvent(event, recordOnce, acknowledge)</code>. Await <code>recordOnce(event)</code>, which atomically records a new event or recognizes a duplicate. Then await <code>acknowledge(event.id)</code> for both outcomes. If recording fails, let the error propagate and leave the event unacknowledged so it can be retried.</p>`,
      hint: "Await the durable write before acknowledging. A duplicate is safe to acknowledge once the store recognizes it.",
      starter: { 'api-design': `async function handleEvent(event, recordOnce, acknowledge) {
  await acknowledge(event.id);
}` },
      solution: { 'api-design': `async function handleEvent(event, recordOnce, acknowledge) {
  await recordOnce(event);
  await acknowledge(event.id);
}` },
      harness: `async function checkPractice(deliveries) {
  const stored = new Set();
  const calls = [];
  for (const [id, fail] of deliveries) {
    let ready = false;
    const recordOnce = async event => {
      await new Promise(resolve => setTimeout(resolve, 0));
      if (fail) throw new Error('Store unavailable');
      if (stored.has(event.id)) calls.push(['duplicate', event.id]);
      else {
        stored.add(event.id);
        calls.push(['record', event.id]);
      }
      ready = true;
    };
    const acknowledge = async eventId => {
      if (!ready) calls.push(['early acknowledgment', eventId]);
      await new Promise(resolve => setTimeout(resolve, 0));
      calls.push(['ack', eventId]);
    };
    try {
      await handleEvent({ id }, recordOnce, acknowledge);
    } catch (error) {
      calls.push(['error', error.message]);
    }
  }
  return calls.slice();
}`,
      tests: [
        test("Records a new event before acknowledging", [[["evt-1",false]]], [["record","evt-1"],["ack","evt-1"]]),
        test("Acknowledges duplicate deliveries without another write", [[["evt-1",false],["evt-1",false]]], [["record","evt-1"],["ack","evt-1"],["duplicate","evt-1"],["ack","evt-1"]]),
        test("Propagates a failure without acknowledging", [[["evt-2",true]]], [["error","Store unavailable"]]),
        test("Allows redelivery after a failed write", [[["evt-2",true],["evt-2",false]]], [["error","Store unavailable"],["record","evt-2"],["ack","evt-2"]]),
      ],
    },
  ];
})();
