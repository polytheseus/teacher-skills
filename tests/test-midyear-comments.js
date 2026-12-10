// node tests/test-midyear-comments.js
var k = require("../docs/guides/midyear-comments.js");
var pass = 0, fail = 0;
function t(name, cond, extra) { if (cond) pass++; else { fail++; console.log("FAIL: " + name + (extra ? " :: " + extra : "")); } }
function has(r, level, re) { return r.issues.some(function (i) { return i.level === level && re.test(i.msg); }); }
var sing = /\bthey (is|has|was|does)\b/i;

// Every outcome x standing x pronoun x optional field builds a clean sentence set.
var n = 0, bad = [];
Object.keys(k.OUTCOME).forEach(function (oc) {
  Object.keys(k.STANDING).forEach(function (st) {
    ["she", "he", "they"].forEach(function (pr) {
      [0, 1].forEach(function (opt) {
        var r = k.build({ name: "Ava", pronoun: pr, outcome: oc, standing: st, goal: "reading with more expression",
          evidence: "reads dialogue in different voices", support: opt ? "hear Ava read twice a week" : "",
          next: "retelling each chapter in two sentences", home: opt ? "read a page aloud at bedtime" : "", limit: 0 });
        n++;
        var ok = r.ok && !/\{|\}|undefined|\.\.|  |\[Name\]/.test(r.text) && !sing.test(r.text) && /\.$/.test(r.text)
          && r.text.indexOf("Ava ") === 0 && r.chars === r.text.length;
        if (!ok) bad.push(oc + "/" + st + "/" + pr + ": " + r.text);
      });
    });
  });
});
t("all " + n + " combinations build clean text", bad.length === 0, bad.slice(0, 3).join(" | "));

// The page's own example.
var ex = k.build({ name: "Maya", pronoun: "she", outcome: "partly", goal: "reading with more expression",
  evidence: "reads dialogue in different voices and pauses at the end of each sentence", standing: "ontrack",
  next: "retelling each chapter in two sentences", home: "take turns reading a page aloud at bedtime", limit: 600 });
t("sample text", ex.text === "Maya is making good progress with her goal from the first report: reading with more expression. Since then, Maya reads dialogue in different voices and pauses at the end of each sentence. She is on track for the end-of-year expectations. For the rest of the year, she will work on retelling each chapter in two sentences. At home, you could take turns reading a page aloud at bedtime.", ex.text);
t("sample has no warnings", ex.issues.length === 0, JSON.stringify(ex.issues));
t("sample under 600", ex.chars < 600);

// they agreement
var th = k.build({ name: "Sam", pronoun: "they", outcome: "met", goal: "x", evidence: "y", standing: "above", next: "z" });
t("they are working above", /They are working above/.test(th.text), th.text);
t("their goal", /Sam has met their goal/.test(th.text));

// Missing goal is an error, no text
var ng = k.build({ name: "A", goal: "  " });
t("no goal -> not ok", !ng.ok && ng.text === "" && ng.issues[0].level === "error");

// Blank name -> [Name], placeholder kept for mail merge
var bn = k.build({ goal: "using paragraphs", evidence: "plans each piece", next: "counter-arguments", pronoun: "she" });
t("blank name uses [Name]", bn.text.indexOf("[Name] is making good progress") === 0 && /Since then, \[Name\] plans/.test(bn.text), bn.text);
var bn2 = k.build({ goal: "using paragraphs", evidence: "[Name] now plans each piece", next: "x" });
t("evidence starting with [Name] isn't doubled", /\. Since then, \[Name\] now plans each piece\./.test(bn2.text) && !/\[Name\] \[Name\]/.test(bn2.text), bn2.text);

// Normalising input
var nm = k.build({ name: "Leo", pronoun: "he", outcome: "met", goal: "To learn the 3s and 4s facts.", evidence: "He now recalls most facts in three seconds.", next: "Next step: the 6, 7 and 8 facts", support: "I'll send home a games list", home: "You could play times-table snap" });
t("to-goal uses comma form", /report, to learn the 3s and 4s facts\./.test(nm.text), nm.text);
t("own-sentence evidence kept", /\. Since then, he now recalls most facts in three seconds\./.test(nm.text), nm.text);
t("next step prefix stripped", /he will work on the 6, 7 and 8 facts\./.test(nm.text), nm.text);
t("I'll not doubled", /To help, I'll send home a games list\./.test(nm.text), nm.text);
t("you could not doubled", /At home, you could play times-table snap\./.test(nm.text), nm.text);
t("no double full stops", !/\.\./.test(nm.text));
var lead = k.build({ name: "Leo", goal: "x", evidence: "Since then, Leo has started using a planner", next: "y" });
t("since then not doubled", (lead.text.match(/Since then/g) || []).length === 1 && /Since then, Leo has started/.test(lead.text), lead.text);
var acr = k.build({ name: "Leo", goal: "IEP reading goal 2", evidence: "x", next: "y" });
t("acronym kept upper case", /report: IEP reading goal 2\./.test(acr.text), acr.text);
var cq = k.build({ name: "Leo", goal: "using “because” in answers", evidence: "x", next: "y" });
t("curly quotes straightened", /using "because" in answers/.test(cq.text) && !/[“”]/.test(cq.text), cq.text);

// Warnings
var w1 = k.build({ name: "Leo", outcome: "notyet", goal: "finishing work", standing: "below" });
t("below without support warns", has(w1, "warn", /not what you're doing/));
t("below always notes family conversation", has(w1, "note", /heard this from you/));
t("not yet without evidence warns", has(w1, "warn", /lead with what has improved/));
t("not yet without next keeps working line", /He will keep|They will keep/.test(w1.text) || /will keep working on this/.test(w1.text), w1.text);
var w2 = k.build({ name: "Leo", outcome: "met", goal: "x", evidence: "y" });
t("met without next warns", has(w2, "warn", /No next step/));
var w3 = k.build({ name: "Leo", goal: "x", evidence: "has settled in well to new routines", next: "y" });
t("settling-in wording flagged", has(w3, "warn", /sounds like the first report/));
var w4 = k.build({ name: "Leo", goal: "x", evidence: "y", next: "getting ready for next grade" });
t("end-of-year wording flagged", has(w4, "warn", /End-of-year wording/));
var w5 = k.build({ name: "Leo", goal: "x", evidence: "y", standing: "ontrack", next: "z" });
t("end-of-year expectations line itself not flagged", !has(w5, "warn", /End-of-year/), JSON.stringify(w5.issues));
var w6 = k.build({ name: "Leo", goal: "x", evidence: "still won't start without help", next: "z" });
t("won't flagged", has(w6, "warn", /Describe the skill/));
var w7 = k.build({ name: "Leo", goal: "reading with more expression", evidence: "reads dialogue in different voices", next: "retelling chapters", limit: 100 });
t("over limit flagged with count", has(w7, "warn", new RegExp("Over your limit by " + (w7.chars - 100) + " ")));
var w8 = k.build({ name: "Leo", goal: "x", next: "y" });
t("no evidence warns", has(w8, "warn", /No evidence yet/));

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
