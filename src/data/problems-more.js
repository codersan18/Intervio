// More practice problems. Same format as problems.js; every solution is executed in JS and Python by `npm test`.
(() => {
  /** P(id, title, difficulty, tags, description, [jsFn, pyFn], params, tests, hint, jsSolution, pySolution) */
  const P = (id, title, difficulty, tags, description, [js, py], params, tests, hint, jsSol, pySol) => ({
    id, title, difficulty, tags, description, hint, tests,
    fn: { js, py },
    starter: {
      js: `function ${js}(${params}) {\n  // your code here\n}\n`,
      py: `def ${py}(${params}):\n    # your code here\n    pass\n`,
    },
    solution: { js: jsSol.trim() + '\n', py: pySol.trim() + '\n' },
  });
  const t = (expected, ...args) => ({ args, expected });

  window.PROBLEMS.push(
    // ---------------- Easy ----------------
    P('contains-duplicate', 'Contains Duplicate', 'Easy', ['Array', 'Hash Set'],
      `<p>Return <code>true</code> if any value appears at least twice in <code>nums</code>, otherwise <code>false</code>.</p><pre>containsDuplicate([1,2,3,1]) → true</pre>`,
      ['containsDuplicate', 'contains_duplicate'], 'nums',
      [t(true, [1, 2, 3, 1]), t(false, [1, 2, 3, 4]), t(false, []), t(true, [5, 5])],
      'A Set only keeps unique values — compare its size with the array length, or stop at the first value you have already seen.',
      `function containsDuplicate(nums) {
  return new Set(nums).size !== nums.length;
}`,
      `def contains_duplicate(nums):
    return len(set(nums)) != len(nums)`),

    P('missing-number', 'Missing Number', 'Easy', ['Array', 'Math'],
      `<p><code>nums</code> contains <code>n</code> distinct numbers from the range <code>0..n</code>. Return the one number that is missing.</p><pre>missingNumber([3,0,1]) → 2</pre>`,
      ['missingNumber', 'missing_number'], 'nums',
      [t(2, [3, 0, 1]), t(2, [0, 1]), t(8, [9, 6, 4, 2, 3, 5, 7, 0, 1]), t(1, [0])],
      'The sum of 0..n is n·(n+1)/2. Subtract the actual sum.',
      `function missingNumber(nums) {
  const n = nums.length;
  return (n * (n + 1)) / 2 - nums.reduce((a, b) => a + b, 0);
}`,
      `def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)`),

    P('best-time-stock', 'Best Time to Buy and Sell Stock', 'Easy', ['Array', 'Greedy'],
      `<p><code>prices[i]</code> is a stock’s price on day <code>i</code>. Buy on one day and sell on a later day. Return the maximum profit, or <code>0</code> if no profit is possible.</p><pre>maxProfit([7,1,5,3,6,4]) → 5</pre>`,
      ['maxProfit', 'max_profit'], 'prices',
      [t(5, [7, 1, 5, 3, 6, 4]), t(0, [7, 6, 4, 3, 1]), t(1, [1, 2]), t(0, [5])],
      'Track the lowest price so far; at each day the best sale is price − lowest.',
      `function maxProfit(prices) {
  let low = Infinity, best = 0;
  for (const p of prices) {
    low = Math.min(low, p);
    best = Math.max(best, p - low);
  }
  return best;
}`,
      `def max_profit(prices):
    low, best = float("inf"), 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best`),

    P('move-zeroes', 'Move Zeroes', 'Easy', ['Array', 'Two Pointers'],
      `<p>Move all <code>0</code>s to the end of <code>nums</code> while keeping the order of the other elements. Return the resulting array.</p><pre>moveZeroes([0,1,0,3,12]) → [1,3,12,0,0]</pre>`,
      ['moveZeroes', 'move_zeroes'], 'nums',
      [t([1, 3, 12, 0, 0], [0, 1, 0, 3, 12]), t([0], [0]), t([1, 2], [1, 2]), t([4, 0, 0], [0, 0, 4])],
      'Keep a write index: copy every non-zero forward, then fill the rest with zeros.',
      `function moveZeroes(nums) {
  let w = 0;
  for (const x of nums) if (x !== 0) nums[w++] = x;
  while (w < nums.length) nums[w++] = 0;
  return nums;
}`,
      `def move_zeroes(nums):
    w = 0
    for x in nums:
        if x != 0:
            nums[w] = x
            w += 1
    for i in range(w, len(nums)):
        nums[i] = 0
    return nums`),

    P('single-number', 'Single Number', 'Easy', ['Array', 'Bit Manipulation'],
      `<p>Every element in <code>nums</code> appears twice except for one. Find that single one in O(n) time and O(1) extra space.</p><pre>singleNumber([4,1,2,1,2]) → 4</pre>`,
      ['singleNumber', 'single_number'], 'nums',
      [t(1, [2, 2, 1]), t(4, [4, 1, 2, 1, 2]), t(1, [1]), t(-3, [7, -3, 7])],
      'x ^ x = 0 and x ^ 0 = x, so XOR-ing everything cancels the pairs.',
      `function singleNumber(nums) {
  return nums.reduce((a, b) => a ^ b, 0);
}`,
      `def single_number(nums):
    r = 0
    for x in nums:
        r ^= x
    return r`),

    P('roman-to-integer', 'Roman to Integer', 'Easy', ['String', 'Hash Map'],
      `<p>Convert a Roman numeral to an integer. Symbols: I=1, V=5, X=10, L=50, C=100, D=500, M=1000. A smaller value before a larger one is subtracted (IV = 4).</p><pre>romanToInt("MCMXCIV") → 1994</pre>`,
      ['romanToInt', 'roman_to_int'], 's',
      [t(3, 'III'), t(58, 'LVIII'), t(1994, 'MCMXCIV'), t(4, 'IV'), t(2026, 'MMXXVI')],
      'Walk left to right: if a symbol is smaller than the next one, subtract it; otherwise add it.',
      `function romanToInt(s) {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = v[s[i]], next = v[s[i + 1]] || 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}`,
      `def roman_to_int(s):
    v = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(s):
        cur = v[ch]
        nxt = v[s[i + 1]] if i + 1 < len(s) else 0
        total += -cur if cur < nxt else cur
    return total`),

    P('longest-common-prefix', 'Longest Common Prefix', 'Easy', ['String'],
      `<p>Return the longest common prefix of all strings in <code>strs</code>, or <code>""</code> if there is none.</p><pre>longestCommonPrefix(["flower","flow","flight"]) → "fl"</pre>`,
      ['longestCommonPrefix', 'longest_common_prefix'], 'strs',
      [t('fl', ['flower', 'flow', 'flight']), t('', ['dog', 'racecar', 'car']), t('solo', ['solo']), t('', [])],
      'Start with the first string as the prefix and shorten it until every string starts with it.',
      `function longestCommonPrefix(strs) {
  if (!strs.length) return "";
  let prefix = strs[0];
  for (const s of strs) while (!s.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix;
}`,
      `def longest_common_prefix(strs):
    if not strs:
        return ""
    prefix = strs[0]
    for s in strs:
        while not s.startswith(prefix):
            prefix = prefix[:-1]
    return prefix`),

    P('merge-sorted-arrays', 'Merge Two Sorted Arrays', 'Easy', ['Array', 'Two Pointers'],
      `<p>Given two sorted arrays <code>a</code> and <code>b</code>, return one sorted array with all elements, in O(n + m) time.</p><pre>mergeSorted([1,3,5], [2,4]) → [1,2,3,4,5]</pre>`,
      ['mergeSorted', 'merge_sorted'], 'a, b',
      [t([1, 2, 3, 4, 5], [1, 3, 5], [2, 4]), t([1, 2], [], [1, 2]), t([], [], []), t([1, 1, 2, 2], [1, 2], [1, 2])],
      'Use two pointers and always take the smaller front element.',
      `function mergeSorted(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  return out.concat(a.slice(i), b.slice(j));
}`,
      `def merge_sorted(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]`),

    P('majority-element', 'Majority Element', 'Easy', ['Array', 'Voting'],
      `<p>Return the element that appears more than ⌊n / 2⌋ times. It always exists. Bonus: O(1) extra space.</p><pre>majorityElement([2,2,1,1,1,2,2]) → 2</pre>`,
      ['majorityElement', 'majority_element'], 'nums',
      [t(3, [3, 2, 3]), t(2, [2, 2, 1, 1, 1, 2, 2]), t(7, [7]), t(5, [5, 6, 5])],
      'Boyer–Moore voting: keep a candidate and a counter; matching values add one, others subtract one.',
      `function majorityElement(nums) {
  let cand = null, count = 0;
  for (const x of nums) {
    if (count === 0) cand = x;
    count += x === cand ? 1 : -1;
  }
  return cand;
}`,
      `def majority_element(nums):
    cand, count = None, 0
    for x in nums:
        if count == 0:
            cand = x
        count += 1 if x == cand else -1
    return cand`),

    P('first-unique-char', 'First Unique Character', 'Easy', ['String', 'Hash Map'],
      `<p>Return the index of the first character in <code>s</code> that appears only once, or <code>-1</code>.</p><pre>firstUniqChar("loveleetcode") → 2</pre>`,
      ['firstUniqChar', 'first_uniq_char'], 's',
      [t(0, 'leetcode'), t(2, 'loveleetcode'), t(-1, 'aabb'), t(-1, '')],
      'Count each character in one pass, then find the first with count 1.',
      `function firstUniqChar(s) {
  const count = {};
  for (const c of s) count[c] = (count[c] || 0) + 1;
  for (let i = 0; i < s.length; i++) if (count[s[i]] === 1) return i;
  return -1;
}`,
      `from collections import Counter

def first_uniq_char(s):
    count = Counter(s)
    for i, c in enumerate(s):
        if count[c] == 1:
            return i
    return -1`),

    // ---------------- Medium ----------------
    P('three-sum', '3Sum', 'Medium', ['Array', 'Two Pointers', 'Sorting'],
      `<p>Return all unique triplets <code>[a, b, c]</code> in <code>nums</code> with <code>a + b + c = 0</code>. Sort each triplet ascending and the list of triplets ascending.</p><pre>threeSum([-1,0,1,2,-1,-4]) → [[-1,-1,2],[-1,0,1]]</pre>`,
      ['threeSum', 'three_sum'], 'nums',
      [t([[-1, -1, 2], [-1, 0, 1]], [-1, 0, 1, 2, -1, -4]), t([], [0, 1, 1]), t([[0, 0, 0]], [0, 0, 0, 0]), t([[-2, 0, 2], [-2, 1, 1]], [-2, 0, 1, 1, 2])],
      'Sort first. Fix one number, then find pairs with two pointers moving inward; skip duplicates.',
      `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      if (s < 0) l++;
      else if (s > 0) r--;
      else {
        out.push([nums[i], nums[l], nums[r]]);
        while (l < r && nums[l] === nums[l + 1]) l++;
        l++; r--;
      }
    }
  }
  return out;
}`,
      `def three_sum(nums):
    nums.sort()
    out = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                out.append([nums[i], nums[l], nums[r]])
                while l < r and nums[l] == nums[l + 1]:
                    l += 1
                l += 1
                r -= 1
    return out`),

    P('rotate-array', 'Rotate Array', 'Medium', ['Array'],
      `<p>Rotate <code>nums</code> to the right by <code>k</code> steps and return it. <code>k</code> may be larger than the array length.</p><pre>rotate([1,2,3,4,5,6,7], 3) → [5,6,7,1,2,3,4]</pre>`,
      ['rotate', 'rotate'], 'nums, k',
      [t([5, 6, 7, 1, 2, 3, 4], [1, 2, 3, 4, 5, 6, 7], 3), t([3, 99, -1, -100], [-1, -100, 3, 99], 2), t([1, 2], [1, 2], 4), t([], [], 3)],
      'Use k % n. The last k elements move to the front — or reverse all, then reverse both parts for O(1) space.',
      `function rotate(nums, k) {
  const n = nums.length;
  if (!n) return nums;
  k %= n;
  return nums.slice(n - k).concat(nums.slice(0, n - k));
}`,
      `def rotate(nums, k):
    if not nums:
        return nums
    k %= len(nums)
    return nums[-k:] + nums[:-k] if k else nums`),

    P('container-most-water', 'Container With Most Water', 'Medium', ['Array', 'Two Pointers', 'Greedy'],
      `<p><code>height[i]</code> is a vertical line at position <code>i</code>. Pick two lines that, with the x-axis, hold the most water. Return that amount.</p><pre>maxArea([1,8,6,2,5,4,8,3,7]) → 49</pre>`,
      ['maxArea', 'max_area'], 'height',
      [t(49, [1, 8, 6, 2, 5, 4, 8, 3, 7]), t(1, [1, 1]), t(16, [4, 3, 2, 1, 4]), t(2, [1, 2, 1])],
      'Start with the widest pair. Moving the taller line inward can never help, so always move the shorter one.',
      `function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(height[l], height[r]));
    if (height[l] < height[r]) l++; else r--;
  }
  return best;
}`,
      `def max_area(height):
    l, r, best = 0, len(height) - 1, 0
    while l < r:
        best = max(best, (r - l) * min(height[l], height[r]))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best`),

    P('search-rotated', 'Search in Rotated Sorted Array', 'Medium', ['Array', 'Binary Search'],
      `<p>A sorted array of distinct numbers was rotated at an unknown pivot. Return the index of <code>target</code>, or <code>-1</code>, in O(log n).</p><pre>searchRotated([4,5,6,7,0,1,2], 0) → 4</pre>`,
      ['searchRotated', 'search_rotated'], 'nums, target',
      [t(4, [4, 5, 6, 7, 0, 1, 2], 0), t(-1, [4, 5, 6, 7, 0, 1, 2], 3), t(-1, [1], 0), t(1, [3, 1], 1), t(0, [5, 1, 3], 5)],
      'In binary search, one half is always sorted. Check whether the target lies inside that sorted half.',
      `function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;
    }
  }
  return -1;
}`,
      `def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`),

    P('longest-palindromic-substring', 'Longest Palindromic Substring', 'Medium', ['String', 'Expand Around Center'],
      `<p>Return the longest substring of <code>s</code> that is a palindrome (if several have the same length, return the first one).</p><pre>longestPalindrome("cbbd") → "bb"</pre>`,
      ['longestPalindrome', 'longest_palindrome'], 's',
      [t('bb', 'cbbd'), t('racecar', 'xracecarz'), t('a', 'a'), t('geeksskeeg', 'forgeeksskeegfor'), t('aba', 'abacdfgdcaba')],
      'Every palindrome has a center (a character or a gap between two). Expand outward from each of the 2n − 1 centers.',
      `function longestPalindrome(s) {
  let start = 0, len = 0;
  const expand = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
    if (r - l - 1 > len) { len = r - l - 1; start = l + 1; }
  };
  for (let i = 0; i < s.length; i++) { expand(i, i); expand(i, i + 1); }
  return s.slice(start, start + len);
}`,
      `def longest_palindrome(s):
    start, length = 0, 0
    def expand(l, r):
        nonlocal start, length
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        if r - l - 1 > length:
            length, start = r - l - 1, l + 1
    for i in range(len(s)):
        expand(i, i)
        expand(i, i + 1)
    return s[start:start + length]`),

    P('house-robber', 'House Robber', 'Medium', ['Dynamic Programming'],
      `<p>Each house has some money. You can’t take from two adjacent houses. Return the maximum amount you can collect.</p><pre>rob([2,7,9,3,1]) → 12</pre>`,
      ['rob', 'rob'], 'nums',
      [t(4, [1, 2, 3, 1]), t(12, [2, 7, 9, 3, 1]), t(0, []), t(4, [2, 1, 1, 2])],
      'best(i) = max(best(i−1), best(i−2) + nums[i]). Two variables are enough.',
      `function rob(nums) {
  let prev = 0, cur = 0;
  for (const x of nums) [prev, cur] = [cur, Math.max(cur, prev + x)];
  return cur;
}`,
      `def rob(nums):
    prev, cur = 0, 0
    for x in nums:
        prev, cur = cur, max(cur, prev + x)
    return cur`),

    P('longest-increasing-subsequence', 'Longest Increasing Subsequence', 'Medium', ['Dynamic Programming', 'Binary Search'],
      `<p>Return the length of the longest strictly increasing subsequence of <code>nums</code> (elements need not be adjacent).</p><pre>lengthOfLIS([10,9,2,5,3,7,101,18]) → 4</pre>`,
      ['lengthOfLIS', 'length_of_lis'], 'nums',
      [t(4, [10, 9, 2, 5, 3, 7, 101, 18]), t(4, [0, 1, 0, 3, 2, 3]), t(1, [7, 7, 7, 7]), t(0, [])],
      'Keep tails[k] = smallest tail of an increasing subsequence of length k+1. Binary-search where each number goes: O(n log n).',
      `function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (tails[m] < x) lo = m + 1; else hi = m; }
    tails[lo] = x;
  }
  return tails.length;
}`,
      `from bisect import bisect_left

def length_of_lis(nums):
    tails = []
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)`),

    P('word-break', 'Word Break', 'Medium', ['Dynamic Programming', 'String'],
      `<p>Return <code>true</code> if <code>s</code> can be split into a sequence of words from <code>words</code> (words may be reused).</p><pre>wordBreak("applepenapple", ["apple","pen"]) → true</pre>`,
      ['wordBreak', 'word_break'], 's, words',
      [t(true, 'leetcode', ['leet', 'code']), t(true, 'applepenapple', ['apple', 'pen']), t(false, 'catsandog', ['cats', 'dog', 'sand', 'and', 'cat']), t(true, '', ['a'])],
      'ok[i] is true if some word ends at i and ok[i − word.length] is true.',
      `function wordBreak(s, words) {
  const ok = [true];
  for (let i = 1; i <= s.length; i++) {
    ok[i] = words.some(w => i >= w.length && ok[i - w.length] && s.slice(i - w.length, i) === w);
  }
  return ok[s.length];
}`,
      `def word_break(s, words):
    ok = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        ok[i] = any(i >= len(w) and ok[i - len(w)] and s[i - len(w):i] == w for w in words)
    return ok[len(s)]`),

    P('daily-temperatures', 'Daily Temperatures', 'Medium', ['Stack', 'Monotonic Stack'],
      `<p>For each day, return how many days you must wait for a warmer temperature (or <code>0</code> if none).</p><pre>dailyTemperatures([73,74,75,71,69,72,76,73]) → [1,1,4,2,1,1,0,0]</pre>`,
      ['dailyTemperatures', 'daily_temperatures'], 'temps',
      [t([1, 1, 4, 2, 1, 1, 0, 0], [73, 74, 75, 71, 69, 72, 76, 73]), t([1, 1, 1, 0], [30, 40, 50, 60]), t([0, 0, 0], [30, 20, 10]), t([0], [50])],
      'Keep a stack of indexes still waiting for a warmer day. Each new temperature resolves all colder ones on top.',
      `function dailyTemperatures(temps) {
  const res = new Array(temps.length).fill(0), stack = [];
  temps.forEach((tmp, i) => {
    while (stack.length && temps[stack[stack.length - 1]] < tmp) {
      const j = stack.pop();
      res[j] = i - j;
    }
    stack.push(i);
  });
  return res;
}`,
      `def daily_temperatures(temps):
    res, stack = [0] * len(temps), []
    for i, tmp in enumerate(temps):
        while stack and temps[stack[-1]] < tmp:
            j = stack.pop()
            res[j] = i - j
        stack.append(i)
    return res`),

    P('spiral-matrix', 'Spiral Matrix', 'Medium', ['Matrix', 'Simulation'],
      `<p>Return all elements of the matrix in clockwise spiral order.</p><pre>spiralOrder([[1,2,3],[4,5,6],[7,8,9]]) → [1,2,3,6,9,8,7,4,5]</pre>`,
      ['spiralOrder', 'spiral_order'], 'matrix',
      [t([1, 2, 3, 6, 9, 8, 7, 4, 5], [[1, 2, 3], [4, 5, 6], [7, 8, 9]]), t([1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7], [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]), t([1, 2, 3], [[1], [2], [3]]), t([], [])],
      'Keep four boundaries (top, bottom, left, right) and shrink them after walking each side.',
      `function spiralOrder(matrix) {
  const out = [];
  if (!matrix.length) return out;
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) out.push(matrix[bottom][c]); bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) out.push(matrix[r][left]); left++; }
  }
  return out;
}`,
      `def spiral_order(matrix):
    out = []
    if not matrix:
        return out
    top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(matrix[r][left])
            left += 1
    return out`),

    P('kth-largest', 'Kth Largest Element', 'Medium', ['Heap', 'Sorting'],
      `<p>Return the <code>k</code>-th largest element of <code>nums</code> (not the k-th distinct). Try to beat O(n log n).</p><pre>findKthLargest([3,2,1,5,6,4], 2) → 5</pre>`,
      ['findKthLargest', 'find_kth_largest'], 'nums, k',
      [t(5, [3, 2, 1, 5, 6, 4], 2), t(4, [3, 2, 3, 1, 2, 4, 5, 5, 6], 4), t(1, [1], 1), t(-1, [-1, -1], 2)],
      'Keep a min-heap of size k (heapq in Python); its top is the answer. Sorting also works in O(n log n).',
      `function findKthLargest(nums, k) {
  return [...nums].sort((a, b) => b - a)[k - 1];
}`,
      `import heapq

def find_kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`),

    P('longest-consecutive', 'Longest Consecutive Sequence', 'Medium', ['Hash Set'],
      `<p>Return the length of the longest run of consecutive integers in the unsorted array <code>nums</code>, in O(n).</p><pre>longestConsecutive([100,4,200,1,3,2]) → 4</pre>`,
      ['longestConsecutive', 'longest_consecutive'], 'nums',
      [t(4, [100, 4, 200, 1, 3, 2]), t(9, [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]), t(0, []), t(3, [1, 2, 0, 1])],
      'Put everything in a set. Only start counting at numbers whose predecessor (x − 1) is not in the set.',
      `function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;
    let len = 1;
    while (set.has(x + len)) len++;
    best = Math.max(best, len);
  }
  return best;
}`,
      `def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 in s:
            continue
        length = 1
        while x + length in s:
            length += 1
        best = max(best, length)
    return best`),

    P('generate-parentheses', 'Generate Parentheses', 'Medium', ['Backtracking', 'Recursion'],
      `<p>Return all combinations of <code>n</code> pairs of well-formed parentheses, sorted alphabetically.</p><pre>generateParenthesis(3) → ["((()))","(()())","(())()","()(())","()()()"]</pre>`,
      ['generateParenthesis', 'generate_parenthesis'], 'n',
      [t(['((()))', '(()())', '(())()', '()(())', '()()()'], 3), t(['()'], 1), t(['(())', '()()'], 2)],
      'Backtrack: add "(" while open < n, add ")" while close < open. Adding "(" first yields sorted output.',
      `function generateParenthesis(n) {
  const out = [];
  const go = (s, open, close) => {
    if (s.length === 2 * n) return out.push(s);
    if (open < n) go(s + "(", open + 1, close);
    if (close < open) go(s + ")", open, close + 1);
  };
  go("", 0, 0);
  return out;
}`,
      `def generate_parenthesis(n):
    out = []
    def go(s, open_, close):
        if len(s) == 2 * n:
            out.append(s)
            return
        if open_ < n:
            go(s + "(", open_ + 1, close)
        if close < open_:
            go(s + ")", open_, close + 1)
    go("", 0, 0)
    return out`),

    P('unique-paths', 'Unique Paths', 'Medium', ['Dynamic Programming', 'Math'],
      `<p>A robot starts at the top-left of an <code>m × n</code> grid and can only move right or down. How many paths reach the bottom-right?</p><pre>uniquePaths(3, 7) → 28</pre>`,
      ['uniquePaths', 'unique_paths'], 'm, n',
      [t(28, 3, 7), t(3, 3, 2), t(1, 1, 1), t(48620, 10, 10)],
      'paths(r, c) = paths(r−1, c) + paths(r, c−1). One row of DP is enough.',
      `function uniquePaths(m, n) {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) row[c] += row[c - 1];
  return row[n - 1];
}`,
      `def unique_paths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[-1]`),

    P('decode-ways', 'Decode Ways', 'Medium', ['Dynamic Programming', 'String'],
      `<p>Letters are encoded as A=1 … Z=26. Return how many ways the digit string <code>s</code> can be decoded.</p><pre>numDecodings("226") → 3   // "BZ", "VF", "BBF"</pre>`,
      ['numDecodings', 'num_decodings'], 's',
      [t(2, '12'), t(3, '226'), t(0, '06'), t(1, '10'), t(5, '1111')],
      'ways(i) = ways(i−1) if s[i−1] ≠ "0", plus ways(i−2) if the two digits form 10–26.',
      `function numDecodings(s) {
  let prev2 = 1, prev1 = s[0] === "0" ? 0 : 1;
  for (let i = 2; i <= s.length; i++) {
    let cur = 0;
    if (s[i - 1] !== "0") cur += prev1;
    const two = Number(s.slice(i - 2, i));
    if (two >= 10 && two <= 26) cur += prev2;
    [prev2, prev1] = [prev1, cur];
  }
  return s.length ? prev1 : 0;
}`,
      `def num_decodings(s):
    if not s:
        return 0
    prev2, prev1 = 1, 0 if s[0] == "0" else 1
    for i in range(2, len(s) + 1):
        cur = 0
        if s[i - 1] != "0":
            cur += prev1
        if 10 <= int(s[i - 2:i]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`),

    P('course-schedule', 'Course Schedule', 'Medium', ['Graph', 'Topological Sort'],
      `<p>There are <code>n</code> courses (0…n−1). <code>prereqs[i] = [a, b]</code> means you must take <code>b</code> before <code>a</code>. Return <code>true</code> if you can finish all courses.</p><pre>canFinish(2, [[1,0],[0,1]]) → false</pre>`,
      ['canFinish', 'can_finish'], 'n, prereqs',
      [t(true, 2, [[1, 0]]), t(false, 2, [[1, 0], [0, 1]]), t(true, 4, [[1, 0], [2, 1], [3, 2]]), t(false, 3, [[0, 1], [1, 2], [2, 0]]), t(true, 1, [])],
      'Kahn’s algorithm: repeatedly take courses with no remaining prerequisites. If you can take all n, there is no cycle.',
      `function canFinish(n, prereqs) {
  const indeg = new Array(n).fill(0), next = Array.from({ length: n }, () => []);
  for (const [a, b] of prereqs) { next[b].push(a); indeg[a]++; }
  const queue = [];
  indeg.forEach((d, i) => { if (d === 0) queue.push(i); });
  let taken = 0;
  while (queue.length) {
    const c = queue.shift();
    taken++;
    for (const a of next[c]) if (--indeg[a] === 0) queue.push(a);
  }
  return taken === n;
}`,
      `from collections import deque

def can_finish(n, prereqs):
    indeg = [0] * n
    nxt = [[] for _ in range(n)]
    for a, b in prereqs:
        nxt[b].append(a)
        indeg[a] += 1
    queue = deque(i for i in range(n) if indeg[i] == 0)
    taken = 0
    while queue:
        c = queue.popleft()
        taken += 1
        for a in nxt[c]:
            indeg[a] -= 1
            if indeg[a] == 0:
                queue.append(a)
    return taken == n`),

    // ---------------- Hard ----------------
    P('trapping-rain-water', 'Trapping Rain Water', 'Hard', ['Array', 'Two Pointers'],
      `<p><code>height</code> is an elevation map where each bar has width 1. Return how much rain water it traps.</p><pre>trap([0,1,0,2,1,0,1,3,2,1,2,1]) → 6</pre>`,
      ['trap', 'trap'], 'height',
      [t(6, [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), t(9, [4, 2, 0, 3, 2, 5]), t(0, [1, 2, 3]), t(0, [])],
      'Water above a bar = min(max left, max right) − bar. Two pointers: always move the side with the smaller max.',
      `function trap(height) {
  let l = 0, r = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l++];
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r--];
    }
  }
  return water;
}`,
      `def trap(height):
    l, r = 0, len(height) - 1
    left_max = right_max = water = 0
    while l < r:
        if height[l] < height[r]:
            left_max = max(left_max, height[l])
            water += left_max - height[l]
            l += 1
        else:
            right_max = max(right_max, height[r])
            water += right_max - height[r]
            r -= 1
    return water`),

    P('edit-distance', 'Edit Distance', 'Hard', ['Dynamic Programming', 'String'],
      `<p>Return the minimum number of single-character inserts, deletes or replacements needed to turn <code>a</code> into <code>b</code>.</p><pre>minDistance("horse", "ros") → 3</pre>`,
      ['minDistance', 'min_distance'], 'a, b',
      [t(3, 'horse', 'ros'), t(5, 'intention', 'execution'), t(3, '', 'abc'), t(0, 'same', 'same')],
      'dp[i][j] = edits to turn a[:i] into b[:j]. If the characters match, take dp[i−1][j−1]; otherwise 1 + min(insert, delete, replace).',
      `function minDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    prev = cur;
  }
  return prev[b.length];
}`,
      `def min_distance(a, b):
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[len(b)]`),

    P('min-window-substring', 'Minimum Window Substring', 'Hard', ['String', 'Sliding Window', 'Hash Map'],
      `<p>Return the shortest substring of <code>s</code> that contains every character of <code>t</code> (including duplicates), or <code>""</code>.</p><pre>minWindow("ADOBECODEBANC", "ABC") → "BANC"</pre>`,
      ['minWindow', 'min_window'], 's, t',
      [t('BANC', 'ADOBECODEBANC', 'ABC'), t('a', 'a', 'a'), t('', 'a', 'aa'), t('aa', 'baab', 'aa')],
      'Grow the window to the right until it contains everything, then shrink from the left while it still does. Track counts of what is missing.',
      `function minWindow(s, t) {
  const need = {};
  for (const c of t) need[c] = (need[c] || 0) + 1;
  let missing = t.length, l = 0, best = [0, Infinity];
  for (let r = 0; r < s.length; r++) {
    if (need[s[r]] > 0) missing--;
    need[s[r]] = (need[s[r]] || 0) - 1;
    while (missing === 0) {
      if (r - l < best[1] - best[0]) best = [l, r];
      need[s[l]]++;
      if (need[s[l]] > 0) missing++;
      l++;
    }
  }
  return best[1] === Infinity ? "" : s.slice(best[0], best[1] + 1);
}`,
      `from collections import Counter

def min_window(s, t):
    need = Counter(t)
    missing, l = len(t), 0
    best = (0, float("inf"))
    for r, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if r - l < best[1] - best[0]:
                best = (l, r)
            need[s[l]] += 1
            if need[s[l]] > 0:
                missing += 1
            l += 1
    return "" if best[1] == float("inf") else s[best[0]:best[1] + 1]`),

    P('largest-rectangle-histogram', 'Largest Rectangle in Histogram', 'Hard', ['Stack', 'Monotonic Stack'],
      `<p>Each bar has width 1 and height <code>heights[i]</code>. Return the area of the largest rectangle in the histogram.</p><pre>largestRectangleArea([2,1,5,6,2,3]) → 10</pre>`,
      ['largestRectangleArea', 'largest_rectangle_area'], 'heights',
      [t(10, [2, 1, 5, 6, 2, 3]), t(4, [2, 4]), t(6, [2, 2, 2]), t(0, [])],
      'Keep a stack of increasing bar indexes. When a lower bar arrives, pop bars and compute the rectangle each popped bar can span.',
      `function largestRectangleArea(heights) {
  const stack = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (stack.length && heights[stack[stack.length - 1]] >= h) {
      const height = heights[stack.pop()];
      const left = stack.length ? stack[stack.length - 1] + 1 : 0;
      best = Math.max(best, height * (i - left));
    }
    stack.push(i);
  }
  return best;
}`,
      `def largest_rectangle_area(heights):
    stack, best = [], 0
    for i in range(len(heights) + 1):
        h = 0 if i == len(heights) else heights[i]
        while stack and heights[stack[-1]] >= h:
            height = heights[stack.pop()]
            left = stack[-1] + 1 if stack else 0
            best = max(best, height * (i - left))
        stack.append(i)
    return best`),

    P('n-queens', 'N-Queens (count)', 'Hard', ['Backtracking'],
      `<p>Return how many ways <code>n</code> queens can be placed on an <code>n × n</code> chessboard so that no two attack each other.</p><pre>totalNQueens(4) → 2</pre>`,
      ['totalNQueens', 'total_n_queens'], 'n',
      [t(2, 4), t(1, 1), t(0, 3), t(92, 8)],
      'Place one queen per row. Track used columns and both diagonals (row − col and row + col) in sets.',
      `function totalNQueens(n) {
  const cols = new Set(), d1 = new Set(), d2 = new Set();
  const place = (r) => {
    if (r === n) return 1;
    let count = 0;
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      cols.add(c); d1.add(r - c); d2.add(r + c);
      count += place(r + 1);
      cols.delete(c); d1.delete(r - c); d2.delete(r + c);
    }
    return count;
  };
  return place(0);
}`,
      `def total_n_queens(n):
    cols, d1, d2 = set(), set(), set()
    def place(r):
        if r == n:
            return 1
        count = 0
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            count += place(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
        return count
    return place(0)`),
  );
})();
