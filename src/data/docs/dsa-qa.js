// Data structures and algorithms interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('dsa', 'Complexity and data structures', [
  QA(B, 'What is the difference between time and auxiliary space complexity?',
    `<p>Time complexity describes how work grows with the input size. Auxiliary space measures additional working storage, including the recursion stack. When discussing space, state whether the returned output is included.</p>`),
  QA(B, 'When would you use a stack, queue or priority queue?',
    `<p>Use a stack for last-in-first-out work, such as matching brackets. Use a queue for first-in-first-out work, such as breadth-first traversal. Use a priority queue when removals should follow a key such as smallest tentative distance.</p>`),
  QA(B, 'When would you choose a hash map over a set?',
    `<p>A set answers whether a key exists. A map associates a key with a value, such as a frequency or the index of an earlier element.</p>`),
  QA(I, 'Why is appending to a resizable array amortized O(1)?',
    `<p>An append sometimes triggers O(n) copying. If capacity grows by a fixed factor greater than one, the total copying over n appends is O(n). The average cost over that operation sequence is O(1) per append, although a particular append can be expensive.</p>`),
  QA(I, 'When is deleting from a singly linked list O(1)?',
    `<p>Deletion is constant time when you already have the predecessor, or when deleting the head. Starting from the head and finding the predecessor may take O(n).</p>`),
  QA(I, 'How would you find the k largest values in a stream?',
    `<p>Keep a min-heap containing up to k values. Once it is full, replace its minimum only when a larger value arrives. This keeps the k largest seen so far in O(k) space and uses at most O(log k) work per item for k greater than one.</p>`),
  QA(A, 'Why does bottom-up heap construction take O(n) time?',
    `<p>Sift down from the last internal node to the root. Most nodes are close to the leaves and can move only a few levels. Summing the maximum sift distances over all nodes gives O(n). Repeated heap insertion has an O(n log n) worst-case bound.</p>`),
]);

addQA('dsa', 'Sorting and array patterns', [
  QA(B, 'What precondition does binary search need?',
    `<p>Each comparison must eliminate part of the search range. For exact lookup this usually means sorted input. For boundary search it means a predicate whose truth value changes at most once across the ordered search space.</p>`),
  QA(B, 'What does it mean for sorting to be stable?',
    `<p>Elements with equal sort keys retain their original relative order. This lets you preserve a previous ordering among records that tie on the new key.</p>`),
  QA(I, 'How would you find the first occurrence of a target in a sorted array with duplicates?',
    `<p>Find the lower bound, the first position at which the value is at least the target. Check that the index exists and contains the target. This takes O(log n) time.</p>`),
  QA(I, 'Why can two pointers solve a sorted pair-sum problem in linear time?',
    `<p>Start at the two extremes. If the sum is too small, the left value cannot reach the target with any right candidate still available. If the sum is too large, eliminate the right value by the symmetric argument. Each pointer advances at most n times.</p>`),
  QA(I, 'Which pattern fits repeated range-sum queries over an unchanged array?',
    `<p>Precompute prefix sums. For a half-open range <code>[left, right)</code>, subtract the prefix at left from the prefix at right. Preprocessing costs O(n) time and each query costs O(1).</p>`),
  QA(I, 'How would you merge overlapping intervals?',
    `<p>Sort intervals by starting point. Compare each interval with the last interval in the output, extend the last end when they overlap, and start a new interval otherwise. State whether touching endpoints count as overlapping.</p>`),
  QA(A, 'Why can negative numbers break a sliding window for a target sum?',
    `<p>Adding a negative value can decrease the sum and removing one can increase it. That breaks assumptions used to move the boundaries in only one direction. To count subarrays with an exact target sum, store frequencies of earlier prefix sums and look up the current prefix minus the target.</p>`),
]);

addQA('dsa', 'Trees and graphs', [
  QA(B, 'What is the difference between a binary tree and a binary search tree?',
    `<p>A binary tree gives each node up to two children. A binary search tree also orders keys across whole subtrees. With distinct keys, keys on the left are smaller than the node and keys on the right are larger.</p>`),
  QA(B, 'Which binary search tree traversal produces sorted keys?',
    `<p>Inorder traversal visits the left subtree, then the node, then the right subtree. The tree's ordering rule gives ascending keys.</p>`),
  QA(I, 'How do BFS and DFS differ in their treatment of shortest paths?',
    `<p>BFS visits vertices by increasing numbers of edges and finds minimum-edge paths in an unweighted graph. DFS explores one branch at a time and can find a path without minimizing its length.</p>`),
  QA(I, 'When should you mark a vertex visited during BFS?',
    `<p>Mark it when you enqueue it. Two vertices in the same layer might otherwise enqueue the same neighbor before that neighbor reaches the front of the queue.</p>`),
  QA(I, 'When do you choose an adjacency list over an adjacency matrix?',
    `<p>An adjacency list uses O(V + E) space and enumerates a vertex's neighbors directly. An adjacency matrix uses O(V²) space and checks a particular edge in O(1). Lists generally suit sparse graphs.</p>`),
  QA(A, 'How does Kahn’s algorithm detect a directed cycle?',
    `<p>It removes zero-indegree vertices and lowers their neighbors' indegrees. If the queue empties before all vertices are emitted, the remaining subgraph contains a cycle.</p>`),
  QA(A, 'Why does Dijkstra require nonnegative edge weights?',
    `<p>It settles the vertex with the smallest tentative distance on the assumption that later paths cannot improve it. A negative edge can lead through a vertex settled later and reduce an earlier distance. Bellman–Ford handles negative weights and can detect reachable negative cycles.</p>`),
]);

addQA('dsa', 'Problem-solving techniques', [
  QA(B, 'What is a base case in recursion?',
    `<p>A base case returns a result directly. Each recursive branch should move toward one so the computation terminates. For list traversal, the empty list is a common base case.</p>`),
  QA(I, 'How do memoization and tabulation differ?',
    `<p>Memoization solves states on demand and caches their results. Tabulation evaluates states in dependency order, usually with loops. Memoization can skip unreachable states, while tabulation avoids recursive call-stack costs.</p>`),
  QA(I, 'How do you choose a state for dynamic programming?',
    `<p>Keep enough information to determine all remaining choices and their costs. Define precisely what the state returns, write its transition and base cases, and count the states and work per state to estimate complexity.</p>`),
  QA(I, 'What is backtracking and what does it mean to prune a branch?',
    `<p>Backtracking explores choices by extending a candidate, recursing and undoing the choice. Pruning skips a subtree when no completion can be valid or improve the answer under a proven bound.</p>`),
  QA(A, 'Why does decreasing capacity matter in one-dimensional 0/1 knapsack?',
    `<p>When filling larger capacities first, the smaller-capacity value read by the transition still reflects the prior item set. Iterating upward can reuse a value already updated for the current item, allowing that item to be selected multiple times.</p>`),
  QA(A, 'How can you prove that a greedy choice is safe?',
    `<p>Start with some optimal solution and show that the greedy choice can replace one of its choices without worsening the answer. Then apply the same argument to the remaining subproblem. If the exchange fails, seek a different invariant or algorithm.</p>`),
  QA(A, 'Why is a next-greater-element algorithm with a nested stack loop O(n)?',
    `<p>Each element is pushed once and popped at most once. Count those operations across the whole scan, rather than multiplying the outer loop by the maximum stack size.</p>`),
]);
})();
