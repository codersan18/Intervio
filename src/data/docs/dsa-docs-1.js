// Data structures and algorithms examples run with the course's JavaScript worker.
addDocs('dsa', 'Complexity and data structures', [
  {
    id: 'dsa-doc-complexity', title: 'Time, space and amortized complexity',
    body: [
      `<p>Describe resource use as a function of input size. A single pass over <code>n</code> items takes O(n) time. This scan keeps a constant number of values, so it uses O(1) auxiliary space. State whether a bound is worst-case, expected or amortized. Appending to a typical resizable array is amortized O(1) because occasional resizing work is spread across many appends.</p>`,
      TRY(`function maxValue(values) {
  let best = -Infinity;
  for (const value of values) best = Math.max(best, value);
  return best;
}
console.log(maxValue([-9, -2, -7]));`),
    ],
  },
  {
    id: 'dsa-doc-arrays', title: 'Arrays and in-place updates',
    body: [
      `<p>Arrays support indexed access. In the usual dense-array model, inserting or removing at the front shifts the remaining elements. Use separate read and write indexes to compact values while keeping their order. This algorithm takes O(n) time and O(1) auxiliary space and mutates the input.</p>`,
      TRY(`function compactZeros(values) {
  let write = 0;
  for (const value of values) {
    if (value !== 0) values[write++] = value;
  }
  values.length = write;
  return values;
}
console.log(compactZeros([0, 3, 0, 7, 2]));`),
    ],
  },
  {
    id: 'dsa-doc-linked-lists', title: 'Linked lists and pointer rewiring',
    body: [
      `<p>A singly linked node stores its value and a reference to the next node. Accessing an index requires following links. Insertion after a known node takes O(1) time. When reversing a list, save the next node before overwriting the current link. Reversal takes O(n) time and O(1) auxiliary space.</p>`,
      TRY(`function reverse(head) {
  let previous = null;
  let current = head;
  while (current) {
    const next = current.next;
    current.next = previous;
    previous = current;
    current = next;
  }
  return previous;
}
const head = { value: 1, next: { value: 2, next: { value: 3, next: null } } };
for (let node = reverse(head); node; node = node.next) console.log(node.value);`),
    ],
  },
  {
    id: 'dsa-doc-stack-queue', title: 'Stacks and queues',
    body: [
      `<p>A stack removes the most recently added item. A queue removes the earliest added item. Use an array's end for stack operations. A circular buffer or deque can reuse space for a long-lived queue without shifting items. A moving head index is enough for a short-lived traversal.</p>`,
      TRY(`const stack = ['first', 'second'];
console.log('Stack removes:', stack.pop());

const queue = ['first', 'second'];
let head = 0;
while (head < queue.length) console.log('Queue removes:', queue[head++]);`),
    ],
  },
  {
    id: 'dsa-doc-hash-tables', title: 'Hash maps, sets and frequency counts',
    body: [
      `<p>A hash table maps keys to locations and handles collisions when keys share a location. In the standard hash-table model, lookups and updates take expected O(1) time under suitable hashing and load. Use a map for counts or associated values and a set for membership. Counting n items uses O(k) space for k distinct keys.</p>`,
      TRY(`function countWords(words) {
  const counts = new Map();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  return counts;
}
const counts = countWords(['pear', 'plum', 'pear']);
console.log(counts.get('pear'), counts.has('apple'));`),
    ],
  },
  {
    id: 'dsa-doc-heaps', title: 'Binary heaps and priority queues',
    body: [
      `<p>A min-heap is a complete binary tree whose parent keys are at most their children's keys. In an array, the parent of index <code>i &gt; 0</code> is <code>Math.floor((i - 1) / 2)</code>. The minimum is at index 0. Insert by appending and sifting up. To remove the minimum, move the last value to the root and sift it down. Both updates take O(log n) time.</p>`,
      TRY(`function pushMin(heap, value) {
  heap.push(value);
  let index = heap.length - 1;
  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    if (heap[parent] <= heap[index]) break;
    [heap[parent], heap[index]] = [heap[index], heap[parent]];
    index = parent;
  }
}
const heap = [];
for (const value of [8, 3, 6, 1, 4]) pushMin(heap, value);
console.log('Minimum:', heap[0]);
console.log('Heap order:', heap);`),
    ],
  },
]);

