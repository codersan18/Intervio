<p align="center"><img src="build/icon.png" width="96" alt="Intervio logo"></p>

<h1 align="center">Intervio</h1>
<p align="center"><b>Free, open-source website for interview preparation.</b><br>
Learn coding languages · work out on coding problems · take AI mock interviews.</p>

<p align="center">
  <a href="https://codersan18.github.io/Intervio/"><b>🌐 Open Intervio → codersan18.github.io/Intervio</b></a>
</p>

No sign-up, no install — it runs entirely in your browser (desktop and mobile).

---

## Features

### 📚 Learn
Short, interactive lessons with a code editor built in. Every lesson has a runnable example and an exercise that is checked automatically.
- **JavaScript** — variables, loops, functions, arrays, objects, strings, closures, classes, async/await
- **Python** — types, loops, functions, lists, dicts & sets, strings, OOP, exceptions
- **Data Structures & Algorithms** — Big-O, hash maps, two pointers, sliding window, stacks, binary search, recursion

### 💪 Practice (workouts)
16 interview-style coding problems (Easy → Hard) such as Two Sum, Valid Parentheses, Merge Intervals, Number of Islands and Coin Change. Solve them in **JavaScript or Python**; your code runs against test cases right inside the app. Get hints, ask the AI for a personalised hint, or reveal the solution.

### 🎤 AI mock interviews
Realistic interviews for **Frontend, Backend, Python, Java, DSA, SQL and Behavioral/HR** roles at intern → senior level. The interviewer asks one question at a time, reacts to your answers, and gives you a **scored feedback report** with strengths, improvements and model answers. Optional text-to-speech reads the questions aloud.

### 📈 Progress tracking
Dashboard with completed lessons, solved problems, interview scores and a daily streak. Everything is stored locally in your browser.

## 100% free

Intervio is MIT-licensed and costs nothing. For the AI interviewer you can choose any of these **free** options in **Settings**:

| Option | Cost | Setup |
|---|---|---|
| **Built-in interviewer** | Free, offline | None — works out of the box |
| **[Ollama](https://ollama.com/download)** (local AI) | Free, private, offline | Install Ollama, run `ollama pull llama3.2`, click *Detect models* |
| **Google Gemini** | Free tier | Free key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| **Groq / OpenRouter** (OpenAI-compatible) | Free tiers / free models | Free key from [console.groq.com/keys](https://console.groq.com/keys) or [openrouter.ai/keys](https://openrouter.ai/keys) |

API keys stay in your browser and are only sent to the provider you choose.

> **Ollama on the website:** browsers need Ollama's permission to talk to it. Set the environment variable `OLLAMA_ORIGINS=https://codersan18.github.io` and restart Ollama.

> Python runs in the browser with [Pyodide](https://pyodide.org). The first time you run Python it downloads the runtime (~10 MB).

## Optional desktop app

The same app is also available as a desktop app from the [Releases page](https://github.com/codersan18/Intervio/releases/latest):

- **Windows**: `Intervio-Setup-x.y.z.exe` (installer) or `Intervio-Portable-x.y.z.exe` (no install). Windows SmartScreen may warn because the app is not code-signed — click *More info → Run anyway*.
- **macOS**: `.dmg` (`-arm64` for Apple Silicon). The app is not notarized: right-click the app → *Open* the first time.
- **Linux**: `.AppImage` (make it executable and run) or `.deb`.

## Run from source

The website is plain HTML/CSS/JS in `src/` — no build step. Serve that folder with any static server:

```bash
git clone https://github.com/codersan18/Intervio.git
cd Intervio/src
python -m http.server 8000   # then open http://localhost:8000
```

Every push to `main` redeploys the website to GitHub Pages automatically.

For the desktop app or the test scripts you need [Node.js](https://nodejs.org) 20+ and `npm install`.

| Command | What it does |
|---|---|
| `npm start` | Run the desktop app |
| `npm test` | Verify every lesson and problem solution produces the expected output |
| `npx electron scripts/smoke.js` | End-to-end UI test of the real app (saves screenshots to `dist/smoke`) |
| `npm run dist` | Build installers for your OS into `dist/` |

## Releasing

Push a version tag and GitHub Actions builds Windows, macOS and Linux installers and publishes a release:

```bash
npm version patch   # bumps package.json and creates a tag like v1.0.1
git push --follow-tags
```

## Project structure

```
src/                    The website (deployed to GitHub Pages as-is)
  index.html, styles.css, app.js   UI and views
  ai-core.js            AI provider calls + settings (shared with the desktop app)
  web-bridge.js         Browser storage for settings
  interview.js          Mock interview engine (AI + offline)
  runner.js             Code execution manager (time limits)
  workers/              Sandboxed JavaScript and Python (Pyodide) runners
  data/                 Lessons, practice problems, interview question bank
scripts/                Content validator, smoke test, icon generator
main.js, preload.js     Optional Electron desktop wrapper
```

## Contributing

New lessons, problems and interview questions are very welcome — they live in plain JavaScript files under `src/data/`. Run `npm test` to check that your solutions and expected outputs are correct before opening a pull request.

## License

[MIT](LICENSE)
