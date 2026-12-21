// Each test mounts a fresh component and describes interactions and observations as data.
(() => {
  const check = (label, read, expected, options = {}) => ({ label, read, expected, ...options });
  const text = selector => ['text', selector];
  const texts = selector => ['texts', selector];
  const value = selector => ['value', selector];
  const click = selector => ['click', selector];
  const input = (selector, text) => ['input', selector, text];
  const render = props => ['render', props];
  const submit = ['submit', '#task-form'];

  function exercise(id, title, difficulty, tags, description, hint, fixture, starter, solution, tests) {
    return {
      id: 'react-' + id, title, difficulty, tags, description, hint, fixture, tests,
      starter: { react: starter }, solution: { react: solution },
    };
  }

  const items = ['Ada', 'Linus', 'Alan', 'Grace'];
  const first = { id: 'ada', name: 'Ada' }, second = { id: 'linus', name: 'Linus' };
  const third = { id: 'grace', name: 'Grace' };
  const names = [first, second];
  const rows = (key) => 'import React from "react";\n\n' +
    'export default function App({ members = [] }) {\n' +
    '  return <ul id="members">\n' +
    '    {members.map((member, index) => (\n' +
    '      <li key={' + key + '} data-member={member.id}>\n' +
    '        <label>{member.name} <input defaultValue={member.name} /></label>\n' +
    '      </li>\n' +
    '    ))}\n' +
    '  </ul>;\n' +
    '}\n';

  const problems = [
    exercise('stock-badge', 'Render a stock badge from props', 'Easy', ['Props', 'Conditional rendering'],
      '<p>Use the <code>quantity</code> prop to render <code>In stock: N</code> when it is positive and <code>Sold out</code> when it is zero. Keep the <code>stock</code> ID. The prop is a nonnegative integer and can change.</p>',
      'Choose the text directly from the current prop on every render.',
      'Props: { quantity: 3 }\nExpected #stock text: In stock: 3',
      'export default function App({ quantity }) {\n  return <p id="stock">In stock</p>;\n}\n',
      'export default function App({ quantity }) {\n  return <p id="stock">{quantity > 0 ? "In stock: " + quantity : "Sold out"}</p>;\n}\n', [
        check('Displays the quantity for an available item', text('#stock'), 'In stock: 3', { props: { quantity: 3 } }),
        check('Uses the sold-out label when quantity is zero', text('#stock'), 'Sold out', { props: { quantity: 0 } }),
        check('Updates when the quantity prop changes', text('#stock'), 'In stock: 12', {
          props: { quantity: 0 }, steps: [render({ quantity: 12 })],
        }),
      ]),
    exercise('counter', 'Build a bounded counter', 'Easy', ['useState', 'Events'],
      '<p>Start at zero. The <code>increase</code> and <code>decrease</code> buttons change the count by one, with zero as the minimum. The <code>reset</code> button brings it back to zero. Keep the IDs in the starter.</p>',
      'Store the count with useState and calculate each change from the previous count.',
      'Buttons: #increase, #decrease, #reset\nRead the current number from #count.',
      'import { useState } from "react";\n\n' +
      'export default function App() {\n' +
      '  const [count, setCount] = useState(0);\n' +
      '  return <section>\n' +
      '    <output id="count">{count}</output>\n' +
      '    <button id="increase">Increase</button>\n' +
      '    <button id="decrease">Decrease</button>\n' +
      '    <button id="reset">Reset</button>\n' +
      '  </section>;\n' +
      '}\n',
      'import { useState } from "react";\n\n' +
      'export default function App() {\n' +
      '  const [count, setCount] = useState(0);\n' +
      '  return <section>\n' +
      '    <output id="count">{count}</output>\n' +
      '    <button id="increase" onClick={() => setCount(n => n + 1)}>Increase</button>\n' +
      '    <button id="decrease" onClick={() => setCount(n => Math.max(0, n - 1))}>Decrease</button>\n' +
      '    <button id="reset" onClick={() => setCount(0)}>Reset</button>\n' +
      '  </section>;\n' +
      '}\n', [
        check('Starts at zero', text('#count'), '0'),
        check('Counts repeated clicks and subtracts one', text('#count'), '2', {
          steps: [click('#increase'), click('#increase'), click('#increase'), click('#decrease')],
        }),
        check('Does not go below zero', text('#count'), '1', { steps: [click('#decrease'), click('#increase')] }),
        check('Resets a positive count', text('#count'), '0', { steps: [click('#increase'), click('#increase'), click('#reset')] }),
      ]),
    exercise('filter-list', 'Filter a list as the user types', 'Easy', ['Controlled inputs', 'Derived state'],
      '<p>Use <code>query</code> for the search input. Show name props from <code>items</code> in <code>results</code>, filtered by a case-insensitive substring. Ignore outer spaces in the query. An empty query shows all names in their original order. Keep the IDs in the starter.</p>',
      'Store the input value with useState. Derive the list by filtering the current props and query.',
      'Props: { items: ["Ada", "Linus", "Alan", "Grace"] }\nTyping " AL " should leave only Alan.',
      'import { useState } from "react";\n\n' +
      'export default function App({ items = [] }) {\n' +
      '  const [query, setQuery] = useState("");\n' +
      '  return <section>\n' +
      '    <label>Search <input id="query" value={query} onChange={e => setQuery(e.target.value)} /></label>\n' +
      '    <ul id="results">{items.map(name => <li key={name}>{name}</li>)}</ul>\n' +
      '  </section>;\n' +
      '}\n',
      'import { useState } from "react";\n\n' +
      'export default function App({ items = [] }) {\n' +
      '  const [query, setQuery] = useState("");\n' +
      '  const term = query.trim().toLowerCase();\n' +
      '  const visible = items.filter(name => name.toLowerCase().includes(term));\n' +
      '  return <section>\n' +
      '    <label>Search <input id="query" value={query} onChange={e => setQuery(e.target.value)} /></label>\n' +
      '    <ul id="results">{visible.map(name => <li key={name}>{name}</li>)}</ul>\n' +
      '  </section>;\n' +
      '}\n', [
        check('Shows the original list on mount', texts('#results li'), items, { props: { items } }),
        check('Trims the query and ignores case', texts('#results li'), ['Alan'], {
          props: { items }, steps: [input('#query', ' AL ')],
        }),
        check('Shows no items when nothing matches', texts('#results li'), [], {
          props: { items }, steps: [input('#query', 'zebra')],
        }),
        check('Restores the original order after clearing the query', texts('#results li'), items, {
          props: { items }, steps: [input('#query', 'i'), input('#query', '')],
        }),
      ]),
    exercise('member-keys', 'Keep row edits with the correct item', 'Medium', ['Lists', 'Keys', 'Reconciliation'],
      '<p>Render each member with its corresponding <code>data-member</code> attribute and keep its input uncontrolled. When the <code>members</code> prop is reordered or a row is inserted, a typed edit must stay with its original member. Keep the selectors in the starter.</p>',
      'Put a stable key on each list item using the member ID.',
      'Props: { members: [{ id: "ada", name: "Ada" }, { id: "linus", name: "Linus" }] }\nThe test edits an input, then changes the order.',
      rows('index'), rows('member.id'), [
        check('Shows the starting names in their input fields', value('[data-member="linus"] input'), 'Linus', { props: { members: names } }),
        check('Keeps the edit with Ada after the list is reordered', value('[data-member="ada"] input'), 'Ada L.', {
          props: { members: names }, steps: [input('[data-member="ada"] input', 'Ada L.'), render({ members: [second, first] })],
        }),
        check('Keeps the edit with Linus when a new row is inserted first', value('[data-member="linus"] input'), 'L. Torvalds', {
          props: { members: names }, steps: [input('[data-member="linus"] input', 'L. Torvalds'), render({ members: [third, first, second] })],
        }),
      ]),
    exercise('task-form', 'Validate and submit a task form', 'Medium', ['Forms', 'State'],
      '<p>When <code>task-form</code> is submitted, prevent navigation. Trim the input, append a nonempty task to <code>tasks</code>, and clear the input after a valid submission. Ignore whitespace-only submissions and keep the IDs in the starter.</p>',
      'Handle onSubmit on the form. Prevent the default first, then trim the draft before updating the list.',
      'Form: #task-form\nInput: #task\nOutput: #tasks li\nExisting tasks come from initialTasks.',
      'import { useState } from "react";\n\n' +
      'export default function App({ initialTasks = [] }) {\n' +
      '  const [draft, setDraft] = useState("");\n' +
      '  const [tasks, setTasks] = useState(initialTasks);\n' +
      '  return <section>\n' +
      '    <form id="task-form">\n' +
      '      <label>Task <input id="task" value={draft} onChange={e => setDraft(e.target.value)} /></label>\n' +
      '      <button type="submit">Add task</button>\n' +
      '    </form>\n' +
      '    <ul id="tasks">{tasks.map((task, index) => <li key={index}>{task}</li>)}</ul>\n' +
      '  </section>;\n' +
      '}\n',
      'import { useState } from "react";\n\n' +
      'export default function App({ initialTasks = [] }) {\n' +
      '  const [draft, setDraft] = useState("");\n' +
      '  const [tasks, setTasks] = useState(initialTasks);\n\n' +
      '  function addTask(event) {\n' +
      '    event.preventDefault();\n' +
      '    const task = draft.trim();\n' +
      '    if (!task) return;\n' +
      '    setTasks(previous => [...previous, task]);\n' +
      '    setDraft("");\n' +
      '  }\n\n' +
      '  return <section>\n' +
      '    <form id="task-form" onSubmit={addTask}>\n' +
      '      <label>Task <input id="task" value={draft} onChange={e => setDraft(e.target.value)} /></label>\n' +
      '      <button type="submit">Add task</button>\n' +
      '    </form>\n' +
      '    <ul id="tasks">{tasks.map((task, index) => <li key={index}>{task}</li>)}</ul>\n' +
      '  </section>;\n' +
      '}\n', [
        check('Keeps the supplied task and appends a trimmed task', texts('#tasks li'), ['Pack', 'Ship order'], {
          props: { initialTasks: ['Pack'] }, steps: [input('#task', '  Ship order '), submit],
        }),
        check('Clears the input after a valid submission', value('#task'), '', {
          steps: [input('#task', 'Review'), submit],
        }),
        check('Ignores a whitespace-only submission', texts('#tasks li'), [], {
          steps: [input('#task', '   '), submit],
        }),
        check('Prevents the default form submission', ['prevented'], true, { steps: [submit] }),
      ]),
    exercise('title-effect', 'Synchronize and restore the page title', 'Medium', ['useEffect', 'Cleanup'],
      '<p>Set the page title to <code>Inbox (N)</code>, where <code>N</code> is the current <code>unread</code> prop. Update it when the prop changes and restore the previous title when the component unmounts.</p>',
      'Use an effect that depends on unread. Save the title inside the effect and restore it in its cleanup.',
      'Starting page title: Mail\nProps: { unread: 2 }\nExpected title while mounted: Inbox (2)',
      'import { useEffect } from "react";\n\n' +
      'export default function App({ unread }) {\n' +
      '  return <p>{unread} unread</p>;\n' +
      '}\n',
      'import { useEffect } from "react";\n\n' +
      'export default function App({ unread }) {\n' +
      '  useEffect(() => {\n' +
      '    const previous = document.title;\n' +
      '    document.title = "Inbox (" + unread + ")";\n' +
      '    return () => { document.title = previous; };\n' +
      '  }, [unread]);\n\n' +
      '  return <p>{unread} unread</p>;\n' +
      '}\n', [
        check('Sets the initial title from the unread count', ['title'], 'Inbox (2)', { title: 'Mail', props: { unread: 2 } }),
        check('Updates the title as the unread count changes', ['title'], 'Inbox (8)', {
          title: 'Mail', props: { unread: 0 }, steps: [render({ unread: 8 })],
        }),
        check('Restores the original title after unmounting', ['title'], 'Mail', {
          title: 'Mail', props: { unread: 3 }, steps: [render({ unread: 1 }), ['unmount']],
        }),
      ]),
  ];

  window.ReactPractice = { problems };
})();