addDocs('dsa', 'Search, sorting and array patterns', [
  {
    id: 'dsa-doc-binary-search', title: 'Binary search and lower bounds',
    body: [
      `<p>Use binary search on a sorted array or monotonic predicate. A lower bound is the first index whose value is at least the target, or the array length if no such index exists. Maintain a half-open interval <code>[low, high)</code>. All elements before low are too small, and those at or beyond high qualify. Each step halves the remaining interval.</p>`,
      TRY(`function lowerBound(values, target) {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (values[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}
console.log(lowerBound([1, 3, 3, 9], 3), lowerBound([1, 3, 3, 9], 10));`),
    ],
  },
  {
    id: 'dsa-doc-sorting', title: 'Comparison sorting and stability',
    body: [
      `<p>A stable sort preserves the relative order of equal keys. Merge sort splits the input, sorts both halves, then merges them in linear time. A conventional implementation costs O(n log n) time and O(n) auxiliary space. Choose the left item first on ties to preserve stability. In JavaScript, pass a comparator for numbers and copy the array first if the original order matters.</p>`,
      TRY(`const tasks = [{ name: 'B', priority: 2 }, { name: 'A', priority: 1 },
  { name: 'C', priority: 2 }];
const ordered = [...tasks].sort((a, b) => a.priority - b.priority);
console.log(ordered.map(task => task.name).join(', '));`),
    ],
  },
  {
    id: 'dsa-doc-two-pointers', title: 'Two pointers on sorted input',
    body: [
      `<p>For a target pair sum in a sorted array, start at opposite ends. When a sum is too small, pairing the current left value with any other value still in the range gives a sum at most as large. Move the left pointer. Apply the symmetric argument to a sum that is too large. Each pointer moves in one direction, giving O(n) time.</p>`,
      TRY(`function findPair(values, target) {
  let left = 0;
  let right = values.length - 1;
  while (left < right) {
    const sum = values[left] + values[right];
    if (sum === target) return [values[left], values[right]];
    if (sum < target) left++;
    else right--;
  }
  return null;
}
console.log(findPair([1, 2, 4, 7, 8], 9));`),
    ],
  },
  {
    id: 'dsa-doc-sliding-window', title: 'Fixed and variable sliding windows',
    body: [
      `<p>A sliding window tracks a contiguous range whose state can be updated as its boundaries move. For a fixed-size sum, add the incoming value and subtract the outgoing value. For a variable-size window, state the invariant that lets you advance the left boundary without losing a candidate. Sum-based shrinking often relies on nonnegative values.</p>`,
      TRY(`function maxWindowSum(values, size) {
  if (size < 1 || size > values.length) return null;
  let sum = 0;
  for (let index = 0; index < size; index++) sum += values[index];
  let best = sum;
  for (let right = size; right < values.length; right++) {
    sum += values[right] - values[right - size];
    best = Math.max(best, sum);
  }
  return best;
}
console.log(maxWindowSum([-4, 3, 5, -2, 1], 2));`),
    ],
  },
  {
    id: 'dsa-doc-prefix-sums', title: 'Prefix sums and range queries',
    body: [
      `<p>Set <code>prefix[0] = 0</code> and let <code>prefix[i]</code> sum the first i elements. The sum on <code>[left, right)</code> is <code>prefix[right] - prefix[left]</code>. Build in O(n) time and space, then answer each range query in O(1). This works with negative values.</p>`,
      TRY(`const values = [4, -2, 7, 3];
const prefix = [0];
for (const value of values) prefix.push(prefix[prefix.length - 1] + value);

const rangeSum = (left, right) => prefix[right] - prefix[left];
console.log(rangeSum(1, 4), rangeSum(2, 2));`),
    ],
  },
  {
    id: 'dsa-doc-intervals', title: 'Sorting and merging intervals',
    body: [
      `<p>Sort by start time, then compare each interval to the last merged interval. For closed intervals, equality means the endpoints touch and the example merges them. For half-open intervals, decide whether adjacent ranges should be coalesced. Sorting dominates the O(n log n) running time.</p>`,
      TRY(`function mergeIntervals(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}
console.log(mergeIntervals([[5, 8], [1, 3], [2, 6], [10, 12]]));`),
    ],
  },
]);
