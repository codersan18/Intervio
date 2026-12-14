// Practice problems ("workouts"). Each can be solved in JavaScript or Python and is checked against test cases.
window.PROBLEMS = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    tags: ['Array', 'Hash Map'],
    description: `<p>Given an array of integers <code>nums</code> and an integer <code>target</code>, return the indices of the two numbers that add up to <code>target</code>, in ascending order.</p>
<p>Exactly one solution exists and you may not use the same element twice.</p>
<pre>twoSum([2,7,11,15], 9) → [0,1]</pre>`,
    fn: { js: 'twoSum', py: 'two_sum' },
    starter: {
      js: `function twoSum(nums, target) {\n  // your code here\n}\n`,
      py: `def two_sum(nums, target):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
    ],
    hint: 'For each number, the partner you need is target − num. Store numbers you have already seen in a hash map (value → index) so you can check for the partner in O(1).',
    solution: {
      js: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n`,
      py: `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []\n`,
    },
  },
  {
    id: 'reverse-string',
    title: 'Reverse a String',
    difficulty: 'Easy',
    tags: ['String', 'Two Pointers'],
    description: `<p>Return the string <code>s</code> reversed.</p><pre>reverse("hello") → "olleh"</pre>`,
    fn: { js: 'reverse', py: 'reverse' },
    starter: {
      js: `function reverse(s) {\n  // your code here\n}\n`,
      py: `def reverse(s):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: ['hello'], expected: 'olleh' },
      { args: ['Intervio'], expected: 'oivretnI' },
      { args: [''], expected: '' },
      { args: ['a'], expected: 'a' },
    ],
    hint: 'Swap characters from both ends moving inward, or use built-ins: split/reverse/join in JS, slicing s[::-1] in Python.',
    solution: {
      js: `function reverse(s) {\n  return s.split("").reverse().join("");\n}\n`,
      py: `def reverse(s):\n    return s[::-1]\n`,
    },
  },
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    tags: ['String', 'Two Pointers'],
    description: `<p>Return <code>true</code> if <code>s</code> reads the same forwards and backwards after lower-casing it and removing all non-alphanumeric characters.</p>
<pre>isPalindrome("A man, a plan, a canal: Panama") → true</pre>`,
    fn: { js: 'isPalindrome', py: 'is_palindrome' },
    starter: {
      js: `function isPalindrome(s) {\n  // your code here\n}\n`,
      py: `def is_palindrome(s):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: ['A man, a plan, a canal: Panama'], expected: true },
      { args: ['race a car'], expected: false },
      { args: [' '], expected: true },
      { args: ['No lemon, no melon'], expected: true },
    ],
    hint: 'Clean the string first (keep only letters/digits, lower-case), then compare it with its reverse — or walk two pointers from both ends skipping non-alphanumeric characters.',
    solution: {
      js: `function isPalindrome(s) {\n  const t = s.toLowerCase().replace(/[^a-z0-9]/g, "");\n  return t === t.split("").reverse().join("");\n}\n`,
      py: `def is_palindrome(s):\n    t = [c.lower() for c in s if c.isalnum()]\n    return t == t[::-1]\n`,
    },
  },
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz',
    difficulty: 'Easy',
    tags: ['Math'],
    description: `<p>Return an array of strings for 1..n: <code>"Fizz"</code> for multiples of 3, <code>"Buzz"</code> for multiples of 5, <code>"FizzBuzz"</code> for both, otherwise the number as a string.</p>
<pre>fizzBuzz(5) → ["1","2","Fizz","4","Buzz"]</pre>`,
    fn: { js: 'fizzBuzz', py: 'fizz_buzz' },
    starter: {
      js: `function fizzBuzz(n) {\n  // your code here\n}\n`,
      py: `def fizz_buzz(n):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      { args: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
      { args: [1], expected: ['1'] },
    ],
    hint: 'Check the "both" case (divisible by 15) before checking 3 and 5 individually.',
    solution: {
      js: `function fizzBuzz(n) {\n  const out = [];\n  for (let i = 1; i <= n; i++) {\n    out.push(i % 15 === 0 ? "FizzBuzz" : i % 3 === 0 ? "Fizz" : i % 5 === 0 ? "Buzz" : String(i));\n  }\n  return out;\n}\n`,
      py: `def fizz_buzz(n):\n    out = []\n    for i in range(1, n + 1):\n        if i % 15 == 0: out.append("FizzBuzz")\n        elif i % 3 == 0: out.append("Fizz")\n        elif i % 5 == 0: out.append("Buzz")\n        else: out.append(str(i))\n    return out\n`,
    },
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    tags: ['Stack', 'String'],
    description: `<p>Given a string containing only <code>()[]{}</code>, return <code>true</code> if every bracket is closed by the same type of bracket in the correct order.</p>
<pre>isValid("()[]{}") → true
isValid("(]") → false</pre>`,
    fn: { js: 'isValid', py: 'is_valid' },
    starter: {
      js: `function isValid(s) {\n  // your code here\n}\n`,
      py: `def is_valid(s):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: ['()'], expected: true },
      { args: ['()[]{}'], expected: true },
      { args: ['(]'], expected: false },
      { args: ['([)]'], expected: false },
      { args: ['{[]}'], expected: true },
      { args: ['(('], expected: false },
    ],
    hint: 'Push opening brackets on a stack. On a closing bracket, the top of the stack must be its matching opener. At the end the stack must be empty.',
    solution: {
      js: `function isValid(s) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const st = [];\n  for (const c of s) {\n    if (c in pairs) { if (st.pop() !== pairs[c]) return false; }\n    else st.push(c);\n  }\n  return st.length === 0;\n}\n`,
      py: `def is_valid(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    st = []\n    for c in s:\n        if c in pairs:\n            if not st or st.pop() != pairs[c]:\n                return False\n        else:\n            st.append(c)\n    return not st\n`,
    },
  },
  {
    id: 'valid-anagram',
    title: 'Valid Anagram',
    difficulty: 'Easy',
    tags: ['Hash Map', 'String'],
    description: `<p>Return <code>true</code> if <code>t</code> is an anagram of <code>s</code> (same letters, same counts).</p>
<pre>isAnagram("anagram", "nagaram") → true</pre>`,
    fn: { js: 'isAnagram', py: 'is_anagram' },
    starter: {
      js: `function isAnagram(s, t) {\n  // your code here\n}\n`,
      py: `def is_anagram(s, t):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: ['anagram', 'nagaram'], expected: true },
      { args: ['rat', 'car'], expected: false },
      { args: ['a', 'ab'], expected: false },
      { args: ['', ''], expected: true },
    ],
    hint: 'Count characters of s in a map, then decrement for each character of t. Any count that goes negative (or a length mismatch) means false.',
    solution: {
      js: `function isAnagram(s, t) {\n  if (s.length !== t.length) return false;\n  const c = {};\n  for (const ch of s) c[ch] = (c[ch] || 0) + 1;\n  for (const ch of t) { if (!c[ch]) return false; c[ch]--; }\n  return true;\n}\n`,
      py: `def is_anagram(s, t):\n    from collections import Counter\n    return Counter(s) == Counter(t)\n`,
    },
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    tags: ['Binary Search', 'Array'],
    description: `<p>Given a sorted array <code>nums</code> and a <code>target</code>, return its index, or <code>-1</code> if it is not present. Aim for O(log n).</p>`,
    fn: { js: 'search', py: 'search' },
    starter: {
      js: `function search(nums, target) {\n  // your code here\n}\n`,
      py: `def search(nums, target):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[], 1], expected: -1 },
    ],
    hint: 'Keep lo and hi pointers. Look at the middle; if it is too small move lo to mid + 1, if too big move hi to mid − 1. Stop when lo > hi.',
    solution: {
      js: `function search(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;\n  }\n  return -1;\n}\n`,
      py: `def search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n`,
    },
  },
  {
    id: 'max-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    tags: ['Array', 'Dynamic Programming'],
    description: `<p>Find the contiguous subarray (at least one number) with the largest sum and return that sum.</p>
<pre>maxSubArray([-2,1,-3,4,-1,2,1,-5,4]) → 6   // [4,-1,2,1]</pre>`,
    fn: { js: 'maxSubArray', py: 'max_sub_array' },
    starter: {
      js: `function maxSubArray(nums) {\n  // your code here\n}\n`,
      py: `def max_sub_array(nums):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[1]], expected: 1 },
      { args: [[5, 4, -1, 7, 8]], expected: 23 },
      { args: [[-3, -1, -2]], expected: -1 },
    ],
    hint: "Kadane's algorithm: at each element decide whether to extend the current subarray or start fresh: cur = max(x, cur + x). Track the best cur seen.",
    solution: {
      js: `function maxSubArray(nums) {\n  let cur = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    best = Math.max(best, cur);\n  }\n  return best;\n}\n`,
      py: `def max_sub_array(nums):\n    cur = best = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best\n`,
    },
  },
  {
    id: 'longest-unique-substring',
    title: 'Longest Substring Without Repeats',
    difficulty: 'Medium',
    tags: ['Sliding Window', 'Hash Map'],
    description: `<p>Return the length of the longest substring of <code>s</code> without repeating characters.</p>
<pre>lengthOfLongestSubstring("abcabcbb") → 3   // "abc"</pre>`,
    fn: { js: 'lengthOfLongestSubstring', py: 'length_of_longest_substring' },
    starter: {
      js: `function lengthOfLongestSubstring(s) {\n  // your code here\n}\n`,
      py: `def length_of_longest_substring(s):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: ['abcabcbb'], expected: 3 },
      { args: ['bbbbb'], expected: 1 },
      { args: ['pwwkew'], expected: 3 },
      { args: [''], expected: 0 },
      { args: ['abba'], expected: 2 },
    ],
    hint: 'Sliding window: remember the last index of every character. When you see a repeat inside the window, move the left edge just past its previous position.',
    solution: {
      js: `function lengthOfLongestSubstring(s) {\n  const last = new Map();\n  let left = 0, best = 0;\n  for (let r = 0; r < s.length; r++) {\n    if (last.has(s[r]) && last.get(s[r]) >= left) left = last.get(s[r]) + 1;\n    last.set(s[r], r);\n    best = Math.max(best, r - left + 1);\n  }\n  return best;\n}\n`,
      py: `def length_of_longest_substring(s):\n    last = {}\n    left = best = 0\n    for r, c in enumerate(s):\n        if c in last and last[c] >= left:\n            left = last[c] + 1\n        last[c] = r\n        best = max(best, r - left + 1)\n    return best\n`,
    },
  },
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    difficulty: 'Medium',
    tags: ['Hash Map', 'Sorting'],
    description: `<p>Group the strings that are anagrams of each other. Sort the words inside each group alphabetically, and sort the groups by their first word.</p>
<pre>groupAnagrams(["eat","tea","tan","ate","nat","bat"])
→ [["ate","eat","tea"],["bat"],["nat","tan"]]</pre>`,
    fn: { js: 'groupAnagrams', py: 'group_anagrams' },
    starter: {
      js: `function groupAnagrams(words) {\n  // your code here\n}\n`,
      py: `def group_anagrams(words):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']] },
      { args: [['']], expected: [['']] },
      { args: [['a']], expected: [['a']] },
    ],
    hint: 'Anagrams share the same sorted letters. Use the sorted word as a hash-map key and collect words under it. Then sort each group and the list of groups.',
    solution: {
      js: `function groupAnagrams(words) {\n  const m = new Map();\n  for (const w of words) {\n    const k = w.split("").sort().join("");\n    if (!m.has(k)) m.set(k, []);\n    m.get(k).push(w);\n  }\n  return [...m.values()].map(g => g.sort()).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);\n}\n`,
      py: `def group_anagrams(words):\n    groups = {}\n    for w in words:\n        groups.setdefault("".join(sorted(w)), []).append(w)\n    return sorted(sorted(g) for g in groups.values())\n`,
    },
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    tags: ['Dynamic Programming'],
    description: `<p>You can climb 1 or 2 steps at a time. In how many distinct ways can you reach the top of a staircase with <code>n</code> steps?</p>
<pre>climbStairs(3) → 3   // 1+1+1, 1+2, 2+1</pre>`,
    fn: { js: 'climbStairs', py: 'climb_stairs' },
    starter: {
      js: `function climbStairs(n) {\n  // your code here\n}\n`,
      py: `def climb_stairs(n):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [1], expected: 1 },
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [5], expected: 8 },
      { args: [30], expected: 1346269 },
    ],
    hint: 'ways(n) = ways(n−1) + ways(n−2) — it is Fibonacci. Build it bottom-up with two variables to stay O(n) time and O(1) space.',
    solution: {
      js: `function climbStairs(n) {\n  let a = 1, b = 1;\n  for (let i = 0; i < n; i++) [a, b] = [b, a + b];\n  return a;\n}\n`,
      py: `def climb_stairs(n):\n    a, b = 1, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a\n`,
    },
  },
  {
    id: 'merge-intervals',
    title: 'Merge Intervals',
    difficulty: 'Medium',
    tags: ['Array', 'Sorting'],
    description: `<p>Given a list of intervals <code>[start, end]</code>, merge all overlapping intervals and return them sorted by start.</p>
<pre>merge([[1,3],[2,6],[8,10],[15,18]]) → [[1,6],[8,10],[15,18]]</pre>`,
    fn: { js: 'merge', py: 'merge' },
    starter: {
      js: `function merge(intervals) {\n  // your code here\n}\n`,
      py: `def merge(intervals):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[5, 7], [1, 2]]], expected: [[1, 2], [5, 7]] },
      { args: [[[1, 10], [2, 3], [4, 5]]], expected: [[1, 10]] },
    ],
    hint: 'Sort by start. Walk through: if the current interval starts before (or at) the end of the last merged one, extend that end; otherwise start a new merged interval.',
    solution: {
      js: `function merge(intervals) {\n  const s = intervals.map(x => [...x]).sort((a, b) => a[0] - b[0]);\n  const out = [];\n  for (const iv of s) {\n    if (out.length && iv[0] <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], iv[1]);\n    else out.push(iv);\n  }\n  return out;\n}\n`,
      py: `def merge(intervals):\n    out = []\n    for s, e in sorted(intervals):\n        if out and s <= out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out\n`,
    },
  },
  {
    id: 'top-k-frequent',
    title: 'Top K Frequent Elements',
    difficulty: 'Medium',
    tags: ['Hash Map', 'Heap', 'Sorting'],
    description: `<p>Return the <code>k</code> most frequent elements of <code>nums</code>, ordered from most to least frequent (ties broken by smaller value first).</p>
<pre>topKFrequent([1,1,1,2,2,3], 2) → [1,2]</pre>`,
    fn: { js: 'topKFrequent', py: 'top_k_frequent' },
    starter: {
      js: `function topKFrequent(nums, k) {\n  // your code here\n}\n`,
      py: `def top_k_frequent(nums, k):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { args: [[1], 1], expected: [1] },
      { args: [[4, 4, 5, 5, 6], 2], expected: [4, 5] },
      { args: [[3, 0, 1, 0], 1], expected: [0] },
    ],
    hint: 'Count with a hash map, then sort the distinct values by (−count, value) and take the first k. A heap or bucket sort gets this below O(n log n).',
    solution: {
      js: `function topKFrequent(nums, k) {\n  const c = new Map();\n  for (const n of nums) c.set(n, (c.get(n) || 0) + 1);\n  return [...c.keys()].sort((a, b) => c.get(b) - c.get(a) || a - b).slice(0, k);\n}\n`,
      py: `def top_k_frequent(nums, k):\n    from collections import Counter\n    c = Counter(nums)\n    return sorted(c, key=lambda x: (-c[x], x))[:k]\n`,
    },
  },
  {
    id: 'product-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    tags: ['Array', 'Prefix Sum'],
    description: `<p>Return an array where each element is the product of all other elements of <code>nums</code>. Do it in O(n) <b>without division</b>.</p>
<pre>productExceptSelf([1,2,3,4]) → [24,12,8,6]</pre>`,
    fn: { js: 'productExceptSelf', py: 'product_except_self' },
    starter: {
      js: `function productExceptSelf(nums) {\n  // your code here\n}\n`,
      py: `def product_except_self(nums):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[2, 3]], expected: [3, 2] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
    ],
    hint: 'answer[i] = (product of everything to the left) × (product of everything to the right). Fill left products in one pass, then multiply by a running right product in a backwards pass.',
    solution: {
      js: `function productExceptSelf(nums) {\n  const n = nums.length, out = new Array(n).fill(1);\n  for (let i = 1; i < n; i++) out[i] = out[i - 1] * nums[i - 1];\n  let right = 1;\n  for (let i = n - 1; i >= 0; i--) { out[i] *= right; right *= nums[i]; }\n  return out;\n}\n`,
      py: `def product_except_self(nums):\n    n = len(nums)\n    out = [1] * n\n    for i in range(1, n):\n        out[i] = out[i - 1] * nums[i - 1]\n    right = 1\n    for i in range(n - 1, -1, -1):\n        out[i] *= right\n        right *= nums[i]\n    return out\n`,
    },
  },
  {
    id: 'number-of-islands',
    title: 'Number of Islands',
    difficulty: 'Medium',
    tags: ['Graph', 'DFS', 'BFS'],
    description: `<p>Given a grid of <code>"1"</code> (land) and <code>"0"</code> (water), count the islands. An island is land connected horizontally or vertically.</p>
<pre>numIslands([
  ["1","1","0","0"],
  ["1","0","0","1"],
  ["0","0","1","1"]
]) → 2</pre>`,
    fn: { js: 'numIslands', py: 'num_islands' },
    starter: {
      js: `function numIslands(grid) {\n  // your code here\n}\n`,
      py: `def num_islands(grid):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [[['1', '1', '0', '0'], ['1', '0', '0', '1'], ['0', '0', '1', '1']]], expected: 2 },
      { args: [[['1', '1', '1'], ['0', '1', '0'], ['1', '1', '1']]], expected: 1 },
      { args: [[['1', '0', '1', '0', '1']]], expected: 3 },
      { args: [[['0']]], expected: 0 },
    ],
    hint: 'Scan every cell. When you find unvisited land, count one island and flood-fill (DFS or BFS) all land connected to it so it is not counted again.',
    solution: {
      js: `function numIslands(grid) {\n  const g = grid.map(r => [...r]);\n  let count = 0;\n  const sink = (r, c) => {\n    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] !== "1") return;\n    g[r][c] = "0";\n    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);\n  };\n  for (let r = 0; r < g.length; r++)\n    for (let c = 0; c < g[0].length; c++)\n      if (g[r][c] === "1") { count++; sink(r, c); }\n  return count;\n}\n`,
      py: `def num_islands(grid):\n    g = [row[:] for row in grid]\n    rows, cols = len(g), len(g[0])\n    def sink(r, c):\n        if r < 0 or c < 0 or r >= rows or c >= cols or g[r][c] != "1":\n            return\n        g[r][c] = "0"\n        sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)\n    count = 0\n    for r in range(rows):\n        for c in range(cols):\n            if g[r][c] == "1":\n                count += 1\n                sink(r, c)\n    return count\n`,
    },
  },
  {
    id: 'coin-change',
    title: 'Coin Change',
    difficulty: 'Hard',
    tags: ['Dynamic Programming'],
    description: `<p>Given coin denominations <code>coins</code> and an <code>amount</code>, return the fewest coins needed to make that amount, or <code>-1</code> if it cannot be made. You have unlimited coins of each kind.</p>
<pre>coinChange([1,2,5], 11) → 3   // 5 + 5 + 1</pre>`,
    fn: { js: 'coinChange', py: 'coin_change' },
    starter: {
      js: `function coinChange(coins, amount) {\n  // your code here\n}\n`,
      py: `def coin_change(coins, amount):\n    # your code here\n    pass\n`,
    },
    tests: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0 },
      { args: [[186, 419, 83, 408], 6249], expected: 20 },
    ],
    hint: 'Greedy fails here. Use DP: dp[a] = fewest coins for amount a = min over coins c of dp[a − c] + 1, with dp[0] = 0.',
    solution: {
      js: `function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let a = 1; a <= amount; a++)\n    for (const c of coins)\n      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}\n`,
      py: `def coin_change(coins, amount):\n    INF = float("inf")\n    dp = [0] + [INF] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a and dp[a - c] + 1 < dp[a]:\n                dp[a] = dp[a - c] + 1\n    return -1 if dp[amount] == INF else dp[amount]\n`,
    },
  },
];
