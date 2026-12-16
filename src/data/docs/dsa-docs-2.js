// Tree, graph and optimization examples for the Data Structures & Algorithms track.
addDocs('dsa', 'Trees and graphs', [
  {
    id: 'dsa-doc-tree-dfs', title: 'Tree traversals and recursion',
    body: [
      `<p>Preorder visits a node before its children. Inorder visits the left subtree, then the node, then the right subtree. Postorder visits the children before the node. Traversing a binary tree takes O(n) time. A recursive traversal uses O(h) call stack space for height h, which can grow to n on a skewed tree.</p>`,
      TRY(`function inorder(root, result) {
  if (!root) return;
  inorder(root.left, result);
  result.push(root.value);
  inorder(root.right, result);
}
const tree = { value: 2, left: { value: 1 }, right: { value: 3 } };
const values = [];
inorder(tree, values);
console.log(values);`),
    ],
  },
  {
    id: 'dsa-doc-bst', title: 'Binary search trees',
    body: [
      `<p>For a binary search tree with distinct keys, every key in a node's left subtree is smaller and every key in its right subtree is larger. Search follows one path of length at most the tree height. A balanced tree gives O(log n) search. Plain insertion can make an unbalanced tree as tall as n.</p>`,
      TRY(`function contains(root, key) {
  let node = root;
  while (node) {
    if (key === node.key) return true;
    node = key < node.key ? node.left : node.right;
  }
  return false;
}
const root = { key: 6, left: { key: 2 }, right: { key: 9 } };
console.log(contains(root, 9), contains(root, 7));`),
    ],
  },
  {
    id: 'dsa-doc-trie', title: 'Tries and prefix lookup',
    body: [
      `<p>A trie stores one edge per character along a word's path. Words can share prefixes. A terminal marker distinguishes a complete word from a prefix. With expected O(1) child lookups in the hash-table model, inserting or finding a prefix of length L takes expected O(L) time.</p>`,
      TRY(`const makeNode = () => ({ children: new Map(), terminal: false });
const root = makeNode();
for (const word of ['car', 'cart', 'cat']) {
  let node = root;
  for (const char of word) {
    if (!node.children.has(char)) node.children.set(char, makeNode());
    node = node.children.get(char);
  }
  node.terminal = true;
}
function lookup(text) {
  let node = root;
  for (const char of text) {
    node = node.children.get(char);
    if (!node) return 'missing';
  }
  return node.terminal ? 'word' : 'prefix';
}
console.log(lookup('ca'), lookup('car'), lookup('can'));`),
    ],
  },
  {
    id: 'dsa-doc-graph-bfs', title: 'Graphs, BFS and unweighted distances',
    body: [
      `<p>An adjacency list stores each vertex's neighbors. Breadth-first search visits vertices by increasing distance in edges. Mark a vertex when you enqueue it to avoid duplicate work. Processing an adjacency list takes O(V + E) worst-case time and O(V) traversal space. With DFS, a stack explores one branch first, which suits tasks such as reachability and component traversal.</p>`,
      TRY(`function distances(graph, start) {
  const distance = new Map([[start, 0]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const vertex = queue[head];
    for (const next of graph[vertex]) {
      if (distance.has(next)) continue;
      distance.set(next, distance.get(vertex) + 1);
      queue.push(next);
    }
  }
  return distance;
}
const graph = { A: ['B', 'C'], B: ['D'], C: ['D'], D: ['A'], E: [] };
const fromA = distances(graph, 'A');
console.log(fromA.get('D'), fromA.has('E'));`),
    ],
  },
  {
    id: 'dsa-doc-topological', title: 'Topological sorting and dependencies',
    body: [
      `<p>In a topological order, every edge points from an earlier vertex to a later vertex. Kahn's algorithm starts with vertices whose indegree is zero. When it removes a vertex, it decrements the indegrees of its neighbors. If fewer than V vertices are emitted, the graph has a cycle. The algorithm takes O(V + E) time.</p>`,
      TRY(`function topologicalOrder(graph) {
  const indegree = Array(graph.length).fill(0);
  for (const neighbors of graph) {
    for (const vertex of neighbors) indegree[vertex]++;
  }
  const ready = [];
  indegree.forEach((count, vertex) => { if (count === 0) ready.push(vertex); });
  for (let head = 0; head < ready.length; head++) {
    for (const vertex of graph[ready[head]]) {
      if (--indegree[vertex] === 0) ready.push(vertex);
    }
  }
  return ready.length === graph.length ? ready : null;
}
console.log(topologicalOrder([[1, 2], [3], [3], []]));
console.log(topologicalOrder([[1], [0]]));`),
    ],
  },
  {
    id: 'dsa-doc-dijkstra', title: 'Dijkstra and weighted shortest paths',
    body: [
      `<p>For nonnegative edge weights, Dijkstra repeatedly settles the unsettled vertex with the smallest tentative distance. Relax each outgoing edge by checking whether it offers a cheaper path. This version scans for the minimum in O(V² + E) time. A priority queue helps on sparse graphs. Use an algorithm such as Bellman–Ford when reachable edges can have negative weights.</p>`,
      TRY(`function shortestPaths(graph, start) {
  const distance = Array(graph.length).fill(Infinity);
  const settled = Array(graph.length).fill(false);
  distance[start] = 0;

  for (let step = 0; step < graph.length; step++) {
    let closest = -1;
    for (let vertex = 0; vertex < graph.length; vertex++) {
      if (!settled[vertex] && (closest < 0 || distance[vertex] < distance[closest])) {
        closest = vertex;
      }
    }
    if (closest < 0 || distance[closest] === Infinity) break;
    settled[closest] = true;
    for (const [next, weight] of graph[closest]) {
      distance[next] = Math.min(distance[next], distance[closest] + weight);
    }
  }
  return distance;
}
const graph = [[[1, 4], [2, 1]], [], [[1, 2]], []];
console.log(shortestPaths(graph, 0).join(', '));`),
    ],
  },
]);

