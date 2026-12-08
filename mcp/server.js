#!/usr/bin/env node
// GRE Tutor MCP server — zero dependencies. Works with any MCP client (Claude, ChatGPT, Gemini, Grok, …).
//   stdio (local apps):    node mcp/server.js
//   HTTP  (remote/hosted): node mcp/server.js --http [--port 8787]   → POST http://localhost:8787/mcp
// Env: GRE_TUTOR_HOME (state dir, default ~/.gre-tutor), GRE_MCP_TOKEN (require Bearer token / ?key= over HTTP), HOST, PORT.
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto");
const E = require("../engine.js");
const VOCAB = require("../vocab.js");
const T = E.T;
const ROOT = path.join(__dirname, "..");
const VERSION = require("../package.json").version;
const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];

// ───────────── persistent state ─────────────
const HOME = process.env.GRE_TUTOR_HOME || path.join(os.homedir(), ".gre-tutor");
const FILE = path.join(HOME, "state.json");
let S = { sessions: {}, practice: {}, history: [], errors: [], vocab: {} };
try { S = { ...S, ...JSON.parse(fs.readFileSync(FILE, "utf8")) }; } catch {}
const save = () => { fs.mkdirSync(HOME, { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(S, null, 1)); };
const id = () => crypto.randomBytes(4).toString("hex");
const now = () => Date.now();
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

const EXAMINER_RULES = "EXAMINER MODE: show every question exactly as given (number, passage/data, choices, how_to_answer). Do not hint, explain, or say whether any answer is right until get_results. Collect the student's answers, then call submit_section. If the student asks for help: 'On the real test I can't help — mark it and move on.'";
const ERROR_TAGS = ["CONTENT", "MISREAD", "TRAP", "PROCESS", "TIME", "CARELESS"];

function category(q, s) {
  if (q.type === "tc") return "tc";
  if (q.exactly) return "se";
  if (s.measure === "V") return "rc";
  if (q.type === "qc") return "qc";
  if (q.data) return "di";
  if (q.type === "numeric") return "numeric";
  return "ps";
}
function findQuestion(qid) {
  const m = /^(.+)-(\d+)$/.exec(qid || ""); if (!m) return null;
  const s = E.section(m[1]); const q = s && s.questions[+m[2] - 1];
  return q ? { s, q } : null;
}

// ───────────── tests ─────────────
function stepInfo(sess) {
  const st = sess.steps[sess.idx];
  if (!st) return null;
  if (st.kind === "awa") return { kind: "awa", name: "Analytical Writing — Analyze an Issue", minutes: T.awa.minutes };
  if (!st.id) { // stage-2: resolve the adaptive tier from this measure's stage-1 result
    const s1 = sess.results[st.measure + "1"];
    st.id = `${st.measure}2-${s1 ? E.route(s1.correct, s1.total) : "medium"}`;
  }
  const s = E.section(st.id);
  return { kind: "section", id: s.id, name: s.stage === 2 ? s.name.replace(/ \(.+\)$/, "") : s.name, /* tier hidden until results */ minutes: s.minutes, section: s };
}

const tools = {
  tutor_guide: {
    description: "Load the GRE tutor persona, teaching method, and test rules (the skill's SKILL.md). Call this FIRST in any GRE conversation, especially in clients without Claude skills (ChatGPT, Gemini, Grok).",
    schema: { type: "object", properties: {} }, readOnly: true,
    run: () => fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8").replace(/^---[\s\S]*?---\s*/, ""),
  },

  list_sections: {
    description: "List the question bank: every section id, its questions count, time limit, and adaptive tier.",
    schema: { type: "object", properties: {} }, readOnly: true,
    run: () => ({ sections: T.sections.map((s) => ({ id: s.id, name: s.name, questions: s.questions.length, minutes: s.minutes, stage: s.stage, tier: s.tier || null })), awa_prompts: T.awa.prompts.length, vocab_words: VOCAB.length }),
  },

  start_test: {
    description: "Start a timed, exam-realistic GRE test. The server keeps the answer key and the clock, and picks the section-2 difficulty from section-1 performance, like the real GRE. mode: 'full' (AWA + Verbal S1/S2 + Quant S1/S2), 'diagnostic' (AWA + Verbal S1 + Quant S1), or 'section' (one section by section_id). Then call get_section.",
    schema: { type: "object", properties: {
      mode: { type: "string", enum: ["full", "diagnostic", "section"] },
      section_id: { type: "string", description: "For mode 'section': e.g. V1, Q1, V2-hard, Q2-medium (see list_sections)" },
      include_awa: { type: "boolean", description: "Include the 30-minute Issue essay (default true for full/diagnostic)" },
    }, required: ["mode"] },
    run: ({ mode, section_id, include_awa }) => {
      let steps;
      if (mode === "section") {
        if (!E.section(section_id)) throw new Error(`Unknown section_id '${section_id}'. Use list_sections.`);
        steps = [{ kind: "section", id: section_id }];
      } else {
        steps = [{ kind: "section", id: "V1" }, { kind: "section", id: "Q1" }];
        if (mode === "full") steps = [{ kind: "section", id: "V1" }, { kind: "section", measure: "V" }, { kind: "section", id: "Q1" }, { kind: "section", measure: "Q" }];
        if (include_awa !== false) steps.unshift({ kind: "awa" });
      }
      const sid = id();
      S.sessions[sid] = { id: sid, mode, created: now(), steps, idx: 0, results: {}, answers: {}, awaPrompt: T.awa.prompts[Math.floor(Math.random() * T.awa.prompts.length)], essay: null, done: false };
      save();
      return { session_id: sid, mode, plan: steps.map((s) => s.kind === "awa" ? "Analytical Writing (30 min)" : s.id ? `${E.section(s.id).name.replace(/ \(.+\)$/, "")} (${E.section(s.id).minutes} min)` : `${s.measure === "V" ? "Verbal" : "Quant"} Section 2 — adaptive (${s.measure === "V" ? 23 : 26} min)`), next: "Brief the student on the plan, then call get_section.", examiner_rules: EXAMINER_RULES };
    },
  },

  get_section: {
    description: "Get the current section of a test session (questions WITHOUT answers) and start its clock on first call. Present it to the student exactly as given.",
    schema: { type: "object", properties: { session_id: { type: "string" } }, required: ["session_id"] },
    run: ({ session_id }) => {
      const sess = S.sessions[session_id]; if (!sess) throw new Error("Unknown session_id");
      if (sess.done) return { status: "complete", next: "Call get_results." };
      const info = stepInfo(sess), st = sess.steps[sess.idx];
      st.started = st.started || now(); save();
      const elapsed = (now() - st.started) / 1000;
      const head = { session_id, step: `${sess.idx + 1} of ${sess.steps.length}`, section: info.name, time_limit: `${info.minutes}:00`, time_elapsed: mmss(elapsed), time_remaining: mmss(Math.max(0, info.minutes * 60 - elapsed)), examiner_rules: EXAMINER_RULES };
      if (info.kind === "awa") return { ...head, task: "Analyze an Issue", prompt: sess.awaPrompt, instructions: T.awa.instructions, submit: "submit_section with { essay }" };
      const qs = info.section.questions;
      return { ...head, questions_count: qs.length, notes: info.section.measure === "Q" ? "A basic calculator is allowed. Figures are not necessarily drawn to scale. For QC: A) A greater, B) B greater, C) equal, D) cannot be determined." : "No calculator.", questions: qs.map((q, i) => E.publicQuestion(q, i + 1)), submit: "submit_section with { answers: { \"1\": \"B\", \"2\": \"A, C\", … } }" };
    },
  },

  submit_section: {
    description: "Submit the student's answers for the current section (or the essay for the AWA step). The server times the section. Returns only 'section complete' and what comes next — no scores until get_results, as on the real test.",
    schema: { type: "object", properties: {
      session_id: { type: "string" },
      answers: { type: "object", description: "Map of question number → answer. Letters ('B', 'A, C'), TC words or letters per blank ('threadbare / economy' or 'B / A'), numbers ('26', '3/4'). Omit blanks.", additionalProperties: { type: ["string", "number", "array"] } },
      essay: { type: "string", description: "AWA step only: the full essay text" },
      force: { type: "boolean", description: "Submit even if some answers could not be parsed (they count as blank)" },
    }, required: ["session_id"] },
    run: ({ session_id, answers = {}, essay, force }) => {
      const sess = S.sessions[session_id]; if (!sess) throw new Error("Unknown session_id");
      if (sess.done) return { status: "complete", next: "Call get_results." };
      const info = stepInfo(sess), st = sess.steps[sess.idx];
      const used = st.started ? (now() - st.started) / 1000 : null;
      if (info.kind === "awa") {
        sess.essay = { text: String(essay || ""), words: (String(essay || "").match(/\S+/g) || []).length, seconds: used };
      } else {
        const qs = info.section.questions, norm = {}, unparsed = [];
        for (const [k, v] of Object.entries(answers)) {
          const n = parseInt(k, 10), q = qs[n - 1]; if (!q) continue;
          const a = E.normalize(q, v); if (a == null) unparsed.push(n); else norm[n] = a;
        }
        if (unparsed.length && !force) return { status: "not submitted", problem: `Could not read answers for question(s) ${unparsed.join(", ")}. Check the format in each question's how_to_answer, or resend with force: true to count them blank.` };
        const correct = qs.filter((q, i) => E.grade(q, norm[i + 1])).length;
        sess.answers[info.id] = norm;
        sess.results[info.section.measure + info.section.stage] = { id: info.id, correct, total: qs.length, seconds: used, overtime: used != null && used > info.minutes * 60 + 30 };
      }
      sess.idx++;
      if (sess.idx >= sess.steps.length) sess.done = true;
      save();
      const nxt = !sess.done && stepInfo(sess);
      return { status: "Section complete.", time_used: used != null ? mmss(used) : "not timed (get_section was not called)", overtime: used != null && used > info.minutes * 60 + 30 ? "Over the time limit — in the real test the section would have ended automatically." : undefined, next: sess.done ? "Test complete. Call get_results." : `Next: ${nxt.name} (${nxt.minutes} min). Call get_section when the student is ready.` };
    },
  },

  get_results: {
    description: "Score a finished test: raw scores, adaptive routing, projected 130–170 scores, every question with the student's answer, key, and expert explanation, plus the essay with the AWA rubric for you to score. Use end_now to end an unfinished test (remaining sections count as unanswered).",
    schema: { type: "object", properties: { session_id: { type: "string" }, end_now: { type: "boolean" } }, required: ["session_id"] }, readOnly: false,
    run: ({ session_id, end_now }) => {
      const sess = S.sessions[session_id]; if (!sess) throw new Error("Unknown session_id");
      if (!sess.done && !end_now) return { status: "Test still in progress — finish it, or call again with end_now: true." };
      sess.done = true;
      const out = { session_id, mode: sess.mode, measures: {}, sections: [] };
      for (const m of ["V", "Q"]) {
        const r1 = sess.results[m + "1"], r2 = sess.results[m + "2"];
        if (!r1 && !r2) continue;
        const tier = r2 ? E.section(r2.id).tier : null;
        const proj = r1 && E.project(r1.correct, r1.total, tier, r2 ? r2.correct : 0);
        out.measures[m === "V" ? "Verbal" : "Quant"] = { section1: r1 && `${r1.correct}/${r1.total}`, routed_to: r1 ? E.route(r1.correct, r1.total) : null, section2: r2 && `${r2.correct}/${r2.total} (${tier})`, projected: proj ? `${proj.low}–${proj.high}${proj.point ? ` (≈${proj.point})` : ""} — ${proj.note}` : "n/a (only a stage-2 section was taken)" };
      }
      for (const r of Object.values(sess.results)) {
        const s = E.section(r.id), ans = sess.answers[r.id] || {};
        const byCat = {};
        const qs = s.questions.map((q, i) => {
          const a = ans[i + 1], ok = E.grade(q, a), c = category(q, s);
          byCat[c] = byCat[c] || { right: 0, total: 0 }; byCat[c].total++; if (ok) byCat[c].right++;
          return { question_id: `${s.id}-${i + 1}`, type: c, difficulty: q.diff, result: ok ? "RIGHT" : E.answered(q, a) ? "WRONG" : "BLANK", yours: E.format(q, a), key: E.key(q), explanation: q.explain };
        });
        out.sections.push({ id: s.id, name: s.name, score: `${r.correct}/${r.total}`, time_used: r.seconds != null ? `${mmss(r.seconds)} of ${s.minutes}:00` : "untimed", overtime: r.overtime || undefined, by_type: byCat, questions: qs });
      }
      if (sess.essay) out.essay = { prompt: sess.awaPrompt, words: sess.essay.words, time_used: sess.essay.seconds ? mmss(sess.essay.seconds) : null, text: sess.essay.text, scoring: "Score holistically 0–6 (half points) with the AWA rubric from tutor_guide: position, development, organization, language. Give the biggest lever and rewrite the weakest paragraph." };
      out.tutor_next_steps = `TUTOR MODE: debrief with the 5-step method for each WRONG/BLANK question, tag each miss with one of ${ERROR_TAGS.join(", ")} (ask the student how they approached it first), save tags with log_errors, then give top 3 fixes and the next task.`;
      if (!sess.recorded) {
        sess.recorded = true;
        S.history.push({ session_id, date: new Date().toISOString().slice(0, 10), mode: sess.mode, measures: out.measures, sections: out.sections.map((s) => ({ id: s.id, score: s.score })) });
      }
      save();
      return out;
    },
  },

  practice: {
    description: "Untimed practice set drawn from the question bank (answers withheld). Filter by measure (V/Q), type (tc, se, rc, qc, ps, numeric, di) and difficulty. Check with check_practice. For unlimited fresh material, write new questions yourself following the tutor_guide standards.",
    schema: { type: "object", properties: {
      measure: { type: "string", enum: ["V", "Q"] }, type: { type: "string", enum: ["tc", "se", "rc", "qc", "ps", "numeric", "di"] },
      difficulty: { type: "string", enum: ["easy", "medium", "hard"] }, count: { type: "integer", minimum: 1, maximum: 20 },
      avoid_seen: { type: "boolean", description: "Prefer questions not yet seen in tests or practice (default true)" },
    } },
    run: ({ measure, type, difficulty, count = 5, avoid_seen = true }) => {
      const seen = new Set([...Object.values(S.sessions).flatMap((x) => Object.values(x.results).map((r) => r.id)).flatMap((sid) => E.section(sid).questions.map((_, i) => `${sid}-${i + 1}`)), ...Object.values(S.practice).flatMap((p) => p.ids)]);
      let pool = T.sections.flatMap((s) => s.questions.map((q, i) => ({ qid: `${s.id}-${i + 1}`, q, s })))
        .filter((x) => (!measure || x.s.measure === measure) && (!type || category(x.q, x.s) === type) && (!difficulty || x.q.diff === difficulty));
      if (!pool.length) throw new Error("No questions match those filters.");
      pool.sort(() => Math.random() - 0.5);
      if (avoid_seen) pool.sort((a, b) => seen.has(a.qid) - seen.has(b.qid));
      const pick = pool.slice(0, count);
      const pid = id();
      S.practice[pid] = { ids: pick.map((x) => x.qid), created: now() }; save();
      return { practice_id: pid, questions: pick.map((x, i) => ({ ...E.publicQuestion(x.q, i + 1), question_id: x.qid, difficulty: x.q.diff })), submit: "check_practice with { practice_id, answers: { \"1\": \"B\", … } }" };
    },
  },

  check_practice: {
    description: "Grade a practice set and return keys plus expert explanations.",
    schema: { type: "object", properties: { practice_id: { type: "string" }, answers: { type: "object", additionalProperties: { type: ["string", "number", "array"] } } }, required: ["practice_id", "answers"] },
    run: ({ practice_id, answers }) => {
      const p = S.practice[practice_id]; if (!p) throw new Error("Unknown practice_id");
      const res = p.ids.map((qid, i) => {
        const { q, s } = findQuestion(qid), a = E.normalize(q, answers[i + 1] ?? answers[String(i + 1)]), ok = E.grade(q, a);
        return { number: i + 1, question_id: qid, type: category(q, s), result: ok ? "RIGHT" : a ? "WRONG" : "BLANK", yours: E.format(q, a), key: E.key(q), explanation: q.explain };
      });
      return { score: `${res.filter((r) => r.result === "RIGHT").length}/${res.length}`, results: res, tutor_next_steps: "Debrief misses with the 5-step method; log_errors with a tag for each." };
    },
  },

  log_errors: {
    description: `Save error-log entries so weaknesses are tracked across sessions. tag ∈ ${ERROR_TAGS.join(", ")}.`,
    schema: { type: "object", properties: { entries: { type: "array", items: { type: "object", properties: { question_id: { type: "string" }, tag: { type: "string", enum: ERROR_TAGS }, note: { type: "string" } }, required: ["tag"] } } }, required: ["entries"] },
    run: ({ entries }) => {
      for (const e of entries) {
        const f = findQuestion(e.question_id);
        S.errors.push({ date: new Date().toISOString().slice(0, 10), question_id: e.question_id || null, type: f ? category(f.q, f.s) : null, tag: e.tag, note: e.note || "" });
      }
      save();
      return { saved: entries.length, total_logged: S.errors.length };
    },
  },

  get_progress: {
    description: "The student's saved progress: test history with projected scores, error-log counts by tag and by question type, recent notes, and vocabulary mastery. Use it to open a session, build a study plan, or choose drills.",
    schema: { type: "object", properties: {} }, readOnly: true,
    run: () => {
      const count = (k) => S.errors.reduce((m, e) => (e[k] && (m[e[k]] = (m[e[k]] || 0) + 1), m), {});
      const boxes = Object.values(S.vocab).reduce((m, v) => ((m[v.box] = (m[v.box] || 0) + 1), m), {});
      return { tests_taken: S.history.length, history: S.history.slice(-10), errors_by_tag: count("tag"), errors_by_type: count("type"), recent_error_notes: S.errors.slice(-10), vocab: { total: VOCAB.length, started: Object.keys(S.vocab).length, mastered: Object.values(S.vocab).filter((v) => v.box >= 4).length, by_box: boxes } };
    },
  },

  vocab_due: {
    description: "Words due for spaced-repetition review (Leitner boxes). Quiz the student on each WITHOUT showing the definition first — e.g. ask for the meaning, a synonym from the same group, or use in a GRE-style sentence — then call vocab_record.",
    schema: { type: "object", properties: { count: { type: "integer", minimum: 1, maximum: 30 }, group: { type: "string", description: "Optional meaning group, e.g. 'criticize', 'obscure', 'secondary meaning'" } } }, readOnly: true,
    run: ({ count = 10, group }) => {
      const t = now();
      let words = VOCAB.filter((w) => !group || w.group === group);
      const due = words.filter((w) => S.vocab[w.word] && S.vocab[w.word].due <= t).sort((a, b) => S.vocab[a.word].box - S.vocab[b.word].box);
      const fresh = words.filter((w) => !S.vocab[w.word]);
      const pick = [...due, ...fresh].slice(0, count);
      return { due_count: due.length, new_available: fresh.length, words: pick.map((w) => ({ word: w.word, group: w.group, definition_for_tutor: w.def, box: S.vocab[w.word] ? S.vocab[w.word].box : "new" })) };
    },
  },

  vocab_record: {
    description: "Record vocab quiz results; correct moves a word up a box (longer interval), wrong sends it back to box 0.",
    schema: { type: "object", properties: { results: { type: "array", items: { type: "object", properties: { word: { type: "string" }, correct: { type: "boolean" } }, required: ["word", "correct"] } } }, required: ["results"] },
    run: ({ results }) => {
      const DAYS = [0, 1, 2, 4, 8, 16, 32];
      for (const r of results) {
        const v = S.vocab[r.word] || { box: 0 };
        v.box = r.correct ? Math.min(6, v.box + 1) : 0;
        v.due = now() + DAYS[v.box] * 864e5;
        S.vocab[r.word] = v;
      }
      save();
      return { recorded: results.length, mastered: Object.values(S.vocab).filter((v) => v.box >= 4).length };
    },
  },
};

// ───────────── MCP JSON-RPC ─────────────
const INSTRUCTIONS = "GRE tutor and exam simulator. Call tutor_guide first and follow it. For mocks use start_test → get_section → submit_section → get_results: the server holds the answer key and the clock, so never reveal or guess answers during a test. Track weaknesses with log_errors/get_progress and vocabulary with vocab_due/vocab_record.";

function handle(msg) {
  const { id: rid, method, params = {} } = msg || {};
  const reply = (result) => ({ jsonrpc: "2.0", id: rid, result });
  const fail = (code, message) => ({ jsonrpc: "2.0", id: rid ?? null, error: { code, message } });
  if (!msg || msg.jsonrpc !== "2.0" || typeof method !== "string") return fail(-32600, "Invalid Request");
  if (rid === undefined) return null; // notification
  switch (method) {
    case "initialize":
      return reply({ protocolVersion: PROTOCOLS.includes(params.protocolVersion) ? params.protocolVersion : PROTOCOLS[0], capabilities: { tools: {}, prompts: {} }, serverInfo: { name: "gre-tutor", title: "GRE Tutor", version: VERSION }, instructions: INSTRUCTIONS });
    case "ping": return reply({});
    case "tools/list":
      return reply({ tools: Object.entries(tools).map(([name, t]) => ({ name, description: t.description, inputSchema: t.schema, annotations: { readOnlyHint: !!t.readOnly, destructiveHint: false, openWorldHint: false } })) });
    case "tools/call": {
      const t = tools[params.name];
      if (!t) return fail(-32602, `Unknown tool: ${params.name}`);
      try {
        const r = t.run(params.arguments || {});
        return reply({ content: [{ type: "text", text: typeof r === "string" ? r : JSON.stringify(r, null, 2) }] });
      } catch (e) { return reply({ content: [{ type: "text", text: "Error: " + e.message }], isError: true }); }
    }
    case "prompts/list":
      return reply({ prompts: [{ name: "gre_tutor", title: "GRE Tutor", description: "Start a session with Dr. Vale, the GRE tutor/examiner" }] });
    case "prompts/get":
      if (params.name !== "gre_tutor") return fail(-32602, "Unknown prompt");
      return reply({ description: "GRE tutor persona", messages: [{ role: "user", content: { type: "text", text: tools.tutor_guide.run() + "\n\nStart our session: greet me, ask my target score and test date, and check get_progress for my history." } }] });
    default: return fail(-32601, `Method not found: ${method}`);
  }
}
const handleAny = (m) => (Array.isArray(m) ? m.map(handle).filter(Boolean) : handle(m));

// ───────────── transports ─────────────
const args = process.argv.slice(2);
if (args.includes("--http")) {
  const http = require("http");
  const port = +(args[args.indexOf("--port") + 1] || 0) || +process.env.PORT || 8787;
  const host = process.env.HOST || "127.0.0.1", token = process.env.GRE_MCP_TOKEN;
  http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "content-type, authorization, mcp-session-id, mcp-protocol-version");
    if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
    if (url.pathname === "/") { res.writeHead(200, { "content-type": "text/plain" }); return res.end("GRE Tutor MCP server. MCP endpoint: POST /mcp"); }
    if (url.pathname !== "/mcp") { res.writeHead(404); return res.end(); }
    if (token && req.headers.authorization !== `Bearer ${token}` && url.searchParams.get("key") !== token) { res.writeHead(401, { "content-type": "application/json" }); return res.end(JSON.stringify({ error: "unauthorized" })); }
    if (req.method !== "POST") { res.writeHead(405, { allow: "POST" }); return res.end(); }
    let body = "";
    req.on("data", (c) => { body += c; if (body.length > 2e6) req.destroy(); });
    req.on("end", () => {
      let out;
      try { out = handleAny(JSON.parse(body)); } catch { out = { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }; }
      if (out == null || (Array.isArray(out) && !out.length)) { res.writeHead(202); return res.end(); }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(out));
    });
  }).listen(port, host, () => console.error(`GRE Tutor MCP (HTTP) on http://${host}:${port}/mcp${token ? " — token required" : ""}`));
} else {
  let buf = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line) continue;
      let out;
      try { out = handleAny(JSON.parse(line)); } catch { out = { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }; }
      if (out != null && !(Array.isArray(out) && !out.length)) process.stdout.write(JSON.stringify(out) + "\n");
    }
  });
  console.error("GRE Tutor MCP (stdio) ready");
}
