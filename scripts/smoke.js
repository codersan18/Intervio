// End-to-end smoke test: launches the real app, drives each view, and saves screenshots.
// Usage: npx electron scripts/smoke.js [screenshotDir]
const { app } = require('electron');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve(process.argv.find(a => a.startsWith('--shots='))?.slice(8) || path.join(__dirname, '..', 'dist', 'smoke'));
fs.mkdirSync(outDir, { recursive: true });
app.setPath('userData', path.join(outDir, 'userdata'));

require('../main.js');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Minimal mock of an OpenAI-compatible /chat/completions endpoint.
const mockLog = [];
function startMockAI() {
  const http = require('http');
  let q = 0;
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
      mockLog.push({ auth: req.headers.authorization, messages: data.messages });
      const last = data.messages[data.messages.length - 1].content;
      let content;
      if (/connection test/.test(data.messages[0].content)) content = 'Hello from mock!';
      else if (/interview is now over/i.test(last)) {
        content = '```json\n' + JSON.stringify({
          overall: 72, summary: 'Solid fundamentals.', strengths: ['Clear REST explanation'], improvements: ['Discuss cache invalidation'],
          perQuestion: [1, 2, 3].map(n => ({ question: `Mock question ${n}?`, score: 7, feedback: 'Good.', idealAnswer: 'An ideal answer.' })),
        }) + '\n```';
      } else { q++; content = `Thanks. **Question ${q}:** Can you explain mock topic ${q}?`; }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content } }] }));
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server.address().port)));
}
const failures = [];

