// Mid-year (second quarter, second term, end of first semester) comment builder.
// A mid-year comment follows up the goal set in the first report: say whether it
// was met, what you've seen since, where the student stands at the halfway point,
// and the next step for the rest of the year. Runs in the browser and in node
// (module.exports) for tests. Nothing typed is sent or stored.
(function () {
  var PRON = {
    she: { sub: "she", their: "her", is: "is" },
    he: { sub: "he", their: "his", is: "is" },
    they: { sub: "they", their: "their", is: "are" }
  };
  var OUTCOME = {
    met: "{Name} has met {their} goal from the first report",
    partly: "{Name} is making good progress with {their} goal from the first report",
    notyet: "{Name} is still working on {their} goal from the first report"
  };
  var STANDING = {
    "": "",
    above: "{Sub} {is} working above the level expected at this point in the year.",
    ontrack: "{Sub} {is} on track for the end-of-year expectations.",
    below: "{Sub} {is} not yet at the level expected by the middle of the year."
  };

  function clean(s) {
    s = String(s || "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
      .replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
    return s.replace(/[.!;,\s]+$/, "");
  }
  // Lower-case the first letter unless it's "I", an acronym or a name-like word
  // the teacher typed on purpose (a capital followed by a capital).
  function lowerFirst(s) {
    if (!s) return s;
    if (/^I\b/.test(s) || /^[A-Z]{2}/.test(s)) return s;
    return s.charAt(0).toLowerCase() + s.slice(1);
  }
  function upperFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function stripLead(s, re) { return s.replace(re, ""); }

  function build(o) {
    o = o || {};
    var name = clean(o.name) || "[Name]";
    var p = PRON[o.pronoun] || PRON.they;
    var issues = [];
    function fill(t) {
      return t.replace(/\{Name\}/g, name).replace(/\{name\}/g, name)
        .replace(/\{Sub\}/g, upperFirst(p.sub)).replace(/\{sub\}/g, p.sub)
        .replace(/\{their\}/g, p.their).replace(/\{is\}/g, p.is);
    }
    var goal = lowerFirst(clean(o.goal));
    var outcome = OUTCOME[o.outcome] ? o.outcome : "partly";
    if (!goal) return { ok: false, text: "", issues: [{ level: "error", msg: "Type the goal from the first report (what you said they'd work on)." }] };
    goal = stripLead(goal, /^(the goal (was|of)|goal:)\s*/i);
    var s1 = fill(OUTCOME[outcome]) + (/^to\s/i.test(goal) ? ", " + goal : ": " + goal) + ".";
    var parts = [s1];

    var ev = clean(o.evidence);
    if (ev) {
      ev = stripLead(ev, /^since then,?\s*/i);
      if (/^(she|he|they)\b/i.test(ev)) ev = lowerFirst(ev);
      else if (ev.toLowerCase().indexOf(name.toLowerCase() + " ") === 0) ev = name + ev.slice(name.length);
      else ev = name + " " + lowerFirst(ev);
      parts.push("Since then, " + ev + ".");
    } else {
      issues.push({ level: "warn", msg: "No evidence yet: add one thing you've seen since the first report (a piece of work, a score, a habit). It's what makes the follow-up believable." });
    }

    var st = STANDING.hasOwnProperty(o.standing) ? o.standing : "";
    if (st) parts.push(fill(STANDING[st]));
    var support = clean(o.support);
    if (support) {
      support = lowerFirst(stripLead(support, /^(to help( with this)?,?\s*)?(i'll|i will|we'll|we will)\s+/i));
      parts.push("To help, I'll " + support + ".");
    }
    if (st === "below") {
      issues.push({ level: "note", msg: "Below the expected level: make sure the family has heard this from you (a call or meeting) before they read it on the report." });
      if (!support) issues.push({ level: "warn", msg: "You've said the student is below the expected level but not what you're doing about it. Add what you'll do in class." });
    }
    if (outcome === "notyet" && !ev) issues.push({ level: "warn", msg: "Goal not yet met: lead with what has improved, however small, so the comment isn't only a list of what's missing." });

    var next = lowerFirst(clean(o.next));
    if (next) {
      next = stripLead(next, /^(next step:?\s*|to\s+)/i);
      parts.push("For the rest of the year, " + p.sub + " will work on " + next + ".");
    } else if (outcome !== "notyet") {
      issues.push({ level: "warn", msg: "No next step: say what " + name + " will work on for the rest of the year." });
    } else {
      parts.push(upperFirst(p.sub) + " will keep working on this for the rest of the year.");
    }
    var home = clean(o.home);
    if (home) {
      home = lowerFirst(stripLead(home, /^(at home,?\s*)?(you could|you can|please)\s+/i));
      parts.push("At home, you could " + home + ".");
    }
    var text = parts.join(" ").replace(/\s+/g, " ");
    // A copied first-report sentence still talking about settling in.
    if (/settl(ing|ed) in|first (few )?weeks|new routines/i.test(text)) issues.push({ level: "warn", msg: "This sounds like the first report (settling in, first weeks). At mid-year, write about progress since then." });
    if (/end of (the )?year|next (grade|year group)|over the summer|great year/i.test(text.replace(/end-of-year expectations/, ""))) issues.push({ level: "warn", msg: "End-of-year wording: there's half a year to go." });
    if (/\bcan't\b|\bwon't\b|\brefuses\b|\blazy\b/i.test(text)) issues.push({ level: "warn", msg: "Describe the skill or habit, not the child: swap \"can't\", \"won't\", \"refuses\" or labels for what they do now and the next step." });
    var limit = +o.limit || 0;
    if (limit && text.length > limit) issues.push({ level: "warn", msg: "Over your limit by " + (text.length - limit) + " characters. Shorten the evidence or leave out the home idea." });
    var words = text.split(/\s+/).filter(Boolean).length;
    return { ok: true, text: text, words: words, chars: text.length, issues: issues };
  }

  var api = { build: build, clean: clean, OUTCOME: OUTCOME, STANDING: STANDING };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }

  function $(id) { return document.getElementById(id); }
  function val(id) { var e = $(id); return e ? e.value : ""; }
  function run() {
    var r = build({ name: val("my-name"), pronoun: val("my-pronoun"), outcome: val("my-outcome"), goal: val("my-goal"),
      evidence: val("my-evidence"), standing: val("my-standing"), support: val("my-support"), next: val("my-next"),
      home: val("my-home"), limit: val("my-limit") });
    var out = $("my-output");
    out.innerHTML = "";
    if (r.text) {
      var box = document.createElement("div"); box.className = "ex";
      var pp = document.createElement("p"); pp.textContent = r.text; box.appendChild(pp);
      var meta = document.createElement("p"); meta.className = "exmeta";
      meta.textContent = r.words + " words · " + r.chars + " characters ";
      var b = document.createElement("button"); b.type = "button"; b.className = "copy"; b.textContent = "Copy";
      b.addEventListener("click", function () {
        navigator.clipboard.writeText(r.text).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); });
      });
      meta.appendChild(b); box.appendChild(meta); out.appendChild(box);
    }
    r.issues.forEach(function (i) {
      var d = document.createElement("p"); d.className = "small";
      d.textContent = (i.level === "error" ? "Needed: " : i.level === "warn" ? "Check: " : "Note: ") + i.msg;
      out.appendChild(d);
    });
  }
  function sample() {
    var s = { "my-name": "Maya", "my-pronoun": "she", "my-outcome": "partly", "my-goal": "reading with more expression",
      "my-evidence": "reads dialogue in different voices and pauses at the end of each sentence", "my-standing": "ontrack", "my-support": "",
      "my-next": "retelling each chapter in two sentences", "my-home": "take turns reading a page aloud at bedtime", "my-limit": "600" };
    Object.keys(s).forEach(function (k) { if ($(k)) $(k).value = s[k]; });
    run();
  }
  function init() {
    if (!$("my-run")) return;
    $("my-run").addEventListener("click", run);
    $("my-sample").addEventListener("click", sample);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
