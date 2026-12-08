// Regenerates demo-test.md from questions.js:  node build-md.js
const fs = require("fs");
const T = require("./questions.js");
const L = "ABCDEF";
const QC = ["Quantity A is greater.", "Quantity B is greater.", "The two quantities are equal.", "The relationship cannot be determined from the information given."];
const out = [], key = [];
out.push(`# ${T.title}\n`);
out.push("> Original practice questions in the style of the GRE General Test. Not affiliated with or endorsed by ETS.\n");
out.push("**Examiner note (for Claude):** present sections in order with their time limits. Do not reveal anything below *Answer key* until the user has finished.\n");
out.push(`## Analytical Writing — Analyze an Issue (${T.awa.minutes} min)\n\n> ${T.awa.prompt}\n\n${T.awa.instructions}\n`);
for (const s of T.sections) {
  out.push(`## ${s.name} (${s.questions.length} questions · ${s.minutes} min)\n`);
  if (s.id === "Q1") out.push("For Quantitative Comparison questions, choose:\n" + QC.map((c, i) => `(${L[i]}) ${c}`).join("  \n") + "\n");
  key.push(`\n### ${s.name}\n`);
  let lastP = null, lastD = null;
  s.questions.forEach((q, i) => {
    const n = `**${s.id}-${i + 1}.**`;
    if (q.passage && q.passage !== lastP) out.push(`*Questions based on the following passage:*\n\n> ${T.passages[q.passage]}\n`);
    lastP = q.passage || null;
    if (q.data && q.data !== lastD) {
      const d = T.data[q.data];
      out.push(`*Questions based on the following table — ${d.caption}:*\n\n| Year | Revenue |\n|---|---|\n` + d.rows.map(r => `| ${r[0]} | ${r[1]} |`).join("\n") + "\n");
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
console.log("demo-test.md written");
