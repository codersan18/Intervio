// Browser-testable assignments. Each entry defines what the learner submits and what the grader observes.
window.DocCodeExercises = (() => {
  const assessments = {};
  function add(track, id, check) {
    const key = track + '/' + id;
    if (assessments[key]) throw new Error('Duplicate documentation code fixture ' + key);
    assessments[key] = check;
  }

  function print(track, prefix, lang, source) {
    for (const line of source.trim().split('\n')) {
      const [id, instruction, expected, starter] = line.split('¦');
      add(track, prefix + id, {
        lang, instruction, output: expected.split('~'),
        starter: starter ? starter.replaceAll('~', '\n') : lang === 'py' || lang === 'pandas' ? '# Write your solution here.' : '// Write your solution here.'
      });
    }
  }

  print('javascript', '', 'js', `
home¦Use console.log to print your name, then the calculated sum on the second line.¦?nonempty~11
output¦Print these labeled lines for price 4 and quantity 3: Price: …, Quantity: …, Product: …¦Price: 4~Quantity: 3~Product: 12
statements¦Print only the final value.¦14
syntax¦Print the calculated ticket total.¦26
variables¦Use a price of 8 and a seat count that starts at 2. Increase seats once and print price, then seats.¦8~3
let¦Print the inner count, then the outer count, on separate lines.¦5~2
const¦After appending, print the new length for an array that started empty. Catch the reassignment error and print its name.¦1~TypeError
operators¦Print whether delivery is free for totals of 20 (member), 20 (nonmember), and 25 (nonmember), in that order.¦true~false~true
assignment¦Print the balance after each compound assignment.¦16~12
data-types¦Print each typeof result on a separate line.¦number~string~boolean
objects¦Print book.pages after updating it.¦120
object-properties¦Set the postal code to 01234 as text. Print the result of the bracket lookup.¦01234
object-constructors¦Start with page counts 100 and 200. Update only the first to 120 and print both counts separately.¦120~200
strings¦Print the string and its length on separate lines.¦She said "hi".~14
string-methods¦Print the cleaned value, then print JSON.stringify(original) to make its spaces visible.¦BADGE~"  badge  "
string-search¦Print the two indices, each on its own line.¦2~-1
string-templates¦Print the sentence once with price 8 and again with price 5.¦2 tickets cost 16~2 tickets cost 10
numbers¦Print the exact comparison, then the tolerance comparison.¦false~true
bigint¦Print the BigInt sum, then catch the mixed-type error and print its name.¦9007199254740993n /or/ 9007199254740993~TypeError
number-methods¦Print the formatted result, then its typeof result.¦3.50~string
number-properties¦Print whether each number is safe, starting with the boundary.¦true~false
arrays¦Start with ["bread","milk","apples"]. Replace milk with tea and print the resulting array.¦["bread","tea","apples"]
array-methods¦Start with ["bread","milk","apples"]. Print the slice, then the remaining original.¦["bread","milk"]~["milk","apples"]
array-search¦Print the value, then its index.¦9~1
array-sort¦Print the two arrays. Sort a copy for each case to preserve the original input.¦[1,10,2]~[1,2,10]
array-iteration¦Print the doubled array, then its sum.¦[4,8]~12
array-const¦Start with [1], append 2, print the array, then catch and print the reassignment error name.¦[1,2]~TypeError
dates¦Print the ISO string.¦2026-01-01T00:00:00.000Z
date-formats¦Print the converted ISO string.¦2026-02-01T07:30:00.000Z
date-methods¦Start at midnight UTC and print the resulting ISO string.¦2026-02-01T00:00:00.000Z
math¦Print the floor, ceiling, and maximum, one per line.¦7~8~8
booleans¦Print the three results in the order shown.¦false~true~true
comparisons¦Print the loose comparison, then the strict comparison.¦true~false
switch¦Print the labels for open, closed, and unknown, in order.¦Start~Finish~Review
loop-for¦Print the final sum after the loop.¦15
loop-for-in¦Log each key and value together, separated by a space.¦name Ada~team Ops
loop-for-of¦Print the initials after the loop.¦AGL
loop-while¦Print every count on its own line.¦3~2~1
break¦Print each processed value on its own line.¦2~4
iterables¦Print each loop value on its own line, starting with the string.¦s~u~n~sun~moon
sets¦Print the result as an array in first-seen order.¦["a","b","c"]
maps¦Use the values number and string for the two keys. Print [...map] after removal.¦[[1,"number"]]
typeof¦Print all four results, one per line.¦object~object~function~true
type-conversion¦Print the first number, then whether the second conversion is NaN.¦12~true
destructuring¦Use Atlas as the book title. Print title and pages separately.¦Atlas~0
bitwise¦Print the combined flag number, then whether flag 2 is present.¦5~false
regexp¦Print the match result for AB12, A12, and ab12 in order.¦true~false~false
precedence¦Print the two results separately.¦14~20
errors¦Log Invalid JSON in catch, and Continue after the try/catch.¦Invalid JSON~Continue
scope¦Use inner and outer as the label values. Print the inner value, then the outer value.¦inner~outer
hoisting¦Print ok from the declared function call, then catch the early const access and print the error name.¦ok~ReferenceError
strict-mode¦Use a strict-mode directive. Catch the assignment error and print its name.¦ReferenceError
this¦Use a counter with value 3. Print the result of calling the bound method.¦3
arrow-functions¦Use Ops as the object's label and two input items. Log the label once for each item.¦Ops~Ops
json¦Use enabled: true and print the parsed enabled property.¦true
mistakes¦Use a status of pending. Print whether it is approved, then print the unchanged status.¦false~pending
performance¦Use five loop iterations. Print how many times the invariant calculation ran before and after the refactor.¦5~1
function-definitions¦Log both returned values separately.¦12~12
function-parameters¦Print the lengths of the two rest lists separately.¦0~2
closures¦Print both counter values after the increments.¦2~1
classes¦Print the two areas separately.¦12~10
callbacks¦Print the return value of applyTwice.¦7
asynchronous¦Print start, end, and later using the timer described.¦start~end~later
promises¦Print each status on its own line.¦fulfilled~rejected
async-await¦Use 42 for success. In the failure branch, catch an error and print Handled.¦42~Handled
ref-string¦Print the extracted segment.¦42
ref-array¦Print the slice, then the original array.¦[4,6]~[4,6,8]
ref-object¦Use {title:"Atlas",pages:120} and print the entries array.¦[["title","Atlas"],["pages",120]]
`);

  print('python', 'py-', 'py', `
home¦Print your name on the first line and the computed product on the second.¦?nonempty~42
intro¦Use distances 2, 3, and 5. Print their sum.¦10
get-started¦Paste the contents of hello.py. Print your name once.¦?nonempty
syntax¦Use a false condition and print outside from the line after the if block.¦outside
output¦Print the two values in one call using sep.¦Ada:12
variables¦Print the balance after both updates.¦15
data-types¦Print each type name using type(...).__name__.¦int~float~str~bool
numbers¦Print whole minutes and remaining seconds on separate lines.¦2~5
casting¦Print the integer sum and the concatenated string on separate lines.¦10~82
strings¦Print the slice, then the unchanged string.¦Sun~Sunrise
string-methods¦Print the cleaned string.¦ada@example.com
string-format¦Print the formatted price with the USD label.¦7.50 USD
booleans¦Print the boolean results in the stated order.¦False~True~False
operators¦Print whether 13, 19, 12, and 20 pass, in that order.¦True~True~False~False
if-else¦Try 2 and then 3. Print one state per line.¦waiting~ready
match¦Use an unknown command and print unknown in the wildcard case.¦unknown
while¦Print one count per line.¦3~2~1
lambda¦Print the labels from the sorted tuples on separate lines.¦B~A
scope¦Print the local count before the outer count.¦2~10
list-methods¦Print the original after sorted, then after sort.¦[9,2,5]~[2,5,9]
comprehensions¦Print the resulting list.¦[4,16,36]
tuples¦Print x and y on separate lines.¦3~7
sets¦Print the sole name in the intersection.¦Lin
dicts¦Set Atlas to 2 and query Atlas and Unknown. Print both counts separately.¦2~0
collections¦Print red's count first and blue's second.¦2~1
iterators¦Use -1 as the default. Print each call result separately.¦5~9~-1
generators¦Print the first two yielded values on separate lines.¦4~8
try-except¦Print the successful integer, then print Invalid number in the handler.¦12~Invalid number
custom-exceptions¦Log OK for a positive quantity. Catch the error for a negative quantity and print its class name.¦OK~InvalidQuantity
classes¦Start counters at 2 and 5. Increment the first once and print both values separately.¦3~5
dunder¦Print len() for the two-song playlist.¦2
properties¦Print the rectangle's area without calling area.¦12
dataclasses¦Print whether the points compare equal.¦True
enums¦Print the comparison against DONE for QUEUED, then for DONE.¦False~True
decorators¦Print the argument inside the wrapper, then print the result of the decorated function.¦4~8
context-managers¦Use io.StringIO as the scratch file. Print its closed property after leaving the with block.¦True
functools-itertools¦Print the three values as a list.¦[5,6,7]
async¦Use labels first and second. Start the coroutine with await in the browser editor and print each returned label on its own line.¦first~second
files¦Use scratch.txt in the browser filesystem. Write first and second on separate lines, then print them in order.¦first~second
json¦Print the restored enabled value.¦True
datetime¦Print the resulting date using isoformat().¦2024-03-01
math-random¦Compare the two lists of draws and print whether they are equal.¦True
regex¦Print whether 42A, 4A, and 42a match, in order.¦True~False~False
csv-logging¦Use io.StringIO for the CSV. Print the quoted description, using tea, iced as the value, then print the data row count.¦tea, iced~2
testing¦Use assertions for both calls. After both pass, print the two totals on separate lines.¦0~12
mistakes¦Call the revised function twice with different items. Print the list lengths from each call.¦1~1
ref-builtins¦Use Ada and Lin with scores 2 and 5. Print the number of pairs, then the sum.¦2~7
ref-methods¦Append 3 to [1], look up a missing key with default 7, and add 2 to {2}. Print the list, fallback, and set size.¦[1,3]~7~1
ref-exceptions¦Print the exception class name in each handler, starting with the int conversion.¦ValueError~KeyError
`);

  function functionTest(track, prefix, lang, source) {
    for (const line of source.trim().split('\n')) {
      const [id, name, params, instruction, samples] = line.split('¦');
      const cases = JSON.parse(samples);
      const starter = lang === 'py'
        ? 'def ' + name + '(' + params + '):\n    pass'
        : 'function ' + name + '(' + params + ') {\n  // Write your solution here.\n}';
      add(track, prefix + id, {
        lang, starter, fnName: name,
        instruction: 'Implement ' + name + '(' + params + '). ' + instruction,
        tests: cases.map(([args, expected]) => ({ label: name + '(' + args.map(arg => JSON.stringify(arg)).join(', ') + ')', args, expected }))
      });
    }
  }

  functionTest('javascript', '', 'js', `
if-else¦scoreLabel¦score¦Return pass for 60 or above, and try again otherwise.¦[[[59],"try again"],[[60],"pass"],[[88],"pass"],[[0],"try again"]]
object-methods¦formatPerson¦first, last¦Create an object with a fullName method. Return the method result.¦[[["Ada","Lee"],"Ada Lee"],[["Jo","Ray"],"Jo Ray"]]
best-practices¦total¦price, count¦Return the product using the input price and quantity.¦[[[8,3],24],[[3,2],6],[[9,0],0]]
`);

  functionTest('python', 'py-', 'py', `
functions¦rectangle_area¦width, height¦Return the area of the rectangle.¦[[[3,4],12],[[8,2],16],[[0,5],0]]
input¦quantity_total¦quantity¦The browser passes the input as a string. Convert it to an integer and multiply by 5.¦[[["3"],15],[["0"],0],[["11"],55]]
`);

  functionTest('dsa', 'dsa-doc-', 'js', `
complexity¦countVisits¦n¦Return [single-loop visits, nested-loop visits].¦[[[4],[4,16]],[[8],[8,64]],[[0],[0,0]]]
arrays¦reverseInward¦values¦Return the reversed array after swapping inward.¦[[[[1,2,3,4]],[4,3,2,1]],[[[8,2,4]],[4,2,8]],[[[]],[]]]
linked-lists¦insertAfterHead¦head, value¦Insert a node after head in a linked list of { value, next } objects. Return the head.¦[[[{"value":"A","next":{"value":"C","next":null}},"B"],{"value":"A","next":{"value":"B","next":{"value":"C","next":null}}}],[[{"value":"X","next":null},"Y"],{"value":"X","next":{"value":"Y","next":null}}]]
stack-queue¦popAndShift¦items¦Return [the stack removal, the queue removal] after inserting the items in order.¦[[[["A","B"]],["B","A"]],[[["x","y","z"]],["z","x"]]]
hash-tables¦counts¦word¦Return a plain object of letter counts.¦[[["banana"],{"b":1,"a":3,"n":2}],[["book"],{"b":1,"o":2,"k":1}],[[""],{}]]
heaps¦heapOrder¦priorities¦Return removal order from your min-heap.¦[[[[4,2,3]],[2,3,4]],[[[5,1,1,-2]],[-2,1,1,5]],[[[]],[]]]
binary-search¦lowerBound¦values, target¦Return the first index at least target, or the length if none qualifies.¦[[[[2,4,4,7],4],1],[[[2,4,4,7],8],4],[[[],4],0],[[[2,3],1],0]]
sorting¦stableOrder¦items¦Each item is [label, number]. Return sorted labels in stable order.¦[[[[["A",2],["B",1],["C",2]]],["B","A","C"]],[[[["X",1],["Y",1]]],["X","Y"]]]
two-pointers¦pairSum¦values, target¦Return the two matching values in ascending order, or null.¦[[[[1,3,5,8],8],[3,5]],[[[1,2,4],5],[1,4]],[[[1,2],9],null]]
sliding-window¦bestAdjacent¦values¦Return the maximum adjacent-pair sum. Each input contains at least two numbers.¦[[[[2,5,1,6]],7],[[[-4,-3,-2]],-5],[[[1,7,2]],9]]
intervals¦mergeIntervals¦intervals¦Return the merged intervals in start order.¦[[[[[5,7],[1,3],[2,4]]],[[1,4],[5,7]]],[[[[1,2],[2,3]]],[[1,3]]],[[[]],[]]]
tree-dfs¦preorder¦root¦Return labels in preorder. Nodes use { value, left, right }, with missing children omitted.¦[[[{"value":"A","left":{"value":"B","left":{"value":"D"}},"right":{"value":"C"}}],["A","B","D","C"]],[[null],[]]]
bst¦visitPath¦root, target¦Return the values visited during binary search. Nodes use { value, left, right }.¦[[[{"value":5,"left":{"value":3},"right":{"value":8,"left":{"value":7}}},7],[5,8,7]],[[{"value":4},4],[4]]]
trie¦prefixMatches¦words, prefix¦Return matching words in alphabetical order.¦[[[["car","cart","cat"],"car"],["car","cart"]],[[["cart","car"],"z"],[]]]
graph-bfs¦distance¦edges, start, end¦Edges are unordered pairs. Return the number of edges in the shortest path, or -1 when unreachable.¦[[[[["A","B"],["A","C"],["B","D"],["C","D"]],"A","D"],2],[[[["A","B"]],"B","A"],1],[[[],"A","B"],-1]]
dijkstra¦cheapestDistance¦edges, start, end¦Edges are undirected triples [from, to, cost]. Return the cheapest total cost.¦[[[[["A","C",9],["A","B",2],["B","C",3]],"A","C"],5],[[[["A","B",2],["B","C",3]],"C","A"],5]]
backtracking¦selections¦items¦Return ordered pairs without reuse, following the order of the provided items.¦[[[["A","B","C"]],[["A","B"],["A","C"],["B","A"],["B","C"],["C","A"],["C","B"]]],[[["A"]],[]]]
dynamic-programming¦climb¦n¦Return the number of ways to reach n stairs using one- or two-step moves.¦[[[4],5],[[5],8],[[1],1],[[2],2]]
greedy¦meetings¦intervals¦Return the selected non-overlapping intervals in earliest-finish order.¦[[[[[1,3],[2,4],[3,5]]],[[1,3],[3,5]]],[[[[0,10],[1,2],[2,3]]],[[1,2],[2,3]]]]
monotonic-stack¦nextGreater¦values¦Return the next greater number to the right for each item, or null.¦[[[[2,1,3]],[3,3,null]],[[[3,3,1]],[null,null,null]],[[[]],[]]]
`);


  print('pandas', 'pandas-doc-', 'pandas', `
start¦Use titles Atlas, Guide, and Maps. Print the three titles as plain lines.¦Atlas~Guide~Maps
csv¦Print both codes as strings on separate lines.¦001~042
inspect¦Print the shape as a list, then the text dtype kind and integer dtype kind. Use a pandas string dtype for text.¦[3,2]~O~i
indexing¦Print the selected Series .name for each accessor.¦20~20
alignment¦Use shared label B with values 2 and 3. Print the shared sum, then the number of missing entries.¦5 /or/ 5.0~2
missing¦Start with [1, pd.NA, 2] and dtype Int64. Print the filled list and its dtype.¦[1,0,2]~Int64
conversion¦Print the first value as an int, whether the middle value is missing, and the last as an int.¦3~True~8
string¦Clean [" Ada ", None]. Print the cleaned first value and whether the second value is missing.¦ada~True
duplicates¦Use IDs [1,2,1] and titles ["Old","Guide","New"]. Print the title retained for ID 1, then the row count.¦New~2
assignment¦Use books of 80 and 120 pages. Give both a default label Standard, then print each final label.¦Standard~Large
vectorized¦Use prices [8,4] and quantities [3,2]. Print the total column as a list.¦[24,8]
groupby¦Print the A total, then the B total.¦5~5
transform¦Use groups A, B, A with values 2, 5, 3. Print the length after transform and the length after aggregation.¦3~2
merge¦Use Atlas and Guide with only Atlas priced. Print the number of matched or retained rows, then whether Guide's price is missing.¦2~True
concat¦Use batches of 2 and 3 rows. Print the combined length and index as a list.¦5~[0,1,2,3,4]
pivot¦Use sales 2 and 5 for one region and month. Print the resulting cell as an integer.¦7
melt¦Keep Jan and Feb in this order. Print the month column as a list, then the row count.¦['Jan', 'Feb']~2
dates¦Print the timezone as text and whether the invalid entry is missing.¦UTC~True
resample¦Print the resulting daily sums as a list, oldest first.¦[5,6]
rolling¦Print whether the first value is missing, then print the two means separately.¦True~3.0 /or/ 3~6.0 /or/ 6
chunks¦Print the length of each chunk, then the total.¦2~2~1~5
export¦Use 0042 as the ID and print the reloaded value.¦0042
`);

  print('nodejs', 'node-', 'node', `
buffer¦Use Buffer.byteLength to print UTF-8 size for é, then decode it and print the character length.¦2~1
events¦Use EventEmitter and register on and once listeners across two emissions. Print the on count, then the once count.¦2~1
`);

  print('ai-engineering', 'ai-', 'py', `
math-python¦Print the dot product.¦11
neural-networks¦Print the weighted sum including the bias.¦7
tokens¦Print the remaining context as an integer.¦300
embeddings¦Print both cosine results as integers, in the stated order.¦1~0
advanced-rag¦Print recall as a decimal.¦0.5
evals-guide¦Print exact-match accuracy rounded to two decimal places.¦0.67
`);


  function markup(id, instruction, checks) {
    add('html', 'html-' + id, { lang: 'html', instruction, checks, starter: '<!-- Write your HTML here. -->' });
  }

  const count = (selector, length) => root => root.querySelectorAll(selector).length === length;
  const content = selector => root => Boolean(root.querySelector(selector)?.textContent.trim());
  markup('start', 'Paste the HTML with a My Garden title, one h1, and one paragraph.', [
    ['The title is My Garden', root => root.querySelector('title')?.textContent.trim() === 'My Garden'],
    ['One heading and one paragraph have text', root => count('h1', 1)(root) && count('p', 1)(root) && content('h1')(root) && content('p')(root)]
  ]);
  markup('elements', 'Use a nonempty strong element inside your paragraph.', [['The emphasized words belong to the paragraph', content('p strong')]]);
  markup('attributes', 'Include three buttons: disabled, enabled, and disabled="false".', [
    ['One button is enabled', count('button:enabled', 1)],
    ['Both disabled buttons are disabled, including the false value', root => count('button:disabled', 2)(root) && count('button[disabled="false"]', 1)(root)]
  ]);
  markup('landmarks', 'Include your header, nav, main, and footer in the HTML.', [
    ['There is exactly one main landmark', count('main', 1)],
    ['The header, nav, and footer exist', root => ['header', 'nav', 'footer'].every(selector => root.querySelector(selector))]
  ]);
  markup('text', 'Paste the article markup with a main heading, two sections, and an emphasized word.', [
    ['There is one h1 and two h2 headings', root => count('h1', 1)(root) && count('h2', 2)(root)],
    ['The paragraph contains emphasized text', content('p em')]
  ]);
  markup('meta', 'Paste the document title and viewport meta element.', [
    ['A document title is provided', content('title')],
    ['The viewport uses device width', root => /(?:^|,)\s*width\s*=\s*device-width(?:\s*,|$)/i.test(root.querySelector('meta[name="viewport"]')?.content || '')]
  ]);
  markup('links', 'Include the section and link to #details, plus a Save button.', [
    ['The jump link points to the section', root => content('a[href="#details"]')(root) && count('section#details', 1)(root)],
    ['Save is a separate button', root => [...root.querySelectorAll('button')].some(button => button.textContent.trim() === 'Save')]
  ]);
  markup('lists', 'Use an ordered list for steps and an unordered list for ingredients.', [
    ['Numbered steps use an ordered list', content('ol > li')], ['Ingredients use an unordered list', content('ul > li')]
  ]);
  markup('tables', 'Include a caption, Item and Price column headings, and two data rows.', [
    ['The table has a caption and the expected headers', root => content('table caption')(root) && [...root.querySelectorAll('table th')].map(node => node.textContent.trim()).join(',') === 'Item,Price'],
    ['Both data rows contain two cells', root => [...root.querySelectorAll('table tr')].filter(row => row.cells[0]?.localName === 'td' && row.cells.length === 2).length === 2]
  ]);
  markup('images', 'Provide one informative image and one decorative image. The grader inspects attributes without loading files.', [
    ['The informative image has nonempty alternative text', root => [...root.querySelectorAll('img[alt]')].some(image => image.alt.trim())],
    ['The decorative image has explicit empty alternative text', count('img[alt=""]', 1)]
  ]);
  markup('responsive-images', 'Use a picture with one media-dependent source and an img fallback.', [
    ['The source defines a media condition and alternate file', count('picture > source[media][srcset]', 1)],
    ['The fallback provides a source and alternative text', root => Boolean(root.querySelector('picture > img[src][alt]')?.alt.trim())]
  ]);
  markup('video', 'Paste the video and English captions markup. No clip is loaded.', [
    ['The player has controls', count('video[controls]', 1)],
    ['There is an English captions track with a source', count('video track[kind="captions"][srclang="en"][src]', 1)]
  ]);
  markup('form-submission', 'Submit the search form HTML. The browser check inspects its method and serializes the named field.', [
    ['The search form uses GET', root => root.querySelector('form')?.method === 'get'],
    ['The field sends q=tea', root => {
      const form = root.querySelector('form');
      const input = form?.querySelector('input[name="q"]');
      if (!input) return false;
      input.value = 'tea';
      return new FormData(form).get('q') === 'tea';
    }]
  ]);
  markup('input-types', 'Use an email input and a postal-code input with a numeric keyboard hint.', [
    ['Email uses the email input type', count('input[type="email"]', 1)],
    ['The postal input preserves a leading zero', root => {
      const input = root.querySelector('input[inputmode="numeric"]');
      if (!input || input.type === 'number') return false;
      input.value = '01234';
      return input.value === '01234';
    }]
  ]);
  markup('choice-controls', 'Use one named radio group and two checkboxes.', [
    ['Two radios share a nonempty name', root => {
      const radios = [...root.querySelectorAll('input[type="radio"]')];
      return radios.length === 2 && Boolean(radios[0].name) && radios[0].name === radios[1].name;
    }],
    ['Two checkboxes can be selected independently', count('input[type="checkbox"]:enabled', 2)]
  ]);
  markup('validation', 'Submit an enabled required email field. The browser tests three sample values.', [
    ...[['Blank fails', '', false], ['Malformed email fails', 'abc', false], ['Valid email passes', 'learner@example.test', true]]
      .map(([label, value, expected]) => [label, root => {
        const input = root.querySelector('input[type="email"]:enabled');
        if (!input) return false;
        input.value = value;
        return input.checkValidity() === expected;
      }])
  ]);
  markup('file-uploads', 'Paste the upload form with a named file input.', [
    ['The form posts multipart data', root => root.querySelector('form')?.method === 'post' && root.querySelector('form').enctype === 'multipart/form-data'],
    ['The file input has a name', root => Boolean(root.querySelector('form input[type="file"]:enabled')?.name)]
  ]);
  markup('keyboard', 'Make the first link a skip link targeting the ID of main.', [
    ['The first link targets the main landmark', root => {
      const link = root.querySelector('a[href]');
      const main = root.querySelector('main[id]');
      return Boolean(main?.id && link?.textContent.trim() && link.hash === '#' + main.id);
    }]
  ]);
  markup('accessible-names', 'Use aria-label="Close" or aria-labelledby pointing to Close.', [
    ['The button has the Close label', root => {
      const button = root.querySelector('button');
      const reference = button?.getAttribute('aria-labelledby');
      return (reference ? root.getElementById(reference)?.textContent : button?.getAttribute('aria-label'))?.trim() === 'Close';
    }]
  ]);
  markup('details', 'Provide one native details element with a nonempty summary and answer.', [
    ['The summary is the first child and contains the question', root => root.querySelector('details')?.firstElementChild?.matches('summary') && content('details > summary')(root)],
    ['The answer is inside the details element', root => {
      const details = root.querySelector('details');
      const summary = details?.querySelector('summary');
      return Boolean(summary && details.textContent.trim() !== summary.textContent.trim());
    }]
  ]);
  markup('script-loading', 'Paste the HTML linking an external script with defer. The grader checks the markup.', [
    ['An external classic script is deferred', root => Boolean(root.querySelector('script[src][defer]:not([async]):not([type="module"])')?.getAttribute('src')?.trim())],
    ['There is a heading for the script to update', count('h1', 1)]
  ]);

  function css(id, instruction, fixture, checks) {
    add('css', 'css-' + id, { lang: 'css', instruction, fixture, checks, starter: '/* Write your CSS here. */' });
  }
  css('start', 'Set the fixture heading to blue in your stylesheet.', '<h1>My Garden</h1>', [
    ['The browser computes a blue heading', ({ style }) => style('h1').color === 'rgb(0, 0, 255)']
  ]);
  css('selectors', 'Give only direct .menu list items a blue background. Leave the nested item transparent.', '<ul class="menu"><li>Top<ul><li>Nested</li></ul></li></ul>', [
    ['The direct child has a blue background', ({ style }) => style('.menu > li').backgroundColor === 'rgb(0, 0, 255)'],
    ['The nested child has no blue background', ({ style }) => style('.menu li li').backgroundColor === 'rgba(0, 0, 0, 0)']
  ]);
  css('specificity', 'Give .badge a red text color and #selected a blue text color. Use no !important.', '<p class="badge">Regular</p><p class="badge" id="selected">Selected</p>', [
    ['The regular badge is red', ({ style }) => style('.badge:not(#selected)').color === 'rgb(255, 0, 0)'],
    ['The selected badge is blue', ({ style }) => style('#selected').color === 'rgb(0, 0, 255)']
  ]);
  css('inheritance', 'Give .parent a blue text color and set --edge to red. Use --edge for a solid 1px border on .child.', '<div class="parent"><span class="child">Example</span></div>', [
    ['The child text is blue', ({ style }) => style('.child').color === 'rgb(0, 0, 255)'],
    ['The border is 1px solid red and the custom property is available', ({ style }) => {
      const child = style('.child');
      return child.borderTopWidth === '1px' && child.borderTopStyle === 'solid' &&
        child.borderTopColor === 'rgb(255, 0, 0)' && child.getPropertyValue('--edge').trim() === 'red';
    }]
  ]);
  css('box-model', 'Use the required width, padding and border on .box. Use border-box for .border-box.', '<div class="box">A</div><div class="box border-box">B</div>', [
    ['The default content box is 124px across', ({ rect, style }) => rect('.box:not(.border-box)').width === 124 && style('.box:not(.border-box)').boxSizing === 'content-box'],
    ['The border box is 100px across', ({ rect, style }) => rect('.border-box').width === 100 && style('.border-box').boxSizing === 'border-box']
  ]);
  css('display-flow', 'Give .inline-badge inline-block and .block-badge block display. Use a 60px width.', '<div><span class="inline-badge">One</span><span class="inline-badge">Two</span></div><div><span class="block-badge">One</span><span class="block-badge">Two</span></div>', [
    ['Inline badges share a line', ({ rect, style }) => style('.inline-badge').display === 'inline-block' && rect('.inline-badge + .inline-badge').top === rect('.inline-badge').top],
    ['Block badges stack', ({ rect, style }) => style('.block-badge').display === 'block' && rect('.block-badge + .block-badge').top > rect('.block-badge').top]
  ]);
  css('positioning', 'Place .badge at the top-right corner of .card.', '<div class="card"><span class="badge">New</span><p>Book</p></div>', [
    ['The card establishes the positioning context', ({ style }) => style('.card').position === 'relative'],
    ['The absolutely positioned badge aligns with the top and right', ({ style, rect }) => style('.badge').position === 'absolute' && rect('.badge').top === rect('.card').top && rect('.badge').right === rect('.card').right]
  ]);
  css('overflow', 'Set a max-height of 40px and allow vertical scrolling on .list.', '<ul class="list"><li>One</li><li>Two</li><li>Three</li><li>Four</li></ul>', [
    ['The list can scroll within its height', ({ document, style }) => {
      const list = document.querySelector('.list');
      return style('.list').overflowY === 'auto' && list.clientHeight <= 40 && list.scrollHeight > list.clientHeight;
    }]
  ]);
  const twoChildren = '<div class="container"><div class="first">A</div><div class="second">B</div></div>';
  const widths = ({ rect }) => rect('.first').width === 100 && rect('.second').width === 200;
  css('flex-sizing', 'Use a 300px .container, zero gap and basis, and grow factors 1 and 2 for .first and .second.', twoChildren, [
    ['The fixture is flex and the grow factors differ as requested', ({ style }) => style('.container').display === 'flex' && style('.first').flexGrow === '1' && style('.second').flexGrow === '2'],
    ['The items are 100px and 200px wide', widths]
  ]);
  css('grid', 'Use a 300px .container with two grid tracks of 1fr and 2fr.', twoChildren, [
    ['The fixture uses grid', ({ style }) => style('.container').display === 'grid'],
    ['The tracks render at 100px and 200px', widths]
  ]);
  css('media-queries', 'Use .container as the card layout. Stack cards below 600px and put both cards on one row at 600px.', twoChildren, [
    ['At 599px the second card sits below the first', ({ rect }) => rect('.second').top > rect('.first').top, 599],
    ['At 600px the cards share a row', ({ rect }) => rect('.second').top === rect('.first').top && rect('.second').left > rect('.first').left, 600]
  ]);
  css('units', 'Set the fixture h1 to the requested clamp expression.', '<h1>Sample heading</h1>', [
    ['At 300px the heading uses 16px', ({ style }) => style('h1').fontSize === '16px', 300],
    ['At 600px the heading uses 24px', ({ style }) => style('h1').fontSize === '24px', 600],
    ['At 1000px the heading uses 32px', ({ style }) => style('h1').fontSize === '32px', 1000]
  ]);
  css('media-fit', 'Give both fixture images a 240px by 120px box. Set .contain to contain and .cover to cover.', '<img class="contain" alt=""><img class="cover" alt="">', [
    ['The contain image stays inside its box', ({ style, rect }) => style('.contain').objectFit === 'contain' && rect('.contain').width === 240 && rect('.contain').height === 120],
    ['The cover image uses cover in the same box size', ({ style, rect }) => style('.cover').objectFit === 'cover' && rect('.cover').width === 240 && rect('.cover').height === 120]
  ]);


  function component(track, prefix, lang, source) {
    for (const line of source.trim().split('\n')) {
      const [id, instruction, cases] = line.split('¦');
      add(track, prefix + id, {
        lang, instruction,
        tests: JSON.parse(cases).map(([label, read, expected, steps, props]) => ({ label, read, expected, steps, props }))
      });
    }
  }

  component('react', 'react-', 'jsx', `
home¦Render heading Reading list and two greeting paragraphs, Hello Ada and Hello Lin. Export App as the root.¦[["Heading",["text","h1"],"Reading list"],["Both greetings",["texts","p"],["Hello Ada","Hello Lin"]]]
intro¦Render a Greeting paragraph with the text Hello Ada from App.¦[["Greeting paragraph",["text","p"],"Hello Ada"]]
get-started¦Return a heading with the replacement text Ready to read from App.¦[["Updated heading",["text","h1"],"Ready to read"]]
jsx¦Render the computed product in a paragraph.¦[["Computed product",["text","p"],"12"]]
components¦Use Header and BookList to render the heading Books and two list items Atlas and Guide.¦[["Header",["text","h1"],"Books"],["BookList",["texts","li"],["Atlas","Guide"]]]
children¦Use two Panel instances. Show a paragraph with Introduction and list items Atlas and Guide inside the panels.¦[["Paragraph content",["texts","p"],["Introduction"]],["List content",["texts","li"],["Atlas","Guide"]]]
events¦Use a single button. Show Ready in a paragraph before a click and Updated afterward.¦[["Initial message",["text","p"],"Ready"],["Updated after first click",["text","p"],"Updated",[["click","button"]]],["Updated after second click",["text","p"],"Updated",[["click","button"],["click","button"]]]]
conditional¦App receives a books prop containing title strings. Render No books in a paragraph when empty and list items when filled.¦[["Empty view",["text","p"],"No books",[],{"books":[]}],["Filled view",["texts","li"],["Atlas","Guide"],[],{"books":["Atlas","Guide"]}]]
lists¦App receives books as objects with id and title. Use each id as a key. Render title list items in the supplied order.¦[["New order after updating props",["texts","li"],["Guide","Atlas"],[["render",{"books":[{"id":2,"title":"Guide"},{"id":1,"title":"Atlas"}]}]],{"books":[{"id":1,"title":"Atlas"},{"id":2,"title":"Guide"}]}]]
forms¦Use one input, one paragraph that previews it, and one reset button.¦[["Typing updates the preview",["text","p"],"Ada",[["input","input","Ada"]]],["Reset clears input",["value","input"],"",[["input","input","Ada"],["click","button"]]],["Reset clears preview",["text","p"],"",[["input","input","Ada"],["click","button"]]]]
usestate¦Display the count in a paragraph and use one Add twice button.¦[["Starts at zero",["text","p"],"0"],["First click adds two",["text","p"],"2",[["click","button"]]],["Two clicks add four",["text","p"],"4",[["click","button"],["click","button"]]]]
usecontext¦Use two paragraphs to show the light theme, and a single button to switch both to dark.¦[["Both start with light",["texts","p"],["light","light"]],["Both receive dark",["texts","p"],["dark","dark"],[["click","button"]]]]
usereducer¦Show the score in a paragraph. Mark the Add and Reset buttons with id add and id reset.¦[["Two adds reach 2",["text","p"],"2",[["click","#add"],["click","#add"]]],["Reset brings the score back to 0",["text","p"],"0",[["click","#add"],["click","#add"],["click","#reset"]]]]
testing¦Implement the button being tested. The button starts Off and changes to On after a click.¦[["Initial label",["text","button"],"Off"],["Label after click",["text","button"],"On",[["click","button"]]]]
props¦Show two paragraphs Member Ada (Designer) and Member Lin (Developer), and a third member paragraph Member Jo (Writer).¦[["Ada has her role",["text","p:nth-of-type(1)"],"Member Ada (Designer)"],["Lin has their role",["text","p:nth-of-type(2)"],"Member Lin (Developer)"],["Third member",["text","p:nth-of-type(3)"],"Member Jo (Writer)"]]
`);

  component('angular', 'ng-', 'ng', `
home¦Render heading Reading list and a paragraph Browse books in App.¦[["Heading",["text","h1"],"Reading list"],["Paragraph",["text","p"],"Browse books"]]
intro¦Define a title property with the value Reading list and bind it to h1.¦[["Rendered title",["text","h1"],"Reading list"]]
interpolation¦Use two paragraphs containing only the numeric quantity and total. Keep price at 5 and set quantity to 3.¦[["Quantity and calculated total",["texts","p"],["3","15"]]]
property-binding¦Mark the Save button id save, and a second button id toggle. Start with saving false and toggle it on click.¦[["Save starts enabled",["disabled","#save"],false],["Saving disables the button",["disabled","#save"],true,[["click","#toggle"]]],["Stopping saving re-enables it",["disabled","#save"],false,[["click","#toggle"],["click","#toggle"]]]]
event-binding¦Use one button and render the counter value as the text of a paragraph.¦[["Starts at zero",["text","p"],"0"],["Three clicks increment three times",["text","p"],"3",[["click","button"],["click","button"],["click","button"]]]]
two-way-binding¦Use a text input and a paragraph showing the name.¦[["Typing updates the label",["text","p"],"Ada",[["input","input","Ada"]]],["Another name replaces it",["text","p"],"Lin",[["input","input","Ada"],["input","input","Lin"]]]]
class-style¦Use one button and a paragraph. Make the paragraph say Status. Toggle its active class.¦[["Activates the paragraph",["texts","p.active"],["Status"],[["click","button"]]],["Deactivates after two clicks",["texts","p.active"],[],[["click","button"],["click","button"]]]]
custom-pipe¦Pass 5 to the custom pipe and display its value in a paragraph.¦[["Minutes label",["text","p"],"5 min"]]
signals¦Use one button to update the counter signal and render it in a paragraph.¦[["Initial value",["text","p"],"0"],["One click updates the signal",["text","p"],"1",[["click","button"]]]]
computed¦Display the computed total in a paragraph. Use one button to increase quantity by one from 2.¦[["Initial total",["text","p"],"10"],["Quantity update recomputes the total",["text","p"],"15",[["click","button"]]]]
inputs¦Render the two user cards as paragraphs with the names Ada and Lin.¦[["Both names render",["texts","p"],["Ada","Lin"]]]
outputs¦Use one button to emit book ID 7 and show the selected ID in a paragraph.¦[["Selected ID",["text","p"],"7",[["click","button"]]]]
content-projection¦Project Atlas and Guide into two panels, each using a paragraph.¦[["Each panel has its own projected text",["texts","p"],["Atlas","Guide"]]]
reactive-forms¦Use a text input and a submit button connected to the required FormControl.¦[["Blank disables submit",["disabled","button[type=submit]"],true],["Text enables submit",["disabled","button[type=submit]"],false,[["input","input","Ada"]]]]
rxjs-operators¦Display each resulting emission from the input stream in a separate list item.¦[["Filtered and doubled values",["texts","li"],["6","8"]]]
testing¦Implement the button being tested. Use one button and a paragraph for the count.¦[["Counter before click",["text","p"],"0"],["Counter after click",["text","p"],"1",[["click","button"]]]]
security¦Bind the literal <b>hello</b> as text in a paragraph.¦[["Literal text is visible",["text","p"],"<b>hello</b>"],["No bold element was created",["texts","p b"],[]]]
`);

  function database(track, id, lang, instruction, columns, cases, starter = '-- Write the query here.') {
    add(track, id, {
      lang, instruction, starter, problem: {
        schema: '', tests: cases.map(([setup, rows, verify], index) => ({
          label: 'Dataset ' + (index + 1), setup, expected: { columns, rows }, verify
        }))
      }
    });
  }
  const sqlite = (id, instruction, columns, cases) => database('sql', 'sql-' + id, 'sql', instruction, columns, cases);
  const departments = 'CREATE TABLE departments(id INTEGER, name TEXT);';
  const employees = 'CREATE TABLE employees(id INTEGER, name TEXT, dept_id INTEGER, salary INTEGER, hire_year INTEGER, manager_id INTEGER);';
  const orders = 'CREATE TABLE orders(id INTEGER, employee_id INTEGER, amount INTEGER, order_date TEXT);';
  sqlite('start', 'Return only name from departments, ordered by id.', ['name'], [
    [departments + "INSERT INTO departments VALUES (1,'Design'),(2,'Support');", [['Design'], ['Support']]],
    [departments + "INSERT INTO departments VALUES (8,'Books');", [['Books']]]
  ]);
  sqlite('select-columns', 'Return distinct employee hire years as year_hired, in ascending order.', ['year_hired'], [
    [employees + 'INSERT INTO employees(id,hire_year) VALUES (1,2020),(2,2022),(3,2020);', [[2020], [2022]]],
    [employees + 'INSERT INTO employees(id,hire_year) VALUES (1,2024),(2,2018),(3,2024);', [[2018], [2024]]]
  ]);
  sqlite('null', 'Return name and the Unassigned label as department for employees with no department. Order by id.', ['name', 'department'], [
    [employees + "INSERT INTO employees(id,name,dept_id) VALUES (1,'Ada',NULL),(2,'Lin',4);", [['Ada','Unassigned']]],
    [employees + "INSERT INTO employees(id,name,dept_id) VALUES (1,'Jo',4),(2,'Ray',NULL),(3,'Ari',NULL);", [['Ray','Unassigned'],['Ari','Unassigned']]]
  ]);
  sqlite('sort-limit', 'Return name and salary for the top three employees, using ascending id to break ties.', ['name', 'salary'], [
    [employees + "INSERT INTO employees(id,name,salary) VALUES (4,'Jo',5),(1,'Ada',5),(2,'Lin',2),(3,'Ray',8);", [['Ray',8],['Ada',5],['Jo',5]]],
    [employees + "INSERT INTO employees(id,name,salary) VALUES (8,'Ari',10),(2,'Dee',10),(5,'Ren',9);", [['Dee',10],['Ari',10],['Ren',9]]]
  ]);
  sqlite('expressions', 'Return id and a size column containing Large or Standard, ordered by id.', ['id', 'size'], [
    [orders + 'INSERT INTO orders(id,amount) VALUES (1,1000),(2,999);', [[1,'Large'],[2,'Standard']]],
    [orders + 'INSERT INTO orders(id,amount) VALUES (5,1010),(3,0),(9,999);', [[3,'Standard'],[5,'Large'],[9,'Standard']]]
  ]);
  const staff = departments + employees + "INSERT INTO departments VALUES (1,'Books'),(2,'Care'); INSERT INTO employees(id,name,dept_id,manager_id) VALUES (1,'Ada',1,NULL),(2,'Lin',1,1),(3,'Jo',NULL,1);";
  sqlite('inner-join', 'Return employee name as employee and department name as department, ordered by employee id.', ['employee','department'], [
    [staff, [['Ada','Books'],['Lin','Books']]], [staff + "INSERT INTO employees(id,name,dept_id) VALUES (5,'Ren',2);", [['Ada','Books'],['Lin','Books'],['Ren','Care']]]
  ]);
  sqlite('left-join', 'Return department and employee names as department and employee. Order by department id then employee id.', ['department','employee'], [
    [staff, [['Books','Ada'],['Books','Lin'],['Care',null]]],
    [staff + "DELETE FROM employees WHERE dept_id=1; INSERT INTO employees(id,name,dept_id) VALUES (4,'Ray',2);", [['Books',null],['Care','Ray']]]
  ]);
  sqlite('self-join', 'Return employee and manager names as employee and manager. Include employees who have a manager, ordered by employee id.', ['employee','manager'], [
    [staff, [['Lin','Ada'],['Jo','Ada']]], [staff + 'UPDATE employees SET manager_id=2 WHERE id=3;', [['Lin','Ada'],['Jo','Lin']]]
  ]);
  sqlite('aggregate', 'Aggregate measurements(value) into count, total and average columns.', ['count','total','average'], [
    ['CREATE TABLE measurements(value INTEGER); INSERT INTO measurements VALUES (2),(4),(6);', [[3,12,4]]],
    ['CREATE TABLE measurements(value INTEGER); INSERT INTO measurements VALUES (1),(5);', [[2,6,3]]]
  ]);
  sqlite('group-having', 'Return employee_id and the order count as orders_count. Keep groups with at least two orders and sort by employee_id.', ['employee_id','orders_count'], [
    [orders + 'INSERT INTO orders(id,employee_id) VALUES (1,2),(2,2),(3,1);', [[2,2]]],
    [orders + 'INSERT INTO orders(id,employee_id) VALUES (1,1),(2,1),(3,1),(4,4),(5,4);', [[1,3],[4,2]]]
  ]);
  sqlite('subqueries', 'Return name and salary for employees above the overall average, ordered by id.', ['name','salary'], [
    [employees + "INSERT INTO employees(id,name,salary) VALUES (1,'Ada',5),(2,'Lin',5),(3,'Jo',11);", [['Jo',11]]],
    [employees + "INSERT INTO employees(id,name,salary) VALUES (1,'Ada',1),(2,'Lin',9),(3,'Jo',8);", [['Lin',9],['Jo',8]]]
  ]);
  sqlite('exists', 'Return name for departments with no matching employee, ordered by department id.', ['name'], [
    [staff, [['Care']]], [staff + 'UPDATE employees SET dept_id=2 WHERE id=1;', []]
  ]);
  sqlite('recursive-cte', 'Return a single column named n. Start at 1 and stop at the value in limits(max_n).', ['n'], [
    ['CREATE TABLE limits(max_n INTEGER); INSERT INTO limits VALUES (5);', [[1],[2],[3],[4],[5]]],
    ['CREATE TABLE limits(max_n INTEGER); INSERT INTO limits VALUES (3);', [[1],[2],[3]]]
  ]);
  sqlite('rank', 'Return score, rank_score and dense_score, ordered by score descending and then id.', ['score','rank_score','dense_score'], [
    ['CREATE TABLE results(id INTEGER,score INTEGER); INSERT INTO results VALUES (1,10),(2,10),(3,8);', [[10,1,1],[10,1,1],[8,3,2]]],
    ['CREATE TABLE results(id INTEGER,score INTEGER); INSERT INTO results VALUES (1,7),(2,5),(3,7),(4,3);', [[7,1,1],[7,1,1],[5,3,2],[3,4,3]]]
  ]);
  sqlite('window-frames', 'Return id and running_total from sales(id,amount), in id order.', ['id','running_total'], [
    ['CREATE TABLE sales(id INTEGER,amount INTEGER); INSERT INTO sales VALUES (1,3),(2,2),(3,5);', [[1,3],[2,5],[3,10]]],
    ['CREATE TABLE sales(id INTEGER,amount INTEGER); INSERT INTO sales VALUES (9,3),(4,2),(6,5);', [[4,2],[6,7],[9,10]]]
  ]);
  sqlite('writes', 'Set the title of book id 2 to Updated. Submit the UPDATE statement. The checker reads the final contents.', ['id','title'], [
    ["CREATE TABLE books(id INTEGER,title TEXT); INSERT INTO books VALUES (1,'Atlas'),(2,'Guide');", [[1,'Atlas'],[2,'Updated']], 'SELECT id,title FROM books ORDER BY id'],
    ["CREATE TABLE books(id INTEGER,title TEXT); INSERT INTO books VALUES (2,'Old'),(3,'New');", [[2,'Updated'],[3,'New']], 'SELECT id,title FROM books ORDER BY id']
  ]);

  const pg = (id, instruction, columns, cases) => database('postgresql', 'pg-doc-' + id, 'postgresql', instruction, columns, cases);
  pg('start', 'Return title from the seeded books table in ascending id order. The checker supplies the CREATE and INSERT steps.', ['title'], [
    ["CREATE TABLE books(id integer,title text); INSERT INTO books VALUES(1,'Atlas'),(2,'Field Guide');", [['Atlas'],['Field Guide']]],
    ["CREATE TABLE books(id integer,title text); INSERT INTO books VALUES(1,'Notes'),(2,'Maps');", [['Notes'],['Maps']]]
  ]);
  pg('types', 'Return price_a + price_b as total from prices. The fixture uses PostgreSQL numeric columns.', ['total'], [
    ['CREATE TABLE prices(price_a numeric(8,2),price_b numeric(8,2)); INSERT INTO prices VALUES(0.10,0.20);', [['0.30']]],
    ['CREATE TABLE prices(price_a numeric(8,2),price_b numeric(8,2)); INSERT INTO prices VALUES(0.17,0.82);', [['0.99']]]
  ]);
  pg('returning', "Insert Guide into books(title) and return id and title. The checker supplies a generated identity column.", ['id', 'title'], [
    ['CREATE TABLE books(id integer GENERATED ALWAYS AS IDENTITY,title text);', [[1,'Guide']]],
    ["CREATE TABLE books(id integer GENERATED ALWAYS AS IDENTITY,title text); INSERT INTO books(title) VALUES('Atlas');", [[2,'Guide']]]
  ]);
  pg('jsonb', 'Return id from products(id,attrs) with JSONB color red. Order by id.', ['id'], [
    ["CREATE TABLE products(id int, attrs jsonb); INSERT INTO products VALUES(1,'{\"color\":\"red\"}'),(2,'{\"color\":\"blue\"}');", [[1]]],
    ["CREATE TABLE products(id int, attrs jsonb); INSERT INTO products VALUES(1,'{}'),(2,'{\"color\":\"red\",\"size\":\"L\"}');", [[2]]]
  ]);

  function mongo(id, kind, instruction, cases) {
    add('mongodb', 'mongo-doc-' + id, {
      lang: 'mongodb', instruction, starter: kind === 'filter' ? '{}' : '[]',
      problem: { kind, tests: cases.map(([documents, expected, collections], i) => ({ label: 'Collection ' + (i + 1), documents, expected, collections })) }
    });
  }
  mongo('null', 'filter', 'Submit a JSON filter object. Match documents with an existing note field, including null.', [
    [[{ _id: 1, note: null }, { _id: 2 }], [1]],
    [[{ _id: 3 }, { _id: 4, note: '' }, { _id: 5, note: null }], [4, 5]]
  ]);
  mongo('array-query', 'filter', 'Submit a JSON filter matching an order with one line item of color red and size L. The array is named items.', [
    [[{ _id: 1, items: [{ color: 'red', size: 'L' }] }, { _id: 2, items: [{ color: 'red', size: 'S' }, { color: 'blue', size: 'L' }] }], [1]],
    [[{ _id: 3, items: [] }, { _id: 4, items: [{ color: 'blue', size: 'L' }, { color: 'red', size: 'L' }] }], [4]]
  ]);
  mongo('query', 'pipeline', 'Submit a JSON pipeline to keep books below 150 pages, sort by pages and return only title and pages.', [
    [[{ _id: 1, title: 'Atlas', pages: 120 }, { _id: 2, title: 'Field Guide', pages: 80 }, { _id: 3, title: 'Map Book', pages: 200 }], [{ title: 'Field Guide', pages: 80 }, { title: 'Atlas', pages: 120 }]],
    [[{ _id: 1, title: 'Boundary', pages: 150 }, { _id: 2, title: 'Text', pages: 149 }], [{ title: 'Text', pages: 149 }]]
  ]);


  function typed(id, name, params, contract, instruction, samples, generics = '') {
    const tests = samples.map(([args, expected]) => ({
      label: name + '(' + args.map(arg => JSON.stringify(arg)).join(', ') + ')', args, expected
    }));
    add('typescript', 'ts-' + id, {
      lang: 'ts', fnName: name, tests, instruction,
      starter: 'export function ' + name + generics + '(' + params + ') {\n  // Write your solution here.\n}',
      contract: 'import { ' + name + ' } from "./solution";\n' + contract
    });
  }
  typed('home','double','value: number', 'const result: number = double(4);\n// @ts-expect-error Only numbers are allowed\ndouble("4");',
    'Export double with a number parameter and a number result.', [[[4],8],[[-3],-6]]);
  typed('intro','greet','name: string', 'const result: string = greet("Ada");\n// @ts-expect-error Reject boolean names\ngreet(true);',
    'Export greet(name) to produce Hello, Ada for Ada.', [[['Ada'],'Hello, Ada'],[['Lin'],'Hello, Lin']]);
  typed('special-types','trimValue','value: unknown','const out: string = trimValue({});',
    'Export trimValue accepting unknown. Trim strings and return an empty string for any other value.', [[[' Ada '],'Ada'],[[2],''],[[null],'']]);
  typed('object-types','titleOf','book: {title: string; subtitle?: string}',
    'const result: string = titleOf({title:"Atlas"});\n// @ts-expect-error The object needs a title\ntitleOf({});',
    'Export titleOf(book). Return the title and require it in the type. Leave subtitle optional.', [[[{title:'Atlas'}],'Atlas'],[[{title:'Guide',subtitle:'Maps'}],'Guide']]);
  typed('null','displayName','nickname?: string | null','const first: string = displayName();\nconst second: string = displayName(null);',
    'Export displayName. Return Guest when nickname is missing or null. Preserve an explicitly empty string.', [[[],'Guest'],[[null],'Guest'],[[''],''],[['Ada'],'Ada']]);
  typed('functions','greet','name: string, title?: string','const first: string = greet("Ada");\nconst second: string = greet("Ada", "Dr.");',
    'Export greet with an optional title. Return Ada without a title and Dr. Ada with it.', [[['Ada'],'Ada'],[['Ada','Dr.'],'Dr. Ada']]);
  typed('generics','first','values: readonly T[]',
    'const text: string | undefined = first(["Ada"] as const);\nconst n: number | undefined = first([8] as const);\n// @ts-expect-error A string array cannot return a number\nconst wrong: number | undefined = first(["Ada"]);',
    'Export first<T>. Return the first value or undefined.', [[[[4,7]],4],[[['Ada','Lin']],'Ada']], '<T>');
  typed('narrowing','display','value: string | number','const a: string | number = display("ada");\nconst b: string | number = display(5);\n// @ts-expect-error Only strings and numbers are valid\ndisplay(true);',
    'Export display. Uppercase strings and return numbers unchanged.', [[['ada'],'ADA'],[[4],4]]);
  typed('type-guards','stringsOnly','items: unknown[]','const list: string[] = stringsOnly([8, "name"]);',
    'Export stringsOnly. Use a type predicate to return an array containing only strings.', [[[[1,'Ada',null,'Lin']],['Ada','Lin']],[[[null,0]],[]]]);
  typed('overloads','trimOrRound','value: string | number',
    'const text: string = trimOrRound(" Ada ");\nconst n: number = trimOrRound(3.8);\n// @ts-expect-error Unsupported argument\ntrimOrRound(true);',
    'Export trimOrRound with overloads. Trim strings and round numbers to the nearest integer.', [[[' Ada '],'Ada'],[[3.8],4]]);
  typed('async','total','price: number, quantity: number','const response: Promise<number> = total(8,3);',
    'Export an async total that returns the price times the quantity.', [[[8,3],24],[[5,0],0]]);
  typed('mistakes','readTitle','json: string','const title: string | null = readTitle("{}");',
    'Export readTitle. Parse a JSON object and return the title only if it is a string. Return null for a missing or invalid title.', [[['{"title":"Guide"}'],'Guide'],[['{}'],null],[['{"title":123}'],null]]);
  function native(track, id, gradeName, returnType, name, params, instruction, cases, starter) {
    add(track, id, {
      lang: track, grade: (source, check) => window[gradeName].grade(source, check), returnType, name, params, instruction, starter,
      tests: cases.map(([args, expected]) => ({ label: name + '(' + args.map(arg => JSON.stringify(arg)).join(', ') + ')', args, expected }))
    });
  }
  native('java','java-doc-methods','JavaPractice','int','discountedTotal',[['int','price'],['int','quantity'],['int','discount']],
    'Submit the Java return statement for discountedTotal(int price, int quantity, int discount). Use the product of price and quantity, then subtract the discount.',
    [[[6,4,5],19],[[6,4,0],24],[[8,2,3],13]], 'return 0;');
  native('java','java-doc-strings','JavaPractice','boolean','sameText',[['String','first'],['String','second']],
    'Submit a Java return statement that checks string content. The fixtures create different String objects even when their text matches.',
    [[['Atlas','Atlas'],true],[['Atlas','atlas'],false],[['Atlas','Guide'],false]], 'return false;');
  native('csharp','csharp-doc-methods','CsharpPractice','int','TotalWithFee',[['int','price'],['int','quantity'],['int','fee']],
    'Submit the C# return statement for TotalWithFee(int price, int quantity, int fee). Add the flat fee once after multiplying.',
    [[[5,3,2],17],[[5,0,0],0],[[8,2,3],19]], 'return 0;');
  native('csharp','csharp-doc-nullability','CsharpPractice','string','DisplayLabel',[['string?','value']],
    'Submit the C# return statement using value. Return Guest for null and preserve any non-null value.',
    [[[null],'Guest'],[['Ada'],'Ada'],[[''],'']], 'return "Guest";');
  native('golang','go-doc-functions','GoPractice','(int, int)','splitSeconds',[['int','seconds']],
    'Submit the Go return statement for splitSeconds(seconds int). Return whole minutes and leftover seconds.',
    [[[125],[2,5]],[[60],[1,0]],[[59],[0,59]]], 'return 0, 0');

  function config(track, id, lang, instruction, validate, checks, starter = '') {
    add(track, id, {
      lang, instruction, starter: starter || '# Write your configuration here.',
      checks, grade: submission => {
        let mapping;
        try {
          mapping = validate(submission);
          if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) throw new Error('Provide a mapping (an object with named properties).');
        } catch (error) {
          return { ok: false, error: error.message };
        }
        return {
          ok: true, results: checks.map(([label, test]) => {
            try { return { label, pass: Boolean(test(mapping)) }; }
            catch (_) { return { label, pass: false }; }
          })
        };
      }
    });
  }
  const yaml = text => window.jsyaml.load(text, { schema: window.jsyaml.JSON_SCHEMA });
  const kube = (id, instruction, checks) => config('kubernetes', 'k8s-doc-' + id, 'yaml', instruction, yaml, checks);
  const workflow = (id, instruction, checks) => config('cicd', 'cicd-doc-' + id, 'yaml', instruction, yaml, checks);
  const containers = spec => spec?.spec?.template?.spec?.containers ?? spec?.spec?.containers ?? [];

  kube('deployment', 'Submit a Deployment YAML manifest configured for two replicas.', [
    ['The manifest is a Deployment', spec => spec.kind === 'Deployment'],
    ['The Deployment specifies two replicas', spec => spec.spec?.replicas === 2]
  ]);
  kube('service', 'Submit a Service YAML manifest for port 80 and targetPort 8080.', [
    ['The manifest is a ClusterIP Service', spec => spec.kind === 'Service' && (spec.spec?.type ?? 'ClusterIP') === 'ClusterIP'],
    ['A port maps 80 to 8080', spec => spec.spec?.ports?.some(port => port.port === 80 && port.targetPort === 8080)]
  ]);
  kube('ingress', 'Submit an Ingress mapping /books to books and /orders to orders.', [
    ['The manifest is an Ingress', spec => spec.kind === 'Ingress'],
    ...['books', 'orders'].map(name => ['The /' + name + ' route points to the ' + name + ' Service',
      spec => spec.spec?.rules?.some(rule => rule.http?.paths?.some(path => path.path === '/' + name && path.backend?.service?.name === name))])
  ]);
  kube('configmap', 'Submit your workload manifest. Refer to the greeting key of the demo-config ConfigMap as the GREETING environment variable.', [
    ['GREETING comes from the requested ConfigMap key', spec => containers(spec).some(container =>
      container.env?.some(item => item.name === 'GREETING' && item.valueFrom?.configMapKeyRef?.name === 'demo-config' &&
        item.valueFrom.configMapKeyRef.key === 'greeting' && item.value === undefined))]
  ]);
  kube('secret', 'Submit your workload manifest using DEMO_TOKEN from demo-secret, key token. Use fake data in your local exercise.', [
    ['The environment variable refers to a Secret key', spec => containers(spec).some(container =>
      container.env?.some(item => item.name === 'DEMO_TOKEN' && item.value === undefined && item.valueFrom?.secretKeyRef?.name === 'demo-secret' &&
        item.valueFrom.secretKeyRef.key === 'token'))]
  ]);
  kube('probes', 'Submit a workload manifest with separate HTTP readiness (/ready) and liveness (/live) checks.', [
    ['One container defines both HTTP probes', spec => containers(spec).some(container =>
      container.readinessProbe?.httpGet?.path === '/ready' && container.livenessProbe?.httpGet?.path === '/live')]
  ]);
  kube('resources', 'Submit the workload manifest with 100m requested and 200m maximum CPU for the same container.', [
    ['One container has both CPU settings', spec => containers(spec).some(container =>
      container.resources?.requests?.cpu === '100m' && container.resources?.limits?.cpu === '200m')]
  ]);
  kube('hpa', 'Submit an autoscaling HPA manifest with a minimum of 2 and maximum of 5 and a CPU target.', [
    ['The manifest is a HorizontalPodAutoscaler', spec => spec.kind === 'HorizontalPodAutoscaler'],
    ['The replica limits are 2 and 5', spec => spec.spec?.minReplicas === 2 && spec.spec?.maxReplicas === 5],
    ['The CPU target is a positive utilization', spec => spec.spec?.metrics?.some(metric =>
      metric.resource?.name === 'cpu' && metric.resource?.target?.averageUtilization > 0)]
  ]);
  kube('security-context', 'Submit a Pod or Deployment with runAsNonRoot enabled and no container overriding it to false.', [
    ['The pod or all of its containers require a non-root user', spec => {
      const pod = spec.spec?.template?.spec ?? spec.spec;
      return pod?.containers?.length && pod.containers.every(container =>
        (container.securityContext?.runAsNonRoot ?? pod.securityContext?.runAsNonRoot) === true);
    }]
  ]);
  workflow('workflow', 'Submit your workflow YAML with workflow_dispatch and a step printing Hello.', [
    ['A manual trigger is inside on', spec => spec.on === 'workflow_dispatch' ||
      (Array.isArray(spec.on) ? spec.on.includes('workflow_dispatch') : Boolean(spec.on && Object.hasOwn(spec.on, 'workflow_dispatch')))],
    ['A run step prints Hello', spec => Object.values(spec.jobs ?? {}).some(job =>
      job.steps?.some(step => /^\s*(?:echo\s+['"]?Hello['"]?|printf\s+['"]Hello(?:\\n)?['"])\s*$/m.test(step.run ?? '')))]
  ]);
  workflow('jobs', 'Submit workflow YAML with test and package jobs.', [
    ['Both test and package are defined', spec => Boolean(spec.jobs?.test && spec.jobs?.package)],
    ['Package declares test in needs', spec => [spec.jobs?.package?.needs].flat().includes('test')]
  ]);
  workflow('reproducibility', 'Submit the workflow using npm ci in a run step.', [
    ['A run step uses npm ci', spec => Object.values(spec.jobs ?? {}).some(job => job.steps?.some(step => /^\s*npm\s+ci(?:\s|$)/m.test(step.run ?? '')))]
  ]);
  workflow('matrix', 'Submit the job YAML as a full workflow. Use Node 22 and 24, ubuntu-latest and windows-latest, with matrix.os for runs-on.', [
    ['The job defines both matrix axes and uses matrix.os', spec => Object.values(spec.jobs ?? {}).some(job => {
      const matrix = job.strategy?.matrix;
      return ['22', '24'].every(value => matrix?.node?.map(String).includes(value)) &&
        ['ubuntu-latest', 'windows-latest'].every(value => matrix?.os?.includes(value)) &&
        matrix.os.length === 2 && matrix.node.length === 2 && /^\$\{\{\s*matrix\.os\s*\}\}$/.test(job['runs-on']);
    })]
  ]);
  workflow('permissions', 'Submit a workflow with a job named test. Give that job only contents: read, either on the job or at workflow level.', [
    ['Effective permissions allow only contents: read', spec => {
      if (!spec.jobs?.test) return false;
      const permissions = spec.jobs.test.permissions ?? spec.permissions;
      return permissions?.contents === 'read' && Object.entries(permissions).every(([name, level]) => name === 'contents' || level === 'none');
    }]
  ]);
  config('docker', 'docker-doc-compose', 'yaml', 'Submit compose.yaml with one service and its image.', yaml, [
    ['Exactly one Compose service is defined', spec => Object.keys(spec.services ?? {}).length === 1],
    ['The service has an image reference', spec => Object.values(spec.services ?? {}).some(service => typeof service.image === 'string' && service.image.trim())]
  ]);
  config('nodejs', 'node-get-started', 'json', 'Submit package.json with a start script that runs demo.js.', JSON.parse, [
    ['The start script runs demo.js directly', spec => /^\s*node\s+(?:\.\/)?demo\.js\s*$/.test(spec.scripts?.start ?? '')]
  ], '{\n  "scripts": {}\n}');
  config('api-design', 'api-doc-errors', 'json', 'Submit a JSON Problem Details body with status 400 and a title or detail that mentions the missing book title.', JSON.parse, [
    ['The body has a numeric 400 status', spec => spec.status === 400],
    ['The body identifies the invalid title field', spec => /\btitle\b/i.test([spec.title, spec.detail].filter(value => typeof value === 'string').join(' '))]
  ], '{\n  "status": 0\n}');
  config('api-design', 'api-doc-openapi', 'yaml', 'Submit an OpenAPI YAML document with the /books/{id} GET operation.', yaml, [
    ['The path declares a required id path parameter', spec => {
      const route = spec.paths?.['/books/{id}'];
      return route?.get && [...(route.parameters ?? []), ...(route.get.parameters ?? [])].some(
        param => param.name === 'id' && param.in === 'path' && param.required === true);
    }],
    ['The GET response map includes 200 and 404', spec => {
      const responses = spec.paths?.['/books/{id}']?.get?.responses;
      return Boolean(responses && Object.hasOwn(responses, '200') && Object.hasOwn(responses, '404'));
    }]
  ]);


  print('nodejs', 'node-', 'node', `
home¦Print Hello using console.log.¦Hello
event-loop¦Print sync in the body, promise in the promise handler, and timer in the timer callback.¦sync~promise~timer
fs¦Use the in-memory filesystem to write and read scratch.txt as UTF-8. Use Reading list as the text and print what you read.¦Reading list
url¦Print the decoded q parameter.¦red shoes
assert¦Log equal after the first assertion passes. Catch the second assertion and print not equal.¦equal~not equal
timers¦Print kept from the first timer. Cancel the second, then wait for the first before the script finishes.¦kept
promises¦Log ready for success, then catch the rejection and log handled.¦ready~handled
async-patterns¦Print the results first and second on separate lines in input order after the two fake reads.¦first~second
streams¦Use books as the source text. Print the transformed text.¦BOOKS
files-csv-json¦Use [2,4,8] as the contents of your scratch JSON file. Print the reloaded array using JSON.stringify.¦[2,4,8]
caching¦Let a lookup return Atlas. Print the results of both reads and the number of source calls.¦Atlas~Atlas~1
`);

  functionTest('nodejs', 'node-', 'node', `
modules¦double¦value¦Return twice the value. Submit the module function here and use your local project to practice importing it.¦[[[7],14],[[0],0],[[-2],-4]]
env-config¦portFor¦configured¦Return configured when provided, otherwise 3000. The checker passes the practice PORT value rather than modifying your machine.¦[[[8080],8080],[[],3000],[[null],3000]]
security¦isValidBook¦request¦Return true only for a nonempty title string after trimming. Use the toy request body passed in.¦[[[{"title":"Atlas"}],true],[[{}],false],[[{"title":"   "}],false],[[{"title":9}],false]]
`);

  functionTest('nextjs','nextjs-doc-','js', `
static-params¦generateStaticParams¦¦Return route parameters as [{slug:"atlas"},{slug:"guide"}]. Use this function in your Next.js project.¦[[[],[{"slug":"atlas"},{"slug":"guide"}]]]
server-data¦publicTitles¦books¦Return an array containing each book title and no private fields. This checks the projection used in your server page.¦[[[[{"title":"Atlas","cost":8},{"title":"Guide","cost":3}]],["Atlas","Guide"]],[[[]],[]]]
search¦filterBooks¦books, genre¦Return matching title strings for the query-parameter genre; return all titles if it is missing.¦[[[[{"title":"Atlas","genre":"maps"},{"title":"Seed","genre":"garden"}],"maps"],["Atlas"]],[[[{"title":"Seed","genre":"garden"}]],["Seed"]]]
authorization¦lookupOrder¦order, viewerId¦For the owner, return an object with only id and total. Otherwise return null. Try other viewer IDs as well as the owner.¦[[[{"id":8,"total":5,"ownerId":"ada"},"ada"],{"id":8,"total":5}],[[{"id":8,"total":5,"ownerId":"ada"},"lin"],null],[[{"id":3,"total":9,"ownerId":"lin"},"lin"],{"id":3,"total":9}]]
proxy¦redirectTo¦path¦Return /books for /old-books only. Return null otherwise. Use the function as the path decision in your local proxy.¦[[["/old-books"],"/books"],[["/about"],null],[["/old-books-extra"],null]]
`);

  functionTest('api-design', 'api-doc-', 'js', `
request-validation¦isBookValid¦body¦A valid book has a nonempty trimmed title and a positive integer page count under pages. Return a boolean.¦[[[{"title":"","pages":10}],false],[[{"title":"Atlas","pages":0}],false],[[{"title":"Atlas","pages":10}],true],[[{"title":"Atlas","pages":1.2}],false]]
delivery¦uniqueEffects¦ids¦Return each event ID once, in the order it should produce an effect.¦[[[["A","B","A"]],["A","B"]],[[["B","A","B","C"]],["B","A","C"]],[[[]],[]]]
contract-testing¦hasBookContract¦response¦Return true when a known book response includes a number id and string title. Test it with incomplete responses.¦[[[{"id":7,"title":"Atlas"}],true],[[{"id":7}],false],[[{"title":"Atlas"}],false]]
`);

  native('java','java-doc-testing','JavaPractice','boolean','isAdult',[['int','age']],
    'Write the Java return statement for isAdult(int age). The boundary fixtures include 17 and 18.',
    [[[17],false],[[18],true],[[25],true]], 'return false;');
  native('spring-boot','spring-boot-doc-unit','JavaPractice','int','shippingTotal',[['int','quantity'],['int','perItem']],
    'Write the Java return statement for a shipping total with a fixed per-item rate. The checker includes no items and one item.',
    [[[0,7],0],[[1,7],7],[[2,5],10]], 'return 0;');
  native('golang','go-doc-testing','GoPractice','int','abs',[['int','n']],
    'Write one Go return statement for the absolute-value helper using max. The checker tests zero, positive, and negative inputs.',
    [[[0],0],[[7],7],[[-8],8]], 'return n');

  function shell(id, instruction, tests) {
    add('linux', 'linux-doc-' + id, {
      lang: 'bash', instruction, tests, grade: (source, check) => window.LinuxPractice.grade(source, check),
      starter: '# Write your command here.'
    });
  }
  shell('grep', 'Find the ERROR lines in app.log and include their line numbers. The file contents vary between checks.', [
    { label: 'Log with two errors', files: { 'app.log': 'INFO start\nERROR load\nINFO idle\nERROR done\n' }, stdout: '2:ERROR load\n4:ERROR done\n' },
    { label: 'Log without errors', files: { 'app.log': 'INFO start\nWARNING slow\n' }, stdout: '' }
  ]);
  shell('sort-uniq', 'Read fruit.txt. Print frequency counts in descending order. Pear has the highest count in the first fixture.', [
    { label: 'Counts repeated, unsorted lines', files: { 'fruit.txt': 'pear\napple\npear\norange\npear\n' }, stdout: '      3 pear\n      1 orange\n      1 apple\n' },
    { label: 'Counts a different input', files: { 'fruit.txt': 'lime\npear\nlime\n' }, stdout: '      2 lime\n      1 pear\n' }
  ]);
  function docker(id, instruction, checks) {
    add('docker', 'docker-doc-' + id, {
      lang: 'docker', instruction, checks, grade: (source, check) => window.DockerPractice.grade(source, check),
      starter: 'FROM alpine:3.20\n'
    });
  }
  docker('dockerfile', 'Paste the Dockerfile. Set an exec-form CMD that prints Ready to learn.', [
    ['The final CMD contains the message', stage => {
      const command = stage.instructions.filter(item => item.op === 'CMD').at(-1);
      return command?.value.startsWith('[') && JSON.stringify(command.args) === '["echo","Ready to learn"]';
    }]
  ]);
  docker('entrypoint', 'Paste the Dockerfile with exec-form echo as entrypoint and hello as its default argument.', [
    ['The effective entrypoint is echo', stage => {
      const item = stage.instructions.filter(item => item.op === 'ENTRYPOINT').at(-1);
      return item?.value.startsWith('[') && JSON.stringify(item.args) === '["echo"]';
    }],
    ['The default argument is hello', stage => {
      const item = stage.instructions.filter(item => item.op === 'CMD').at(-1);
      return item?.value.startsWith('[') && JSON.stringify(item.args) === '["hello"]';
    }]
  ]);
  docker('multistage', 'Paste a Dockerfile with a named build stage and a final stage that copies /artifact.txt from it.', [
    ['The final stage copies one artifact from an earlier named stage', (stage, stages) => stages.length >= 2 &&
      stage.instructions.some(item => item.op === 'COPY' && stages.slice(0, -1).some(source => source.alias && source.alias === item.flags?.from) &&
        item.args.length === 2 && item.args[0] === '/artifact.txt')]
  ]);
  docker('health', 'Paste the Dockerfile with a HEALTHCHECK command that probes localhost or 127.0.0.1.', [
    ['The final stage defines a local health probe', stage => stage.instructions.some(item =>
      item.op === 'HEALTHCHECK' && /\bCMD\b/.test(item.value) && /https?:\/\/(?:localhost|127\.0\.0\.1)(?=[:/\s]|$)/.test(item.value))]
  ]);

  function git(id, instruction, repository, checks) {
    add('git', 'git-doc-' + id, {
      lang: 'git', instruction, repository, checks, starter: 'git status\n',
      grade: (source, check) => window.GitPractice.grade(source, check)
    });
  }
  git('stage', 'In the simulator both notes.txt and ideas.txt are present. Submit commands that stage only notes.txt.',
    { staged: {}, worktree: { 'README.md': 'Old setup', 'notes.txt': 'Local notes', 'ideas.txt': 'New idea' } }, [
      ['Only the notes edit is staged', ({ index }) => index.get('notes.txt') === 'Local notes' && !index.has('ideas.txt')],
      ['The ideas file is still untracked and no commit was made', ({ worktree, commits }) => commits === 0 && worktree.get('ideas.txt') === 'New idea']
    ]);
  git('restore', 'The simulator has a staged notes.txt edit. Unstage it while keeping the edit in the working tree.',
    { staged: { 'notes.txt': 'Local notes' }, worktree: { 'README.md': 'Old setup', 'notes.txt': 'Local notes' } }, [
      ['The index matches HEAD for notes.txt', ({ head, index }) => head.get('notes.txt') === index.get('notes.txt')],
      ['The edit stays in the working tree and no commit was made', ({ worktree, commits }) => commits === 0 && worktree.get('notes.txt') === 'Local notes']
    ]);

  add('nextjs', 'nextjs-doc-handlers', {
    lang: 'js', starter: 'function GET() {\n  // Return a Response for GET /api/movies.\n}',
    instruction: 'Submit the GET handler from the movie route. In this editor, use function GET() without export. The checker reads its HTTP response.',
    fnName: 'readMovieResponse',
    append: '\nasync function readMovieResponse() { const response = await GET(); const body = await response.json(); return [response.status, body.count, body.category]; }',
    tests: [{ label: 'The GET handler returns status 200 and the expected JSON', args: [], expected: [200, 3, 'movies'] }]
  });


  config('cloud', 'cloud-doc-aws-iam', 'json',
    'For the requirements sketch, submit an IAM policy granting only s3:GetObject on arn:aws:s3:::demo-bucket/inputs/*. The checker reads the policy locally.',
    JSON.parse, [
      ['The policy has the IAM version and one Allow statement', spec => {
        const statements = [spec.Statement].flat();
        return spec.Version === '2012-10-17' && statements.length === 1 && statements[0]?.Effect === 'Allow';
      }],
      ['Read access is scoped to the requested object prefix', spec => {
        const [statement] = [spec.Statement].flat();
        return JSON.stringify([statement?.Action].flat()) === '["s3:GetObject"]' &&
          JSON.stringify([statement?.Resource].flat()) === '["arn:aws:s3:::demo-bucket/inputs/*"]' &&
          !statement?.NotAction && !statement?.NotResource;
      }]
    ], '{\n  "Version": "2012-10-17",\n  "Statement": []\n}');
  config('cloud', 'cloud-doc-azure-identity', 'json',
    'Submit a role-assignment specification with principalId "demo-app", role "Storage Blob Data Reader", and scope equal to the storage account resource ID in the initial editor.',
    JSON.parse, [
      ['The demo identity and read-only role are specified', spec => spec.principalId === 'demo-app' && spec.role === 'Storage Blob Data Reader'],
      ['The assignment scope is the storage account', spec => spec.scope === '/subscriptions/demo/resourceGroups/practice/providers/Microsoft.Storage/storageAccounts/studyblob']
    ], '{\n  "scope": "/subscriptions/demo/resourceGroups/practice/providers/Microsoft.Storage/storageAccounts/studyblob"\n}');
  functionTest('ai-workflows','aw-','py', `
chaining¦format_note¦note¦Accept a dictionary parsed by the extraction step. Return title and date joined by space slash space, or None when either field is absent.¦[[[{"title":"Demo","date":"2026-01-03"}],"Demo / 2026-01-03"],[[{"title":"No date"}],null],[[{"date":"2026-01-06"}],null]]
tool-use¦valid_order_id¦value¦Return true only for a positive integer order ID. Booleans and numeric strings are not valid IDs.¦[[[7],true],[[""],false],[[-1],false],[[true],false],[["7"],false]]
agent-loop¦bounded_actions¦actions, cap¦Return the list of proposed action labels that can run within the step cap, in order. This exercise uses fixtures only.¦[[[["classify","lookup","respond"],2],["classify","lookup"]],[[["lookup"],0],[]],[[["lookup"],3],["lookup"]]]
`);


  mongo('group', 'pipeline', 'Filter paid orders and return one total per customer. Use customer as _id and total as the sum of amount.', [
    [[{_id:1, customer:'Ada', amount:3, paid:true},{_id:2, customer:'Ada', amount:5, paid:true},{_id:3, customer:'Ada', amount:8, paid:false}], [{_id:'Ada',total:8}]],
    [[{_id:4, customer:'Lin', amount:2, paid:true},{_id:5, customer:'Lin', amount:3, paid:false}], [{_id:'Lin',total:2}]]
  ]);
  mongo('lookup', 'pipeline', 'Join customerId to _id in the customers collection, storing matches in customer. Keep all orders and preserve fixture order.', [
    [[{_id:1, customerId:'a'},{_id:2, customerId:'b'}], [{_id:1,customerId:'a',customer:[{_id:'a',name:'Ada'}]},{_id:2,customerId:'b',customer:[]}], {customers:[{_id:'a',name:'Ada'}]}],
    [[{_id:5, customerId:'c'}], [{_id:5,customerId:'c',customer:[{_id:'c',name:'Lin'}]}], {customers:[{_id:'c',name:'Lin'}]}]
  ]);

  print('sql', 'sql-', 'sql', `
transactions¦Submit a transaction that creates a scratch table outside the transaction, inserts 5, changes it to 8 inside a transaction, rolls back only the update, and SELECTs the value.¦5¦-- Create and seed a scratch table before BEGIN.
set-operations¦For [1,2] and [2,3], return two columns: operation and value. Label the three operations union, intersect, and except. Put the union rows first, then intersect, then except. Sort values within each operation.¦union | 1~union | 2~union | 3~intersect | 2~except | 1¦-- Combine the three result sets and include a label for each one.
`);
  print('typescript', 'ts-', 'ts', `
get-started¦Log a typed number with the value 8.¦8
casting¦Assert the number 5 as a string through unknown. Print typeof the runtime result.¦number
errors¦Use Error("problem") for the first example and a thrown string for the second. Print problem for Error and Unknown error for other values.¦problem~Unknown error
`);


  function dom(track, id, instruction, fixture, tests) {
    add(track, id, {
      lang: 'js', instruction, starter: '// The sample elements are already on the page.\n', tests,
      grade: (submission, check, report) => window.ReactPreview.check(
        'import { useLayoutEffect } from "react";\nexport default function App() {\n' +
        'useLayoutEffect(() => {\n' + submission + '\n}, []);\n' +
        'return <div dangerouslySetInnerHTML={{ __html: ' + JSON.stringify(fixture) + ' }} />;\n}',
        check, report
      )
    });
  }
  const readingHeading = '<h1>Books</h1>';
  dom('javascript','events','Use the provided button and paragraph. Start at 0 and update the text of the paragraph after each click.',
    '<button>Add</button><p>0</p>', [
      { label: 'The first click displays 1', read: ['text','p'], expected: '1', steps: [['click','button']] },
      { label: 'The third click displays 3', read: ['text','p'], expected: '3', steps: [['click','button'],['click','button'],['click','button']] }
    ]);
  dom('javascript','dom-intro','Use JavaScript to find the supplied h1 and replace its text with New books.',
    readingHeading, [{ label: 'The heading text changed', read: ['text','h1'], expected: 'New books' }]);
  dom('javascript','dom-methods','The fixture contains a list of three items. Give the first two class featured. Write the number of matches found with querySelectorAll into the paragraph.',
    '<ul><li>Atlas</li><li>Guide</li><li>Maps</li></ul><p></p>', [
      { label: 'Two items received the class', read: ['texts','li.featured'], expected: ['Atlas','Guide'] },
      { label: 'The displayed count is 2', read: ['text','p'], expected: '2' }
    ]);
  dom('javascript','dom-html','Use textContent to put the literal <strong>Hi</strong> string into the supplied paragraph.',
    '<p></p>', [
      { label: 'Literal tags are preserved as text', read: ['text','p'], expected: '<strong>Hi</strong>' },
      { label: 'The paragraph has no strong element', read: ['texts','p strong'], expected: [] }
    ]);
  dom('javascript','dom-css','Use the supplied button to toggle the accent class on the paragraph. The fixture supplies the accent color rule.',
    '<style>.accent {color: blue}</style><button>Toggle</button><p>Book</p>', [
      { label: 'One click adds accent', read: ['texts','p.accent'], expected: ['Book'], steps: [['click','button']] },
      { label: 'Two clicks remove accent', read: ['texts','p.accent'], expected: [], steps: [['click','button'],['click','button']] }
    ]);
  dom('javascript','dom-events','Attach the click listener to the provided ul. Write the uppercase target and currentTarget tag names separated by one space into the paragraph.',
    '<ul><li>Atlas</li><li>Guide</li></ul><p></p>', [
      { label: 'A list item click reports its target and the attached listener element', read: ['text','p'], expected: 'LI UL', steps: [['click','li']] },
      { label: 'Clicking the list itself reports UL for both', read: ['text','p'], expected: 'UL UL', steps: [['click','ul']] }
    ]);
  dom('javascript','dom-forms','Use the supplied form and email field. Handle submit without navigation, then display the captured email in the paragraph.',
    '<form><input name="email" type="email"><button type="submit">Save</button></form><p></p>', [
      { label: 'Form submission stays on the page', read: ['prevented'], expected: true, steps: [['input','input','ada@example.test'],['submit','form']] },
      { label: 'The submitted email is displayed', read: ['text','p'], expected: 'lin@example.test', steps: [['input','input','lin@example.test'],['submit','form']] }
    ]);
  dom('javascript','dom-navigation','Start from the first li in the supplied list. Use nextElementSibling and display the second item’s text in the paragraph.',
    '<ul><li>Atlas</li> \n <li>Field Guide</li></ul><p></p>',
    [{ label: 'Whitespace did not interfere with finding the next list item', read: ['text','p'], expected: 'Field Guide' }]);
  dom('javascript','where-to','The check supplies a parsed h1 as a deferred script would see it. Write the JavaScript for main.js to change that heading to Loaded.',
    readingHeading, [{ label: 'The deferred script updates the parsed heading', read: ['text','h1'], expected: 'Loaded' }]);

  add('javascript','random', {
    lang: 'js', starter: 'function rollDie() {\n  // Return a random die roll.\n}',
    instruction: 'Define rollDie(), returning an integer from 1 through 6. The checker uses predictable random samples to check the possible values.',
    fnName: 'rollWithSample',
    append: '\n' + [
      'function rollWithSample() {',
      '  const original = Math.random;',
      '  try {',
      '    const seen = new Set();',
      '    for (let i = 0; i < 100; i++) {',
      '      Math.random = () => i === 99 ? 0.999999 : i / 100;',
      '      seen.add(rollDie());',
      '    }',
      '    return [...seen].sort((a, b) => a - b);',
      '  } finally { Math.random = original; }',
      '}'
    ].join('\n'),
    tests: [{ label: '100 fixed draws cover every face without going outside 1 to 6', args: [], expected: [1, 2, 3, 4, 5, 6] }]
  });


  function typeOnly(id, instruction, starter, contract) {
    add('typescript', 'ts-' + id, {
      lang: 'ts', instruction, starter, contract,
      async grade(submission, check, onStatus) {
        const result = await window.Runner.checkTypes(submission, check.contract, onStatus);
        return result.ok ? { ok: true, results: [{ label: 'The TypeScript compiler accepted all valid uses and rejected the invalid uses', pass: true }] } : result;
      }
    });
  }

  typeOnly('simple-types', 'Export price, name and inStock with number, string and boolean types. The checker tries assigning text to price.',
    'export let price: unknown = 8;\nexport let name: unknown = "Atlas";\nexport let inStock: unknown = true;',
    'import { price, name, inStock } from "./solution";\n' +
    'let localPrice = price;\nconst n: number = price;\nconst s: string = name;\nconst b: boolean = inStock;\n' +
    'localPrice = 10;\n// @ts-expect-error Price rejects a string\nlocalPrice = "10";');
  typeOnly('inference', 'Export let count initialized to 5. Use inference and omit a type annotation.',
    'export let count: unknown = 5;',
    'import { count } from "./solution";\nlet next = count;\nconst result: number = count;\n' +
    'next = 6;\n// @ts-expect-error A number count rejects text\nnext = "six";');
  typeOnly('arrays', 'Export a number array named values. The checker tries pushing a number and a string.',
    'export const values: unknown[] = [];',
    'import { values } from "./solution";\nvalues.push(4);\nconst result: number[] = values;\n' +
    '// @ts-expect-error The array rejects a string\nvalues.push("four");');
  typeOnly('tuples', 'Export a type called Score for a string name followed by a numeric score.',
    'export type Score = unknown;',
    'import type { Score } from "./solution";\nconst correct: Score = ["Ada", 9];\n' +
    '// @ts-expect-error The tuple rejects swapped positions\nconst swapped: Score = [9, "Ada"];\n' +
    '// @ts-expect-error The tuple requires both positions\nconst short: Score = ["Ada"];');
  typeOnly('enums', 'Export enum Status with Draft and Published. Export label(status) accepting only enum members and returning text.',
    'export enum Status { Draft, Published }\nexport function label(status: unknown) { return ""; }',
    'import { Status, label } from "./solution";\nconst draft: string = label(Status.Draft);\n' +
    'const published: string = label(Status.Published);\n// @ts-expect-error Unrelated strings are invalid\nlabel("archived");\n' +
    '// @ts-expect-error An unrelated number is invalid\nlabel(400);');
  typeOnly('aliases-interfaces', 'Export Book with a string title and numeric pages. Export first and second typed as Book.',
    'export type Book = unknown;\nexport const first: Book = { title: "Atlas", pages: 10 };\nexport const second: Book = { title: "Guide", pages: 20 };',
    'import { first, second, type Book } from "./solution";\nconst a: Book = first;\nconst b: Book = second;\n' +
    'const pages: number = a.pages + b.pages;\n// @ts-expect-error A book needs pages\nconst missing: Book = { title: "Atlas" };');
  typeOnly('classes', 'Export a Counter class with a private value and a public increment method.',
    'export class Counter { value = 0; increment() { this.value += 1; } }',
    'import { Counter } from "./solution";\nconst counter = new Counter();\ncounter.increment();\n' +
    '// @ts-expect-error Access to value from outside the class is private\ncounter.value;');
  typeOnly('utility-types', 'Export Settings with a theme string and alerts boolean. Derive and export EditableSettings with both fields optional.',
    'export type Settings = { theme: string; alerts: boolean };\nexport type EditableSettings = Settings;',
    'import type { EditableSettings } from "./solution";\nconst blank: EditableSettings = {};\nconst theme: EditableSettings = { theme: "light" };\n' +
    'const alerts: EditableSettings = { alerts: false };\n// @ts-expect-error Alerts must be boolean\nconst invalid: EditableSettings = { alerts: "off" };');
  typeOnly('keyof', 'Export readBook(book, key). Infer the result type from a valid key on Book, which contains title and pages.',
    'type Book = { title: string; pages: number };\nexport function readBook(book: Book, key: string): unknown { return undefined; }',
    'import { readBook } from "./solution";\nconst book = { title: "Atlas", pages: 90 };\n' +
    'const title: string = readBook(book, "title");\nconst pages: number = readBook(book, "pages");\n' +
    '// @ts-expect-error An unknown key is rejected\nreadBook(book, "missing");\n' +
    '// @ts-expect-error Reading pages returns a number\nconst wrong: string = readBook(book, "pages");');
  typeOnly('discriminated-unions', 'Export Result for { ok: true, data: string } or { ok: false, message: string } and export describe(result) returning a string.',
    'export type Result = { ok: boolean; data?: string; message?: string };\nexport function describe(result: Result): string { return ""; }',
    'import { describe, type Result } from "./solution";\nconst a: string = describe({ ok: true, data: "Atlas" });\n' +
    'const b: string = describe({ ok: false, message: "Missing" });\n' +
    '// @ts-expect-error Success requires data\nconst invalid: Result = { ok: true, message: "Missing" };');
  typeOnly('template-literal-types', 'Export EventName that permits item-added and item-removed only.',
    'export type EventName = string;',
    'import type { EventName } from "./solution";\nconst a: EventName = "item-added";\nconst b: EventName = "item-removed";\n' +
    '// @ts-expect-error The prefix is fixed\nconst wrongPrefix: EventName = "user-added";\n' +
    '// @ts-expect-error The suffix is restricted\nconst wrongSuffix: EventName = "item-created";');
  typeOnly('conditional-types', 'Export ElementOf<T> to infer the element of an array. Resolve other inputs to never.',
    'export type ElementOf<T> = unknown;',
    'import type { ElementOf } from "./solution";\nconst a: ElementOf<string[]> = "Atlas";\nconst b: ElementOf<number[]> = 8;\n' +
    '// @ts-expect-error A string array yields string\nconst wrong: ElementOf<string[]> = 8;\n' +
    '// @ts-expect-error A non-array yields never\nconst notArray: ElementOf<number> = 8;');
  typeOnly('mapped-types', 'Export ImmutableSettings. Make every property of Settings readonly.',
    'type Settings = { theme: string; alerts: boolean };\nexport type ImmutableSettings = Settings;',
    'import type { ImmutableSettings } from "./solution";\nconst settings: ImmutableSettings = { theme: "dark", alerts: true };\n' +
    'const a: string = settings.theme;\nconst b: boolean = settings.alerts;\n' +
    '// @ts-expect-error The theme is readonly\nsettings.theme = "light";\n' +
    '// @ts-expect-error Alerts are readonly too\nsettings.alerts = false;');
  typeOnly('satisfies', 'Export themes with light: "#fff" and dark: "#000". Preserve those literals while checking Record<string, string>.',
    'export const themes: Record<string, string> = { light: "#fff", dark: "#000" };',
    'import { themes } from "./solution";\nconst light: "#fff" = themes.light;\nconst dark: "#000" = themes.dark;\n' +
    '// @ts-expect-error Light does not have the dark literal\nconst bad: "#000" = themes.light;');
  typeOnly('index-signatures', 'Export scores so string keys accept numeric values and reject text values.',
    'export const scores: Record<string, unknown> = {};',
    'import { scores } from "./solution";\nscores.Ada = 9;\nconst score: number = scores.Ada;\n' +
    '// @ts-expect-error A score cannot be a string\nscores.Lin = "ten";');
  typeOnly('declaration-files', 'Export a declaration for the library function double with a numeric argument and return type. Only the declaration is submitted.',
    'export declare function double(value: unknown): unknown;',
    'import { double } from "./solution";\nconst result: number = double(4);\n' +
    '// @ts-expect-error The library declaration must reject a string\ndouble("4");');
  typeOnly('react', 'Export Props for a component with a required numeric total. The checker probes the props type independently of rendering.',
    'export type Props = { total: unknown };',
    'import type { Props } from "./solution";\nconst valid: Props = { total: 15 };\n' +
    '// @ts-expect-error The total prop must be numeric\nconst invalid: Props = { total: "15" };\n' +
    '// @ts-expect-error The prop is required\nconst missing: Props = {};');
  typeOnly('node', 'Export a route helper named readId with a required string id in its input object. Return a string.',
    'export function readId(input: object): string { return ""; }',
    'import { readId } from "./solution";\nconst value: string = readId({ id: "b7" });\n' +
    '// @ts-expect-error A route input needs an id\nreadId({});\n' +
    '// @ts-expect-error The id is a string\nreadId({ id: 7 });');
  typeOnly('ref-types', 'Export Ready as a readonly tuple with exact status "ready" followed by a number.',
    'export type Ready = [string, number];',
    'import type { Ready } from "./solution";\nconst state: Ready = ["ready", 2];\n' +
    '// @ts-expect-error Only the ready literal is accepted\nconst other: Ready = ["waiting", 2];\n' +
    '// @ts-expect-error Tuple items are readonly\nstate[1] = 3;');
  typeOnly('ref-utility', 'Export BookSummary using the id and title of Book. Pages must be excluded.',
    'type Book = { id: string; title: string; pages: number };\nexport type BookSummary = Book;',
    'import type { BookSummary } from "./solution";\nconst valid: BookSummary = { id: "b7", title: "Atlas" };\n' +
    '// @ts-expect-error Pages are outside the summary\nvalid.pages;\n' +
    '// @ts-expect-error Title is required\nconst missing: BookSummary = { id: "b7" };');

  return assessments;
})();