app.on('browser-window-created', (_e, win) => {
  win.webContents.on('console-message', (e) => {
    const msg = e.message;
    if (e.level === 'error' || e.level === 3) failures.push('console error: ' + msg);
  });
  win.webContents.once('did-finish-load', async () => {
    const js = (code) => win.webContents.executeJavaScript(code);
    const shot = async (name) => {
      await sleep(400);
      const img = await win.webContents.capturePage();
      fs.writeFileSync(path.join(outDir, name + '.png'), img.toPNG());
    };
    const click = (sel) => js(`document.querySelector(${JSON.stringify(sel)}).click()`);
    const waitFor = async (expr, ms = 15000) => {
      const t = Date.now();
      while (Date.now() - t < ms) { if (await js(expr)) return true; await sleep(200); }
      throw new Error('Timed out waiting for: ' + expr);
    };
    const check = (label, ok) => { console.log((ok ? '  ✓ ' : '  ✖ ') + label); if (!ok) failures.push(label); };

    try {
      await sleep(800);
      await shot('1-dashboard');
      check('dashboard renders', await js(`!!document.querySelector('.hero')`));

      // Learn → JS lesson, solve exercise with the solution
      await click('[data-view=learn]'); await shot('2-learn');
      await js(`document.querySelector('[data-track=javascript]').click()`);
      await js(`document.querySelector('[data-lesson=js-arrays]').click()`);
      await js(`window.confirm = () => true; document.querySelector('#show-sol').click()`);
      await click('#check');
      await waitFor(`document.querySelector('#out').textContent.includes('exercise complete')`);
      check('JS lesson exercise passes', true);
      await shot('3-lesson-js');

      // Python lesson (needs internet the first time for Pyodide)
      await click('[data-view=learn]');
      await js(`document.querySelector('[data-track=python]').click()`);
      await js(`document.querySelector('[data-lesson=py-strings]').click()`);
      await js(`window.confirm = () => true; document.querySelector('#show-sol').click()`);
      await click('#check');
      try {
        await waitFor(`document.querySelector('#out').textContent.includes('exercise complete')`, 120000);
        check('Python lesson exercise passes (Pyodide)', true);
      } catch (e) {
        check('Python lesson exercise passes (Pyodide): ' + await js(`document.querySelector('#out').textContent`), false);
      }
      await shot('4-lesson-py');

      // Practice: wrong starter fails, solution passes, in JS and Python
      await click('[data-view=practice]'); await shot('5-practice');
      await js(`document.querySelector('[data-problem=two-sum]').click()`);
      await js(`document.querySelector('[data-lang=js]').click()`);
      await click('#reset');
      await click('#run');
      await waitFor(`/tests passed|Error|error/.test(document.querySelector('#out').textContent)`);
      check('starter fails tests', await js(`!document.querySelector('#out').textContent.includes('All tests passed')`));
      await click('#solution');
      await click('#run');
      await waitFor(`document.querySelector('#out').textContent.includes('All tests passed')`);
      check('JS solution passes all tests', true);
      await click('#hint');
      await shot('6-problem-js');
      await js(`document.querySelector('[data-lang=py]').click()`);
      await click('#solution');
      await click('#run');
      await waitFor(`document.querySelector('#out').textContent.includes('All tests passed')`, 60000);
      check('Python solution passes all tests', true);
      await shot('7-problem-py');

      // Infinite loop is stopped by the timeout
      await js(`document.querySelector('[data-lang=js]').click()`);
      await js(`document.querySelector('.editor').value = 'function twoSum(){ while(true){} }'; document.querySelector('.editor').dispatchEvent(new Event('input'))`);
      await click('#run');
      await waitFor(`document.querySelector('#out').textContent.includes('Time limit')`, 10000);
      check('infinite loop is terminated', true);
      await click('#reset');

      // Offline mock interview, full run
      await click('[data-view=interview]'); await shot('8-interview-setup');
      await js(`document.querySelector('[data-role=frontend]').click(); document.querySelector('#count').value='3'`);
      await click('#start');
      await waitFor(`!document.querySelector('#answer').disabled`);
      const answers = [
        'A closure is a function that remembers variables from its lexical scope even after the outer function returns, useful for private state like a counter factory.',
        'Flexbox is one-dimensional along a single axis, grid is two-dimensional rows and columns, both help align and justify layout.',
        'I am not sure.',
      ];
      for (const a of answers) {
        await waitFor(`!document.querySelector('#answer') || !document.querySelector('#answer').disabled`);
        if (!(await js(`!!document.querySelector('#answer')`))) break;
        await js(`document.querySelector('#answer').value = ${JSON.stringify(a)}; document.querySelector('#send').click()`);
        await sleep(300);
      }
      await shot('9-interview-chat');
      await waitFor(`!!document.querySelector('#view-report')`);
      await click('#view-report');
      check('report shows a score', await js(`!!document.querySelector('.score-ring')`));
      await shot('10-report');

      await click('[data-view=settings]'); await shot('11-settings');
      await click('[data-view=dashboard]'); await shot('12-dashboard-after');
      check('dashboard counts progress', await js(`document.querySelector('.stat .num').textContent.startsWith('2')`));

      // AI interview path against a local mock OpenAI-compatible server
      const port = await startMockAI();
      await js(`window.intervio.saveSettings({ provider: 'openai', openai: { baseUrl: 'http://127.0.0.1:${port}/v1', model: 'mock', apiKey: 'test-key' } })`);
      const test = await js(`window.intervio.testAI({ provider: 'openai' })`);
      check('AI connection test works', test.ok);
      await new Promise(r => { win.webContents.once('did-finish-load', r); win.webContents.reload(); });
      await sleep(1200);
      await click('[data-view=interview]');
      await js(`document.querySelector('[data-role=backend]').click(); document.querySelector('#count').value='3'`);
      await click('#start');
      for (let i = 0; i < 3; i++) {
        await waitFor(`!!document.querySelector('#view-report') || (document.querySelector('#answer') && !document.querySelector('#answer').disabled)`);
        await js(`document.querySelector('#answer').value = 'My answer number ${i + 1} about REST and caching.'; document.querySelector('#send').click()`);
        await sleep(300);
      }
      await waitFor(`!!document.querySelector('#view-report')`);
      await shot('13-ai-interview-chat');
      await click('#view-report');
      check('AI report parsed (score 72)', await js(`document.querySelector('.score-ring').textContent.trim() === '72'`));
      await shot('14-ai-report');
      const ai = mockLog;
      check('AI got system prompt + hidden question notes', ai[1]?.messages[0].role === 'system' && /question 1 of 3/.test(JSON.stringify(ai[2]?.messages)));
      check('API key sent as Bearer', ai.every(r => r.auth === 'Bearer test-key'));
    } catch (err) {
      failures.push(String(err.stack || err));
      await shot('error');
    }
    console.log(failures.length ? '\nFAILURES:\n' + failures.join('\n') : '\nSmoke test passed.');
    console.log('Screenshots: ' + outDir);
    app.exit(failures.length ? 1 : 0);
  });
});
