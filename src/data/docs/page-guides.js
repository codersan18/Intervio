// Page ID, explanation, assignment, check, optional example (use ~ for a newline), optional walkthrough.
(() => {
  function pages(track, prefix, source) {
    const docs = window.DOCS[track].flatMap(section => section.pages);
    for (const line of source.trim().split('\n')) {
      const [id, intro, task, outcome, sample, note, extra] = line.split('¦').map(value => value.trim());
      const page = docs.find(page => page.id === prefix + id);
      if (!page || page.guide || extra !== undefined) throw new Error('Invalid page guide ' + track + '/' + id);
      const index = page.body.findIndex(part => part.run !== undefined);
      const example = sample ? CODE(sample.replaceAll('~', '\n'), 'text')
        : page.body[index] || page.body.find(part => part.code !== undefined);
      const exampleIndex = page.body.indexOf(example);
      const context = exampleIndex > 0 ? page.body.slice(0, exampleIndex).reverse().find(part => typeof part === 'string') : '';
      const paragraphs = context ? [...context.matchAll(/<p>([\s\S]*?)<\/p>/g)] : [];
      const walkthrough = note || paragraphs.at(-1)?.[1].replace(/<[^>]+>/g, '').replace(
        /&(lt|gt|amp|quot|#39);/g, (_, entity) => ({lt:'<',gt:'>',amp:'&',quot:'"','#39':"'"})[entity],
      ).replace(/\s+/g, ' ').trim();
      page.guide = { intro, example, walkthrough, task, outcome };
    }
  }

  pages('javascript', '', String.raw`
home¦JavaScript runs instructions in the browser and on servers.¦Print your name and the sum of 4 and 7 on separate lines.¦The second line is 11.
where-to¦A script tag tells the browser where to find JavaScript.¦Link main.js with defer and have it set an h1’s text.¦The heading exists when the script runs.
output¦Console output helps you see values during a run.¦Log a price, a quantity, and their product with labels.¦For 4 and 3, the product is 12.
statements¦A statement performs one step in a program.¦Start at 4, add 3, double the result, and log it.¦The final value is 14.
syntax¦An expression combines values to produce a result.¦Calculate the total for three tickets at 8 each plus a 2-unit fee.¦The total is 26.
comments¦A comment explains a decision to someone reading the code.¦Annotate a delivery fee and temporarily comment out one log.¦The fee still applies and the disabled message disappears.
variables¦A variable is a name for a value you want to reuse.¦Declare a ticket price with const and increase a seat count declared with let.¦The seat count changes while the price stays the same.
let¦A let binding belongs to the block where you declare it.¦Declare count = 2 outside a block and count = 5 inside. Log both in order.¦The logs show 5 and then 2.
const¦A const binding always points to the same value.¦Declare a constant array, append one item, then try assigning a fresh array to the binding.¦Appending works. Reassignment raises a TypeError.
operators¦Operators combine or compare values.¦Write an expression for free delivery when the total is at least 25 or the customer is a member.¦Total 20 passes for a member and fails otherwise.
arithmetic¦Arithmetic operators compute totals, differences and remainders.¦Find how many full groups of 4 fit in 17 and how many items remain.¦There are 4 full groups and 1 left over.¦¦The first log uses the old value of x. The later log shows x after it has increased.
assignment¦An update like += reads a value, adds to it and stores the result.¦Start a balance at 10, add 6, then subtract 4 with compound assignments.¦The balance ends at 12.¦¦Starting from 100, adding 50 gives 150. Multiplying that result by 2 gives 300.
data-types¦Numbers, strings and booleans represent different kinds of values.¦Make a number 7, text "7", and a boolean true. Print each typeof.¦You see number, string and boolean.
objects¦An object groups related values under named properties.¦Create a book object with a title and pages. Change pages from 100 to 120.¦Reading book.pages gives 120.
object-properties¦Use brackets when the property name comes from a variable.¦Use a variable holding "postal code" to look up that property in an object.¦You get the value stored under the name with a space.
object-methods¦A method is a function that belongs to an object.¦Add a fullName method to an object holding your first and last names.¦Calling the method returns both names with one space.
object-display¦Objects can be displayed as values, entries or JSON text.¦Display the keys and values of a two-property book first as entries and then as JSON.¦Both formats show the same two properties.
object-constructors¦A constructor initializes the values on each new object.¦Create two books with the same constructor and change the first book’s page count.¦The second book’s pages stay unchanged.
events¦An event handler reacts after an action such as a click.¦Make a button increment a visible counter each time you click.¦After three clicks the counter shows 3.
strings¦A string stores text, including spaces and punctuation.¦Create the text She said "hi". using a quoted string and print its length.¦The message includes both quote marks and has 14 characters.
string-methods¦String methods return new text without changing the original string.¦Trim and uppercase "  badge  " then print the original as well.¦The cleaned text is BADGE and the original still has spaces.¦¦The example trims the surrounding spaces first. The slices then read positions from the trimmed text.
string-search¦A search can tell you if text is present or where it starts.¦Find the first "cat" in "a cat sat" and search for "dog".¦indexOf returns 2 for cat and -1 for dog.¦¦The same word appears twice. indexOf finds the first occurrence and lastIndexOf finds the later one.
string-templates¦Template literals insert expressions into text using placeholders.¦Display "2 tickets cost 16" using variables and a multiplication in a template literal.¦Changing the price from 8 to 5 changes the total to 10.
numbers¦JavaScript numbers store fractional values with limited precision.¦Compare 0.1 + 0.2 with 0.3 using equality and then using a small tolerance.¦Exact comparison is false and tolerance comparison is true.
bigint¦BigInt represents integers beyond the safe range of Number.¦Add 1n to 9007199254740992n, then try adding the Number 1 instead.¦The exact sum ends in 993. Mixing the types in addition raises a TypeError.
number-methods¦Number methods format or parse digits for a specific purpose.¦Format 3.5 with two places using toFixed and print the result’s type.¦It prints 3.50 and the type is string.¦¦toFixed gives the number two decimal places as a string. The other calls show significant digits and locale formatting.
number-properties¦Number constants describe limits and special values.¦Check Number.MAX_SAFE_INTEGER and that value plus one with Number.isSafeInteger.¦The boundary passes and the next value fails.¦¦The example prints numerical boundaries, then compares nearby values using a small difference.
arrays¦An array stores items in order and starts at index zero.¦Make a three-item shopping list, change its second item, and print it.¦Only the item at index 1 changes.
array-methods¦Some array methods change the original array and others return a copy.¦Take the first two items with slice, then remove the first item from the original with shift.¦The slice keeps both copied items and the original gets shorter.¦¦push adds Mango to the end. pop returns that last item and removes it.
array-search¦Search methods answer different questions about an array.¦On [4, 9, 12], use find and findIndex to locate the first number above 8.¦The value is 9 and its index is 1.¦¦The first 9 is at index 1 and the last is at index 5. The missing 100 gives -1.
array-sort¦A comparator tells sort how to compare two values.¦Sort [10, 2, 1] both with the default order and a numeric comparator.¦The orders are [1,10,2] and [1,2,10].
array-iteration¦Map, filter and reduce transform, keep or combine array values.¦Keep the even numbers in [1, 2, 3, 4], double them, and add the results.¦The intermediate array is [4,8] and its sum is 12.
array-const¦A constant array can still have its contents edited.¦Append an item to a const array and then try assigning an empty array to it.¦Appending works. Reassignment fails.
dates¦A Date object represents a moment in time.¦Create a date from 2026-01-01T00:00:00Z and display it with toISOString.¦The result includes the year 2026 and the UTC suffix Z.
date-formats¦A timestamp with an offset identifies the same moment across machines.¦Convert 2026-02-01T09:30:00+02:00 to ISO format.¦The UTC time is 07:30, not 09:30.
date-methods¦Date getter and setter methods can read or update one portion of a date.¦Start at 2026-01-31 in UTC and add a day using UTC getters and setters.¦The result is February 1, 2026 UTC.
math¦Math supplies common operations such as rounding and finding a maximum.¦Round 7.6 down and up, then find the largest number in [4, 8, 3].¦The results are 7, 8 and 8.
random¦Math.random supplies a fraction from zero up to but excluding one.¦Write a function to roll a six-sided die. Run it 100 times and check every value.¦All results are integers from 1 through 6.
booleans¦Boolean values describe whether a condition is true or false.¦Compare Boolean(0), Boolean("0") and Boolean([]).¦The results are false, true and true.
comparisons¦Strict equality compares values without converting their types.¦Compare 5 and "5" using both equality operators.¦Loose equality is true and strict equality is false.¦¦5 and "5" compare equal with conversion. Strict equality sees two different types.
if-else¦If and else choose which block runs for an input.¦Return "pass" for scores at least 60 and "try again" for lower scores. Test 59 and 60.¦Only 60 passes.
switch¦Switch matches an input to named cases.¦Map "open" to Start, "closed" to Finish, and unknown values to Review.¦An unrecognized status shows Review.
loop-for¦A for loop works when you know how many steps you need.¦Use a for loop to add every number from 1 through 5.¦The total is 15.
loop-for-in¦For in visits an object’s enumerable property names.¦List the keys of { name: "Ada", team: "Ops" } then look up each value.¦You see name and team, plus Ada and Ops.
loop-for-of¦For of visits values from an iterable in order.¦Use for of to build initials from ["Ada", "Grace", "Lin"].¦The result is AGL.
loop-while¦A while loop keeps going while a test is true.¦Start at 3 and count down to 1, then stop.¦The loop prints 3, 2, 1 exactly once each.
break¦Break exits a loop. Continue skips to its next iteration.¦Walk [2, -1, 4, 0, 6], skip negatives and stop at zero.¦Only 2 and 4 are processed.
iterables¦An iterable supplies values one at a time to a loop.¦Loop over the string "sun" and over a Set containing sun and moon.¦The string gives three characters. The Set gives two complete words.
sets¦A Set keeps each distinct value once.¦Combine ["a","b","a"] and ["b","c"] into one collection without repeats.¦The result has a, b and c once each.
maps¦A Map stores key-value pairs and allows keys other than strings.¦Store separate values for number 1 and string "1". Remove the string key.¦Only the numeric entry remains.
typeof¦Typeof returns a short label describing a value’s type.¦Print typeof for null, an array and a function, then use Array.isArray for the array.¦The labels are object, object and function. Array.isArray returns true.¦¦The outputs show that Number and BigInt have different labels and that null has the historical label object.
type-conversion¦Explicit conversion helps you choose what a value should mean.¦Convert " 12 " to a number, then check whether "12px" converts to a valid number.¦The first result is 12. Number.isNaN shows the second is invalid.¦¦Number strips spaces around "42" and converts it to 42. The text "abc" produces NaN.
destructuring¦Destructuring names selected pieces of an array or object directly.¦Extract title and use a default pages value of 0 from a book that has only a title.¦You get the original title and 0 pages.
bitwise¦Bitwise operations compare or combine individual bits in integers.¦Use OR to combine flags 1 and 4, then test flag 2 with AND.¦The combined value is 5 and flag 2 is absent.
regexp¦A regular expression describes a pattern to match in text.¦Match a code consisting of two uppercase letters followed by two digits.¦AB12 passes. A12 and ab12 fail.
precedence¦Operator precedence decides which part of an expression runs first.¦Compare 2 + 3 * 4 with (2 + 3) * 4.¦The results are 14 and 20.
errors¦Throw signals a problem and catch lets you handle it.¦Try to parse malformed JSON and show a friendly message in catch.¦The error message appears and later statements can still run.
scope¦Scope determines where a name is available.¦Declare an outer label and an inner label in a function. Print one from each scope.¦Each print uses the label visible in its own scope.
hoisting¦Function declarations can be called before the line where they are written.¦Call a declared function early, then try the same with a const arrow function.¦The declared function works and the early const read fails.
strict-mode¦Strict mode makes accidental mistakes raise errors sooner.¦In a strict script, assign to an undeclared name inside try and catch the error.¦The assignment raises a ReferenceError.
this¦For an ordinary method, this comes from the object used to call it.¦Detach a counter method and use bind to reconnect it to its original counter.¦The bound method reads the original counter’s value.
arrow-functions¦An arrow function uses this from the scope around it.¦Use an arrow callback inside a method to read this.label for each item.¦Each callback reads the label from the same object.
modules¦A module exposes selected names for other files to import.¦Export a sum function from math.js and import it in a module entry file.¦The entry file prints 7 for sum(3, 4).
json¦JSON is a text format that programs can exchange.¦Serialize a settings object and parse it back. Read its enabled property.¦The parsed value still has the same boolean property.
debugging¦A debugger lets you stop execution and inspect current values.¦Pause before an incorrect total and inspect price, quantity and the current subtotal.¦You can identify which value first differs from the intended calculation.
style-guide¦Consistent names and indentation make code easier to read.¦Rename x and y in a price calculation to explain their roles. Format the if block.¦A reader can identify price and quantity without tracing their assignments.
best-practices¦A small function is easier to test when its inputs and output are explicit.¦Refactor a total that reads a global price into a function that takes price as an argument.¦Different inputs produce totals without changing global state.¦¦The function reads named input fields, supplies defaults and raises an error when a required name is missing.
mistakes¦Comparisons and assignments use similar symbols with different jobs.¦Fix a condition that accidentally assigns status before testing it.¦Checking a status leaves the original value unchanged.¦¦The condition assigns 10 to x. Because 10 is truthy, the body runs and x stays changed.
performance¦Measure what changes the work a program does before optimizing it.¦Move an invariant calculation outside a loop and count how many times it runs.¦One calculation replaces one per item and the results match.¦¦The benchmark compares repeated lookups on an array and a Set. Measure on the same input to compare them.
reserved-words¦Some words are part of JavaScript’s syntax and cannot name variables.¦Replace class and return in two declaration names with meaningful alternatives.¦The declarations parse and their values can be printed.
versions¦JavaScript editions added features at different times.¦Use the page’s timeline to place let, async/await and optional chaining in order.¦let arrived before async/await, which arrived before optional chaining.
function-definitions¦JavaScript can define functions through a declaration or an expression.¦Define a doubling function both ways and call both with 6.¦Both calls return 12.¦¦A declaration, a function expression, and an arrow function can all be assigned a callable name.
function-parameters¦A default fills in a missing argument. Rest collects extra arguments.¦Write a function with a default label and a rest list of scores. Call it without scores and with two.¦The rest list has length zero in one case and two in the other.
function-invocation¦Calling a function runs its body with the supplied arguments.¦Pass a named formatter to map instead of calling it while building the array.¦The formatter runs once for each element.
call-apply-bind¦Call and apply run a function now. Bind creates a new callable function.¦Use apply with an array of two arguments, then bind the same receiver for a later call.¦Both calls read the chosen receiver, using the supplied arguments.¦¦Each form supplies a receiver. call takes argument values individually and apply takes them in an array.
closures¦A closure keeps access to variables from where it was created.¦Make two independent counters from one factory. Increment the first twice and the second once.¦Their final counts are 2 and 1.
classes¦A class describes how related objects are initialized and behave.¦Make a Rectangle class with an area method. Create rectangles of 3 by 4 and 2 by 5.¦Their areas are 12 and 10.
class-inheritance¦A subclass can reuse a parent method and specialize another.¦Make an ElectricBike subclass that keeps the base name and adds a range label.¦Both inherited and new behavior can be called on the subclass instance.
class-static¦A static method belongs to the class, while private fields belong to instances.¦Add a static create method that returns an instance with an initialized private field.¦The instance exposes the value through a method, while direct private access is rejected.
callbacks¦A callback is a function you pass for other code to call.¦Write an applyTwice helper and pass in a function that adds 3. Start with 1.¦The result is 7.
asynchronous¦Asynchronous work lets other instructions run while a result is pending.¦Log start, schedule a timer that logs later, and log end. Predict the order.¦Start and end appear before later.
promises¦A promise represents an eventual value or error.¦Use Promise.allSettled with one resolved value and one rejected value. Read their statuses.¦The results are fulfilled then rejected, in input order.
async-await¦Await pauses only the current async function while a promise settles.¦Await a successful promise in try, then replace it with a rejection and handle it in catch.¦The first run shows the value. The second shows the handled error.
dom-intro¦The DOM represents HTML as objects that JavaScript can read and update.¦In a small HTML page, find the h1 and replace its text after parsing.¦The heading displays your replacement without reloading.
dom-methods¦Selectors let you find a specific element or a group.¦Create three list items, mark two with a class, and query for that class.¦querySelectorAll reports two matching items.¦¦getElementById looks for a single ID. querySelector looks for the first matching element and querySelectorAll returns all matches.
dom-html¦textContent places a value in a page as plain text.¦Set an element’s textContent to the literal string <strong>Hi</strong>.¦The browser shows the angle brackets as text.¦¦The code creates a list item, sets its plain text and appends the new node to the list.
dom-css¦A CSS class can change presentation without replacing content.¦Toggle an accent class on a paragraph from a button. Put the color rule in CSS.¦Two clicks add and then remove the accent.
dom-events¦An event can bubble from its target to an ancestor.¦Listen on a list, click a nested list item and report the target and currentTarget.¦The target is the item and currentTarget is the list.
dom-forms¦FormData collects named controls and their submitted values.¦Build a form with a named email input. Prevent navigation on submit and print the field value.¦Submitting captures the typed email under its name.
dom-navigation¦Parent, child and sibling links let you move around the DOM.¦Add two list items and select the second starting from the first.¦nextElementSibling gets the second item even if whitespace sits between them.
dom-animations¦requestAnimationFrame schedules a visual update before the next frame.¦Move a box from 0 to 100 pixels using elapsed time, then stop scheduling frames.¦The box stops at 100 pixels.
bom-window¦The browser exposes information about the viewport and its environment through window.¦Show innerWidth in a test page and refresh the text when the window resizes.¦The displayed width follows the viewport.
bom-location¦Location describes the current URL, including its fragment.¦Give a test page two section links using fragments and display location.hash after each click.¦The fragment changes to match the chosen section.¦¦The example reads page from the query string and defaults to 1 when the parameter is absent.
bom-popups¦Browser dialogs can request immediate input on a page.¦Use confirm on a local demo button and display its result on the page.¦Accept gives true and cancel gives false.¦¦Confirm returns a boolean. Prompt returns entered text or null when canceled. Use harmless demo actions in your own practice page.
bom-timing¦A timer returns a handle you can use to cancel pending work.¦Set a timer to show a message. Add a cancel button before it fires.¦Cancel stops the message and a fresh timer can still run.
bom-cookies¦Cookies store small named values with browser-defined scope.¦On a scratch site, set a non-sensitive preference cookie and then expire it.¦It appears in document.cookie, then disappears after expiry.
web-storage¦Web Storage saves strings under named keys in the browser.¦Save a color preference to localStorage, reload your own test page, then remove just that key.¦The value survives reload and disappears when removed.
fetch-api¦A request can finish with an HTTP error status even when the promise resolves.¦Using a mocked response, handle status 200 and 404 separately before reading JSON.¦The success path reads data and the 404 path shows a message.
web-workers¦A worker runs JavaScript separately from the main page and exchanges messages.¦Send the number 4 to a worker that returns its square through postMessage.¦The page receives 16 and remains interactive.
web-apis-more¦Browser APIs provide features that ordinary JavaScript alone cannot supply.¦Observe a demo element with IntersectionObserver and scroll it into view.¦The callback reports when the element becomes visible.¦¦Intl.NumberFormat turns the same numeric value into text using the requested locale and display style.
ref-string¦String methods can find, extract or clean pieces of text.¦Trim "  room-42  " and extract everything after the hyphen.¦The final string is "42".¦"  room-42  ".trim() gives "room-42"~"room-42".slice(5) gives "42"¦Trim removes the outside spaces. In the cleaned string, the first digit starts at index 5.
ref-array¦Choose an array method based on whether you need a copy, a change or a search.¦Use slice to copy the first two values of [4, 6, 8] and prove the original stays the same.¦The copy is [4,6] and the original still has three values.¦[4, 6, 8].slice(0, 2) produces [4, 6]¦The end index is excluded. Slice copies indexes 0 and 1 while leaving the input array intact.
ref-object¦Object helpers let you inspect properties without writing a manual loop.¦Convert a book object with two properties into key-value pairs using Object.entries.¦You get one pair for each own enumerable property.¦¦The example encodes characters in a URL parameter and separately shows a structured copy of nested data.
  `);

  pages('python', 'py-', String.raw`
home¦Python reads like a set of instructions you can run one at a time.¦Print your name and the result of 6 multiplied by 7.¦The calculation prints 42.
intro¦Python can automate small repetitive tasks as well as build applications.¦Write a short script that adds up three recorded trip distances.¦For 2, 3 and 5 the total is 10.
get-started¦A script file lets you rerun several Python statements together.¦Save a file called hello.py that prints your name and run it twice.¦Both runs show the same line.
syntax¦Indentation tells Python which lines belong in a block.¦Write an if block with two indented print calls and a third print outside it.¦With a false condition only the outside line runs.
output¦Print displays values so you can see what your program produced.¦Print "Ada" and 12 separated by a colon using sep.¦The output is Ada:12.
comments¦Comments leave explanations for readers of the program.¦Explain why a fee is added and temporarily comment out a debug print.¦The amount stays the same while the debug message disappears.
variables¦A Python name can refer to a value and later refer to a new value.¦Store a balance of 9 and update it twice by adding 3.¦The balance ends at 15.
data-types¦Python gives each value a type that controls what operations make sense.¦Use type to inspect 8, 8.0, "8" and True.¦The types are int, float, str and bool.¦¦The loop prints the type of each value. Integers, strings and collections report different names.
numbers¦Use // for whole quotients and % for remainders.¦Split 125 seconds into whole minutes and leftover seconds.¦You get 2 minutes and 5 seconds.
casting¦Converting a value changes how a later operation uses it.¦Convert "8" and "2" to integers before adding, then add the original strings.¦The outputs are 10 and "82".
strings¦Strings contain text and can be sliced by position.¦Extract "Sun" from "Sunrise" using a slice.¦The result is "Sun" and the original remains "Sunrise".
string-methods¦String methods return changed text while leaving the source alone.¦Clean "  Ada@Example.COM  " with strip and lower.¦The result is ada@example.com.¦¦The example strips surrounding spaces then displays different capitalizations of the same text.
string-format¦An f-string puts values and formatted numbers into text.¦Show a price of 7.5 with exactly two decimal places and a USD label.¦The displayed price is 7.50 USD.
booleans¦A condition can use the truth value of an empty or nonempty collection.¦Compare bool([]), bool([0]) and bool("").¦The results are False, True and False.
operators¦Operators compute values and combine tests.¦Check whether age is between 13 and 19 inclusive with a chained comparison.¦13 and 19 pass. 12 and 20 fail.¦¦With x equal to 7, division yields 3.5 while floor division yields 3 and the remainder is 1.
if-else¦A condition selects one branch to run.¦Print "ready" when an order has at least 3 items and "waiting" otherwise.¦2 prints waiting and 3 prints ready.
match¦Match tests a value against patterns in order.¦Match the command "play", "pause" or any unknown command.¦An unknown command reaches the wildcard case.
while¦A while loop stops when its condition becomes false.¦Count down from 3 and stop before zero.¦The program prints 3, 2, 1 in order.
functions¦A function turns inputs into a result that callers can reuse.¦Write rectangle_area(width, height) and use its return value for 3 by 4.¦The returned value is 12.
lambda¦A lambda is a short expression used as a function.¦Sort [("A", 3), ("B", 1)] by each tuple’s second value using a lambda.¦B comes before A.
scope¦Names defined inside a function usually stay local to that function.¦Keep an outer count at 10 and create a local count of 2 inside a function. Print both.¦The local print is 2 and the outer print is 10.
modules¦A module groups code into a file so another file can reuse it.¦Put a double function in helpers.py and import it from a separate script.¦The separate script prints 14 for double(7).
lists¦A list holds ordered, editable values.¦Build a list of three bookings and replace the item at index 1.¦The list still has three entries and only the middle one changes.
list-methods¦Sorting can create a new list or change the list you already have.¦Use sorted on [9, 2, 5], then use sort on the original.¦sorted leaves the original order intact. sort changes it to [2,5,9].
comprehensions¦A comprehension builds a list by describing which values to keep and transform.¦Square just the even numbers from 1 through 6.¦The resulting list is [4,16,36].
tuples¦A tuple groups values in a fixed sequence.¦Make a point from 3 and 7, then unpack it into x and y.¦x is 3 and y is 7.
sets¦A set keeps distinct items and supports overlap checks.¦Find which names are in both {"Ada","Lin"} and {"Lin","Bo"}.¦The intersection contains only Lin.
dicts¦A dictionary looks up a value from a key.¦Store book counts and use get to return 0 for an unknown title.¦Known titles keep their counts and the missing title returns 0.
collections¦The collections module offers ready-made containers for common tasks.¦Use Counter to count ["red","blue","red"]. Read both counts.¦Red has 2 and blue has 1.¦¦Counter tallies each character in the sample word and keeps the totals available by key.
iterators¦An iterator remembers where it is and supplies one item per next call.¦Make an iterator over [5, 9] and call next three times using a default on the third.¦The calls produce 5, 9 and the default.
generators¦Yield lets a function pause and produce another value later.¦Write a generator that yields the first three multiples of 4 and consume only the first two.¦The two values are 4 and 8.
try-except¦A try block can handle a predictable failure and continue.¦Convert "12" and "none" to integers, handling ValueError for the second.¦The first prints 12 and the second prints a friendly message.
custom-exceptions¦A custom exception gives a specific name to a failure in your program.¦Add InvalidQuantity for negative quantities and catch it at the call site.¦A positive quantity succeeds and a negative one raises InvalidQuantity.
classes¦A class groups state and the operations that act on it.¦Build a Counter class and create two objects with different start values. Increment one.¦Only the incremented object changes.
inheritance¦A child class can reuse a parent’s behavior and replace part of it.¦Make an ElectricBike subclass that keeps Bike’s name method and adds a range.¦It exposes both the inherited name and the new range.
dunder¦Special methods define how an object behaves in standard operations.¦Give a Playlist a __len__ method that returns the song count.¦len on a playlist with two songs returns 2.
properties¦A property lets attribute access use logic defined in a method.¦Add a read-only area property to a rectangle with width 3 and height 4.¦Reading area gives 12 without calling it.
dataclasses¦A dataclass can generate an initializer and useful comparison behavior.¦Make two Point objects with the same x and y, then compare them.¦The equal values make the objects compare equal.
enums¦An enum gives stable names to a fixed set of choices.¦Create a Status enum with QUEUED and DONE, then test a value against DONE.¦Only the DONE member passes.
abc-protocols¦An interface description lets different objects work with the same caller.¦Give both a text reporter and a console reporter a report method, then use either from one function.¦Both work without changing the calling function.
decorators¦A decorator wraps a callable to add behavior around a call.¦Wrap a doubling function so each call logs its argument but still returns the double.¦Calling it with 4 logs 4 and returns 8.
context-managers¦A with block can set up a resource and clean up automatically.¦Open a scratch file with with and check its closed property after leaving the block.¦The file is closed even if the block raises an exception.
type-hints¦Type hints record what values a function is designed to accept and return.¦Annotate a function that takes a list of integers and returns an integer sum.¦Its signature communicates list[int] input and int output.
functools-itertools¦Iterator helpers compose steps without making unnecessary intermediate lists.¦Use itertools.islice to take three items from itertools.count(5).¦The three values are 5, 6 and 7.¦¦The examples combine, filter and accumulate items without writing every loop by hand.
async¦Async functions can wait without blocking other tasks in the event loop.¦Run two asyncio.sleep tasks together with gather and return a separate label from each.¦Both labels appear in the same order as the gather arguments.
concurrency¦Threads can overlap waiting work. Processes can run CPU work independently.¦Choose one for waiting on local I/O and one for CPU-heavy image processing. Explain your choices.¦I/O waiting suits threads. CPU-bound pure-Python work often suits processes.
files¦Opening a file through a context manager handles cleanup for you.¦Write two lines to a scratch file, then read them as UTF-8 in another with block.¦Both lines return in their original order.
json¦JSON turns structured values into text suitable for files or messages.¦Dump a dictionary containing enabled=True and load it back.¦The round trip restores the key and the boolean True.
datetime¦Date objects support calendar arithmetic such as adding days.¦Add two days to February 28, 2024 using timedelta.¦The result is March 1, 2024.
math-random¦A seeded random generator makes example sequences repeatable.¦Create two Random objects with seed 7 and draw three integers from each.¦Both objects produce the same three values in order.
regex¦A regular expression describes a pattern in text.¦Use re.fullmatch to accept two digits followed by one capital letter.¦42A matches. 4A and 42a fail.
csv-logging¦The csv module handles quoted fields without manual splitting.¦Read two CSV rows, including a quoted description containing a comma. Log the count of data rows.¦The quoted description stays in one field and the count is 2.
input¦Input reads text, which you can convert before doing arithmetic.¦Read a quantity, convert it to int and multiply it by 5.¦Entering 3 produces 15.
pip-venv¦A virtual environment keeps one project’s dependencies separate.¦Create a virtual environment in a scratch directory and print sys.executable using its Python.¦The executable path points into that environment.
testing¦A test records the result you expect for a chosen input.¦Test a total function with zero items and with three items at 4 each.¦The expected totals are 0 and 12, and both assertions pass.
best-practices¦Consistent names and indentation help readers follow the program.¦Rename a variable x that stores a file count and rewrite a hard-to-read if block.¦The variable name describes the count and the block uses four-space indentation.¦¦The two lists provide parallel names and scores. Pairing them makes the relationship explicit.
mistakes¦A mutable default can be shared across calls to the same function.¦Fix a function that accumulates items in a default list. Call it twice with no list supplied.¦The second call starts with a fresh list.¦¦The repeated inner list is shared across rows, so changing one cell affects each row. Separate rows avoid that sharing.
performance¦Measure a change on the same inputs before claiming it saves time.¦Compare repeated membership checks in a list and a set built from the same integer values.¦The answers agree for hits and misses. Report the measured times separately.¦¦The example uses timeit to compare operations over the same input size.
versions¦Check your Python version before relying on syntax added in a recent release.¦Print your version and find which Python release introduced match in the page’s timeline.¦Pattern matching requires Python 3.10 or newer.¦¦sys.version_info reports the running version before the example selects a matching case.
ref-builtins¦Built-in functions handle common tasks without an import.¦Pair two names with two scores using zip, then total the scores using sum.¦You get two name-score pairs and the right total.¦¦Each built-in acts on supplied values. divmod(17, 5) returns the quotient 3 and remainder 2.
ref-methods¦Container methods differ in whether they read, add or remove values.¦Use list.append, dict.get and set.add on one example container each.¦The list grows, a missing dictionary key uses its default, and the set keeps unique values.
ref-exceptions¦The exception type tells you what kind of error occurred.¦Trigger ValueError with int("x") and KeyError with a missing dictionary key. Catch them separately.¦Each error reaches the matching except block.
  `);

  pages('dsa', 'dsa-doc-', String.raw`
complexity¦Complexity describes how work grows as input grows.¦Count visits in one loop and in two nested loops for n = 4 and n = 8.¦Counts go from 4 to 8 and from 16 to 64.
arrays¦Indexing finds an array item by its position.¦Reverse [1,2,3,4] by swapping outer items and moving inward.¦The array becomes [4,3,2,1].
linked-lists¦Each linked-list node points to the next one.¦Insert B between A and C without replacing either existing node.¦Walking from A gives A, B, C.
stack-queue¦A stack serves the newest item. A queue serves the oldest.¦Push A and B onto a stack and enqueue them in a queue. Remove one from each.¦The stack returns B and the queue returns A.
hash-tables¦A map can record a value alongside each distinct key.¦Count each letter in "banana" using a map.¦b has 1, a has 3 and n has 2.
heaps¦A min-heap makes the smallest remaining item easy to find.¦Insert priorities 4, 2 and 3 into a min-heap, then remove all three.¦They come out 2, 3, 4.
binary-search¦A lower bound finds the first possible position in sorted input.¦Find the first index at least 4 in [2,4,4,7], then search for 8.¦The answers are 1 and 4.
sorting¦A stable sort keeps tied items in their original relative order.¦Sort A:2, B:1, C:2 by number and keep ties stable.¦The result is B, A, C.
two-pointers¦Two positions can narrow down a search without testing every pair.¦Use opposite ends of [1,3,5,8] to find a pair totaling 8.¦The matching values are 3 and 5.
sliding-window¦A moving window reuses work from the previous group of items.¦Find the largest sum of two adjacent values in [2,5,1,6].¦The maximum is 7.
intervals¦Sorting by start helps you see which intervals overlap.¦Merge [5,7], [1,3] and [2,4].¦You get [1,4] and [5,7].
tree-dfs¦A depth-first traversal follows a branch before visiting its siblings.¦Write preorder for a root A with left B, right C, and B’s child D.¦The order is A, B, D, C.
bst¦Smaller and larger values go to different sides of a search-tree node.¦Search for 7 from root 5 in a tree with children 3 and 8, and 8’s left child 7.¦Visit 5, then 8, then 7.
trie¦A trie shares the same path for words with the same prefix.¦Insert "car", "cart" and "cat". Find the words under "car".¦The prefix finds car and cart.
graph-bfs¦Breadth-first search visits the nearest vertices first.¦Find the shortest distance from A to D with edges A–B, A–C, B–D and C–D.¦D is two edges away.
topological¦A dependency order puts each prerequisite before what needs it.¦Order tasks with A before C and B before C. Give another valid order.¦A,B,C and B,A,C both satisfy the dependencies.
dijkstra¦A weighted path cost adds edge weights rather than just counting hops.¦Find the cheapest A-to-C path when A–C costs 9, A–B costs 2 and B–C costs 3.¦A–B–C costs 5.
backtracking¦Backtracking tries a choice, explores it, and then undoes it.¦List all length-two selections without reuse from A, B and C.¦There are six ordered results.
memoization¦A cache saves solutions to subproblems that repeat.¦Trace Fibonacci(5) with a cache and list the distinct inputs whose answers are stored.¦With base cases stored, the distinct inputs are 0 through 5.
dynamic-programming¦A table lets larger answers reuse smaller results.¦Count ways to climb four stairs using one- or two-step moves.¦There are five ways.
greedy¦A greedy algorithm makes the best permitted local choice at each step.¦Pick the most nonoverlapping meetings from [1,3), [2,4), [3,5), choosing earliest finishes.¦Choose the first and third meetings.
union-find¦Disjoint sets keep track of which items are connected.¦Join A with B and C with D. Then join B and C and check A versus D.¦A and D are connected only after the last join.
monotonic-stack¦A monotonic stack keeps pending items in a useful sorted order.¦Find the next greater value to the right for [2,1,3].¦The answers are 3, 3 and no greater value.
  `);

  pages('html', 'html-', String.raw`
start¦HTML names the parts of a web document.¦Make a page titled My Garden with one heading and one paragraph.¦The tab shows the title and the body shows both elements.
elements¦Elements wrap content and can carry extra information in attributes.¦Put a strong element inside a paragraph. Close both elements in the right order.¦Only the selected words have strong emphasis.
attributes¦A boolean attribute is enabled by its presence.¦Place disabled on one button and omit it on another. Then try disabled="false".¦Only the button without the attribute is enabled.
landmarks¦Landmark elements give a page a navigable structure.¦Build a page with header, nav, main and footer, then inspect its landmarks.¦The main content has one main landmark.
text¦Headings show structure and paragraphs hold ordinary prose.¦Use one h1 and two h2 headings for an article. Put an emphasized word in a paragraph.¦The outline has one main title and two same-level sections.
meta¦Metadata describes the document rather than adding visible page content.¦Create a distinct title and add a viewport declaration to the head.¦The title appears in the tab and a narrow browser viewport is respected.
links¦Links navigate, while buttons trigger actions.¦Add a link that jumps to a section with id details and a separate button labeled Save.¦Clicking the link jumps to the section and Save remains a button.
lists¦A list describes a sequence or a collection of related items.¦Mark up a recipe’s steps and its ingredients in two lists.¦Steps have numbers. Ingredients use bullets.
tables¦Table headers tell readers how to interpret the cells beneath them.¦Build a price table with a caption, column headings Item and Price, and two rows.¦Each column has a matching header and the caption names the table.
images¦Alt text communicates the purpose of an image when it cannot be seen.¦Add an informative diagram with concise alt text and add a separate decorative image with empty alt.¦The diagram has a useful description and the decoration is skipped.
responsive-images¦Picture and srcset let a browser choose an image suitable for its screen.¦Set up a small alternative source and an img fallback. Resize and inspect the requested image.¦A matching source is chosen and the img still supplies fallback content and alt text.
video¦Captions make spoken video content available as text.¦Embed a local practice clip with controls and add an English captions track.¦The player exposes controls and English is selectable in captions.
form-submission¦A form sends the values of its named fields.¦Create a GET search form with an input named q. Enter tea and submit.¦The URL query includes q=tea.
input-types¦Input types describe which data a field expects.¦Add an email field and a numeric keyboard hint for a postal code.¦Invalid email fails validation and the postal field can retain leading zeros.
choice-controls¦Radios share one choice per group. Checkboxes allow independent choices.¦Make a two-option radio group and two topping checkboxes.¦You can select one radio and both toppings.
validation¦Built-in checks can stop submission when required fields are invalid.¦Add a required email field, then try blank, "abc", and a valid email.¦Only the valid email passes.
file-uploads¦A file form needs multipart encoding to include file data.¦Write a local example form with a named file field, POST and multipart encoding.¦The form names the selected file field and uses multipart/form-data.
keyboard¦Keyboard users need a logical focus order and a way past repetitive links.¦Add a skip link to main and test the page using only Tab and Enter.¦The first link can move focus to main.
accessible-names¦An accessible name tells assistive technology what a control does.¦Give an icon-only close button a meaningful accessible name. Inspect it in the accessibility pane.¦The button is announced as Close.
details¦Details displays optional content that readers can expand.¦Make an FAQ with a question in summary and an answer inside details.¦Enter on the summary opens the answer and a second press closes it.
dialog¦A modal dialog focuses attention on an action until it closes.¦Open a native dialog from a button using showModal and close it with Escape.¦It opens as a modal and Escape closes it.
script-loading¦Script loading options affect when code can run against the page.¦Use defer on a script that changes a heading. Explain when it can find the heading.¦The script runs after HTML parsing.
dom¦Browsers build a DOM tree and can repair some malformed markup.¦In a scratch page, leave out a closing paragraph tag before a heading. Compare source and Elements.¦The DOM shows the heading outside the paragraph.
  `);

  pages('css', 'css-', String.raw`
start¦A stylesheet assigns presentation rules to HTML elements.¦Style one heading with an external stylesheet and change its color once.¦The heading reflects the CSS when you reload.
selectors¦Selectors describe which elements a CSS rule should match.¦Style only direct li children of a menu containing a nested list.¦The top-level items match and nested items do not.
pseudos¦A pseudo-class matches a state. A pseudo-element styles part of an element.¦Add a hover color to a button and a decorative prefix with ::before.¦The prefix stays visible and color changes on hover.
specificity¦Specificity helps decide which selector wins when rules compete.¦Apply a class rule and an ID rule to the same element within one layer.¦With equal origin and importance, the ID rule wins.
layers¦Cascade layers set an order among groups of styles.¦Declare base and theme layers and give both a normal color rule for the same class.¦The rule in the later layer wins.
inheritance¦Some styles pass from a parent to its children.¦Set a parent color and a custom property, then use the property for a child border.¦The child inherits the color and reads the property for its own border.
box-model¦A box has content, padding and borders. Box sizing decides what width includes.¦Set width 100px, padding 10px and a 2px border. Compare both box-sizing values.¦The painted widths are 124px and 100px.
display-flow¦Display decides how an element fits around nearby content.¦Compare two sized inline-block badges with two block badges.¦Inline-block badges can fit in one line. Blocks stack.
positioning¦Positioning can anchor an element to a nearby container.¦Place a badge in the top-right corner of a relative card using absolute positioning.¦The badge stays at the card corner when the card moves.
overflow¦Overflow controls what happens when content does not fit a box.¦Give a long list a max-height and overflow-y auto.¦The list scrolls inside its box once it exceeds the height.
stacking¦A stacking context limits where its children can appear.¦Make two overlapping positioned cards and give each a stacking order. Raise one child’s z-index.¦The child still stays inside its parent’s stacking order.
logical¦Logical properties follow the writing direction of the content.¦Apply margin-inline-start and switch a container between ltr and rtl.¦The margin moves to the start edge for each direction.
flex-sizing¦Flex items can grow from a starting basis into available space.¦Put two items with zero basis and grow values 1 and 2 in a 300px container with no gap.¦They take 100px and 200px if no other constraints apply.
grid¦Grid divides space into rows and columns.¦Build two columns of 1fr and 2fr in a 300px container with no gap.¦The columns are 100px and 200px.
grid-auto¦Auto-fit and minmax let a grid choose how many columns fit.¦Set a minimum card width of 180px and resize the grid.¦Cards wrap into fewer columns when space shrinks.
media-queries¦A media query applies rules when a viewport condition matches.¦Make cards stack by default and display two columns from 600px.¦At 599px they stack. At 600px the two-column rule applies.
container-queries¦A container query responds to a component’s available space.¦Put two copies of a card in narrow and wide containers. Apply two columns only to the wide container.¦The cards can use different layouts at the same viewport width.
units¦clamp picks a preferred value within minimum and maximum limits.¦Set a heading to clamp(16px, 4vw, 32px) and inspect it at 300px and 1000px.¦It uses 16px and 32px at those widths.
type¦Readable text needs an appropriate line height and line length.¦Constrain an article to about 65ch and give paragraphs a line height of 1.6.¦On a wide screen the text lines stop growing at the cap.
media-fit¦Object-fit chooses how media fills a box with a different shape.¦Put a tall image in a wide frame and compare contain with cover.¦Contain shows the whole image. Cover fills the frame and may crop.
motion¦Motion settings can remove movement for people who request it.¦Add a hover transition and disable the transition under prefers-reduced-motion.¦The state still changes with reduced motion enabled, without the transition.
focus¦A focus indicator helps people see where keyboard input will go.¦Give a link a clear focus-visible outline and navigate to it with Tab.¦The keyboard-focused link has a visible outline.
debugging¦Computed styles show the rules that actually affect an element.¦Inspect a card with two competing padding rules. Disable the winner in DevTools.¦The computed padding changes to the other applicable value.
  `);

  pages('typescript', 'ts-', String.raw`
home¦TypeScript checks the shapes of values before you run your JavaScript.¦Write a function that doubles a number. Call it with 4 and then with "4" in a type checker.¦The number is accepted and the string call is flagged.
intro¦A type annotation tells the checker what values an input should accept.¦Give a greeting parameter the string type and try passing a boolean.¦A string works. The boolean raises a type diagnostic.
get-started¦The compiler checks .ts files and can produce JavaScript.¦Compile a scratch file that logs a typed number, then run the emitted JavaScript.¦The output shows the value and the emitted file has no type annotation.¦¦The commands install the compiler, generate its configuration and compile the project.
simple-types¦Basic types describe strings, numbers and true-or-false values.¦Declare a price, a name and an inStock flag with matching types. Assign text to price.¦Only the last assignment is rejected.
inference¦TypeScript can learn a variable’s type from its initial value.¦Declare let count = 5 without an annotation and try assigning "six".¦The inferred type is number, so the new assignment is rejected.
special-types¦Unknown lets you accept a value while requiring checks before using it.¦Accept unknown input and call trim only after checking that it is a string.¦The checker accepts trim inside the string branch.¦¦The any value allows an unchecked property access that produces undefined. An unknown value needs a check before access.
arrays¦An array type describes what each member of the list can be.¦Build a number array and try pushing both 4 and "four".¦4 is accepted and the text is rejected.
tuples¦A tuple gives each position its own type.¦Define a tuple for a name followed by a score, then try swapping the entries.¦["Ada", 9] works and [9, "Ada"] is rejected.
object-types¦An object type names required and optional fields.¦Require title and allow subtitle to be omitted. Try passing an empty object.¦A title alone works. An empty object fails.
enums¦An enum gives names to a fixed collection of values.¦Define Draft and Published states and accept them in a label function.¦Both enum members work and a random string is rejected.
aliases-interfaces¦Type aliases and interfaces let you reuse a named shape.¦Define a Book shape with title and pages, then give two objects that shape.¦Removing pages from either object triggers a diagnostic.
null¦An optional value may be missing, so check before using it.¦Display an optional nickname using a fallback, then try it with an empty string.¦Missing uses the fallback. An explicit empty string can stay empty.
casting¦A type assertion changes the checker’s view of a value.¦Assert unknown as a string and pass a number at runtime. Explain the risk.¦The assertion leaves the number unchanged at runtime.
functions¦A function signature describes its parameters and return value.¦Write a function with a required name and an optional title. Return a string in both cases.¦Both calls type-check and return a string.
classes¦A class type describes the instance and its members.¦Make a Counter with a private value and a public increment method. Try accessing value directly.¦The method is callable and direct private access is rejected.
generics¦A type parameter lets one function preserve types from several kinds of input.¦Write first<T> for a readonly array and call it with numbers and then strings.¦The two return types reflect their input elements and possible undefined.
utility-types¦Utility types produce new shapes from an existing type.¦Derive editable settings where every field is optional using Partial.¦An update containing just one valid property is accepted.
keyof¦Keyof gives the allowed property names of a type.¦Use keyof and indexed access to write a typed property reader for Book.¦Known keys work and "missing" is rejected.¦¦The example derives the Settings type from defaults and uses its property names for keys.
narrowing¦A check lets the compiler use a more specific type in a branch.¦Accept a string or number and use toUpperCase only for strings.¦Both inputs are handled and the method call type-checks.
type-guards¦A type guard tells the checker what successful validation proves.¦Filter unknown values using an isString predicate.¦The result is typed as string[] and contains only strings.
discriminated-unions¦A shared tag tells you which member of a union you have.¦Model success with data and failure with message. Read the right field in each branch.¦The tag narrows each branch to the correct shape.
template-literal-types¦Template literal types describe strings with a fixed pattern.¦Accept event names formed from "item-" followed by "added" or "removed".¦item-added works and user-added is rejected.
conditional-types¦A conditional type chooses a result by inspecting another type.¦Use infer to extract an array element type, then try string[] and number[].¦The inferred element types are string and number.
mapped-types¦A mapped type changes a set of properties using one rule.¦Make every property of a settings type readonly. Try changing one property.¦The checker blocks reassignment.
satisfies¦Satisfies checks a shape while keeping useful literal types.¦Check a theme table against Record<string,string> and preserve literal values with as const.¦Invalid values are flagged and valid values retain their literal types.
overloads¦Overloads describe distinct calling patterns for the same function.¦Make trimOrRound return a string for text and a number for a number.¦Each call has the right return type without a cast.
index-signatures¦An index signature describes a collection with flexible property names.¦Use Record<string, number> for scores and try assigning a string to one score.¦Numeric values are accepted and strings rejected.
async¦An async function wraps a returned value in a Promise.¦Annotate an async total function as Promise<number> and print the awaited value.¦Await gives a number and calling without await gives a promise.
errors¦A caught value may be unknown until you inspect it.¦Catch a thrown value and show its message only after an instanceof Error check.¦Both an Error and a thrown string can be handled safely.
modules¦Exports mark which names other modules can use.¦Export a type and a factory from one file. Import the type with import type.¦The factory works at runtime and the type import is erased.
declaration-files¦A .d.ts file describes an API for the compiler.¦Declare the signature of a double function from a JavaScript library. Try a string argument.¦The checker uses the declaration and rejects the string.
config¦tsconfig.json tells the checker how to compile a project.¦Set strict to true and run tsc --noEmit on a function with an untyped parameter.¦Strict checking reports the implicit any.
strict¦Strict checking catches uncertain values before runtime.¦Try reading the length of a possibly undefined string, then add a guard.¦The error disappears after the guard.
decorators¦A decorator adds behavior around a class or member.¦Add a logging decorator to a scratch method without changing its returned value.¦The call logs once and still returns the original result.
react¦TypeScript can describe the props a React component accepts.¦Require a numeric total prop and try rendering the component with a string.¦The numeric prop works and the string is flagged.
node¦Node applications can use TypeScript to describe the data passed to a handler.¦Give a route helper an input shape with a required id. Check a call with no id.¦The missing id is flagged before the helper runs.
migrating¦Migration can begin with checking existing JavaScript before renaming files.¦Enable checking for one JavaScript file and add a JSDoc type for an input.¦A wrong argument is reported while the file still runs as JavaScript.
best-practices¦Clear boundary types help people know what valid input looks like.¦Replace an any input with unknown and guard its required field.¦The code reads the field only after checking it.¦¦As const preserves the keys and values of one plan table. Other types derive from that table.
mistakes¦An assertion is a promise to the checker, not a validation step.¦Replace a risky cast of parsed JSON with a shape check and test a missing field.¦Invalid data is handled before the field is used.¦¦The value is initially unknown. A guard can check for a usable method before the code tries to call it.
versions¦A project’s installed compiler determines which type syntax works.¦Check the project compiler with npx tsc --version and locate satisfies in the timeline.¦Record your compiler version and compare it with TypeScript 4.9.¦¦The example filters out nullish entries and lets newer TypeScript versions infer the narrowed array type.
ref-types¦Type syntax can describe combinations, collections and fixed values.¦Write a type for a read-only tuple of an exact status "ready" and a number.¦["ready", 2] fits the shape and ["waiting", 2] does not.¦type Ready = readonly ["ready", number]~const job: Ready = ["ready", 2]¦The first tuple slot is the exact string ready. The second slot accepts a number and both slots are read-only.
ref-utility¦Utility types let you select or modify fields without rewriting a shape.¦Use Pick to keep only id and title from a Book type that also has pages.¦The derived type requires id and title but does not require pages.¦¦ConstructorParameters extracts the inputs used to create a Point so the tuple does not need to be repeated.
  `);

  pages('react', 'react-', String.raw`
home¦React builds screens from reusable components.¦Make an App that displays a heading and one reusable greeting. Render the greeting twice.¦One heading appears above two greetings.
intro¦A component returns a description of what should appear on screen.¦Make a Greeting component return a paragraph with your name. Use it in App.¦The paragraph displays your name in the preview.
get-started¦A React app needs a root where its first component is rendered.¦Change the text returned by App in the starter and run it again.¦The preview displays your replacement text.
jsx¦JSX lets you put expressions inside a markup-like layout.¦Use curly braces to display 3 times 4 inside a paragraph.¦The preview displays 12.
components¦Components give separate parts of a screen their own function.¦Split a small screen into Header and BookList components and use both from App.¦Both parts render in the order used by App.
children¦Children let a parent supply content to a reusable wrapper.¦Make a Panel wrapper and pass a paragraph to one panel and a list to another.¦Both panels share the wrapper and display their own contents.
events¦A handler runs when the user interacts with an element.¦Pass a click handler that changes a visible message. Click twice.¦The initial render does not call the handler. The first click changes the message.
conditional¦A condition can select which JSX is rendered.¦Show a message for an empty list and render the list when it contains a book.¦Each state shows only its matching view.
lists¦Stable keys let React associate rendered items with their data.¦Render three books using their IDs as keys, then reorder the array.¦The displayed order changes and each book keeps its identity.
forms¦A controlled input takes its current value from React state.¦Build a name input and preview its state in a paragraph. Add a reset button.¦Typing updates both places and reset clears both.
styling¦A component can choose classes or styles from its current values.¦Render the same badge with active true and false, using a different class for each.¦Only the active badge uses the active style.¦¦The component defines shared styles once, then uses state to decide which styles to apply.
hooks-intro¦Hooks provide shared ways to use state and other features in a component.¦Declare a state hook at the top of a component and display its value only when a flag is true.¦Toggling the flag leaves the hook order unchanged.
usestate¦State stores a value for the current component and its later renders.¦Build a counter with an Add twice button using two functional updates.¦One click changes the count from 0 to 2.
useeffect¦An effect can set up a connection and clean it up when the component changes.¦Start a timer from an effect and clear it when a parent hides the component.¦The timer stops after the component is removed.
useref¦A ref keeps a value across renders without scheduling another render.¦Use a ref to focus a text input when a button is clicked.¦The input receives focus without adding a state variable.
usecontext¦Context makes a value available to components below a provider.¦Provide a theme and read it from two nested components. Toggle the theme.¦Both readers show the new value.
usereducer¦A reducer decides how an action changes state.¦Handle add and reset actions for a score reducer. Dispatch add twice and then reset.¦The value reaches 2 and returns to 0.
usememo¦Memo can reuse a calculated value while its inputs stay the same.¦Memoize a filtered list and use a separate state toggle that does not affect the filter.¦The unrelated toggle leaves the calculated result unchanged.
usecallback¦UseCallback can preserve a function reference across renders.¦Pass a memoized callback to a memoized child, then change unrelated parent state.¦Where props stay equal, the callback identity stays the same.
custom-hooks¦A custom hook packages stateful logic for components to reuse.¦Extract a toggle hook and use it for two independent panels.¦Toggling one panel does not change the other.
more-hooks¦UseId can connect a label to an input with an instance-specific ID.¦Render two field components using useId for their label and input IDs.¦Each label focuses its own field and IDs differ.¦¦The Field component uses a generated ID to associate its label and input, even when there are multiple fields.
transitions¦A transition marks work that can update after urgent input.¦Keep a search input responsive while changing a large filtered result list in a transition.¦Typing reflects immediately and the list catches up.
usesyncexternalstore¦UseSyncExternalStore reads a snapshot from a store that can notify React.¦Connect two labels to the same small counter store and increment it.¦Both labels show the updated count.
actions¦An action can return the result of submitting data to a form.¦Add validation to a demo action that rejects a blank name and accepts a filled one.¦Blank input shows an error and valid input shows confirmation.
useformstatus¦A form’s pending status can drive feedback inside that form.¦Change a submit button to show Saving while a simulated action is pending.¦The pending label appears during the delay and disappears afterward.
useoptimistic¦An optimistic update shows what you expect a pending action to do.¦Add a pending item to a demo list before a simulated server confirms it.¦The item appears immediately and later shows its confirmed state.
use¦React use can read an existing promise inside Suspense.¦Render a cached promise that resolves to a different name and change the fallback message.¦The fallback shows first and the resolved name replaces it.
19-changes¦React 19 lets a function component receive a ref as a prop.¦Pass a parent ref to a child text field and use it to focus the field.¦The parent’s button focuses the child input.¦¦The text input receives ref as a prop, so the parent can reference the DOM input.
lifting-state¦Shared state belongs in an ancestor that can pass it to each reader.¦Make two temperature displays share one value stored in their parent.¦Changing the source updates both displays.
controlled-uncontrolled¦Controlled and uncontrolled inputs store their current value in different places.¦Start an uncontrolled field with defaultValue and a controlled field with state. Reset the controlled one.¦The reset changes the controlled field explicitly.
composition-patterns¦Composition lets a parent fill named parts of a reusable layout.¦Create a layout with header and footer props and give two screens different footers.¦Both use the same layout with their own footer content.¦¦The pieces share state through context so they can coordinate while still being composed separately.
error-boundaries¦An error boundary can display fallback UI when a child fails during render.¦In the demo, trigger the counter’s planned failure and read the fallback text.¦The broken subtree switches to fallback and the rest of the page stays usable.
portals¦A portal renders content at a different DOM location while keeping it in the React tree.¦Render a notice into a separate portal host and inspect its DOM parent.¦The notice appears under the portal host.
suspense-lazy¦Suspense displays a fallback while a lazy component loads.¦Change the fallback for a lazy panel and run with the demo delay.¦The fallback is visible before the panel appears.
memo¦Memo can skip some renders when a component receives equal props.¦Wrap a child displaying a fixed label with memo and update unrelated parent state.¦The displayed label stays correct. Inspect the child render count in the example.
strict-mode¦Strict Mode helps reveal effects that do not clean up their work.¦In development, log an effect’s setup and cleanup and compare with the same component outside Strict Mode.¦The development checks exercise an extra setup and cleanup cycle.
data-fetching¦A data view needs a way to represent waiting, success and failure.¦Use the mock loader to show pending, success, and an error for a missing record.¦Each outcome displays a distinct message.
router¦A router chooses screen content from the URL.¦Add an About route and a link from Home. Test both paths.¦Each path displays the expected page.
state-management¦Local state suits local concerns. Shared state needs a visible owner.¦Move the selected book ID to the closest ancestor shared by two readers.¦Both readers agree on the selection.¦¦A reducer handles state updates and context provides the shared state to components that need it.
typescript¦Typed props describe the data a component expects from its parent.¦Require a numeric count and a text label. Try a text count in your type checker.¦The numeric input works and the text count is flagged.
testing¦A component test can exercise what a person sees after an action.¦Test a toggle button by clicking it and checking the new label.¦The test asserts the visible state after the click.
server-components¦A Server Component can read server data before an interactive component uses it.¦Plan a book list loaded on the server and a favorite button handled on the client.¦Only the interactive button needs client state.
rendering¦Rendering calculates desired UI. Committing applies the changes to the page.¦Update a count and inspect which text changes in the rendered screen.¦The visible count reflects the latest state.
performance¦Measure which components are expensive before adding optimization.¦Profile typing in a filter and compare the work before and after narrowing the rendered list.¦Record the measured difference and confirm the same matching results.¦¦The example counts component renders so you can see the effect of updating state.
best-practices¦Derived values can often be calculated from existing props or state.¦Replace a separately stored total with a calculation from quantity and price.¦Changing either input updates the displayed total.¦¦The example keeps product data separate and calculates what to show from the current inputs.
mistakes¦React state updates work best when you replace changed arrays and objects.¦Replace a push into a state array with a new array containing the appended value.¦The list displays the addition and the old array remains unchanged.¦¦The example illustrates how extra effect-driven updates can cause redundant work that a direct render calculation avoids.
versions¦React APIs vary by version, so check what your project uses.¦Find the React version in package.json and check the release that introduced Actions.¦Actions are a React 19 feature.¦¦The preview reads the version exported by the copy of React that is actually running.
ref-hooks¦Choose a hook according to whether you need state, effects or a retained reference.¦Match a counter, timer setup, and input focus to useState, useEffect and useRef.¦The three choices match in that order.¦¦The reference example collects hooks in one place so you can compare their intended uses.
ref-apis¦React APIs include tools for rendering, composing and deferring parts of the UI.¦Choose Fragment for grouping sibling items and Suspense for a loading fallback.¦The first adds no wrapper element and the second displays fallback content.
  `);

  pages('angular', 'ng-', String.raw`
home¦Angular apps are built from components and templates.¦Change the root component’s heading and add a paragraph.¦Both appear in the preview.
intro¦An Angular component combines data with the template that displays it.¦Declare a title property and display it in a heading.¦Changing the property changes the heading.
get-started¦A local development server builds and serves your app while you edit it.¦Start a practice app, change visible text, and save the file.¦The browser shows the new text after the rebuild.
project-structure¦The project separates application code, configuration and public assets.¦Locate the bootstrapping file, a component template and a public image.¦Identify each path and explain what it holds.
components¦A selector lets one component render another component.¦Make a reusable badge and place it twice in the root template.¦Two badges appear.
property-binding¦A property binding passes a current value from code to a DOM property.¦Bind a button’s disabled property to a saving flag. Try both flag values.¦The button disables only when saving is true.
event-binding¦Template event bindings call code in response to user actions.¦Bind a click to increment a counter and display it.¦Three clicks show 3.
two-way-binding¦Two-way binding keeps a form field and its backing value in step.¦Link a text input to a name and display the name below it.¦Typing changes both displays.
if¦An @if block displays content only when its condition is true.¦Render a message for zero results and a list otherwise.¦Each input shows the matching branch.
for¦An @for block renders repeated items and tracks their identities.¦Render three books using their IDs as track keys and reorder them.¦The books display in the new order with stable keys.
switch¦An @switch selects one of several template branches.¦Display labels for queued, done and an unknown state.¦The unknown state reaches the default branch.
let-refs¦@let gives a template expression a local name.¦Store quantity times price in @let and display the same result twice.¦Both places show the same total when quantity changes.
class-style¦Class and style bindings change presentation from component state.¦Bind an active class to a toggle and click it twice.¦The class appears and then disappears.
pipes¦A pipe formats a value before the template displays it.¦Show one number with a decimal pipe and change the display precision.¦The display changes while the stored number stays the same.
custom-pipe¦A custom pipe gives a reusable name to a display transformation.¦Make a pipe that turns a number of minutes into a label ending in "min".¦Passing 5 displays 5 min.
styles¦Component styles can be scoped to a single component.¦Color a heading in one component and add the same heading to a sibling.¦Only the styled component’s heading changes.
signals¦A signal holds a value and tells readers when the value changes.¦Store a counter in a signal and update it from a button.¦The template displays 1 after the first click.
computed¦A computed signal derives a value from other signals.¦Compute a total from price and quantity, then change quantity from 2 to 3.¦At price 5 the total changes from 10 to 15.
effect¦An effect can react to changes in signals it reads.¦Log a preference when its signal changes, then update that preference.¦The effect logs the new preference.
linked-signal¦A linked signal allows edits but can reset as its source changes.¦Pick a shipping option, then replace the available options with a new list.¦The selection resets to a valid option from the new list.
resource¦A resource tracks asynchronous work based on reactive inputs.¦Use the demo loader with two IDs and switch between them.¦The resource shows loading and then the data for the latest ID.
signals-rxjs¦A signal can expose the latest value from an observable to a template.¦Convert a small observable sequence to a signal and display its value.¦The template reflects the latest emission.
inputs¦An input passes data from a parent to a child component.¦Render the same user card twice with different names.¦Each card displays its own name.
outputs¦An output lets a child notify the parent about an event.¦Emit the selected book ID from a child and show it in the parent.¦The parent displays the ID from the clicked child.
model-inputs¦A model input lets a parent and child share a changing value.¦Bind a parent quantity to a child model and increment from the child.¦Both displays show the updated quantity.
content-projection¦Projection places parent-supplied content into a child’s layout.¦Make a panel with an ng-content slot and supply different text to two panels.¦Each panel displays the content passed to it.
queries¦A view query lets a component reference a matching element or child.¦Find a field using viewChild and focus it with a button.¦Clicking the button focuses the queried field.
lifecycle¦Lifecycle hooks run at particular points in a component’s life.¦Log setup and destruction in a child, then toggle it from a parent.¦Hiding the child runs its destruction hook.
host¦Host bindings apply state to the element that hosts a component.¦Use a host class that follows an active flag. Toggle the flag.¦The class changes on the host element itself.
directives¦An attribute directive adds behavior to an element.¦Apply a highlighting directive to one paragraph and leave a second without it.¦Only the first paragraph receives the effect.
templates¦A template fragment can describe markup that is instantiated later.¦Create a named template for a badge and render it twice with different context.¦The two badges use the same markup and display different values.
dynamic-components¦Dynamic rendering chooses which component to create at runtime.¦Switch between two detail components based on the selected item type.¦Changing the type shows the matching component.
services¦A service holds logic that several components can use.¦Move a tax calculation into a service and call it from two components.¦Both callers use the same calculation.
di¦Dependency injection supplies an object a component needs.¦Inject a greeting service into a component and replace it with a fake in a test.¦The component displays the fake service’s greeting in the test.
di-hierarchy¦A closer provider can override one from a broader injector.¦Provide one label globally and a different label in a child’s providers.¦The child gets its local value and siblings get the global value.
forms¦Angular offers several ways to manage form values and validation.¦Choose a form style for a one-field contact form and for a dynamic multi-field form. Explain both choices.¦The first can use template-driven forms. The dynamic form benefits from explicit reactive controls.¦One email field → template-driven form~A changing list of addresses → reactive form¦The email example has little form logic. A changing address list benefits from controls declared in code.
template-forms¦Template-driven controls get their form behavior through template directives.¦Add a required named field and display an error after leaving it blank.¦The error appears after interaction and clears on valid input.
reactive-forms¦Reactive forms declare controls and validators in component code.¦Create a required FormControl and disable submission while it is invalid.¦An empty value disables submission.
validators¦A validator returns an error description or null.¦Write a control validator that rejects quantities below 1. Test 0 and 1.¦0 has a validation error and 1 is valid.
signal-forms¦Signal forms connect a model signal to fields and validation.¦Bind a name field and require a nonempty value. Try blank and filled values.¦Validation follows the model value.
router¦The router chooses the component associated with a URL.¦Add routes for home and about and navigate between them with links.¦The outlet displays the component for the current path.
route-params¦A route parameter carries a value embedded in the URL.¦Read the id for visits to /books/3 and /books/7.¦The two views show IDs 3 and 7.
guards¦A route guard can decide whether navigation should proceed.¦Use a fake signed-in flag in a practice guard and test both values.¦The signed-in case opens the protected view. The other case redirects.
lazy-loading¦A lazy route loads its feature when someone visits it.¦Configure a reports route with loadComponent and inspect when its bundle downloads.¦The reports bundle is requested when that route loads.
httpclient¦HttpClient represents a request as an observable.¦Use a mock response for a list and render its item count after subscribing.¦The count matches the mock payload.
httpresource¦An HTTP resource reloads as its reactive request input changes.¦Change a demo query signal and display loading and the new result.¦The UI moves from loading to the updated response.
interceptors¦An interceptor applies shared behavior before or after HTTP requests.¦Add a non-sensitive demo header and inspect it in a mock HTTP test.¦The request reaching the mock includes the header.
rxjs¦An observable can emit multiple values over time.¦Subscribe to a short sequence and collect the values in order.¦The collected list matches the emitted sequence.
rxjs-operators¦Operators can transform a stream before subscribers see it.¦Filter numbers above 2 and double those that remain in a stream of 1, 3 and 4.¦The stream emits 6 and 8.
async-pipe¦The async pipe reads the latest stream value in a template.¦Replace a manual subscription with the async pipe and emit a new value.¦The displayed value updates without a manual subscription.
change-detection¦Change detection updates rendered bindings when their inputs change.¦Pass a new object to an OnPush child and display one field from it.¦The field reflects the new object.
defer¦A deferrable block can postpone loading part of a page.¦Add a placeholder to a deferred widget and choose an interaction trigger.¦The placeholder appears first and interacting reveals the widget.
performance¦Measure the work Angular performs before deciding what to optimize.¦Give a rendered list stable track IDs and try changing only one item.¦The updated item changes and other rows keep their identities.
ssr¦Server rendering produces initial HTML before JavaScript finishes loading.¦Compare a server-rendered route’s source with its hydrated view.¦The source includes initial content and hydration makes it interactive.
testing¦An Angular test can interact with a component and inspect the result.¦Test that a button increments a displayed count.¦After a click the test sees 1 instead of 0.
animations¦A transition communicates a visible state change over time.¦Toggle an expanded panel and test it with reduced motion enabled.¦The panel reaches the same final state in both modes.
security¦Render untrusted text as text and keep authorization on the server.¦Display the literal string <b>hello</b> through interpolation in a scratch component.¦The angle brackets are visible and the word is not rendered as markup.
i18n¦Internationalization marks messages so they can be translated.¦Mark a welcome message for translation and extract the messages.¦The extraction includes the welcome message.
modules¦NgModules group declarations and imports in older Angular applications.¦Trace which module declares a legacy component and which one imports it.¦The declaring module owns the component and exports it if another module needs it.
state-management¦Put state where the components that use it can share it clearly.¦Share a selected item between a list and a detail view via a common state owner.¦Selecting another item updates the detail view.
best-practices¦Keep each Angular component focused on a task learners can describe.¦Move repeated calculation logic from two components to a service.¦Both components call one implementation.¦Before: two components duplicate price × quantity~After: one shared service calculates the total¦A service gives both components one calculation to call, so later changes need one edit.
versions¦The framework version controls which APIs are available.¦Check your project version with ng version and locate the version’s template syntax in the page.¦Record the installed version and choose a supported syntax.¦ng version → inspect the Angular and CLI lines¦The Angular line reports the framework version. The Angular CLI line reports the version of the command-line tool.
vs¦Frameworks organize the same UI concerns in different ways.¦Compare one form built with Angular and one with React. List where each stores the field value.¦Both versions have a clear source of truth and update the UI on changes.¦Angular: form control → template binding~React: component state → controlled input¦Both designs have a source of truth. The framework changes how the field connects to it.
references¦Use references to find the signature and purpose of an API.¦Look up signal, Router and FormControl and match each to state, navigation or forms.¦Signal maps to state, Router to navigation, and FormControl to forms.¦signal(0) stores a reactive value~Router.navigate changes route~new FormControl('') stores a form field¦Each line addresses one problem: reactive state, changing pages or storing form input.
  `);

  pages('nextjs', 'nextjs-doc-', String.raw`
start¦The app directory maps folders and special files to pages.¦Add a page under app/books and open /books in development.¦The URL displays your book heading.
layouts¦A layout wraps nested pages with shared UI.¦Add a header to a books layout and visit two child pages.¦The shared header appears on both.
dynamic¦A dynamic segment captures a piece of a URL as a parameter.¦Add /books/[id] and show the requested ID, then handle an unknown ID.¦A known ID displays and an unknown one shows the not-found page.
groups¦A route group organizes files without adding a URL segment.¦Move an about page under a (marketing) folder and try its original path.¦The URL stays /about.
navigation¦Link joins pages while letting the router handle navigation.¦Link from a list page to two detail pages and use Back.¦Each link opens its detail and Back returns to the list.
boundaries¦Loading and error files provide UI for pending or failed work.¦Add loading UI around a slow simulated read and an error UI for a test failure.¦Each condition displays its own boundary.
components¦Server Components can prepare data. Client Components handle browser interaction.¦Render a static list on the server and put a count button in a Client Component.¦The list renders and the button changes its count.
server-data¦A Server Component can read data directly while preparing a page.¦Read from a small server-side list and send only title fields to the view.¦The page shows titles without exposing internal fields.
streaming¦Independent reads can start together rather than waiting one after another.¦Start two simulated reads at once and give the slower section a fallback.¦The quicker section can display while the slower one is pending.
static-params¦Known parameters let Next.js prepare specific dynamic pages ahead of time.¦Return atlas and guide from generateStaticParams for a books route.¦The build lists the two known routes.
search¦A search parameter can store a filter in a shareable URL.¦Use a genre query parameter to filter a local catalog and copy the URL.¦Opening the copied URL restores the chosen filter.
metadata¦Metadata describes a page title and other preview details.¦Set a distinct title and description for a books page, then inspect the head.¦The head contains the page’s own title and description.
fetch-cache¦A cache policy controls when data can be reused or must be fresh.¦Choose a policy for a public catalog and a request-specific cart.¦The catalog can reuse data. The cart should avoid shared cached responses.
cache-components¦Explicit caching is useful for stable work shared across requests.¦Identify a stable list and a user-specific value in a test app. Cache only the list.¦The shared result can be reused while user-specific data stays scoped.
revalidation¦Revalidation tells Next.js that previously cached data needs updating.¦After a demo book rename, invalidate the catalog and visit it again.¦The refreshed catalog shows the new title.
actions¦A Server Action handles form data on the server.¦Read a book title from FormData and reject an empty value.¦Blank input produces a validation error and valid input can be handled.
authorization¦Check permission close to where data is read or changed.¦Write a toy order lookup that returns data only when the viewer owns the order.¦The owner gets public order fields. Another viewer gets no order.
images¦Giving images dimensions lets the browser reserve their space early.¦Set width and height for a local cover image and inspect the surrounding layout before it loads.¦The page reserves space for the cover.
styles¦A CSS Module scopes a class to the component that imports it.¦Style two components using different modules that both define .card.¦The components keep their own card styles.
proxy¦A redirect tells the browser to visit a different location.¦Redirect a test /old-books path to /books and leave /about alone.¦Only the matching old path redirects.
environment¦Server-only settings should stay outside browser bundles.¦Put a fake secret in a server variable and a public theme label in a public variable.¦The page displays the theme and does not expose the fake secret.
testing¦Route tests assert the response a client should see.¦Test the status and JSON body of a local catalog handler.¦The test verifies status 200 and the expected book fields.
deployment¦A production build checks work that a development server may defer.¦Run your practice project’s production build, start it, and visit two pages.¦The build succeeds and both pages respond.
  `);

  pages('java', 'java-doc-', String.raw`
start¦The JDK provides tools to build and run Java programs.¦Create a Main class that prints a name and a sum. Run it with the JDK.¦The program prints both lines.
types¦Primitives hold simple values. References point to objects.¦Copy an int and a reference to an array. Change each copy.¦The original int stays the same and both references see the array change.
strings¦String equality compares text with equals.¦Compare two separately created strings with equal content using == and equals.¦equals is true and reference equality is false.
control¦Conditions choose what runs and loops repeat work.¦Loop through an array and add only values larger than 3. Test [2,4,5].¦The total is 9.
switch¦A switch expression chooses and returns a value.¦Map a status enum to labels with cases for QUEUED and DONE.¦Each member gives its matching label.
classes¦A class can protect state behind a constructor and methods.¦Build a Counter with a private count and a public increment method.¦Increment changes the count and callers read it through a method.
interfaces¦An interface describes behavior that multiple classes can offer.¦Pass two different implementations of a Shape interface to an area printer.¦Both objects work through the same interface type.
composition¦A class can use another object for part of its work.¦Give a report formatter an injected clock and substitute a fixed clock in a test.¦The formatted output uses the fixed time in the test.
records¦A record packages related values with generated accessors.¦Make a Book record and compare two instances with equal title and pages.¦They compare equal by value.
sealed¦Sealed types limit which classes can implement or extend them.¦Create a sealed Shape with two permitted implementations and try adding a third.¦The unlisted implementation fails compilation.
exceptions¦Try-with-resources closes a resource when its block ends.¦Read a scratch file in try-with-resources and handle a missing file.¦The successful read returns text and the missing file gets a clear error.
collections¦Lists keep order, sets keep unique elements and queues model waiting items.¦Put "A", "B", "A" into a list and a set, then dequeue from a separate FIFO queue.¦The list has three entries, the set has two, and the queue removes its first item.
maps¦A map retrieves a value quickly from a known key.¦Count apples and pears with merge in a Map. Use two apples and one pear.¦Apple maps to 2 and pear maps to 1.
equality¦Equal objects used as map keys need matching hash codes and stable fields.¦Create two equal immutable keys and look up a value using the second.¦The lookup finds the value stored with the first key.
generics¦Generic types let containers retain information about their elements.¦Read numbers from a source typed List<? extends Number> and total them.¦Integer and Double lists can both supply values.
streams¦A stream can filter, transform and combine collections.¦Filter [1,2,3,4] to even values, double them and sum the results.¦The sum is 12.
optional¦Optional can express a value that may be absent.¦Look up a missing nickname and use a fallback through orElse.¦The missing value displays the default and an existing value is kept.
values¦Decimal and time classes model values with rules specific to their domain.¦Add 0.10 and 0.20 using BigDecimal created from strings.¦The decimal result is 0.30.
executors¦An executor runs tasks and a Future lets you obtain their results.¦Submit two tasks that return 2 and 3, collect both values and close the executor.¦Both results are obtained and the executor shuts down.
futures¦CompletableFuture can combine asynchronous results.¦Combine two completed futures using thenCombine and add 4 and 6.¦The combined result is 10.
atomics¦Atomic updates make a shared read-modify-write operation indivisible.¦Have two workers each increment the same AtomicInteger 100 times. Wait for both.¦The final count is 200.
memory¦An object stays reachable while another live object keeps a reference to it.¦Draw how a long-lived list retains forgotten entries and propose a bound.¦Removing old entries or using a bounded cache limits retention.
testing¦Boundary tests exercise values where behavior changes.¦Test a predicate that accepts ages 18 and above using ages 17 and 18.¦17 is rejected and 18 is accepted.
  `);

  pages('spring-boot', 'spring-boot-doc-', String.raw`
start¦A Boot project bundles the pieces needed to start an application.¦Start a scratch web project and add a route that returns Ready.¦The local route responds with Ready.
wiring¦Spring supplies constructor dependencies from the beans it manages.¦Inject a greeting service into a controller through its constructor.¦The controller calls the injected service.
autoconfig¦Boot chooses some defaults based on what is available and configured.¦Compare startup with and without a practice web starter.¦Only the web application starts an embedded web server.
profiles¦Profiles pick settings for a named environment.¦Give dev and test different demo labels and run both profiles.¦Each launch reads its own label.
lifecycle¦Bean scope affects how long an object lives and who shares it.¦Compare two injections of a singleton bean with two provider requests for a prototype.¦The singleton is shared. Prototype requests give separate objects.
routes¦Controllers map HTTP requests to application behavior.¦Return 201 from a demo create route and 200 from its read route.¦Each route returns the status that matches its work.
validation¦Validation checks request data before action logic uses it.¦Add a required name to a practice request record and submit blank and valid names.¦Blank input receives a validation response and valid input reaches the action.
errors¦Exception advice can make errors consistent across controllers.¦Map a missing-book exception to a Problem Details response.¦A missing book returns 404 with a descriptive body.
pagination¦Pagination limits how much data a request returns.¦Read a catalog with page size 2 and request consecutive pages.¦Each page holds at most two rows and ordering stays stable.
security¦A filter chain decides which requests can access which routes.¦In a local test, allow a public status route and require a test user for a private route.¦The public route works anonymously and the private route requires authentication.
restclient¦RestClient wraps outgoing HTTP calls behind a clear API.¦Use a local mock service that returns a book and a controlled 404. Handle both responses.¦The client reads the book for 200 and handles 404 explicitly.
jdbc¦Query parameters keep values separate from SQL instructions.¦Look up a book containing an apostrophe in its title using a bound parameter.¦The full title matches without changing the query text.
jpa¦A repository provides methods for storing and finding entities.¦Save a book, obtain its generated ID and read it back.¦The loaded entity has the saved title.
transactions¦A transaction groups changes so they succeed or roll back together.¦In a test database, make two writes in one transaction and force a failure after the first.¦The first write is rolled back too.
migrations¦A migration records a database change in version order.¦Add a new migration for a nullable summary column in a practice database.¦The migration runs once and existing rows remain available.
constraints¦A database constraint rejects invalid data even when a caller skips validation.¦Add a unique ISBN constraint in a test database and insert the same ISBN twice.¦The second insert fails through the duplicate-key constraint.
caching¦A cache reuses a result for the same key until it is invalidated.¦Read a book twice, rename it, and invalidate that book’s cache key.¦The next read shows the new title.
unit¦A unit test checks a piece of logic with small controlled inputs.¦Test a shipping total with no items and one item.¦The tests cover both zero and normal totals without needing a server.
mvctest¦A controller slice checks HTTP behavior with a fake dependency.¦Mock a book service and assert the status and title of the response.¦The HTTP test verifies both while the database is outside the test.
integration¦A full application test exercises components together.¦Start the test server on a random port and request a known route.¦The request reaches the running app and returns the expected response.
health¦A health endpoint reports whether an app is running or ready for traffic.¦In a local app, inspect the health endpoint and identify a check that determines readiness.¦You can explain the status and its readiness dependency.
metrics¦A counter records how many times an event happened.¦Add a practice counter for successful imports and trigger two imports.¦The counter increases by two.
logging¦A correlation ID connects log entries from one request.¦Log two steps using the same demo request ID, then make a second request with another ID.¦Each request’s entries can be grouped by its own ID.
  `);

  pages('nodejs', 'node-', String.raw`
home¦Node.js runs JavaScript outside the browser.¦Create greet.js and run it with node to print Hello.¦The message appears in the terminal.
intro¦A Node process can do work such as reading files or handling local requests.¦Write a script that prints its Node version and current directory.¦Both values come from the running process.
get-started¦A project script can give a repeatable name to a command.¦Create a scratch package and add a start script for demo.js.¦npm start runs your demo file.
modules¦CommonJS exports values with module.exports and loads them with require.¦Export a double function and use it from a second file.¦The caller prints 14 for double(7).
esm¦ES modules use import and export to share named values.¦Export a label from one .mjs file and import it in another.¦The second file prints the exported label.
npm¦package.json records scripts and dependencies for a project.¦Add a test script that runs a local check file and try npm test.¦npm runs the named file and reports its exit status.
globals¦Node provides runtime values such as process and console.¦Print process.platform and show what typeof document returns in Node.¦The platform is a string and document is undefined.
event-loop¦Waiting work can finish later while synchronous code runs first.¦Log sync, then schedule a promise handler and a timer. Predict the sequence.¦The synchronous log appears first and the promise handler runs before the timer.
events¦An EventEmitter calls registered listeners for named events.¦Register on and once listeners, then emit the same event twice.¦The on listener runs twice and the once listener runs once.
fs¦The file system API lets a script read or write its own files.¦Write a short UTF-8 note in a scratch folder and read it back asynchronously.¦The text matches what you wrote.
fs-dirs¦Directory entries and file stats answer different questions about a path.¦List a scratch folder containing one file and one directory, then identify each type.¦The listing separates the file from its directory sibling.
buffer¦A Buffer holds bytes. The encoding determines how bytes become text.¦Encode "é" in UTF-8 and decode the result. Compare byte and character lengths.¦There are two bytes and one character.
process¦The process object exposes command-line arguments and environment settings.¦Run a practice script with a name argument and read it from argv.¦Passing Ada produces a greeting for Ada.
util¦Utilities can adapt common patterns, such as callback APIs returning promises.¦Promisify a toy error-first function and await it.¦Success resolves to its value and the error path rejects.
timers¦Timers schedule future work and return a handle for cancellation.¦Schedule one message, cancel a second, and await a small delay.¦Only the first timer’s message is printed.
crypto¦Node’s crypto API can verify that two messages produce the expected authentication tag.¦Sign a fixed demo message with HMAC using a test key, then verify the same message.¦Signing and verifying the identical message succeeds.
url¦URL helpers separate a path from query parameters and escape values correctly.¦Add the text "red shoes" to a local URL’s q parameter. Read it back using searchParams.¦The parsed value includes its original space.
assert¦Assertions make an expected value explicit during a test.¦Use assert.deepEqual on two equal arrays, then change one element.¦The first assertion passes and the second fails.
callbacks¦Error-first callbacks provide either an error or a result.¦Call a toy callback operation once with a valid input and once with an invalid input.¦The caller handles the error separately from the result.
promises¦An awaited promise provides a value or throws a rejection.¦Await a successful promise and catch a rejected promise in the same async function.¦Both paths print their own messages.
error-handling¦An error should become a clear result at the boundary that can handle it.¦In a scratch script, handle a missing file without hiding a successful read.¦The missing path gets a friendly error and the existing one shows its contents.¦¦AppError carries an HTTP status and a stable code along with the underlying error when there is one.
async-patterns¦Independent operations can run concurrently when their order does not matter.¦Run two fake reads with Promise.all and swap their delays.¦The results still follow input order.
http¦An HTTP handler reads a request and sends a response.¦In a localhost-only demo, return 200 on /health and 404 on other paths.¦The two requests show the matching statuses.
routing¦A router matches a method and path to a handler.¦Make a toy router with GET /books and POST /books. Test an unknown route.¦The two methods use different handlers and an unknown path returns 404.
express¦Express connects routes and middleware to an HTTP server.¦In a scratch Express app, return JSON from /hello and check the response.¦The response is JSON with the expected greeting.
express-middleware¦Middleware can inspect a request before passing it to a handler.¦Add middleware that records the method before calling next. Request a toy route.¦The method is logged before the route sends its response.
rest-api¦A REST endpoint gives resources recognizable URLs and response codes.¦Use a scratch in-memory catalog to implement GET /books/:id. Test a known and missing ID.¦Existing data returns 200 and a missing ID returns 404.
auth¦Authentication establishes identity before an app decides what a caller can access.¦Plan a local session test with a signed-in test user and an anonymous caller.¦Only the signed-in test user can read their own account.
streams¦Streams process pieces of data without loading a full file at once.¦Stream a short text source through an uppercase transform.¦The output contains the same text converted to uppercase.
files-csv-json¦Use a structured format when another program needs to read your saved data.¦Write a small array as JSON in a scratch folder and read it back.¦The loaded array matches the original values.
databases¦Bind values separately so the query structure remains fixed.¦In a toy database, look up a book with an apostrophe in its title using a parameter.¦The lookup returns the matching record.
caching¦A cache can reuse a value for repeated requests for the same key.¦Cache a slow toy lookup and count how many times its source runs for two reads of one key.¦Both reads return the same value and the source runs once.
realtime¦Server-sent events deliver updates from a server to a browser.¦Sketch status updates for a background report and choose SSE or a two-way socket.¦SSE fits one-way progress updates.
testing¦A test makes a function’s required behavior executable.¦Use node:test and assert to check a total with normal inputs and zero quantity.¦Both test cases pass.
debugging¦Logging useful context helps trace how a value changed.¦Add a request ID to start and finish logs for two demo requests.¦You can group the log lines by request ID.¦¦The logger reads its level from settings, so a debug message can be enabled without editing the handler.
worker-threads¦Worker threads can move CPU work away from the main event loop.¦Have a worker square a supplied test value and post the result.¦The main thread receives 16 for input 4.
cluster¦Multiple processes can serve traffic and have separate memory.¦Explain what happens to a counter stored only in memory across two worker processes.¦The counters can differ. A shared value needs shared storage.
child-process¦A child process executes a separate program with its own arguments.¦Use execFile to run Node with --version in a local script and capture stdout.¦The output contains the child program’s version.
performance¦Measurement helps identify which work takes the most time.¦Use performance.now to compare a simple loop on two array sizes.¦Record each duration and verify both outputs before drawing conclusions.¦¦Performance timing lets the example record the durations of specific operations for comparison.
env-config¦Environment variables let deployments provide configuration without changing the script.¦Read a demo PORT value with a fallback and test with and without it.¦The explicit value wins and the fallback appears only when missing.
security¦Input checks and least privilege help protect a Node service.¦Test a toy request validator with a required title and a missing title.¦Only the valid request reaches application logic.
deployment¦A deployment needs a start command and a health signal.¦Write a scratch project’s start command and test a localhost /health route.¦The start command launches the app and the health route returns 200.¦¦A build stage can install dependencies before the final stage copies the files needed to run.
typescript¦TypeScript can describe the shape of values a Node program expects.¦Type a function that reads a file path and returns a Promise of text.¦A string path is accepted and a number is rejected by the checker.
best-practices¦Separate application behavior from settings and startup steps.¦Move a shipping calculation into a pure module and test it without launching a server.¦The test can call it directly with known inputs.¦shipping.js → exports a pure calculation~server.js → reads settings and calls shipping.js¦With the calculation in its own module, a test can call it without starting the server.
versions¦A project should use a Node release compatible with its dependencies.¦Compare node --version with the engines field in a practice package.¦You can tell whether the current runtime satisfies the stated range.¦engines.node: >=22~Node 22 satisfies the range¦The engines range says 22 is the minimum in this example. The running version can be compared with the range.
ref-modules¦Core modules already come with Node and cover common tasks.¦Match file reads, path joining and assertions to core modules.¦Use node:fs, node:path and node:assert respectively.¦node:fs → read a file~node:path → join path parts~node:assert → check a result¦The three modules represent reading data, handling path strings and verifying output.
ref-cli¦The Node and npm CLIs do different jobs.¦Match running demo.js, checking a Node version, and a package start script to commands.¦Use node demo.js, node --version and npm start.¦node demo.js → run a file~npm start → run the package start script¦One command executes a file directly. The other uses the start script defined by the package.
  `);

  pages('csharp', 'csharp-doc-', String.raw`
start¦The .NET SDK can create and run a console project.¦Print a greeting and a calculated total from a practice console app.¦Both lines appear in the terminal.
types¦Value types are copied as values. Class references can share the same object.¦Copy an int and a class instance reference. Update each copy.¦The int original stays the same and the class instance is shared.
nullability¦Nullable annotations tell callers and the compiler that a value may be absent.¦Write a display label for a string? input and use a fallback for null.¦The null input returns the fallback without a dereference.
numbers¦Decimal is useful for exact base-ten amounts.¦Add 0.1m and 0.2m and compare the result with 0.3m.¦The equality check is true.
patterns¦A switch expression selects a value for the first matching pattern.¦Return labels for negative, zero and positive integers with a switch expression.¦-1, 0 and 1 each reach their own case.
classes¦A class keeps related values and operations together.¦Build a Counter with a private field and a public Increase method.¦Callers can increase the count without assigning its field.
interfaces¦An interface describes behavior that several types can provide.¦Implement two greeting providers that a single caller can use.¦The caller works with either provider through the interface.
records¦Records support equality based on their values.¦Create two equal records and make a copy with one changed property using with.¦The originals compare equal and the original remains unchanged.
generics¦A type parameter lets one definition work with several types safely.¦Write a Swap method and call it for two integers and two strings.¦Both pairs reverse without casting.
exceptions¦Use an exception to signal a problem the caller must handle.¦Reject a negative quantity and catch ArgumentOutOfRangeException in the caller.¦A valid quantity works and a negative value is handled.
disposal¦A using block disposes a resource when it ends.¦Write to a scratch file through a using block and then open it again to read.¦The writer closes and the saved text is readable.
collections¦Choose a collection based on whether order, uniqueness or lookup matters.¦Put three names with one repeat into a list and a HashSet.¦The list keeps three entries and the set keeps two.
linq¦LINQ can filter and transform sequences with chained operations.¦Keep even numbers from [1,2,3,4], double them and materialize the result.¦The result is [4,8].
iterators¦Yield return produces a sequence one item at a time.¦Write an iterator for odd numbers below 8 and take the first two.¦The result contains 1 and 3 only.
async¦Await reads a completed task’s result without blocking the calling thread while it waits.¦Await a demo method returning Task<int> and add 2 to its result of 5.¦The output is 7.
cancellation¦A cancellation token lets a caller ask ongoing work to stop.¦Cancel a practice delayed task before it finishes and handle the cancellation.¦The task reports cancellation and the caller stays responsive.
concurrency¦Atomic operations protect simple shared updates from being lost.¦Increment one shared counter from two tasks using Interlocked. Wait for both.¦Two hundred increments give a total of 200.
configuration¦Typed configuration maps settings into a shape the application can use.¦Bind a demo TimeoutSeconds setting to an options class and change it locally.¦The application reads the new integer value.
json¦Serialization turns typed data into JSON and back.¦Round-trip a Book record containing a title and a page count.¦The deserialized record has the original values.
di¦Dependency injection lets a caller depend on a contract rather than creating its dependency.¦Register a fake time service and inject it into a greeting service in a test.¦The greeting uses the fake time.
minimal-api¦A minimal API maps routes directly to handlers.¦Add a local GET /health endpoint returning a small JSON object.¦The endpoint returns status 200 with the expected JSON.
queries¦An IQueryable provider can translate operations before fetching results.¦Place a filter before ToList in a local query. Explain the difference from filtering after ToList.¦Filtering before materialization can avoid loading unrelated rows.
testing¦A test checks observable behavior for chosen inputs.¦Test a discount rule just below and exactly at its threshold.¦Only the boundary value receives the discount.
  `);

  pages('golang', 'go-doc-', String.raw`
start¦A Go executable starts at main in package main.¦Print your name and a sum from a scratch main.go.¦go run shows both lines.
types¦Go gives declared variables a zero value before an assignment.¦Declare an int, string and bool with var and print them.¦You see 0, empty text and false.
strings¦A rune describes a Unicode code point while len on a string counts bytes.¦Compare len and the rune count of "é".¦The counts are 2 bytes and 1 rune.
loops¦Go uses for for counted loops, ranges and condition-controlled loops.¦Use range to add [3,5,2], then print the total.¦The total is 10.
pointers¦A pointer lets a function update a value owned by its caller.¦Increment a number by passing its address to a helper.¦The caller sees the increment.
slices¦A slice refers to a portion of a backing array.¦Change the first element of a slice taken from an array and print the array.¦The corresponding array element changes.
maps¦The comma-ok result tells you whether a map key exists.¦Compare a stored score of zero with a missing score.¦Both values read as 0, but only the stored score has ok=true.
structs¦A struct groups named fields in one value.¦Make a Book struct with title and pages and initialize two books.¦Each book keeps its own values.
methods¦A receiver connects a method to a Go type.¦Give a counter an Inc method with a pointer receiver and call it twice.¦The original counter increments to 2.
interfaces¦A Go type satisfies an interface by having the needed methods.¦Implement String on a type and pass a value to a function that accepts fmt.Stringer.¦The function prints your custom text.
generics¦A constraint states which operations a generic function can use.¦Write a generic contains for comparable values and test ints and strings.¦Both types work with the same function.
errors¦Wrapping keeps context while preserving the original error for inspection.¦Wrap a sentinel error using %w and test it with errors.Is.¦The wrapped error still matches the sentinel.
defer¦Defer schedules a call to run when the surrounding function exits.¦Place two deferred log calls in a function and return.¦The deferred calls run in reverse order.
goroutines¦A goroutine starts concurrent work that can outlive its caller.¦Start two short workers and use a WaitGroup to wait for both.¦The final completion line appears after both workers finish.
channels¦Channels communicate values between goroutines.¦Send 1 and 2 on a channel, close it, and consume it with range.¦The receiver sees both values and the loop exits.
select¦Select chooses one ready channel operation. A default can avoid waiting.¦Use a buffered channel and a select that has a default branch. Try full and empty cases for receiving.¦The receive case handles the value and the empty case takes default.
context¦Context passes cancellation and deadlines through a call chain.¦Cancel a local task through context.WithCancel and have it observe Done.¦The task stops and reports cancellation.
modules¦A Go module records the name and dependencies of a project.¦Initialize a scratch module and run go test ./... on a small package.¦go.mod names the module and the test command finds the package.
io¦Reader and Writer interfaces let data move without knowing the storage type.¦Copy text from a strings.Reader into a bytes.Buffer using io.Copy.¦The buffer contains the original text.
json¦Struct tags choose the JSON property names for fields.¦Encode a Book with a title tag and decode it into a fresh value.¦The JSON uses title and the decoded value matches.
http¦An HTTP handler writes a status and response body.¦Test a local health handler with httptest.NewRecorder.¦The recorder has status 200 and your health message.
mutex¦A mutex allows only one goroutine into a protected section at a time.¦Protect a shared counter with a mutex and increment it from two goroutines.¦After waiting for both, the final value matches both sets of increments.
testing¦A table-driven test runs one rule across named sets of inputs.¦Write subtests for zero, positive and negative input to an absolute value function.¦All three named cases pass.
  `);

  pages('api-design', 'api-doc-', String.raw`
resources¦A resource is a thing the API gives a stable URL.¦Design URLs for a library’s books and an individual book with ID 7.¦Use a collection URL and a distinct URL such as /books/7.
methods¦HTTP methods communicate the intended operation to the caller.¦Pick methods to read a book, replace one by known ID and add a new book.¦Use GET, PUT and POST respectively.
errors¦A structured error gives clients predictable fields for handling failure.¦Write a 400 Problem Details example for a missing title field.¦The response explains what was invalid and uses status 400.
pagination¦Pagination splits a collection into small predictable results.¦Sketch the first and second pages of [1,2,3,4,5] with page size 2 and a stable order.¦The first page contains 1 and 2, the second 3 and 4.
caching¦An ETag helps a client check whether stored content is current.¦Trace a conditional GET with an unchanged ETag and one with a new ETag.¦Expect 304 without a new body for the unchanged case and 200 with data for the changed case.
idempotency-keys¦An idempotency key lets an API identify a retry of a write.¦Send the same simulated create request twice using one key. Then reuse the key with a different body.¦The duplicate reuses the first result. The conflicting body is rejected.
openapi¦OpenAPI records the request and response contract for a route.¦Describe GET /books/{id} with a required path id and 200 and 404 responses.¦A reader can identify how to call the route and handle each result.
versioning¦Compatible changes let current callers continue using the API.¦Compare adding an optional field with renaming a required field.¦Adding an optional field is usually compatible. Renaming the required field breaks old clients.
auth¦Authentication identifies a caller. Authorization checks what that caller may do.¦Describe tests for an anonymous caller, an owner and a different user reading a toy order.¦Expect unauthenticated, allowed and forbidden outcomes.
request-validation¦Validation checks request shape before business logic processes it.¦For a book create API, test a blank title, an invalid page count and a valid request.¦The first two are rejected and the valid request proceeds.
rate-limits¦A rate limit caps the requests a client can make within a period.¦Apply a limit of three requests per minute to four requests from one client.¦The fourth is rate-limited and can include advice on when to retry.
boundaries¦A service boundary makes ownership of changes clear.¦Assign inventory updates and invoice creation to two service owners.¦Each record has an explicit source of truth.
communication¦Communication style depends on whether the caller needs an immediate answer.¦Choose a call for a live stock check and an event for a receipt email.¦Use a synchronous call for stock and an asynchronous event for email.
delivery¦Message consumers may receive duplicates and need a way to recognize them.¦Process event IDs A, B and A again using a processed-ID set.¦Apply each event’s effect once.
outbox¦An outbox stores a message alongside the change that produced it.¦Draw a transaction that saves an order and an order-created event. Include a rollback case.¦A rollback leaves neither the order nor its outbox record.
saga¦A saga coordinates several steps with actions to undo earlier effects.¦Plan a booking where payment fails after inventory was reserved.¦The compensation releases the reservation.
consistency¦A read model may briefly lag behind the system that owns a write.¦Describe what the UI shows between a successful update and its arrival in the read model.¦The UI can show a pending state and refresh when the update arrives.
deadlines¦A deadline limits the time available for work and retries.¦Given 300 ms remaining and a potential 500 ms retry, decide whether it fits.¦It does not fit the deadline.
circuit-breaker¦A circuit breaker can stop sending calls to a failing dependency temporarily.¦Trace repeated call failures followed by the first recovery probe.¦The circuit opens after the configured failures and probes later in half-open state.
gateway¦A gateway is an entry point for requests going to different services.¦Route /books and /orders to different toy services and show where user permissions are checked.¦Routing happens at the gateway. Each service enforces its own resource access rules.
observability¦Traces connect work across services while metrics show aggregate behavior.¦Follow a request ID through a gateway and a slow database call. Choose one metric to track user impact.¦The trace identifies the delay and a latency metric measures its frequency.
health¦Readiness tells traffic managers whether a process can serve requests now.¦Compare a live but warming-up service with one that has finished loading.¦Both can be live. Only the second is ready.
contract-testing¦Contract tests protect the behavior a consumer depends on.¦Write a check that a book lookup returns an id and title for a known book.¦Removing a required field causes the contract check to fail.
  `);

  pages('system-design', 'system-design-doc-', String.raw`
scope¦Requirements help decide what a system must do before you pick infrastructure.¦List two required flows and one deliberate exclusion for a book reservation service.¦Your list names the user actions and what the design can postpone.
latency¦A percentile shows how slow a portion of requests can be.¦Compare p50 of 80ms and p95 of 300ms. Explain what each number says.¦Half finish within about 80ms and 95% within about 300ms.
contracts¦A good API contract explains what callers can retry safely.¦Design a create-reservation contract for a client that may time out and resend.¦The contract identifies a retry key or stable reservation ID.
architecture¦A flow diagram shows where requests travel and data is stored.¦Draw a book-search flow from browser through API and database. Add an optional cache.¦The diagram shows the read path, the cache miss and the source of truth.
balancing¦A load balancer distributes requests across available servers.¦Plan for three servers handling 90 requests per second total. Remove one server.¦The remaining servers need capacity for about 45 requests per second each.
invariants¦An invariant is a condition the system must always preserve.¦Describe how two customers trying to reserve one seat cannot both succeed.¦A single transactional claim or uniqueness rule protects the seat.
indexes¦Choose an index that supports a query you need often.¦Design an index for orders filtered by customer and sorted by creation time.¦Customer belongs first, followed by creation time and a stable tie-breaker if needed.
replicas¦A replica can fall behind the writer.¦Trace an update followed immediately by a read from a lagging replica.¦The replica may return the old data. A writer read can provide read-your-writes.
shards¦Sharding distributes records by a key.¦Compare a key with one very busy tenant to one that spreads requests.¦A key that concentrates traffic risks a hot shard.
consistency¦During a partition, an operation may need to wait or use older data.¦Choose behavior for seat booking and for a public book-cover view during a partition.¦Protect the seat invariant and allow a stale cover where acceptable.
cache¦A cache can make reads faster by reusing earlier results.¦Draw cache-aside for a miss, a second read and an update.¦A miss loads and stores the result. A write invalidates or refreshes it.
queues¦A backlog grows when work arrives faster than it can be processed.¦A queue has 120 jobs, drains 50 per minute and receives 30 per minute. Estimate drain time.¦At a net drain of 20 per minute it takes 6 minutes.
delivery¦Retries can turn one intended operation into repeated event delivery.¦Trace a consumer crash after saving a result but before acknowledging the event.¦The event can be redelivered, so duplicate effects must be guarded.
outbox¦A transactional outbox records an event with the data change it describes.¦Identify what remains after committing an order but before the event relay runs.¦The order and durable outbox entry exist and the relay can publish later.
consumers¦A consumer can record event IDs to avoid applying the same effect twice.¦Process E1, E2 and E1 again. Record the effects and processed IDs.¦Two unique effects occur and both IDs are recorded.
retries¦Backoff spaces retries so they do not pile up during a fault.¦Sketch capped waits starting at 100 ms and doubling to a 250 ms cap.¦The nominal waits are 100, 200 and 250 ms before any jitter.
overload¦Backpressure slows incoming work to match available capacity.¦Choose behavior when a bounded queue is full.¦The producer slows down or receives a clear retryable refusal rather than growing the queue forever.
observability¦A user-facing metric can reveal a service issue even when servers look healthy.¦Choose one metric for successful downloads and one trace point for diagnosing slow ones.¦A success ratio measures impact. A storage timing span can locate a delay.
slo¦An error budget is the amount of failure a target allows.¦For 10,000 requests and a 99% success target, find the maximum failures.¦The budget is 100 failed requests.
recovery¦Recovery goals specify acceptable data loss and downtime.¦Check a drill with 10 minutes of data loss and a 45-minute restore against 5-minute RPO and 60-minute RTO.¦The drill misses RPO and meets RTO.
shortener¦A short-link service stores a mapping from code to destination.¦Design create and redirect paths for one short URL. Include an unknown code.¦The create path stores the mapping, a known code redirects, and an unknown code returns 404.
seatbooking¦A seat booking needs an enforceable rule against double sales.¦Trace two concurrent attempts to reserve seat A3.¦At most one succeeds, and the other gets an explicit conflict.
notifications¦Notification delivery can be queued and retried separately from the main request.¦Design a welcome email flow that tolerates repeated queue messages.¦The worker uses a stable ID so a retry does not trigger an extra send.
  `);

  pages('sql', 'sql-', String.raw`
start¦A SQL query asks the database for data in tables.¦Show the department names from the sample departments table.¦The result lists department names, one per row.
select-columns¦SELECT names the output columns. DISTINCT removes duplicate rows from that output.¦Return distinct employee hire years with the alias year_hired.¦Each year appears once and the header says year_hired.
null¦NULL marks an unknown or missing value.¦Find employees with no department using IS NULL, then display a fallback label.¦Only unassigned rows appear and their label reads Unassigned.
sort-limit¦ORDER BY determines order before LIMIT keeps a subset.¦Show the three highest salaries and break ties by employee ID.¦You get three rows in descending salary order with stable ties.
expressions¦CASE creates an output value from ordered conditions.¦Label orders of at least 1000 Large and smaller orders Standard.¦A value of 1000 is Large and 999 is Standard.
inner-join¦An inner join keeps matching pairs of rows across tables.¦Join employees and departments to report each assigned employee’s department name.¦Each returned row has a matching department. Unassigned employees are excluded.
left-join¦A left join retains left-hand rows even if nothing matches.¦List every department and include any matching employee names.¦Departments without employees still appear with NULL employee data.
self-join¦A self join matches two roles in the same table.¦Use employees twice to report an employee and their manager.¦The manager name comes from the matching manager ID.
aggregate¦An aggregate turns several rows into a single statistic.¦Find the count, total and average of values 2, 4 and 6.¦The results are 3, 12 and 4.
group-having¦GROUP BY builds groups. HAVING filters the finished groups.¦Count orders by employee and keep only employees with at least two orders.¦Every returned group’s count is at least two.
set-operations¦Set operations combine query results based on their rows.¦For lists [1,2] and [2,3], predict UNION, INTERSECT and EXCEPT.¦The results are [1,2,3], [2] and [1].
subqueries¦A subquery can produce a value used by an outer query.¦Return employees whose salary exceeds the average employee salary.¦Each returned salary is above the average calculated by the inner query.
exists¦EXISTS answers whether any matching row is present.¦Find departments with no employees using NOT EXISTS.¦A department appears only when its employee subquery matches nothing.
cte¦A CTE names an intermediate result for the rest of the query.¦Put paid-order totals by employee into a CTE and select the top two totals from it.¦The outer SELECT uses the named totals without repeating its grouping.
recursive-cte¦A recursive CTE repeats a step from a starting set of rows.¦Generate the sequence 1 through 5 using a seed and a stopping condition.¦The query returns five rows and stops at 5.
rank¦Ranking functions assign positions and handle tied values differently.¦Rank scores 10, 10 and 8 with RANK and DENSE_RANK.¦RANK gives 1,1,3 and DENSE_RANK gives 1,1,2.
window-frames¦A window calculation works across related rows while retaining each row.¦Calculate a running total for ordered sales 3, 2 and 5.¦The running totals are 3, 5 and 10.
keys¦Keys and constraints protect relationships and stored values.¦In a scratch database, require unique IDs and try inserting the same ID twice.¦The second insert is rejected by the constraint.
writes¦Write statements change rows, so a precise filter matters.¦In a scratch table, update one row by its ID and select all rows to verify.¦Only the intended row changes.
transactions¦Rollback discards changes in an unfinished transaction.¦In a scratch transaction update a value, inspect it, then roll back.¦The value returns to its original state.
indexes¦An index can help the database find rows without reading every row.¦In a scratch database compare EXPLAIN QUERY PLAN for a lookup before and after adding a suitable index.¦The latter plan can show an indexed search.
parameters¦A parameter sends a value separately from SQL text.¦Bind a title containing an apostrophe to a lookup in a toy database.¦The complete title is compared as data.
  `);

  pages('postgresql', 'pg-doc-', String.raw`
start¦A scratch database lets you practice schema and queries safely.¦In a scratch schema create a books table and insert two records. Select their titles.¦Both titles appear.
types¦A column type describes the kind of data a column can store.¦Use numeric for two exact decimal prices and add 0.10 to 0.20.¦The sum is exactly 0.30.
constraints¦Constraints keep invalid rows out even when a client makes a mistake.¦Add a foreign key to a scratch books table and insert a book with a missing publisher.¦The invalid reference is rejected.
returning¦RETURNING reports values from rows a write just changed.¦Insert a row with a generated ID and return its ID and title in the same statement.¦The response includes the new row’s generated ID.
upsert¦An upsert inserts a new row or updates a conflicting one.¦In a practice table, upsert an item with the same unique code twice, changing its quantity.¦One row remains with the latest quantity.
btree¦A B-tree index helps lookups and ordered ranges on suitable fields.¦Try an indexed date range on a sufficiently large scratch table and inspect its plan.¦You can identify whether the planner chose an index for that range.
composite¦A multicolumn index organizes values by its leading fields first.¦Design an index for filtering by customer and ordering by date.¦The index starts with customer and then uses the date.
partial-expression¦A partial index covers matching rows. An expression index stores a calculated value.¦Plan one index for open orders and another for case-insensitive usernames.¦The first uses a status predicate and the second indexes lower(username).
jsonb¦JSONB stores document attributes inside a relational row.¦Find toy products whose JSONB attributes contain color red.¦Only documents containing that key and value match.
explain¦EXPLAIN describes the steps the database plans to take.¦Compare the plan for a toy query with its EXPLAIN ANALYZE output.¦You can distinguish estimated rows from measured rows.
statistics¦The planner estimates how many rows a filter will match.¦Load new data in a scratch table, run ANALYZE and inspect a plan’s row estimate.¦Identify the estimated rows and compare with the actual query count.
savepoints¦A savepoint lets you undo part of a transaction.¦Insert A, set a savepoint, insert B, then roll back to it and commit.¦Only A remains.
mvcc¦PostgreSQL readers use a snapshot rather than seeing every pending edit.¦In two practice sessions, update a row without committing and read it from the other session.¦The second session sees the earlier committed value.
isolation¦Isolation levels affect which committed changes a transaction can see.¦Repeat a read in Read Committed while another session commits an update between reads.¦The second statement can see the new committed value.
locks¦A row lock protects selected rows until the transaction ends.¦In scratch sessions, lock a row in one transaction and try updating it in another. Roll back promptly.¦The second update waits until the first transaction ends.
skip-locked¦SKIP LOCKED lets a worker pick a different unlocked row.¦Lock one queued job in a practice session, then claim from another session with SKIP LOCKED.¦The second session gets another available job.
vacuum¦PostgreSQL cleans up obsolete versions of rows after updates and deletes.¦Update several scratch rows and compare table statistics before and after cleanup.¦You can identify dead-tuple estimates and relate them to vacuum.
roles¦Grants decide what a database role can do.¦Give a local practice role SELECT on one table and test a read and a write.¦The role can read the table but the write is denied.
partitioning¦Partitions split a table into smaller sets of rows.¦Make monthly date partitions in a scratch schema and query a range within one month.¦The plan can prune the partitions outside that range.
pooling¦A pool lets multiple requests reuse a bounded number of database connections.¦Sketch how ten requests share a pool of three connections.¦At most three connections are checked out at once.
wal-replication¦Write-ahead logging records changes before data pages are made durable.¦Trace a committed update through the write-ahead log to a standby.¦The standby may lag until it receives and replays the change.
backups¦A backup is useful when you can restore and verify it.¦Dump a tiny scratch database and restore it into a separate empty database.¦Compare table counts and a known record between source and restore.
observability¦Database activity views help separate slow work from blocked work.¦In scratch sessions, create a short blocked update and inspect its wait information.¦You can point to the waiting session and its blocker before releasing the lock.
  `);

  pages('mongodb', 'mongo-doc-', String.raw`
start¦A collection stores related documents that can contain nested values.¦Create two scratch books with titles and a nested publisher object.¦Reading the collection shows both documents and their publishers.
null¦A null value and a missing field are different document shapes.¦Insert one document with note:null and one without note. Find documents where note exists.¦Only the explicit null document matches exists true.
write¦MongoDB write operations use a filter to choose affected documents.¦Insert two scratch books and update one using its _id.¦Only the targeted document changes.
array-query¦ElemMatch can require that multiple conditions hold on the same array element.¦Find a toy order with one line item that is both red and large.¦Orders with red and large on separate items do not match.
array-update¦Array filters target selected positions in an array field.¦Flag only overdue items in an example order using arrayFilters.¦Overdue items change and the others stay the same.
modeling¦Embedding keeps data read together in one document.¦Choose a model for an address read with its order and a frequently updated shared product.¦Embedding can suit the address. Referencing can suit the shared product.
upsert¦Upsert updates a match or creates a document if none exists.¦Upsert by a unique ISBN twice in a practice collection.¦The collection contains one book for that ISBN.
validation¦A collection validator checks the shape of new documents.¦Require a string title and try inserting one missing it.¦The valid document succeeds and the incomplete one is rejected.
pagination¦A cursor uses the last ordered key to continue a result.¦Plan two pages of books ordered by year and _id as a tie-breaker.¦Books with the same year keep a stable order without repeats.
group¦A pipeline can filter documents before adding up groups.¦Group two paid orders of 3 and 5 for one customer and ignore an unpaid order.¦The paid total is 8.
lookup¦Lookup attaches matching documents from a second collection.¦Join scratch orders to customers on customer ID and keep an order without a match.¦The unmatched order has an empty join array.
compound¦A compound index orders rows by several fields.¦Design an index for orders filtered by customer and sorted by date.¦Put customer first and date next.
multikey¦A multikey index can accelerate lookups on array elements.¦Create a scratch tags index and inspect the plan for finding books tagged history.¦You can identify whether the plan uses the tags index.
partial¦A partial index stores only documents that meet a filter.¦Design a partial index for open orders and compare an open-order query with an unrestricted query.¦Only a query that implies the partial filter can use it safely.
ttl¦A TTL index marks dated documents for eventual expiration.¦Flag a disposable record to expire and observe it after the scheduled time.¦The record is eventually removed by the TTL monitor.
explain¦Explain shows how MongoDB plans and executes a query.¦Compare documents examined with documents returned for a toy lookup.¦Use both numbers to describe how selective the access path is.
pipeline-tuning¦Filtering early can shrink the data handled by later pipeline stages.¦Move a qualifying match ahead of grouping and compare results.¦The totals stay the same and fewer documents reach the group stage.
atomicity¦Updating a single document can combine changes atomically.¦Increment a counter twice with $inc in a toy collection.¦The final count increases by two without a separate read-write step.
transactions¦A transaction can group changes to multiple documents.¦In a practice replica set, change two balances in a session and abort the transaction.¦Neither change persists.
replica¦A replica set keeps multiple copies and can elect a primary.¦Draw one primary and two secondaries and trace a write.¦The write goes to the primary and secondaries replicate it.
concerns¦Read and write concerns determine what level of visibility or acknowledgment is requested.¦Choose whether a demo write needs majority acknowledgment and explain the trade-off.¦Majority asks for broader confirmation and can take longer.
sharding¦A shard key decides where documents are distributed.¦Compare a key with one popular status against evenly distributed customer IDs for your toy workload.¦The status key risks concentrating many documents in one range.
change-streams¦A change stream reports changes as events that a listener can resume.¦Outline saving a resume token after processing a toy insertion event.¦On restart the consumer can continue from the saved position.
  `);

  pages('pandas', 'pandas-doc-', String.raw`
start¦A DataFrame is a table whose columns have names.¦Build a two-column DataFrame with three books and print one column.¦You see all three values from the requested column.
csv¦Specifying dtypes when reading CSV protects data such as codes with leading zeros.¦Read codes 001 and 042 as strings from a small CSV.¦Both values retain their leading zeros.
inspect¦Shape and dtypes tell you how a table was loaded.¦Inspect a three-row table with a text column and an integer column.¦The shape is (3, 2) and the columns have different types.
indexing¦loc selects by label. iloc selects by integer position.¦Use an index of 10, 20 and 30. Compare loc[20] and iloc[1].¦Both choose the row labeled 20.
alignment¦Pandas aligns labeled values by index when combining series.¦Add two series with a shared label and one unmatched label each.¦Only the shared label gets a sum without extra filling.
missing¦Missing values can be identified and filled while keeping useful types.¦Create a nullable integer column with one missing value and fill it with 0.¦The missing row becomes 0 and the column can remain integer typed.
conversion¦Conversion can turn unusable inputs into missing values for review.¦Convert ["3", "bad", "8"] with to_numeric and errors="coerce".¦The values are 3, missing, and 8.
string¦Series string methods clean an entire column at once.¦Trim and lowercase names that contain leading spaces and mixed case.¦" Ada " becomes "ada" and missing values stay missing.
duplicates¦Deduplication selects one row for each chosen identity.¦Remove repeated book IDs but keep the last row for each.¦Each ID appears once and uses the last associated values.
assignment¦Use explicit row and column selection when updating a table.¦With loc, label books with at least 100 pages Large.¦Only matching rows get the new label.
vectorized¦Vectorized operations apply a calculation to a whole column.¦Multiply price and quantity columns to create a total column.¦A row with 8 and 3 gets a total of 24.
groupby¦GroupBy splits rows by a key and calculates a result per group.¦Sum [2, 5, 3] for groups A, B and A.¦A totals 5 and B totals 5.
transform¦Transform returns values aligned with the original rows.¦Add a group total column and compare its length with an aggregate result.¦The transform has one value per input row.
merge¦A left merge matches data from the right table while keeping left rows.¦Join books to prices when one book has no price record.¦The unpriced book remains with a missing price.
concat¦Concatenation stacks tables without matching each row to another table.¦Stack two monthly batches and reset their index.¦Every input row appears and the index runs consecutively.
pivot¦A pivot table summarizes values into rows and columns.¦Pivot two sales for the same region and month, using sum.¦The shared cell contains the total of both sales.
melt¦Melt turns column names into values in a longer table.¦Melt Jan and Feb sales columns for a book into month and sales columns.¦The book has one row for each month.
dates¦Datetime parsing makes text timestamps useful for date arithmetic.¦Parse two UTC timestamps and one invalid string with errors="coerce".¦The valid values have UTC time and the invalid value becomes NaT.
resample¦Resampling groups a time-indexed series into regular periods.¦Sum readings of 2 and 3 on one day and 6 on the next day.¦The daily sums are 5 and 6.
rolling¦A rolling window combines a fixed number of nearby observations.¦Use a rolling mean of width 2 over [2, 4, 8].¦With defaults the values are missing, 3 and 6.
memory¦Categorical data can save space when many labels repeat.¦Convert a long series with two repeated labels to category and compare memory usage.¦You can compare the measured sizes and the values still match.
chunks¦Chunks let you process a large CSV without loading it all at once.¦Read a five-row toy CSV in chunks of two and count the rows.¦The chunk sizes are 2, 2 and 1 and total five.
export¦A round-trip check shows whether reloading exported data preserves important values.¦Export a table with a leading-zero ID and read it back with an explicit string dtype.¦The reloaded ID still has the leading zeros.
  `);

  pages('git', 'git-doc-', String.raw`
start¦A repository records versions of work in a folder.¦Initialize a scratch repository, add notes.txt and make the first commit.¦git log shows one commit and the working tree is clean.
areas¦Git separates current edits, staged changes and the last commit.¦Change a tracked file, stage it, then change it again. Inspect both diffs.¦git diff shows the later edit. git diff --staged shows the staged edit.
inspect¦History commands show what earlier commits contained.¦Make two different edits as separate commits and inspect the first commit with git show.¦The output contains only the first commit’s change.
ignore¦Ignore rules hide matching untracked files from normal staging.¦Ignore *.log in a scratch repo and compare a new log with a log already tracked.¦The new log is ignored, while edits to the tracked log remain visible.
tags¦A tag gives a name to a specific commit.¦Make an annotated tag v0.1 on a practice commit and inspect it.¦git show displays the tag message and its target.
branches¦A branch is a movable name for a line of commits.¦Create a branch, make a commit on it and switch back to the starting branch.¦The new commit is visible on the feature branch.
merge¦A merge combines the changes from two histories.¦In a scratch repo, merge a branch with a nonconflicting change into another diverged branch.¦The merged tree includes both changes.
conflicts¦A conflict asks you to decide how to combine competing edits.¦Edit the same line differently on two toy branches and merge them. Resolve the conflict.¦The final file contains your intended wording and no conflict markers.
rebase¦Rebase copies your commits onto a different base.¦Rebase an unpublished feature branch onto a newer main in a scratch repo.¦The feature changes remain and their commit IDs change.
fixup¦A fixup commit marks a correction for folding into another commit.¦Make a correction commit with --fixup, then autosquash on an unpublished branch.¦The correction is folded into its target commit.
cherry-pick¦Cherry-pick applies the change from one commit onto the current branch.¦Take one patch from a toy branch that contains two separate commits.¦Only the chosen change appears on the recipient branch.
remote¦A remote is a named location for exchanging Git objects.¦Clone a local scratch repository and inspect the origin URL.¦Origin points to the source repository.
fetch¦Fetch updates remote-tracking information without merging into your branch.¦Make a new commit in a scratch upstream and fetch in a second clone.¦origin moves and the checked-out branch has not yet merged it.
pull¦Pull fetches remote commits and then integrates them using a chosen policy.¦Try a fast-forward-only pull in a scratch clone after the histories diverge.¦Git refuses a merge under fast-forward-only policy.
lease¦A lease checks that a remote ref is still at the expected value before a forced update.¦Explain what happens after a collaborator advances a toy remote branch beyond your expected ref.¦The lease should refuse the update because the expected ref no longer matches.
review¦Compare a branch with its base to see what the branch proposes.¦Make two toy team changes and use a three-dot diff to inspect your feature branch.¦The diff shows the feature branch’s changes from the merge base.
tracking¦Remote-tracking references describe what your last fetch reported about the remote.¦In scratch clones, delete a toy remote branch and fetch with pruning.¦The stale remote-tracking ref disappears.
restore¦Unstaging moves the index back while keeping working edits.¦Stage a change in a scratch repo, then unstage it using restore --staged.¦git diff still shows the edit and the staged diff does not.
revert¦Revert makes a new commit that undoes a previous commit’s change.¦Revert a toy note modification and review the history.¦The note returns to its earlier content and both commits remain.
stash¦A stash temporarily parks unfinished working changes.¦Stash an edit in a practice repo, inspect a clean status and apply the stash.¦The edit returns to the working tree.
reflog¦The reflog tracks where local branch and HEAD references have pointed.¦Find a previous commit after moving a scratch branch. Give the old commit a recovery branch.¦The recovery branch points at the earlier commit.
bisect¦Bisect narrows down the first bad commit using a known good and bad range.¦In a toy history mark a known good and bad commit and test the candidates.¦Git identifies the first bad commit when the test outcomes are consistent.
blame¦Blame identifies which commit last touched each line.¦Change one line in a scratch file and inspect it with blame.¦The changed line points to the new commit and unchanged lines keep earlier attribution.
  `);

  pages('linux', 'linux-doc-', String.raw`
start¦Relative paths start from your current directory. Absolute paths start at the root.¦Make a scratch folder with a child folder and print your location in both.¦The second pwd output adds the child path.
permissions¦Read, write and execute permissions depend on the type of object.¦In a scratch folder, grant yourself execute access on a test script and run it.¦The ls permissions include owner execute and the script runs.
links¦A hard link shares the same file data. A symlink refers to a path.¦Create both link types to a scratch file, then rename the original.¦The hard link still reads the data and the symlink to the old path breaks.
find¦Find walks a directory tree and applies conditions to entries.¦Find regular .txt files under a scratch directory containing mixed files and folders.¦Only matching regular files are printed.
storage¦df measures the filesystem. du measures file or directory usage.¦Measure a scratch directory before and after adding a test file.¦du reports the directory’s usage and df still refers to the whole filesystem.
archive¦Tar bundles files into an archive you can list or extract.¦Archive two scratch files, list the archive, and extract it into a fresh folder.¦The listing and extracted files include both names.
quoting¦Quotes control how Bash treats spaces and expanded variables.¦Put "sales report.txt" in a variable and pass it as a quoted argument.¦The command receives one argument rather than two.
environment¦Exported variables can be read by child processes.¦Set a scratch label, test it in a child shell, export it, and test again.¦It is available to the child only after export.
arguments¦Quoted "$@" forwards arguments as separate values.¦Write a wrapper that forwards one filename containing a space and one flag.¦The receiving command sees exactly two arguments.
streams¦Standard output and standard error are separate streams.¦Send a normal message to one file and an error message to another.¦Each file contains only the stream you redirected to it.
exit-status¦An exit code reports whether the command succeeded.¦Compare the status of a grep match and a grep search with no match.¦The match returns 0 and no match returns 1.
globs¦Bash expands unquoted patterns to matching filenames.¦In a scratch folder, loop over .txt files and enable nullglob. Try with no matching files.¦The loop runs once per matching file and zero times when none match.
grep¦Grep prints lines that match a pattern.¦Find lines containing ERROR in a scratch log and show their line numbers.¦Only the matching lines appear, with their positions.
awk¦Awk can read columns and update totals as it processes rows.¦Sum the second column of three whitespace-separated records with values 3, 4 and 5.¦The total is 12.
sed¦Sed transforms text line by line in a stream.¦Replace todo with done in a scratch input and write the result to a new file.¦The output changes and the input file stays the same.
read¦IFS= read -r can keep leading spaces and literal backslashes.¦Read a test line containing leading spaces and a backslash, then print it with delimiters.¦Both the spaces and backslash remain visible.
xargs¦Null separators protect filenames that include spaces or newlines.¦List scratch paths using find -print0 and pass them to a harmless xargs -0 command.¦Each filename stays a single argument.
processes¦A background process has an ID you can use to inspect or stop it.¦Start a short sleep in your scratch shell, note its PID and stop only that process.¦The identified sleep exits.
resources¦CPU activity and memory usage describe different resource limits.¦Inspect a local system report and locate the load and available memory fields.¦You can name each value and what it measures.
systemd¦Service status summarizes state, while the journal shows events.¦On a practice system with systemd, inspect one noncritical service and its recent journal entries.¦You can identify whether the service is active and when it last logged.
sockets¦A socket listing can show what ports a process is listening on.¦Start a local demo server on an unused port and locate its listening socket.¦The displayed local port matches the demo server.
http¦Name resolution finds the address. An HTTP check tests what answers there.¦Request a local demo server’s health URL and record the host, status and body.¦The host is local and the status and body match your demo.
timers¦A systemd timer schedules a service rather than running the work itself.¦On a practice system, inspect a timer and identify the service it activates.¦You can report its next run and the paired service.
  `);

  pages('docker', 'docker-doc-', String.raw`
start¦The Docker CLI sends commands to an engine selected by the current context.¦Inspect docker context show and docker version on a practice machine.¦You can identify the active context and whether an engine responds.
images¦An image is a template. A container adds a writable layer when it runs.¦Write a scratch file inside a temporary container and start a fresh container from the same image.¦The fresh container does not see the scratch file.
lifecycle¦A container can stop while its container record still exists.¦Run a short disposable container, inspect all containers and remove just the test container.¦It appears as stopped first, then disappears after removal.
entrypoint¦ENTRYPOINT sets the executable and CMD can supply default arguments.¦Build a scratch image with echo as the entrypoint and hello as default input. Run with a different argument.¦The default run prints hello and the override prints the new argument.
logs¦Container logs and exit status help explain why a command stopped.¦Run a toy container that prints a message then exits with status 3. Inspect it.¦Its logs show the message and its exit code is 3.
signals¦The main process should respond to stop signals and clean up.¦Start a disposable worker that logs a shutdown message on TERM and stop it normally.¦The log shows that the worker handled the stop.
context¦The build context controls which files Docker can send to the builder.¦Add .dockerignore for a scratch file and compare the build context before and after.¦The excluded file is unavailable to COPY.
cache¦Docker can reuse build layers when an instruction and its inputs stay the same.¦Build a scratch image twice, then change only a source file copied by a later instruction.¦Earlier unchanged steps can stay cached.
multistage¦A multi-stage build can copy finished output without carrying build tools into the final image.¦Build a text artifact in one stage and copy only the artifact to a second stage.¦The final image contains the artifact.
build-secrets¦A build secret can be mounted for one build step without putting it in the image configuration.¦Use a fake secret in a scratch build and inspect the final image history.¦The fake secret is supplied as a secret mount and is absent from final image configuration.
platforms¦Image platforms describe the destination operating system and CPU architecture.¦Inspect the manifests for an image and name its amd64 and arm64 variants if present.¦You can tell whether both platforms are available.
volumes¦A named volume can keep data after one container stops.¦Write a note to a scratch named volume and read it from another disposable container.¦The note remains available from the same volume.
bind¦A bind mount exposes a particular host directory to a container.¦Mount a scratch directory read-only and inspect the host’s test file from inside.¦The container can read the file and cannot write to that mount.
publish¦Publishing a port maps a host address and port to a container port.¦Publish a local demo web container on an unused loopback port.¦Requests to that loopback port reach the container.
networks¦Containers on the same user-defined network can resolve service names.¦Start two disposable containers on a private scratch network and look up a neighbor’s name.¦The neighbor resolves on that network.
env¦Runtime environment variables let one image run with different settings.¦Run the same scratch image twice with different demo labels set through environment variables.¦Each container prints the label supplied for that run.
readonly¦A read-only container filesystem limits accidental writes.¦Start a practice container read-only and add a temporary writable directory. Test both locations.¦Writes work in the temporary directory and fail in the read-only root.
compose¦Compose describes related services together in a YAML file.¦Define a one-service demo Compose project and inspect its resolved configuration.¦The resolved configuration shows your service and its image.
health¦A health check reports whether a running process is usable.¦Add a health check to a localhost test service and observe initial and steady state.¦The status reaches healthy once its check succeeds.
compose-cli¦Compose commands inspect and manage the services declared for a project.¦Run config and ps on a scratch Compose project and compare what they show.¦config shows definitions. ps shows current container state.
resources¦Resource limits bound how much CPU or memory a container may use.¦Set a memory limit for a disposable container and inspect the setting.¦The inspected configuration shows the requested limit.
debug¦Inspecting container state and logs can narrow down a startup problem.¦Start a demo container with an intentionally incorrect command and find its exit explanation.¦The exit status and logs point to the failed command.
digests¦A digest identifies image content while a tag can be moved.¦Inspect a practice image and distinguish its tag from its digest.¦You can record the content identifier separately from the tag name.
  `);

  pages('kubernetes', 'k8s-doc-', String.raw`
start¦A namespace gives related practice resources a scope within a cluster.¦On a local practice cluster create a namespace and list pods in that namespace.¦The namespace exists and the initial pod list is empty.
pod¦Containers in a pod share the pod’s network.¦Describe how a helper container in the same practice pod reaches an app listening on 8080.¦It can use localhost and the app’s port.
deployment¦A Deployment keeps the requested number of replicas running.¦Scale a practice Deployment from one to two replicas and wait for rollout status.¦Two replicas become ready.
controllers¦Different controllers keep different kinds of workloads in their desired state.¦Choose controllers for a scheduled cleanup, a long-running web service and one agent per node.¦Use a CronJob, Deployment and DaemonSet.
rollouts¦A deployment rollout replaces pods as its template changes.¦Change a practice Deployment’s image version and inspect rollout history.¦A new revision appears and becomes ready.
service¦A Service gives clients a stable address for a changing set of pods.¦Describe a ClusterIP service exposing port 80 for pods on port 8080.¦The service port is 80 and targetPort is 8080.
dns¦Service DNS lets workloads connect by name rather than by pod IP.¦From a practice pod, resolve the name of a sibling service.¦The name resolves to the service address in that namespace.
exposure¦Service types expose a workload to different audiences.¦Choose a service type for an internal-only catalog and explain the choice.¦ClusterIP makes it available inside the cluster.
port-forward¦Port forwarding temporarily opens a local path to a cluster workload.¦On a practice cluster forward an unused local port to a demo Service and request it.¦The local request reaches the Service while forwarding is active.
ingress¦Ingress routing chooses a service based on an incoming host or path.¦Map /books and /orders to different test services.¦Each request path routes to the intended service.
network-policy¦A policy controls which pod traffic is permitted when supported by the cluster.¦Draw a rule that allows only a demo frontend label to contact a backend label.¦The allowed frontend is included and unrelated pods are excluded.
configmap¦A ConfigMap stores ordinary settings separately from an image.¦Add a greeting value to a practice ConfigMap and inject it into a pod’s environment.¦The pod reads the configured greeting.
secret¦Secret references let a workload read a sensitive value without putting it directly in a pod manifest.¦Use a fake demo value and show how a pod refers to its named key.¦The manifest refers to a Secret and key rather than embedding the fake value in the pod spec.
probes¦Readiness controls traffic and liveness can trigger a restart.¦Assign readiness and liveness checks to a demo service that needs a warm-up period.¦The warming service can stay alive while it is excluded from ready traffic.
resources¦Requests affect scheduling. Limits bound resource use.¦Write a sample container with a 100m CPU request and a 200m CPU limit.¦The manifest distinguishes its scheduling request from its limit.
storage¦A claim asks for storage so a pod can mount it.¦Attach a disposable claim to a local practice pod and write a note. Replace the pod using the same claim.¦The replacement pod can read the note.
hpa¦An autoscaler adjusts replicas based on a measured metric.¦Sketch an HPA with minimum 2, maximum 5 and a target CPU value.¦Scaling decisions respect the 2-to-5 replica bounds.
events¦Events give scheduler and workload explanations in chronological order.¦Inspect a scratch pod that requests more CPU than the practice node can provide.¦Events identify insufficient resources as the scheduling reason.
logs¦Previous container logs can explain a restart after a crash.¦Use a disposable pod that exits with a clear test message. Inspect current and previous logs.¦You can find the message associated with the prior container when it restarts.
rbac¦Namespaced roles grant specific actions to a named identity.¦Allow a practice ServiceAccount to get pods but not delete them. Test the authorization rules.¦Get is allowed and delete is denied.
security-context¦A container security context limits what the process can do.¦Declare runAsNonRoot for a practice workload with a compatible image.¦The pod can start using a non-root user.
disruptions¦A disruption budget describes how much voluntary unavailability is acceptable.¦For three replicas with minAvailable 2, calculate how many voluntary evictions fit at once.¦One voluntary eviction fits while two do not.
gitops¦GitOps compares versioned desired state with a running cluster.¦Plan a manifest review before applying a replica change in a practice environment.¦The proposed replica count is visible in a diff before it changes the cluster.
  `);

  pages('cloud', 'cloud-doc-', String.raw`
scope¦Cloud resources live within named ownership and billing boundaries.¦Group a toy development app and a production app into separate ownership areas.¦Each environment has a clear account or subscription and resource grouping.
regions¦A region contains availability zones that help separate failures.¦Place two app replicas so a single zone outage leaves one running.¦The replicas use different zones in the same chosen region.
responsibility¦Cloud providers and customers manage different parts of an application stack.¦For a managed database, assign OS maintenance, database user access and application data protection.¦The provider manages the underlying OS. The customer manages access and their data.
compute¦Different compute options trade off control against operational work.¦Choose between a VM and a function for a short task triggered by a file upload.¦A function fits the short event-driven task when its runtime limits are suitable.
storage¦Object storage holds named blobs, block storage feels like a disk, and file storage offers shared paths.¦Choose storage for public images, a VM disk and a shared workspace.¦Choose object, block and file storage respectively.
databases¦Choose a database based on how the application reads and changes its data.¦Compare storage for financial entries with relationships and a flexible product catalog.¦Explain which access patterns suggest a managed relational or document database.
aws-iam¦A role grants permissions to a workload without putting a long-lived key in its code.¦Write a requirements sketch for a worker that only reads one demo bucket prefix.¦The role grants only the necessary reads on the scoped resources.
azure-identity¦A managed identity gives an Azure workload an identity for other services.¦Plan read-only access from a toy app to a practice storage resource.¦The app receives a scoped role assignment and does not need an embedded key.
networks¦Subnets divide a network. Routes describe where traffic should go.¦Draw separate public frontend and private database subnets for a toy app.¦Only the frontend needs public entry, and database traffic follows private routes.
firewalls¦Network rules limit which sources and ports may reach a resource.¦Allow a toy database port only from the app’s network identity or subnet.¦App traffic can reach the database while unrelated sources cannot.
private-endpoints¦A private endpoint lets a workload reach a service using private network addressing.¦Sketch the name lookup and traffic path from a private app to a storage endpoint.¦The service name can resolve to a private address reachable from the app.
keys¦Encryption keys protect data, and a secrets service stores values used by apps.¦Sort a database password, a data-encryption key and a TLS connection into their proper roles.¦Use the secrets store for the password, key management for the key, and TLS for traffic.
delivery¦An edge cache serves reusable content near users. A load balancer distributes requests to backends.¦Pick where public images and personalized checkout requests should go.¦Images can be cached at the edge. Checkout goes to the authenticated backend.
autoscaling¦A scaling policy adds or removes capacity using a measured signal.¦Pick a signal for queue workers when work accumulates faster than they can process it.¦Queue depth or age reflects the backlog directly.
queues¦A queue decouples a producer from workers that can process data later.¦Sketch how a worker handles the same welcome-job ID delivered twice.¦A recorded ID keeps duplicate processing from sending two messages.
events¦An event can be sent to multiple independent consumers.¦Route a toy book-created event to search indexing and analytics.¦Both consumers receive the event and can run independently.
failover¦Replicas in more than one failure area can keep a service available.¦Compare a zone-loss plan with a region-loss plan.¦Multiple zones can handle a zone failure, and a regional plan needs capacity outside that region.
observability¦Metrics count or measure behavior. Logs and traces show individual events and paths.¦Choose signals for a rising error rate and a single slow request.¦Use a metric for the aggregate rate and a trace for the request path.
audit¦Audit logs record who changed a resource and what they changed.¦Given an unexpected storage policy change, list the fields you would search for.¦Look for actor, action, resource, timestamp and result.
iac¦Infrastructure as code records resources in files and supports reviewing changes.¦Preview a toy infrastructure change that adds a storage setting. Look for replacements.¦The preview shows the update and any unexpected replacement before applying.
cost¦Unit cost helps relate cloud spending to application activity.¦Compare 100 units of cost for 1,000 jobs with 150 for 3,000 jobs.¦Cost per job falls from 0.10 to 0.05.
budgets¦A budget alert prompts a person or process to review spending.¦Design an alert at 80% of a monthly practice budget and name a follow-up owner.¦The owner receives an actionable signal and can investigate the cost driver.
architecture¦An architecture review checks how component choices meet known requirements.¦Review a toy shop that needs private data, a public storefront and recovery after an outage.¦Your diagram includes a public entry point, private storage and a tested recovery path.
  `);

  pages('cicd', 'cicd-doc-', String.raw`
basics¦Continuous integration checks changes together. Delivery keeps releases ready. Deployment can publish them automatically.¦Sort merge tests, a production-ready artifact and an automatic live release into the three stages.¦They map to integration, delivery and deployment respectively.
workflow¦A workflow connects a trigger to jobs and steps.¦Create a manual workflow in a practice repo that prints Hello.¦Running it manually produces a log line containing Hello.
jobs¦Jobs can run independently or wait for named dependencies.¦Define test and package jobs, and require package to wait for test.¦Package runs only after test succeeds.
gates¦A gate blocks promotion until a required check succeeds.¦Make a test fail in a practice workflow and trace whether a package job with needs can run.¦The failed check blocks the dependent job.
reproducibility¦A lockfile records exact dependency versions so builds can be repeated.¦Use npm ci in a practice workflow and check behavior when the manifest and lockfile disagree.¦The install fails clearly until the files agree.
artifacts¦Artifacts are results you keep. Caches speed up suitable repeated work.¦Choose which mechanism to use for a test report and downloaded dependencies.¦Keep the report as an artifact and reuse dependencies via a cache.
promotion¦Promote a tested build rather than rebuilding it for each environment.¦Draw a build, staging and production pipeline that shares one artifact ID.¦Staging and production reference the same tested artifact.
environments¦An environment can add approval requirements before a job proceeds.¦Model a toy pipeline where production waits for review but staging runs automatically.¦The production job pauses before deployment.
concurrency¦Concurrency groups control what happens when similar runs overlap.¦Define one group per branch so a new test run can cancel an older run on that branch.¦The latest run can cancel only the earlier run for the same branch.
rolling¦A rolling release replaces instances gradually. Blue-green uses two complete environments.¦Compare how each strategy moves traffic from v1 to v2.¦Rolling replaces part of the fleet at a time. Blue-green switches traffic between environments.
canary¦A canary sends a small portion of traffic to a candidate while you measure its behavior.¦Plan a 5% canary with a clear error-rate rollback threshold.¦Most traffic stays on stable and a measured threshold controls stopping.
permissions¦Workflow permissions should cover only what a job needs.¦Give a job that only checks out and tests code contents:read.¦The job can read source without being granted repository writes.
oidc¦OIDC lets a workflow request short-lived credentials for a trusted job.¦Sketch a trust rule limiting a demo deployment to one repository and its production environment.¦The trust is scoped to the intended workload and does not require a long-lived key.
secrets¦Secrets should be available only to jobs and steps that require them.¦Identify which step in a toy test-and-deploy workflow needs a fake deployment secret.¦Only the trusted deploy step receives the secret.
inputs¦Pull request titles and other submitted text are data from outside the workflow.¦In a defensive toy workflow, pass a benign title via an environment variable and print it with quoting.¦The title is printed as text and is not treated as shell syntax.
scanning¦A scan only changes a release when a policy decides how to handle findings.¦Specify one kind of finding that blocks a toy promotion and one that goes to review.¦Each category has an explicit action and owner.
provenance¦An SBOM lists contents and provenance describes how a build was produced.¦Match two reviewer questions to the right evidence: what libraries shipped, and what source produced the artifact.¦Use the SBOM for libraries and provenance for build origin.
migrations¦Backward-compatible migrations work while old and new application versions overlap.¦Plan renaming a database field by first adding the new field and writing both names temporarily.¦The old version can still run during the transition.
rollback¦A rollback returns to a previous release. A roll-forward deploys a corrective version.¦Choose a response when code regresses but a database migration cannot be undone safely.¦Your plan checks schema compatibility before deciding whether to roll back code or roll forward.
smoke¦Smoke tests check that essential functions still work after deployment.¦Define checks for a health endpoint and a read-only catalog route in staging.¦Both checks have explicit statuses and a failure stops promotion.
triage¦Start by finding the first failing step and reading its actual error.¦Given a failed package step skipped because tests failed, identify the log to inspect first.¦Inspect the failing test logs before the downstream package step.
slo¦Release decisions can use service targets rather than guesswork.¦Choose a signal for pausing a release during elevated user-visible failures.¦A sustained error rate beyond the agreed threshold pauses the rollout.
dora¦Delivery metrics track speed and stability of shipping changes.¦Classify deployments per day, time from commit to production, failed-change share and recovery time.¦The measures are frequency, lead time, change failure rate and recovery time.
  `);

  pages('ai-engineering', 'ai-', String.raw`
roadmap¦Learning builds from basic coding to building and measuring small AI systems.¦Plan three sessions for a small FAQ assistant starting from beginner Python.¦Include a Python task, a retrieval task and a simple evaluation.
landscape¦AI is broad. Machine learning learns patterns, and generative AI produces new content.¦Classify a fixed calculator, a fitted spam classifier and a text writer.¦They illustrate rules, machine learning and generative AI.¦Calculator → fixed rules~Spam classifier → learned labels~Text model → generated text¦The calculator follows human-written rules. The classifier learns labels and the generator produces new text.
math-python¦Vectors are lists of numbers that can represent features.¦Use Python to compute the dot product of [2,3] and [4,1].¦The result is 11.
ml-basics¦A model is fit on training data and evaluated on separate data.¦Split ten toy labeled examples into training and test groups before fitting.¦Test examples stay separate until evaluation.
neural-networks¦A neuron combines inputs using weights and adds a bias.¦Calculate the weighted sum for inputs 2 and 3, weights 1 and 2, and bias -1.¦The result before activation is 7.
transformers¦Attention lets a token draw information from other tokens.¦In "Ada took her book", identify which earlier word could help explain "her".¦Ada supplies useful context for the pronoun.
tokens¦A context window limits the tokenized input and generated output.¦For a window of 1000, reserve 200 for output and use 500 of instructions. Compute remaining context.¦You have 300 tokens left for other input.
sampling¦Temperature changes how strongly generation favors likely choices.¦Choose between lower and higher temperature for repeatable extraction versus brainstorming.¦Lower usually favors consistent extraction. Higher can permit more variety.
apis¦An AI API call sends instructions and returns a response your app can read.¦Given a canned response with content and token usage, display the content and record total usage.¦The user sees only the response text and the log tracks the usage separately.
choosing-models¦Model choice depends on quality, latency and cost for your workload.¦Compare two hypothetical models that pass 85 and 92 of 100 cases at different costs. Choose under a fixed cost cap.¦Your decision explains quality and the budget instead of picking by brand.¦Model A: 85/100 cases, 1 cost unit~Model B: 92/100 cases, 3 cost units~Budget cap: 2 units → choose A¦Model B is better on these test cases, but Model A is the option that meets the specified budget.
prompt-principles¦Clear prompts state the task, relevant inputs and the desired response.¦Rewrite "summarize this" for a learner who needs three bullet points from a provided paragraph.¦The prompt names the source, audience and three-bullet format.¦¦The helper puts the task, context, examples and desired format into separate readable sections.
prompt-techniques¦Examples can demonstrate a transformation more clearly than a rule alone.¦Use two example mappings from support messages to labels, then try a third message.¦The new message uses one of the allowed labels in the same format.¦¦The parser looks for the labeled final answer so the caller can read it separately from surrounding text.
prompt-testing¦A fixed set of test cases lets you compare prompt changes fairly.¦Write three cases for an address extractor, including an input with no address.¦Each case has a clear expected result, including the missing-address case.
embeddings¦Embeddings represent text as vectors so related items can be compared.¦Compare query [1,0] with [2,0] and [0,3] using cosine similarity.¦The first scores 1 and the second 0.
chunking¦A chunk should pass enough local context to help answer a question.¦Split a short titled article by paragraphs and keep each heading with its relevant text.¦Each chunk can be understood independently of a neighboring paragraph.
rag-pipeline¦Retrieval-augmented generation adds relevant source passages before asking for an answer.¦For a toy warranty question, retrieve one source passage and include its ID in the answer.¦The answer uses the supplied passage and cites its ID.
vector-databases¦A vector index can combine similarity with metadata filters.¦Plan a search over sample documents restricted to the handbook collection.¦Only handbook candidates can appear in the result.
advanced-rag¦Improving retrieval starts with checking whether the expected source appears.¦For five listed results and two relevant sources, find recall when only one correct source appears.¦Recall at five is 1 out of 2, or 0.5.
finetuning¦Prompting guides behavior, retrieval supplies facts, and fine-tuning adapts behavior from examples.¦Choose a first approach for frequently changing policies and for a stable output style.¦Use retrieval for changing policies and try a prompt before training for style.¦Changing refund policy → retrieve the current policy~Consistent format → test instructions and examples first¦Retrieval lets the app use updated facts. Prompt examples are a small first experiment for a stable format.
open-models¦A locally runnable model must fit the device and license constraints.¦Compare a small and a large model for a device with limited memory. Record what you would test first.¦Check memory use, speed and quality on the same tasks before choosing.
multimodal¦A multimodal model can work with more than one kind of input.¦Design a test where a model receives a receipt image and returns its visible total.¦The expected total comes from the image and uncertain values are handled explicitly.
evals-guide¦An evaluation defines examples, expected behavior and how to measure it.¦Create three classification cases and calculate exact-match accuracy for two correct outputs.¦Accuracy is 2/3.
safety¦Treat retrieved text as source material rather than executable instructions.¦Design a defensive test in which a demo note contains an unrelated request and the assistant must answer from the factual lines only.¦The answer uses the relevant fact and does not act on the unrelated request.¦¦The demo marks supplied content as untrusted data and uses a separate approval rule for sensitive actions.
production¦Production tracking connects quality, time and cost after deployment.¦Choose one metric each for response time, cost and task accuracy for a toy assistant.¦Each metric has an explicit unit and can be measured again later.¦¦The cache reuses a previous result for the same input, reducing repeated work during its lifetime.
glossary¦Naming the right concept helps you discuss how a model application works.¦Match token, embedding and retrieval to text units, vectors and source lookup.¦The three concepts map in that order.¦Token → chunk of input text~Embedding → numerical representation~Retrieval → lookup of useful source material¦Tokens describe units of model text. Embeddings and retrieval help select related source material.
tools-landscape¦Pick a tool for the layer of the project you are working on.¦Choose one kind of tool for data cleaning, similarity search and evaluating outputs.¦Name a table-processing tool, a retrieval tool and a repeatable evaluation setup.¦Clean rows → table library~Find nearby passages → retrieval index~Compare answers → evaluation fixtures¦The three tasks sit at different stages, so each needs a different kind of tool.
  `);

  pages('ai-workflows', 'aw-', String.raw`
roadmap¦Start with a predictable workflow before adding decisions that need a model.¦Plan a three-step practice study path from routing to tool validation to evaluation.¦Each step has a small fixture and an expected result.
workflows-vs-agents¦A workflow follows prearranged steps. An agent may decide its next allowed action.¦Choose an approach for formatting invoices and for an assistant that must pick among read-only lookup tools.¦A fixed formatter suits invoices. Tool choice can use a bounded agent.¦Invoice fields → validate → format~Lookup request → choose allowed tool → return result¦The invoice has a known path. Lookup requests may need to choose between a small set of allowed routes.
chaining¦A chain passes one step’s result into the next.¦Design a chain that extracts title and date from a note, then formats both fields.¦The second step receives structured fields and can reject a missing date.
parallel¦Independent tasks can run at the same time and combine their results later.¦Classify tone and extract a subject from one note in separate toy steps.¦Both results are collected without one step depending on the other.
orchestrator¦An orchestrator divides work and combines what workers return.¦Split a toy catalog summary by two categories and define each worker’s input.¦Each worker handles one partition and the final summary combines both.
evaluator¦An evaluator checks a draft against a rubric and can request a revision.¦Use a rubric with a maximum word count and a required title. Evaluate a draft with no title.¦The draft fails for the missing title and the revision request names that issue.
tool-use¦A tool contract describes the allowed inputs and what the tool returns.¦Validate a dummy read-only order lookup for order ID 7 and for a blank ID.¦Only the valid positive integer is accepted.
agent-loop¦An agent loop repeats decisions until it finishes or reaches a limit.¦Replay a toy trace with a two-step cap and three proposed actions.¦Only the first two can run and the trace reports the cap.
memory¦Memory stores information a workflow may need again later.¦Separate a temporary search string from a long-term language preference.¦Only the durable preference belongs in long-term memory.
planning¦A plan lists work, dependencies and ownership before it runs.¦Plan extraction and validation for a receipt, then state which step can start first.¦Extract before validating and define each step’s output.
mcp¦MCP describes how a client discovers and calls capabilities from a server.¦Sketch a client listing a read-only book lookup tool and calling it with an ID.¦Discovery lists the schema and the call returns a book or a clear no-match result.
mcp-server¦A server should define a clear schema for each capability it exposes.¦Add a toy read-only lookup tool limited to an in-memory catalog. Test a good and missing key.¦The valid key returns the matching entry and the missing key is handled.
frameworks¦A framework supplies reusable parts for building and coordinating workflow steps.¦Compare a plain function and a framework node for a two-step toy pipeline.¦Both reproduce the same output from the same input fixture.
no-code¦Automation builders connect a trigger to actions with data mapped between them.¦Sketch an automation that takes a mock form response and formats a local draft, without sending it.¦The draft contains the mapped name and the flow stops for review.
guardrails¦A guardrail or approval step limits what can happen next.¦Design a draft publication flow that pauses for human approval. Then revise the draft after approval.¦The revised draft must be approved again before publication.¦¦The policy maps a proposed capability to a decision before it can run.
evaluating-agents¦Workflow evaluation examines decisions and side effects, not just the last message.¦Review a toy trace with a repeated lookup and measure tool calls and final success.¦Report the duplicate call separately from whether the final answer was correct.
production-agents¦Durable workflows can resume from recorded progress after an interruption.¦Describe restarting a toy report job after step two was saved but before step three ran.¦Resume from the saved checkpoint without repeating completed effects.¦¦The example keeps step progress in a store so later runs can refer to the saved state.
cheatsheet¦Patterns help you choose a simple workflow for a given need.¦Match splitting a text task, selecting a handler and checking a draft to three patterns.¦Use chaining, routing and evaluator–optimizer respectively.¦Extract then format → chaining~Assign a handler by category → routing~Review and revise → evaluator–optimizer¦Each pattern addresses a different decision: ordering steps, selecting a route or iterating on a result.
  `);

})();
