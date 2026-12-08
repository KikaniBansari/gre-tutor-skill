# GRE Tutor — a Claude skill

Turns Claude into **Dr. Vale**, a 20-year GRE instructor who runs mocks exactly like the real test (timed, silent, section-adaptive) and then teaches like a pro: trap autopsies, error logs, AWA scoring, study plans.

## What's inside

| File | Purpose |
|---|---|
| `SKILL.md` | The skill: persona, current GRE format, examiner protocol, question-writing standards, teaching method, strategy toolkit, AWA rubric, scoring |
| `test.html` + `questions.js` | Timed diagnostic you can take in any browser: essay + Verbal S1 + Quant S1, mark/review, on-screen calculator, results with explanations, **Copy results for Claude** |
| `demo-test.md` | The same diagnostic on paper, with answer key (generated: `node build-md.js`) |
| `vocab.md` | 80 high-frequency words grouped by meaning, plus drill method |

All questions are original, written in the GRE style. Not affiliated with or endorsed by ETS.

## Use it

**Claude Code** — copy the folder into your skills directory:
```powershell
git clone https://github.com/KikaniBansari/gre-tutor-skill "$HOME\.claude\skills\gre-tutor"
```
Then ask: *"Give me a GRE diagnostic"*, *"Run a timed Quant section, hard"*, *"Score my Issue essay"*.

**Claude.ai** — zip the folder and upload it under Settings → Capabilities → Skills.

**Just the test** — open `test.html` in a browser, take it, click *Copy results for Claude*, paste into a chat with the skill on. You get a debrief and your adaptive second sections.

## Outside resources (curated)

- Official: [ETS GRE General Test](https://www.ets.org/gre/test-takers/general-test.html) — free **POWERPREP** practice tests, the most accurate benchmark.
- [rishiloyola/Awesome-GRE-Materials](https://github.com/rishiloyola/Awesome-GRE-Materials) — curated blogs, apps, books, videos.
- [atharva253/GRE_TOEFL](https://github.com/atharva253/GRE_TOEFL) — Quant, Verbal, AWA and mock-test notes.
- [DibG1/GRE_Prep](https://github.com/DibG1/GRE_Prep) — prep book collection.
- [VIJAYAPANDIANT/Aptitude](https://github.com/VIJAYAPANDIANT/Aptitude) — topic-wise arithmetic notes (percentages, ratios, probability, P&C) useful for Quant fundamentals.
- GitHub topics: [gre-prep](https://github.com/topics/gre-prep) · [gre-vocabulary](https://github.com/topics/gre-vocabulary)
