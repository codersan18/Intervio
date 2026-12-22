(() => {
  const test = (expected, ...args) => ({ args, expected });

  function exercise(id, title, difficulty, tags, description, hint, [js, py], parameters, tests, jsBody, pyBody) {
    const program = (body, indent) => body.trimEnd().replace(/^\n/, '')
      .split('\n').map(line => line ? indent + line : '').join('\n');
    return {
      id: 'dsa-' + id, title, difficulty, tags, description: '<p>' + description + '</p>', hint, tests,
      fn: { js, py },
      starter: {
        js: `function ${js}(${parameters}) {\n  // your code here\n}\n`,
        py: `def ${py}(${parameters}):\n    # your code here\n    pass\n`,
      },
      solution: {
        js: `function ${js}(${parameters}) {\n${program(jsBody, '  ')}\n}\n`,
        py: `def ${py}(${parameters}):\n${program(pyBody, '    ')}\n`,
      },
    };
  }

  const problems = [
    exercise('lower-bound', 'Find the first insertion position', 'Easy', ['Arrays', 'Binary search'],
      'Given a nondecreasing array of integers <code>values</code> and an integer <code>target</code>, return the first zero-based index whose value is at least <code>target</code>. Return the length of the array if every value is smaller. Aim for logarithmic time.',
      'Search the half-open interval [left, right). When the midpoint might be the answer, keep it by moving right to mid.',
      ['lowerBound', 'lower_bound'], 'values, target', [
        test(1, [1, 4, 4, 4, 7], 4),
        test(3, [-8, -1, 3, 9], 5),
        test(0, [2, 3, 6], -1),
        test(4, [2, 2, 5, 5], 6),
        test(0, [], 2),
      ], `
let left = 0;
let right = values.length;
while (left < right) {
  const mid = left + Math.floor((right - left) / 2);
  if (values[mid] < target) left = mid + 1;
  else right = mid;
}
return left;`, `
left, right = 0, len(values)
while left < right:
    mid = (left + right) // 2
    if values[mid] < target:
        left = mid + 1
    else:
        right = mid
return left`),
    exercise('range-totals', 'Answer inclusive range sums', 'Easy', ['Arrays', 'Prefix sums'],
      'Given an array of integers <code>values</code> and a list of queries <code>[start, end]</code>, return the sum for each inclusive zero-based range in query order. All query indices are valid. Aim for linear preprocessing and constant time per query.',
      'Start the prefix-sum array with a zero so each query can use the same subtraction, including ranges beginning at index zero.',
      ['rangeTotals', 'range_totals'], 'values, queries', [
        test([5, 1, 7, 0], [3, -2, 4, 0, 7], [[0, 2], [0, 1], [4, 4], [3, 3]]),
        test([-6, -3, -5], [-1, -2, -3], [[0, 2], [2, 2], [1, 2]]),
        test([11, 11], [11], [[0, 0], [0, 0]]),
        test([], [], []),
      ], `
const prefix = [0];
for (const value of values) prefix.push(prefix[prefix.length - 1] + value);
return queries.map(([start, end]) => prefix[end + 1] - prefix[start]);`, `
prefix = [0]
for value in values:
    prefix.append(prefix[-1] + value)
return [prefix[end + 1] - prefix[start] for start, end in queries]`),
    exercise('reverse-links', 'Reverse a linked list of node indices', 'Medium', ['Linked lists', 'Pointers'],
      'Represent node links by an array <code>links</code>. The value at an index is the next node, or <code>-1</code> for the end. Starting at <code>head</code>, reverse the acyclic list and return <code>[newHead, newLinks]</code>. A head of <code>-1</code> means the list is empty. Preserve links for unreachable nodes.',
      'Copy the link array once. Walk the original chain, saving the next node before changing the current link to point backward.',
      ['reverseLinks', 'reverse_links'], 'links, head', [
        test([3, [2, -1, -1, 0, 1]], [3, -1, 0, -1, 1], 2),
        test([1, [-1, -1]], [-1, -1], 1),
        test([-1, [1, -1]], [1, -1], -1),
        test([0, [2, -1, 1, 2]], [-1, 2, 0, 2], 1),
      ], `
const reversed = links.slice();
let previous = -1;
let current = head;
while (current !== -1) {
  const next = links[current];
  reversed[current] = previous;
  previous = current;
  current = next;
}
return [previous, reversed];`, `
reversed_links = links[:]
previous, current = -1, head
while current != -1:
    next_node = links[current]
    reversed_links[current] = previous
    previous, current = current, next_node
return [previous, reversed_links]`),
    exercise('nearest-exits', 'Find the nearest exit for each vertex', 'Medium', ['Graphs', 'Breadth-first search'],
      'Given an undirected unweighted graph as adjacency lists and an array of exit vertices, return the fewest edges each vertex must travel to reach any exit. Use <code>0</code> for exits and <code>-1</code> for unreachable vertices. The result is indexed by vertex. Exit vertices may be repeated.',
      'Put all distinct exits in one queue at distance zero. Traverse one layer at a time and set distances when enqueuing each vertex.',
      ['nearestExits', 'nearest_exits'], 'graph, exits', [
        test([0, 1, 2, 1, 0, 1], [[1], [0, 2], [1, 3], [2, 4], [3, 5], [4]], [0, 4]),
        test([2, 1, 1, 0, -1, -1, -1], [[1, 2], [0, 3], [0, 3], [1, 2], [5], [4], []], [3, 3]),
        test([-1, -1], [[1], [0]], []),
        test([-1, 0], [[], []], [1]),
        test([], [], []),
      ], `
const distance = Array(graph.length).fill(-1);
const queue = [...new Set(exits)];
for (const exit of queue) distance[exit] = 0;
for (let i = 0; i < queue.length; i++) {
  const vertex = queue[i];
  for (const neighbor of graph[vertex]) {
    if (distance[neighbor] !== -1) continue;
    distance[neighbor] = distance[vertex] + 1;
    queue.push(neighbor);
  }
}
return distance;`, `
from collections import deque

distance = [-1] * len(graph)
queue = deque(dict.fromkeys(exits))
for exit_vertex in queue:
    distance[exit_vertex] = 0
while queue:
    vertex = queue.popleft()
    for neighbor in graph[vertex]:
        if distance[neighbor] == -1:
            distance[neighbor] = distance[vertex] + 1
            queue.append(neighbor)
return distance`),
    exercise('prefix-counts', 'Count dictionary entries by prefix', 'Medium', ['Tries', 'Strings'],
      'Given a list of words and a list of prefixes, return how many words start with each prefix, in query order. Count duplicate entries separately. An empty prefix matches every word, including empty words. A word that equals the prefix counts. Use lowercase ASCII strings. Aim to build an index once so each query takes time proportional to its length.',
      'Store a count on each trie node. Increment the root and every visited node for each word, then follow each query from the root.',
      ['prefixCounts', 'prefix_counts'], 'words, prefixes', [
        test([4, 3, 1, 0, 6], ['app', 'apple', 'app', 'ape', 'bat', ''], ['ap', 'app', 'bat', 'apps', '']),
        test([2, 2, 1, 0], ['be', 'bee'], ['b', 'be', 'bee', 'bees']),
        test([2, 0], ['', ''], ['', 'a']),
        test([0, 0], [], ['', 'a']),
        test([], ['one'], []),
      ], `
const createNode = () => ({ count: 0, children: new Map() });
const root = createNode();
for (const word of words) {
  let node = root;
  node.count++;
  for (const letter of word) {
    if (!node.children.has(letter)) node.children.set(letter, createNode());
    node = node.children.get(letter);
    node.count++;
  }
}
return prefixes.map(prefix => {
  let node = root;
  for (const letter of prefix) {
    node = node.children.get(letter);
    if (!node) return 0;
  }
  return node.count;
});`, `
def new_node():
    return {"count": 0, "children": {}}

root = new_node()
for word in words:
    node = root
    node["count"] += 1
    for letter in word:
        children = node["children"]
        if letter not in children:
            children[letter] = new_node()
        node = children[letter]
        node["count"] += 1

def count(prefix):
    node = root
    for letter in prefix:
        node = node["children"].get(letter)
        if node is None:
            return 0
    return node["count"]

return [count(prefix) for prefix in prefixes]`),
    exercise('redundant-links', 'Find links that connect vertices already in the same component', 'Hard', ['Union–find', 'Graphs'],
      'There are <code>size</code> initially disconnected vertices numbered from zero. Process undirected pairs <code>[a, b]</code> from <code>links</code> in order. If the endpoints are already connected, record the zero-based link index. Otherwise, connect their components. Return the recorded indices in input order. A self-link is redundant.',
      'Use disjoint sets. Compare the representative of each endpoint before joining their sets. Path compression and union by size keep those operations efficient.',
      ['redundantLinks', 'redundant_links'], 'size, links', [
        test([2, 4], 5, [[0, 1], [1, 2], [0, 2], [3, 4], [4, 3]]),
        test([0, 3, 5], 5, [[2, 2], [0, 1], [1, 3], [3, 0], [3, 4], [0, 4]]),
        test([3], 6, [[0, 1], [2, 3], [1, 2], [0, 3], [4, 5]]),
        test([], 0, []),
      ], `
const parent = Array.from({ length: size }, (_, i) => i);
const weights = Array(size).fill(1);
function find(vertex) {
  while (parent[vertex] !== vertex) {
    parent[vertex] = parent[parent[vertex]];
    vertex = parent[vertex];
  }
  return vertex;
}
const redundant = [];
links.forEach(([a, b], index) => {
  let left = find(a);
  let right = find(b);
  if (left === right) {
    redundant.push(index);
    return;
  }
  if (weights[left] < weights[right]) [left, right] = [right, left];
  parent[right] = left;
  weights[left] += weights[right];
});
return redundant;`, `
parent = list(range(size))
weights = [1] * size

def find(vertex):
    while parent[vertex] != vertex:
        parent[vertex] = parent[parent[vertex]]
        vertex = parent[vertex]
    return vertex

redundant = []
for index, (a, b) in enumerate(links):
    left, right = find(a), find(b)
    if left == right:
        redundant.append(index)
        continue
    if weights[left] < weights[right]:
        left, right = right, left
    parent[right] = left
    weights[left] += weights[right]
return redundant`),
  ];

  window.DsaPractice = { problems };
})();
