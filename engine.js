// Shared test engine: grading, adaptive routing, score model. Used by test.html (browser) and mcp/server.js (Node).
(function (root) {
  const T = typeof GRE_TEST !== "undefined" ? GRE_TEST : (require("./questions-s2.js"), require("./questions.js"));
  const L = "ABCDEF";
  const QC_CHOICES = ["Quantity A is greater.", "Quantity B is greater.", "The two quantities are equal.", "The relationship cannot be determined from the information given."];
  const TIER_WEIGHT = { easy: 0.45, medium: 0.75, hard: 1.1 };

  const section = (id) => T.sections.find((s) => s.id === id);

  // Section-level adaptivity: S1 performance picks the S2 tier.
  function route(correct, total) {
    const p = correct / total;
    return p >= 0.75 ? "hard" : p >= 5 / 12 ? "medium" : "easy";
  }

  function answered(q, a) {
    if (a == null) return false;
    if (q.type === "tc") return Array.isArray(a) && a.length === q.blanks.length && a.every(Boolean);
    if (q.type === "numeric") return String(a).trim() !== "";
    return Array.isArray(a) && a.length > 0;
  }

  function toNumber(s) {
    s = String(s).replace(/,/g, "").trim();
    if (s.includes("/")) { const [n, d] = s.split("/").map(Number); return d ? n / d : NaN; }
    return Number(s);
  }

  function grade(q, a) {
    if (!answered(q, a)) return false;
    if (q.type === "tc") return q.answer.every((x, i) => x === a[i]);
    if (q.type === "numeric") return Math.abs(toNumber(a) - q.answer) < 1e-9;
    return a.length === q.answer.length && q.answer.every((x) => a.includes(x));
  }

  // Accept loose answers from chat/MCP: "B", "A, C", ["A","C"], "threadbare / economy", "B,A" (letters per blank), "26", "3/4".
  function normalize(q, raw) {
    if (raw == null || raw === "") return null;
    if (q.type === "numeric") return String(raw).trim();
    const parts = (Array.isArray(raw) ? raw : String(raw).split(/[,/;|]|\s+and\s+/)).map((x) => String(x).trim()).filter(Boolean);
    if (q.type === "tc") {
      if (parts.length !== q.blanks.length) return null;
      const out = parts.map((p, i) => {
        const opts = q.blanks[i];
        if (/^[A-Ea-e]$/.test(p)) return opts[L.indexOf(p.toUpperCase())] || null;
        return opts.find((o) => o.toLowerCase() === p.toLowerCase()) || null;
      });
      return out.every(Boolean) ? out : null;
    }
    const n = q.type === "qc" ? 4 : q.choices.length;
    const idx = [...new Set(parts.map((p) => L.indexOf(p.toUpperCase().replace(/[()]/g, ""))).filter((i) => i >= 0 && i < n))].sort();
    return idx.length ? idx : null;
  }

  function format(q, a) {
    if (!answered(q, a)) return "—";
    if (q.type === "tc") return a.join(" / ");
    if (q.type === "numeric") return String(a);
    return a.map((x) => L[x]).sort().join(", ");
  }
  const key = (q) => (q.type === "tc" ? q.answer.join(" / ") : q.type === "numeric" ? String(q.answer) : q.answer.map((x) => L[x]).join(", "));

  // Rough scaled-score model (not ETS's): S1 + tier-weighted S2, mapped to 130–170.
  function project(c1, n1, tier, c2) {
    if (tier == null) {
      const p = c1 / n1;
      const band = p >= 0.9 ? [163, 170] : p >= 0.8 ? [158, 163] : p >= 0.65 ? [152, 158] : p >= 0.5 ? [147, 152] : p >= 0.35 ? [142, 147] : [130, 142];
      return { low: band[0], high: band[1], note: "section 1 only — wide band" };
    }
    const max = n1 + 15 * TIER_WEIGHT.hard;
    const s = Math.round(130 + 40 * Math.min(1, (c1 + c2 * TIER_WEIGHT[tier]) / max));
    return { low: Math.max(130, s - 3), high: Math.min(170, s + 3), point: s, note: "rough estimate, ±3" };
  }

  // A question without its answer/explanation, with passage/data inlined — safe to show during a test.
  function publicQuestion(q, number) {
    const o = { number, type: q.type, prompt: q.prompt };
    if (q.passage) o.passage = T.passages[q.passage];
    if (q.data) o.data = T.data[q.data];
    if (q.type === "tc") { o.blanks = q.blanks.map((b) => b.map((c, i) => `${L[i]}) ${c}`)); o.how_to_answer = q.blanks.length > 1 ? "one choice per blank, e.g. 'B / A / C' or the words" : "a letter or the word"; }
    else if (q.type === "qc") { o.info = q.info || null; o.quantity_a = q.qa; o.quantity_b = q.qb; o.choices = QC_CHOICES.map((c, i) => `${L[i]}) ${c}`); o.how_to_answer = "one letter A–D"; }
    else if (q.type === "numeric") o.how_to_answer = "a number (integer, decimal, or fraction like 3/4)";
    else { o.choices = q.choices.map((c, i) => `${L[i]}) ${c}`); o.how_to_answer = q.exactly ? "exactly two letters, e.g. 'A, D'" : q.selectAll ? "all correct letters, e.g. 'A, C'" : "one letter"; }
    return o;
  }

  const api = { T, L, QC_CHOICES, section, route, answered, grade, normalize, format, key, project, publicQuestion, toNumber };
  if (typeof module !== "undefined") module.exports = api; else root.GRE_ENGINE = api;
})(this);
