// Regenerates demo-test.md (all sections + answer key) and vocab.md from the data files:  node build-md.js
const fs = require("fs");
const { T } = require("./engine.js");
const VOCAB = require("./vocab.js");
const L = "ABCDEF";
const QC = ["Quantity A is greater.", "Quantity B is greater.", "The two quantities are equal.", "The relationship cannot be determined from the information given."];
const out = [], key = [];
out.push(`# ${T.title}\n`);
out.push("> Original practice questions in the style of the GRE General Test. Not affiliated with or endorsed by ETS.\n");
out.push("**Examiner note (for Claude):** Diagnostic = AWA + V1 + Q1. Full mock = AWA → V1 → V2 (tier from V1: ≥9/12 hard, 5–8 medium, ≤4 easy) → Q1 → Q2 (same rule). Present one section at a time with its time limit; never reveal the routed tier or anything below *Answer key* until the student has finished. If the gre-tutor MCP server is connected, prefer its start_test tool — it keeps the key and the clock.\n");
out.push(`## Analytical Writing — Analyze an Issue (${T.awa.minutes} min)\n\nPick one prompt:\n\n` + T.awa.prompts.map((p, i) => `${i + 1}. ${p}`).join("\n") + `\n\n${T.awa.instructions}\n`);
for (const s of T.sections) {
  out.push(`## ${s.name} (${s.questions.length} questions · ${s.minutes} min)\n`);
  if (s.stage === 1 && s.measure === "Q") out.push("For Quantitative Comparison questions, choose:\n" + QC.map((c, i) => `(${L[i]}) ${c}`).join("  \n") + "\n");
  key.push(`\n### ${s.name}\n`);
  let lastP = null, lastD = null;
  s.questions.forEach((q, i) => {
    const n = `**${s.id}-${i + 1}.**`;
    if (q.passage && q.passage !== lastP) out.push(`*Questions based on the following passage:*\n\n> ${T.passages[q.passage]}\n`);
    lastP = q.passage || null;
    if (q.data && q.data !== lastD) {
      const d = T.data[q.data];
      out.push(`*Questions based on the following table — ${d.caption}:*\n\n| ${d.head.join(" | ")} |\n|${d.head.map(() => "---").join("|")}|\n` + d.rows.map(r => `| ${r.join(" | ")} |`).join("\n") + "\n");
    }
    lastD = q.data || null;
    let ans;
    if (q.type === "tc") {
      out.push(`${n} *(Text Completion)* ${q.prompt}\n`);
      out.push(q.blanks.map((b, bi) => (q.blanks.length > 1 ? `Blank (${"i ii iii".split(" ")[bi]}): ` : "") + b.map((c, ci) => `(${L[ci]}) ${c}`).join(" · ")).join("  \n") + "\n");
      ans = q.answer.join(" / ");
    } else if (q.type === "qc") {
      out.push(`${n} *(Quantitative Comparison)*${q.info ? " " + q.info : ""}\n\n| Quantity A | Quantity B |\n|---|---|\n| ${q.qa} | ${q.qb} |\n`);
      ans = L[q.answer[0]];
    } else if (q.type === "numeric") {
      out.push(`${n} *(Numeric Entry)* ${q.prompt}\n\nAnswer: [ ________ ]\n`);
      ans = String(q.answer);
    } else {
      const label = q.exactly ? "Sentence Equivalence" : q.selectAll ? "Select all that apply" : "Multiple Choice";
      out.push(`${n} *(${label})* ${q.prompt}\n\n` + q.choices.map((c, ci) => `(${L[ci]}) ${c}`).join("  \n") + "\n");
      ans = q.answer.map(a => L[a]).join(", ");
    }
    key.push(`- **${s.id}-${i + 1}** — **${ans}** · _${q.diff}_ — ${q.explain}`);
  });
}
out.push("---\n\n## Answer key & explanations\n\n" + key.join("\n") + "\n");
fs.writeFileSync(__dirname + "/demo-test.md", out.join("\n"));
const groups = {};
for (const w of VOCAB) (groups[w.group] = groups[w.group] || []).push(w);
fs.writeFileSync(__dirname + "/vocab.md",
  `# High-frequency GRE vocabulary (${VOCAB.length} words)\n\nGrouped by meaning, the way Sentence Equivalence tests them. The MCP server's vocab_due / vocab_record tools drill these with spaced repetition (Leitner boxes: 0, 1, 2, 4, 8, 16, 32 days).\n\n` +
  Object.entries(groups).map(([g, ws]) => `## ${g}\n\n` + ws.map((w) => `- **${w.word}** — ${w.def}`).join("\n")).join("\n\n") +
  "\n\n## How Dr. Vale drills these\n1. 10 words per round, asked as cluster prompts (\"two words meaning *harshly criticize*\").\n2. A miss sends the word back to box 0; it returns until mastered (box 4+).\n3. A word counts as learned only once the student uses it correctly in a GRE-style sentence.\n");
console.log("demo-test.md and vocab.md written");
