# GRE Tutor: a skill, a timed mock test, and an MCP server

This turns an AI assistant into **Dr. Vale**, a GRE instructor with 20+ years of experience. Dr. Vale runs mock tests the way the real exam runs them: timed, no hints, and adaptive by section. Afterwards Dr. Vale teaches like a professional: explains why each trap worked, keeps an error log, scores your essay, and builds a study plan.

The same project gives you three things:

| Piece | Works in |
|---|---|
| **Claude skill** (`SKILL.md`) | Claude Code, Claude.ai, Claude Desktop |
| **MCP server** (`mcp/server.js`, no dependencies, Node 18+) | Claude Desktop / Code / claude.ai, **ChatGPT**, **Gemini CLI**, **Grok (xAI API)**, and any other MCP client |
| **Browser test** (`test.html`) | Any browser, no install |

## What's in v2

- **Full adaptive mock**: Verbal 1 (12 questions) → Verbal 2, easy, medium or hard (15) → Quant 1 (12) → Quant 2 (15), with the real time limits. Section 2 is chosen from how you did on section 1, like the real GRE. Plus 5 Issue essay prompts.
- **114 original questions**, each with an expert explanation that names the trap. Types covered: Text Completion (1–3 blanks), Sentence Equivalence, Reading Comprehension (including select-all and argument questions), Quantitative Comparison, problem solving, numeric entry, and data interpretation.
- **Score estimate** on the 130–170 scale. It weights section 2 by its difficulty level and is a rough estimate (±3).
- **MCP server**:
  - It keeps the answer key and the clock, so even a chatbot examiner can't peek or lose track of time.
  - It saves your test history, an error log (CONTENT, MISREAD, TRAP, PROCESS, TIME, CARELESS) and spaced-repetition vocabulary progress across sessions.
- **Browser test**: mark/review screen, on-screen calculator, results with explanations, local score history, and **Copy results for Claude**.

All questions are original and written in the GRE style. This project is not affiliated with or endorsed by ETS.

## 1. Claude skill

```powershell
git clone https://github.com/KikaniBansari/gre-tutor-skill "$HOME\.claude\skills\gre-tutor"
```
Then ask: *"Give me a full GRE mock"*, *"Drill me on hard Quantitative Comparison"*, or *"Score my Issue essay"*.
On **Claude.ai**, zip the folder and upload it under Settings → Capabilities → Skills.

## 2. MCP server

The examples below assume you cloned the repo to `C:\gre-tutor-skill`. Adjust the path to where yours is.

### Local apps (stdio)

**Claude Code**
```powershell
claude mcp add gre-tutor -- node C:\gre-tutor-skill\mcp\server.js
```

**Claude Desktop**: add this to `claude_desktop_config.json`:
```json
{ "mcpServers": { "gre-tutor": { "command": "node", "args": ["C:\\gre-tutor-skill\\mcp\\server.js"] } } }
```

**Gemini CLI**: add this to `~/.gemini/settings.json`:
```json
{ "mcpServers": { "gre-tutor": { "command": "node", "args": ["C:\\gre-tutor-skill\\mcp\\server.js"] } } }
```

### Hosted apps (HTTP): ChatGPT, Grok, claude.ai

These apps run in the cloud, so they need a public HTTPS URL. Run the server in HTTP mode with a secret token:
```powershell
$env:GRE_MCP_TOKEN = "pick-a-long-random-secret"; node C:\gre-tutor-skill\mcp\server.js --http --port 8787
```
Then expose it with any tunnel, for example [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/do-more-with-tunnels/trycloudflare/):
```powershell
cloudflared tunnel --url http://localhost:8787
```
Your MCP URL is `https://<tunnel-host>/mcp?key=<your token>`. You can also send `Authorization: Bearer <token>` instead of the `?key=` part.

- **ChatGPT**: turn on *Developer mode* in the connector settings, add a custom connector with that URL, then enable it in a chat.
- **Grok**: pass the URL as a remote MCP server in the xAI API's tools ([docs.x.ai](https://docs.x.ai)).
- **claude.ai**: Settings → Connectors → *Add custom connector* → paste the URL.

In apps that don't support skills, start with *"Use the GRE tutor: call tutor_guide first"*. The server's `tutor_guide` tool returns the full persona and rules from `SKILL.md`.

### Tools

| Tool | What it does |
|---|---|
| `tutor_guide` | Loads the tutor persona and teaching rules (call first) |
| `list_sections` | Lists the question bank |
| `start_test` | Starts a `full`, `diagnostic` or single-`section` test, with or without the essay |
| `get_section` | Returns the current section without answers and starts its clock |
| `submit_section` | Submits answers or the essay; the server times it and routes the adaptive section 2 |
| `get_results` | Scores, routing, projected 130–170, per-question keys and explanations, essay for scoring |
| `practice` / `check_practice` | Untimed drills filtered by measure, type and difficulty |
| `log_errors` / `get_progress` | Error log and history saved across sessions |
| `vocab_due` / `vocab_record` | Spaced-repetition vocabulary trainer (102 words) |

Progress is stored in `~/.gre-tutor/state.json`. Set `GRE_TUTOR_HOME` to change the location.

## 3. Browser test

Open `test.html` and choose *Full adaptive mock* or *Diagnostic*. When you finish, click **Copy results for Claude** and paste the results into a chat with the skill or MCP server for a debrief.

## Files

`SKILL.md` persona and method · `questions.js` / `questions-s2.js` question bank · `engine.js` grading, routing and scoring (shared) · `vocab.js` word list · `mcp/server.js` MCP server · `test.html` browser test · `demo-test.md` / `vocab.md` printable versions (regenerate with `node build-md.js`)

## Outside resources (curated)

- Official: [ETS GRE General Test](https://www.ets.org/gre/test-takers/general-test.html). Its free **POWERPREP** practice tests are the most accurate benchmark.
- [rishiloyola/Awesome-GRE-Materials](https://github.com/rishiloyola/Awesome-GRE-Materials): blogs, apps, books, videos.
- [atharva253/GRE_TOEFL](https://github.com/atharva253/GRE_TOEFL): Quant, Verbal, AWA and mock-test notes.
- [DibG1/GRE_Prep](https://github.com/DibG1/GRE_Prep): prep book collection.
- [VIJAYAPANDIANT/Aptitude](https://github.com/VIJAYAPANDIANT/Aptitude): topic-wise arithmetic notes for Quant fundamentals.
- GitHub topics: [gre-prep](https://github.com/topics/gre-prep) · [gre-vocabulary](https://github.com/topics/gre-vocabulary)