addDocs('dsa', 'Problem-solving techniques', [
  {
    id: 'dsa-doc-backtracking', title: 'Backtracking and pruning',
    body: [
      `<p>Backtracking builds a candidate one choice at a time. Recurse after each choice and undo it before trying the next. Prune a branch when it cannot produce a valid solution. This example chooses k positions from n items and stops early if too few items remain. Listing all combinations takes at least the size of the output.</p>`,
      TRY(`function choose(items, count) {
  const result = [];
  const path = [];
  function search(start) {
    if (path.length === count) {
      result.push([...path]);
      return;
    }
    const needed = count - path.length;
    for (let index = start; index <= items.length - needed; index++) {
      path.push(items[index]);
      search(index + 1);
      path.pop();
    }
  }
  search(0);
  return result;
}
console.log(choose(['A', 'B', 'C', 'D'], 2));`),
    ],
  },
  {
    id: 'dsa-doc-memoization', title: 'Memoization and overlapping subproblems',
    body: [
      `<p>Memoization caches results by state. Choose a key that captures every input that can change a subproblem's answer. In this staircase example, only the number of steps remaining matters. Memoization reduces repeated recursion to O(n) states, with O(n) memory including the call stack.</p>`,
      TRY(`function countWays(steps, memo = new Map([[0, 1], [1, 1]])) {
  if (memo.has(steps)) return memo.get(steps);
  const ways = countWays(steps - 1, memo) + countWays(steps - 2, memo);
  memo.set(steps, ways);
  return ways;
}
console.log(countWays(0), countWays(6));`),
    ],
  },
  {
    id: 'dsa-doc-dynamic-programming', title: 'Bottom-up dynamic programming and knapsack',
    body: [
      `<p>Define the state and fill it in dependency order. In 0/1 knapsack, <code>best[c]</code> is the highest value for capacity c using the items so far. Iterate capacity downward so an item is used at most once. For n items and integer capacity C, this implementation takes O(nC) time and O(C) memory. The time is pseudo-polynomial because C is a numeric value.</p>`,
      TRY(`function knapsack(items, capacity) {
  const best = Array(capacity + 1).fill(0);
  for (const { weight, value } of items) {
    for (let size = capacity; size >= weight; size--) {
      best[size] = Math.max(best[size], best[size - weight] + value);
    }
  }
  return best[capacity];
}
const items = [{ weight: 2, value: 3 }, { weight: 3, value: 4 }, { weight: 4, value: 5 }];
console.log(knapsack(items, 6));`),
    ],
  },
  {
    id: 'dsa-doc-greedy', title: 'Greedy choices and exchange arguments',
    body: [
      `<p>A greedy algorithm commits to a local choice. Show why it preserves an optimal answer. To select as many non-overlapping meetings as possible, choose the one that finishes earliest. You can replace the first meeting in an optimal schedule with that choice and leave at least as much room for all later meetings.</p>`,
      TRY(`function selectMeetings(meetings) {
  const byEnd = [...meetings].sort((a, b) => a[1] - b[1]);
  const selected = [];
  let end = -Infinity;
  for (const meeting of byEnd) {
    if (meeting[0] < end) continue;
    selected.push(meeting);
    end = meeting[1];
  }
  return selected;
}
console.log(selectMeetings([[1, 4], [2, 3], [3, 5], [5, 6]]));`),
    ],
  },
  {
    id: 'dsa-doc-union-find', title: 'Union–find and dynamic connectivity',
    body: [
      `<p>Union–find tracks disjoint groups as edges are added. Find returns a representative and union combines two groups. Path compression shortens find paths and union by size attaches the smaller group below the larger. Together they give near-constant amortized time per operation. This structure does not support efficient arbitrary edge removal.</p>`,
      TRY(`function disjointSets(count) {
  const parent = Array.from({ length: count }, (_, index) => index);
  const size = Array(count).fill(1);

  function find(vertex) {
    while (vertex !== parent[vertex]) {
      parent[vertex] = parent[parent[vertex]];
      vertex = parent[vertex];
    }
    return vertex;
  }

  function union(left, right) {
    let a = find(left);
    let b = find(right);
    if (a === b) return;
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a;
    size[a] += size[b];
  }

  return { find, union };
}
const groups = disjointSets(5);
groups.union(0, 1);
groups.union(1, 2);
console.log(groups.find(0) === groups.find(2), groups.find(0) === groups.find(4));`),
    ],
  },
  {
    id: 'dsa-doc-monotonic-stack', title: 'Monotonic stacks and next greater elements',
    body: [
      `<p>Keep a stack of unresolved indexes with values in nonincreasing order. When a larger value arrives, it is the next greater element for every smaller value popped from the stack. Each index is pushed once and popped at most once, so the nested loops take O(n) total time.</p>`,
      TRY(`function nextGreater(values) {
  const result = Array(values.length).fill(null);
  const pending = [];
  for (let index = 0; index < values.length; index++) {
    while (pending.length && values[pending[pending.length - 1]] < values[index]) {
      result[pending.pop()] = values[index];
    }
    pending.push(index);
  }
  return result;
}
console.log(nextGreater([2, 1, 2, 4, 3]));`),
    ],
  },
]);
