// Tests for the goal sheet maker's whole-class parser and goal checker.
const assert = require("assert");
const g = require("../docs/guides/goal-sheet.js");
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

let r = g.parseClass("A.K., fluency, 68 wpm, 85 wpm\nR.M., homework, 2 of 5, 5 of 5\n\nJ.T., times tables\nSam - I will read for 20 minutes every night\nBo: retell\nZ.Q., dance\nLi\nEmma Stone, checking", "35");
ok(r.length === 8, "blank lines skipped, 8 rows");
ok(r[0].name === "A.K." && r[0].focus.key === "fluency" && r[0].cur === "68 wpm" && r[0].tgt === "85 wpm", "comma line");
ok(r[1].focus.key === "homework" && r[1].tgt === "5 of 5", "homework");
ok(r[2].focus.key === "facts" && !r[2].tgt, "times tables, no target");
ok(r[3].name === "Sam" && /^I will read/.test(r[3].own), "dash + own goal");
ok(r[4].name === "Bo" && r[4].focus.key === "retell", "colon separator");
ok(r[5].error && /dance/.test(r[5].error), "unknown focus flagged");
ok(r[6].error && /Add a focus/.test(r[6].error), "name only flagged");
ok(r[7].focus.key === "check" && r[7].notes.some(x => /Full name/.test(x[1])), "full name warned");

// own goals go through the checker
r = g.parseClass("A.B., I will get an A in math", "35");
ok(r[0].notes.some(x => x[0] === "fix" && /grade/.test(x[1])), "grade in own goal flagged");
r = g.parseClass("A.B., I will practise my times tables 4 days a week", "35");
ok(r[0].notes.length === 0, "good own goal: no notes");

// every focus label and key matches itself in every band and wording
for (const band of Object.keys(g.FOCUS)) for (const f of g.FOCUS[band]) {
  ok(g.matchFocus(f.key, band) === f, band + " key " + f.key);
  for (const st of ["us", "uk"]) {
    const lab = g.fill(f.label, g.WORDS[st]);
    ok(g.matchFocus(lab, band) === f, band + " " + st + " label " + lab);
  }
}
// band-specific words
ok(g.matchFocus("sight words", "k2").key === "sight", "k2 sight");
ok(g.matchFocus("tricky words", "k2").key === "sight", "k2 tricky");
ok(g.matchFocus("missing work", "612").key === "deadlines", "612 missing");
ok(g.matchFocus("revision", "612").key === "tests", "612 revision");
ok(g.matchFocus("fluency", "612") === null, "no fluency in 6-12");
console.log("goal-sheet: " + n + " checks passed");
