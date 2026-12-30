// Guided walkthroughs use the same example renderer and browser runtimes as the reference pages.
(() => {
  function guide(track, pageId, intro, example, walkthrough, task, outcome) {
    const page = window.DOCS[track]?.flatMap(section => section.pages).find(page => page.id === pageId);
    if (!page || page.guide) throw new Error('Invalid guided lesson ' + track + '/' + pageId);
    page.guide = { intro, example, walkthrough, task, outcome };
  }

  guide('javascript', 'functions',
    'A function gives a set of steps a name. Parameters are the inputs. Return sends the result back to the code that called the function, where it can be printed or used again.',
    TRY(`function ticketTotal(price, quantity) {
  return price * quantity;
}

const total = ticketTotal(8, 3);
console.log(total);`),
    'The call gives price the value 8 and quantity the value 3. The function returns 24. The console prints that returned value.',
    'Add a third parameter, delivery, and add it once to the total. Replace the call with two calls that print ticketTotal(8, 3, 5) and ticketTotal(8, 0, 0).',
    'The output is 29 and then 0. If the first result is 39, the delivery fee was multiplied by the quantity.');

  guide('python', 'py-for',
    'A for loop takes one item at a time from a collection. You can keep a running total by starting a variable at zero, then updating it once per item.',
    TRY(`points = [3, 2, 5]
total = 0
for points_this_round in points:
    total += points_this_round
print(total)`),
    'The loop updates total to 3, then 5, then 10. print is outside the loop, so it runs once.',
    'Change points to [4, 1, 6, 0]. Add an if inside the loop so only scores of at least 4 contribute to total. Run it again with an empty list.',
    'The first run prints 10. The empty list prints 0 because the loop body never runs.');

  guide('dsa', 'dsa-doc-prefix-sums',
    'A prefix sum stores the total up to a position. Subtracting two stored totals gives the sum between them, so repeated range queries can reuse the same work.',
    TRY(`const values = [2, 5, 3, 4];
const prefix = [0];
for (const value of values) {
  prefix.push(prefix[prefix.length - 1] + value);
}
console.log(prefix[3] - prefix[1]);`),
    'prefix[3] counts the first three values. Subtracting prefix[1] removes the first value, leaving 5 + 3 = 8.',
    'Write a function sumRange(start, end) that returns the inclusive sum for zero-based indices. Keep the same prefix array and try ranges 0 through 3 and 2 through 2.',
    'The whole range returns 14. The single-position range returns 3. Use prefix[end + 1] so the end index is included.');

  guide('html', 'html-labels',
    'A label tells people what to put in a form field. Match the label’s for value to the field’s id so clicking the label can focus its field.',
    CODE(`<label for="email">Email address</label>
<input id="email" name="email" type="email">`, 'html'),
    'The input gets its visible label because both attributes use email. The name is the key used when the form submits its value.',
    'Add a Display name field in the same HTML file. Give it a unique id and name and connect it to its own label. Open the file in your browser and click both labels.',
    'Each label focuses the matching input. Pressing Tab moves between the two fields in document order.');

  guide('css', 'css-flexbox',
    'Flexbox arranges the direct children of a container along a row or column. Use it when the items belong on one main line and need consistent spacing.',
    CODE(`<nav class="menu">
  <a href="#home">Home</a>
  <a href="#about">About</a>
</nav>
<style>
  .menu {
    display: flex;
    gap: 12px;
  }
</style>`, 'html'),
    'The nav is the flex container. Its links sit in a row by default and gap puts 12 pixels between them.',
    'Add a Contact link and make the menu a column. Keep the 12-pixel spacing, then switch it back to a row without editing the links.',
    'The three links stack in a column with two gaps. Changing flex-direction back to row places them beside each other.');

  guide('typescript', 'ts-union-types',
    'A union lists the values a variable can accept. A union of exact strings is useful for a small set of choices, such as the statuses an order can have.',
    TRY(`type Status = "queued" | "done";

function label(status: Status): string {
  return status === "done" ? "Ready" : "Waiting";
}

console.log(label("queued"));
console.log(label("done"));`),
    'Status accepts two exact strings. The function turns each stored status into a label a person can read.',
    'Add "failed" to Status and give it the label "Try again". Keep both existing labels. In a TypeScript editor, try calling label("unknown") to check the type.',
    'The three valid inputs produce Waiting, Ready, and Try again respectively. A TypeScript type checker rejects "unknown".');

  guide('react', 'react-props',
    'Props are the inputs a parent passes to a component. The same component can display different content when each use gets different props.',
    TRY(`function Badge({ name }) {
  return <p>Member {name}</p>;
}

export default function App() {
  return <><Badge name="Ada" /><Badge name="Lin" /></>;
}`),
    'App renders Badge twice. The same function reads a different name each time.',
    'Add a role prop to Badge and show it after the name. Give Ada the role Designer and Lin the role Developer. Add a third Badge with your own values.',
    'The preview shows Member Ada (Designer), Member Lin (Developer), and your third member with their own role.');

  guide('angular', 'ng-interpolation',
    'Interpolation displays a value from a component inside its template. Put the expression inside double curly braces where the text should appear.',
    TRY(`import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: '<p>Books selected {{ quantity }}</p>',
})
export class App {
  quantity = 2;
}`),
    'When the template renders, Angular reads quantity from App and displays 2 in the paragraph.',
    'Set quantity to 3 and add a second paragraph that displays the cost at 5 per book. Calculate the cost with an expression inside interpolation.',
    'The preview displays 3 selected books and a cost of 15. Changing quantity should update both values when you run it again.');

  guide('nextjs', 'nextjs-doc-handlers',
    'A Route Handler answers requests to a URL. In the App Router, the folders give the URL its path, and a named export such as GET says which HTTP method the handler answers.',
    CODE(`// app/api/books/route.js
export function GET() {
  return Response.json({ count: 2 });
}`, 'js'),
    'A GET request to /api/books receives a JSON response with a count of 2.',
    'In an App Router project, add app/api/movies/route.js. Return JSON with a count of 3 and a category of "movies". Start your development server and request /api/movies.',
    'The new URL responds with status 200 and a JSON object containing count 3 and category "movies".');

  guide('java', 'java-doc-methods',
    'A method packages work you can call by name. The parameter types describe what goes in, and the return type describes the value the caller gets.',
    CODE(`class Main {
    static int total(int price, int quantity) {
        return price * quantity;
    }

    public static void main(String[] args) {
        System.out.println(total(6, 4));
    }
}`, 'java'),
    'total takes two integers, multiplies them, and returns an integer. main prints 24.',
    'Add a method discountedTotal that takes price, quantity, and an integer discount for the whole order. Use total inside it. Print the result for price 6, quantity 4, and discount 5.',
    'The result is 19. With a discount of 0, the result is 24.');

  guide('spring-boot', 'spring-boot-doc-properties',
    'External configuration lets the same application start with different settings. Put settings such as the server port in configuration so you can change them without editing a controller.',
    CODE(`# src/main/resources/application.properties
server.port=8081`, 'properties'),
    'Spring Boot reads server.port when it starts the embedded web server. Requests to your application then use port 8081.',
    'In a local Spring Boot web project, change server.port to 8082 and restart the app. Request a route you already have on the new port.',
    'The startup log shows port 8082 and the existing route responds at that port.');

  guide('nodejs', 'node-path',
    'The path module builds and inspects path strings. It can combine path segments without opening a file. The posix variant always uses forward slashes, which is handy for examples with portable output.',
    TRY(`const path = require("node:path");
const report = path.posix.join("reports", "2026", "sales.csv");
console.log(report);
console.log(path.posix.extname(report));`),
    'join combines the three pieces into reports/2026/sales.csv. extname reads the final extension, including the dot.',
    'Create a path to notes.txt inside archive/drafts. Use basename and extname to print its filename and extension separately.',
    'The two lines are notes.txt and .txt.');

  guide('csharp', 'csharp-doc-methods',
    'A method accepts inputs and can return a result. Use a descriptive name so you can tell what it does wherever it is called.',
    CODE(`using System;

static int Total(int price, int quantity) {
    return price * quantity;
}

Console.WriteLine(Total(5, 3));`, 'csharp'),
    'Total receives integers 5 and 3 and returns 15. Console.WriteLine displays that returned value.',
    'In a .NET console project, add TotalWithFee that calls Total and adds a flat fee. Print the totals for 5, 3, 2 and for 5, 0, 0.',
    'The application prints 17 and then 0.');

  guide('golang', 'go-doc-functions',
    'A Go function can return more than one value. The caller can assign each result to a separate variable in a single statement.',
    CODE(`package main

import "fmt"

func splitMinutes(total int) (int, int) {
    return total / 60, total % 60
}

func main() {
    hours, minutes := splitMinutes(95)
    fmt.Println(hours, minutes)
}`, 'go'),
    'Integer division gives whole hours. The remainder gives the minutes left over, so this prints 1 35.',
    'Rename the function to splitSeconds and return whole minutes plus leftover seconds. Call it with 125 and then 60.',
    'The program prints 2 5 and then 1 0.');

  guide('api-design', 'api-doc-status',
    'An HTTP status code tells the caller what happened before they read the response body. Pick the code that describes the outcome so clients can react correctly.',
    CODE(`POST /books

HTTP/1.1 201 Created
Location: /books/42
Content-Type: application/json

{"id":42,"title":"Atlas"}`, 'http'),
    'This service created a book. The 201 status tells the caller that it was created, and Location identifies the new resource.',
    'Write the status and one sentence of reasoning for three outcomes in a book API. A new book is created, an existing book is returned, and a requested book ID does not exist.',
    'Use 201 Created, 200 OK, and 404 Not Found in that order.');

  guide('system-design', 'system-design-doc-capacity',
    'A capacity estimate turns a daily total into a rate you can use to reason about traffic. Start with the average, then apply a peak multiplier if busy periods are heavier.',
    TRY(`const requestsPerDay = 864000;
const secondsPerDay = 24 * 60 * 60;
const average = requestsPerDay / secondsPerDay;
console.log(average);
console.log(average * 3);`),
    'Dividing by 86,400 seconds gives 10 requests per second on average. A threefold peak gives 30.',
    'Estimate average and peak requests per second for 1,728,000 daily requests with a fourfold peak. Change the inputs in the example and verify your calculation.',
    'The average is 20 requests per second and the estimated peak is 80.');

  guide('sql', 'sql-filter',
    'Use WHERE when you only want some rows from a table. The condition is evaluated for each row, and the query keeps a row when the condition is true.',
    TRY(`WITH books(title, pages) AS (
  VALUES ('Atlas', 120), ('Field Guide', 80), ('Map Book', 200)
)
SELECT title, pages
FROM books
WHERE pages >= 100
ORDER BY pages;`),
    'The rows for Atlas and Map Book pass the 100-page condition. Field Guide has 80 pages and is left out.',
    'Change the filter to keep books between 80 and 120 pages inclusive. Use BETWEEN and keep the ordering by page count.',
    'The first row is Field Guide with 80 pages. The second is Atlas with 120 pages. The endpoints are included.');

  guide('postgresql', 'pg-doc-aggregate',
    'GROUP BY puts rows that share a value into one group. An aggregate such as COUNT or SUM then produces a result for each group.',
    CODE(`WITH sales(team, amount) AS (
  VALUES ('North', 12), ('South', 7), ('North', 5)
)
SELECT team, SUM(amount) AS total
FROM sales
GROUP BY team
ORDER BY team;`, 'sql'),
    'North appears twice, so its amounts add up to 17. South has one row with a total of 7.',
    'Add a South sale for 10. Add a COUNT(*) column named sale_count and run the query in a PostgreSQL practice database.',
    'Both teams have a total of 17 and a sale_count of 2. North appears before South.');

  guide('mongodb', 'mongo-doc-query',
    'A MongoDB filter decides which documents to include. A projection decides which fields to return from those documents.',
    CODE(`db.guideBooks.insertMany([
  { title: "Atlas", pages: 120 },
  { title: "Field Guide", pages: 80 },
  { title: "Map Book", pages: 200 }
]);
db.guideBooks.find({ pages: { $gte: 100 } }, { _id: 0, title: 1 })
  .sort({ title: 1 });`, 'javascript'),
    'The filter keeps books with at least 100 pages. The projection returns their titles and hides the default _id field.',
    'In a fresh practice collection, change the query to return title and pages for books below 150 pages. Sort by page count ascending.',
    'Field Guide appears first with 80 pages, then Atlas with 120. Map Book is excluded and _id stays hidden.');

  guide('pandas', 'pandas-doc-filter',
    'A pandas filter is a series of True and False values. Use it to choose rows, then specify the columns you want to keep.',
    TRY(`import pandas as pd

books = pd.DataFrame({
    "title": ["Atlas", "Field Guide", "Map Book"],
    "pages": [120, 80, 200],
})
print(books.loc[books["pages"] >= 100, ["title", "pages"]].to_string(index=False))`),
    'The comparison creates one True or False per row. loc keeps the True rows and the two named columns.',
    'Make a mask that keeps books with at least 80 and at most 120 pages. Sort by pages before printing, with the row index hidden.',
    'Field Guide with 80 pages comes first, followed by Atlas with 120. Both ends of the range are included.');

  guide('git', 'git-doc-stage',
    'Staging selects what will go into your next commit. You can change two files and stage just one when you want the commit to cover a single change.',
    CODE(`git status --short
git add notes.txt
git diff --cached --name-only`, 'bash'),
    'git add places the current version of notes.txt in the staging area. The last command lists files staged for the next commit.',
    'In a scratch repository, create notes.txt and ideas.txt using your editor. Stage only notes.txt and check both the staged list and git status.',
    'The staged list contains notes.txt only. Git status still lists ideas.txt as untracked.');

  guide('linux', 'linux-doc-sort-uniq',
    'uniq groups matching lines when they are next to each other. Sort first to bring matching lines together, then use uniq -c to count them.',
    CODE(`printf '%s\\n' apple pear apple | sort | uniq -c`, 'bash'),
    'sort puts both apple lines together. uniq -c prints the number of occurrences alongside each distinct line.',
    'Count the lines pear, apple, pear, orange, pear in Bash. Add a final sort -nr so the most frequent item appears first.',
    'Pear appears first with a count of 3. Apple and orange each have a count of 1.');

  guide('docker', 'docker-doc-dockerfile',
    'A Dockerfile describes how to build an image. FROM chooses a starting image, and CMD sets what should run when a container starts.',
    CODE(`FROM busybox:1.37
CMD ["echo", "Hello from the container"]`, 'dockerfile'),
    'This image uses BusyBox as its starting point. A container created from it runs echo, prints a line, and exits.',
    'In a scratch folder, save the example as Dockerfile and change the message to "Ready to learn". Build it with docker build -t guide-hello . and run it with docker run --rm guide-hello.',
    'The container prints Ready to learn and exits. Running a second container from the same image prints the same line.');

  guide('kubernetes', 'k8s-doc-labels',
    'A label is a key and value attached to a Kubernetes object. A selector uses those labels to pick a group of objects, even when the objects have different names.',
    CODE(`# Example labels attached to three pods
notes-web: {app: notes, tier: web}
notes-worker: {app: notes, tier: worker}
shop-web: {app: shop, tier: web}

# Select both notes pods
kubectl get pods -n practice -l app=notes`, 'text'),
    'The selector app=notes checks the app label. It matches notes-web and notes-worker because they share that value.',
    'Write a selector for only notes-web. Then predict what tier=web selects by itself. Verify against the three label sets shown here, or use equivalent pods in a practice namespace.',
    'app=notes,tier=web matches only notes-web. tier=web alone matches notes-web and shop-web.');

  guide('cloud', 'cloud-doc-backups',
    'Recovery planning asks how much recent data you can afford to lose and how long the service can be down. Those targets guide how often you back up and how you test restoration.',
    CODE(`Recovery point objective (RPO)     15 minutes
Recovery time objective (RTO)      60 minutes
Lost data in a restore drill       10 minutes
Time to restore in the drill       40 minutes`, 'text'),
    'The drill meets both targets. Losing 10 minutes is within the 15-minute data loss target, and restoring in 40 minutes is within the 60-minute downtime target.',
    'Evaluate a second drill that lost 20 minutes of data and restored in 30 minutes. Identify the missed target and propose one change to help meet it.',
    'The drill misses the RPO and meets the RTO. More frequent backups or point-in-time recovery can reduce the data loss. Retest with the same failure scenario.');

  guide('cicd', 'cicd-doc-matrix',
    'A build matrix runs the same job with different settings. Use one when you need to check that the same project works with several supported runtime versions.',
    CODE(`name: Runtime versions
on: workflow_dispatch
jobs:
  verify:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [22, 24]
    steps:
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node }}
      - run: node --version`, 'yaml'),
    'The matrix creates two jobs, each with its own matrix.node value. The setup step selects that version before node --version prints it.',
    'Add an os axis for ubuntu-latest and windows-latest. Use matrix.os for runs-on. List the jobs you expect before you run the workflow in a practice repository.',
    'Expect four combinations. Each of the two Node versions runs once on Ubuntu and once on Windows.');

  guide('ai-engineering', 'ai-structured-output',
    'Structured output makes a model response easier for software to read. Parsing JSON tells you whether the text has valid syntax. Checking its fields tells you whether your app can use the data.',
    TRY(`import json

reply = '{"category": "shipping", "urgent": false}'
data = json.loads(reply)
allowed = {"shipping", "billing"}
valid = (
    isinstance(data, dict)
    and isinstance(data.get("category"), str)
    and data.get("category") in allowed
    and type(data.get("urgent")) is bool
)
print(valid)`),
    'The canned response parses as a dictionary. Its category is on the allowed list and urgent is a JSON boolean, so the script prints True.',
    'Try a billing reply with urgent set to true. Then change true to the JSON string "true" and try an unknown category. Keep the allowed categories the same.',
    'The billing response with the boolean passes. The string and unknown category fail validation.');

  guide('ai-workflows', 'aw-routing',
    'A router decides which workflow should handle an item. Start with a short list of supported routes and decide where unexpected inputs go.',
    TRY(`def route(category):
    destinations = {"billing": "payments", "shipping": "delivery"}
    return destinations.get(category, "human review")

for category in ["shipping", "unknown"]:
    print(route(category))`),
    'The recorded shipping request goes to delivery. An unrecognized category goes to human review.',
    'Add returns as a supported category and send it to the refunds queue. Test returns, billing, and an empty category in that order.',
    'The three lines are refunds, payments, and human review. Existing billing behavior stays available.');
})();
