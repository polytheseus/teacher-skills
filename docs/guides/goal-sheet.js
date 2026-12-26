/* Free student goal sheet maker + goal checker. Runs in the browser; nothing is sent or stored. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  };

  var WORDS = {
    us: { practise: "practice", colour: "color", sight: "sight", period: "period", periods: "periods", math: "math", choice: "choice time",
          facts: "multiplication facts up to 10 × 10", turnin: "turn in every assignment on time",
          help: "go to office hours or ask a classmate", grade: "Grade", band: { k2: "K-2", "35": "Grades 3-5", "612": "Grades 6-12" } },
    uk: { practise: "practise", colour: "colour", sight: "tricky", period: "full stop", periods: "full stops", math: "maths", choice: "choosing time",
          facts: "times tables up to 12 × 12", turnin: "hand in every piece of homework on time",
          help: "go to a support session or ask a friend", grade: "Year", band: { k2: "Reception-Year 2", "35": "Years 3-6", "612": "Years 7-13" } }
  };

  // band -> focus list. {cur}/{tgt} are the teacher's numbers (or placeholders).
  var FOCUS = {
    k2: [
      { key: "sight", label: "{Sight} words", goal: "I will {practise} my {sight} words every day so I can read them fast.",
        know: "I can read the words on my list.",
        steps: ["I read my word cards with someone at home.", "I look for my words in my book.", "I {colour} a star each day I {practise}."],
        ifthen: "If I forget at home, I will read my cards at morning work." },
      { key: "sentences", label: "Capital letters and {periods}", goal: "I will start my sentences with a capital letter and end them with a {period}.",
        know: "My writing has a capital letter and a {period} in every sentence.",
        steps: ["I say my sentence before I write it.", "I check for the capital letter.", "I check for the {period} at the end."],
        ifthen: "If I forget, I will look at the sentence card on my table." },
      { key: "add10", label: "Adding facts to 10", goal: "I will learn my adding facts to 10 so I know them fast.",
        know: "I can say my facts to 10 without counting on my fingers.",
        steps: ["I {practise} my fact cards with a partner.", "I play a {math} facts game at home.", "I check my answers with my teacher."],
        ifthen: "If I get stuck, I will use my ten frame." },
      { key: "finish", label: "Finishing my work", goal: "I will finish my work before {choice}.",
        know: "My work is done and in the tray.",
        steps: ["I start straight away.", "I look at my picture checklist.", "I put my work in the tray when I'm done."],
        ifthen: "If I get stuck, I will ask a friend or raise my hand." },
      { key: "help", label: "Asking for help", goal: "I will raise my hand when I'm stuck instead of waiting.",
        know: "I asked for help when I needed it.",
        steps: ["I try one more time on my own.", "I raise my hand or ask a friend.", "I keep going once I know what to do."],
        ifthen: "If my teacher is busy, I will ask my table partner." },
      { key: "carpet", label: "Listening at carpet time", goal: "I will listen with my eyes on the speaker at carpet time.",
        know: "I can tell my teacher one thing I heard.",
        steps: ["I sit in my spot.", "I keep my hands in my lap.", "I look at the person talking."],
        ifthen: "If I want to talk, I will put my thumb up and wait." }
    ],
    "35": [
      { key: "fluency", label: "Reading fluency", goal: "I will read aloud more smoothly so my reading sounds like talking.",
        measure: "My fluency check goes from {cur} to {tgt}.",
        steps: ["I read my book aloud to someone at home 3 nights a week.", "I reread one page twice before I read it to my partner.", "I track my nights on my goal card."],
        ifthen: "If I forget at home, I will read my page at morning work instead." },
      { key: "retell", label: "Understanding what I read", goal: "I will stop after each chapter and retell it in three sentences.",
        measure: "My reading check goes from {cur} to {tgt}.",
        steps: ["I put a sticky note on the main idea of each chapter.", "I retell each chapter to a partner or someone at home.", "I answer questions using words from the text."],
        ifthen: "If I can't remember what happened, I will reread the last page before I retell it." },
      { key: "facts", label: "Times tables", goal: "I will learn my {facts}.",
        measure: "My facts quiz goes from {cur} to {tgt}.",
        steps: ["I {practise} one table for 10 minutes, 4 days a week.", "I say the facts I don't know out loud, then check them.", "I {practise} the tricky ones on my fact cards first."],
        ifthen: "If I keep getting one wrong, I will write it on a card and look at it every morning." },
      { key: "paragraph", label: "Writing paragraphs", goal: "I will write paragraphs with a topic sentence and at least two details.",
        measure: "My writing checklist goes from {cur} to {tgt}.",
        steps: ["I plan my topic sentence and two details before I write.", "I underline my topic sentence to check it's there.", "I count my details before I hand it in."],
        ifthen: "If I can't think of details, I will look back at my notes or my planning sheet." },
      { key: "homework", label: "Handing in homework", goal: "I will hand in my homework on time every week.",
        measure: "Homework handed in on time goes from {cur} to {tgt} a week.",
        steps: ["I write my homework in my planner before I leave.", "I do it at the same time each day.", "I put it in my bag as soon as it's done."],
        ifthen: "If I don't understand it, I will ask my teacher the next morning, before it's due." },
      { key: "check", label: "Checking my work", goal: "I will check every answer before I hand in my {math} work.",
        measure: "Careless mistakes on my {math} work go from {cur} to {tgt}.",
        steps: ["I reread the question and circle the key words.", "I check that my answer makes sense.", "I use my checklist before I hand it in."],
        ifthen: "If I'm running out of time, I will check my first three answers." }
    ],
    "612": [
      { key: "deadlines", label: "Work in on time", goal: "I will {turnin} this term.",
        measure: "Missing work goes from {cur} to {tgt}.",
        steps: ["I write every task and its due date in my planner the day it's set.", "I start long tasks the day they're set, even for 15 minutes.", "I check my planner every Sunday night."],
        obstacle: "I fall behind", plan: "I will talk to my teacher before the deadline, not after." },
      { key: "tests", label: "Studying for tests", goal: "I will study for tests with practice questions instead of rereading my notes.",
        measure: "My test scores go from {cur} to {tgt}.",
        steps: ["I start studying 3 days before each test.", "I do practice questions and check them against the answers.", "I list what I got wrong and redo those questions."],
        obstacle: "I don't understand a topic", plan: "I will {help} that week." },
      { key: "evidence", label: "Evidence in essays", goal: "I will back up every point in my essays with evidence and explain it.",
        measure: "Paragraphs with evidence and an explanation go from {cur} to {tgt}.",
        steps: ["I plan each paragraph: point, evidence, explanation.", "I highlight my evidence in my draft to check it's there.", "I ask for feedback on one paragraph before the due date."],
        obstacle: "I can't find evidence", plan: "I will go back to my notes or ask what counts as evidence." },
      { key: "corrections", label: "Correcting {math} mistakes", goal: "I will correct every {math} mistake within a week and redo a similar problem.",
        measure: "My {math} quiz scores go from {cur} to {tgt}.",
        steps: ["I redo every question I got wrong.", "I write one line on why it was wrong.", "I do one similar problem to check I've got it."],
        obstacle: "I still don't get it", plan: "I will ask my teacher before the next quiz." },
      { key: "reading", label: "Reading every day", goal: "I will read for 20 minutes every day.",
        measure: "Days I read each week go from {cur} to {tgt}.",
        steps: ["I keep my book in my bag.", "I read at the same time each day.", "I log my days in my planner."],
        obstacle: "I'm busy", plan: "I will read for 10 minutes before bed instead of skipping." },
      { key: "notes", label: "Focus and notes in class", goal: "I will put my phone away and take notes in every lesson.",
        measure: "Lessons with full notes go from {cur} to {tgt} a week.",
        steps: ["My phone goes in my bag before the lesson starts.", "I write the date and title first.", "I write down one question each lesson."],
        obstacle: "I lose focus", plan: "I will write down the last thing the teacher said and start again." }
    ]
  };

  function fill(s, w) {
    return s.replace(/\{(\w+)\}/g, function (m, k) {
      if (k === "Sight") return w.sight.charAt(0).toUpperCase() + w.sight.slice(1);
      return w[k] !== undefined && typeof w[k] === "string" ? w[k] : m;
    });
  }

  function fmtDate(d, style) {
    var m = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return style === "uk" ? d.getDate() + " " + m[d.getMonth()] + " " + d.getFullYear()
                          : m[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
  }

  // ---- goal checker ----
  function checkGoal(goal, band) {
    var out = [], g = goal.trim();
    if (!g) return out;
    var words = g.split(/\s+/).length;
    if (!/^(i will|i'm going to|i am going to|i can)\b/i.test(g))
      out.push(["review", "Start with \"I will...\" so the student can say it back as their own plan."]);
    if (/\b[Gg]et(ting)?\s+(an?\s+)?[A-F][+-]?(?=[\s.,!]|$)/.test(g) || /\b(grade|grades|percent|level \d|score of)\b|\d\s*%/i.test(g))
      out.push(["fix", "There's a grade or score in the goal sentence. Name the skill or habit instead, and put the number in the measure line: a grade on its own doesn't tell the student what to do on Monday."]);
    if (/\b(try harder|work harder|do better|be better|get better|improve|more effort|focus more|be good|behave|pay attention more)\b/i.test(g))
      out.push(["fix", "Too vague to check. Say what the student will do, e.g. \"read aloud to someone 3 nights a week\" rather than \"get better at reading\"."]);
    if (/\b(lazy|careless|naughty|bad|messy|struggling|weak)\b/i.test(g))
      out.push(["fix", "A label has crept in. Describe the work or the habit, never the child."]);
    if (/\b(stop|don't|do not|never|no more)\b/i.test(g))
      out.push(["review", "It says what not to do. Goals stick better as what the student will do instead (\"I will raise my hand\" rather than \"I will stop shouting out\")."]);
    if (/\b(and|also)\b.*\b(and|also)\b/i.test(g) && words > 14)
      out.push(["review", "This may be two or three goals in one. Pick the one that would help most in the next six weeks."]);
    var max = band === "k2" ? 14 : band === "35" ? 22 : 28;
    if (words > max)
      out.push(["review", words + " words: long for this age. Aim for one sentence the student could repeat without the sheet."]);
    if (!out.length) out.push(["ok", "Reads as a clear, student-sized goal. Check the measure and the date on the sheet."]);
    return out;
  }

  function tag(kind) {
    var t = { fix: ["kc-fix", "Fix"], review: ["kc-review", "Check"], ok: ["kc-ok", "Looks good"] }[kind];
    return '<span class="kc-tag ' + t[0] + '">' + t[1] + "</span> ";
  }

  // ---- sheet ----
  function line(text) { // an editable line, filled or blank
    return '<span class="gs-line" contenteditable="true">' + (text ? esc(text) : "") + "</span>";
  }

  function sheet(band, style, f, opts) {
    var w = WORDS[style], blank = !f, h = [];
    var name = opts.name || "", date = blank ? "" : opts.date;
    h.push('<div class="gs-sheet gs-' + band + '"' + (opts.single ? ' id="gs-sheet"' : "") + ">");
    h.push('<h3>' + (band === "k2" ? "My goal" : band === "35" ? "My goal for the rest of the year" : "Goal setting") +
           ' <span class="gs-band">' + esc(w.band[band]) + "</span></h3>");
    if (band === "k2") {
      h.push('<p class="gs-row"><b>Name:</b> ' + line(name) + "</p>");
      h.push('<p class="gs-row gs-big"><b>My goal:</b> ' + (blank ? "I will " + line("") : line(fill(f.goal, w))) + "</p>");
      h.push('<p class="gs-label">Draw me doing my goal:</p><div class="gs-draw"></div>');
      h.push('<p class="gs-row"><b>Who helps me:</b> me &nbsp;☐ &nbsp; my teacher &nbsp;☐ &nbsp; my family &nbsp;☐</p>');
      h.push('<p class="gs-row"><b>I can do it by:</b> ' + line(date) + "</p>");
      h.push('<p class="gs-row"><b>I\'ll know I did it when:</b> ' + line(blank ? "" : fill(f.know, w)) + "</p>");
      if (!blank) {
        h.push('<p class="gs-label">My steps:</p><ol class="gs-steps">');
        f.steps.forEach(function (s) { h.push("<li>" + line(fill(s, w)) + "</li>"); });
        h.push("</ol>");
        h.push('<p class="gs-row"><b>If it gets hard:</b> ' + line(fill(f.ifthen, w)) + "</p>");
      }
      h.push('<p class="gs-row"><b>Check-in stars:</b> <span class="gs-stars">☆ &nbsp; ☆ &nbsp; ☆ &nbsp; ☆</span></p>');
    } else {
      var cur = opts.cur || "[now]", tgt = opts.tgt || "[target: your call]";
      var measure = blank ? "" : fill(f.measure, w).replace("{cur}", cur).replace("{tgt}", tgt);
      h.push('<div class="gs-two"><p class="gs-row"><b>Name:</b> ' + line(name) + '</p><p class="gs-row"><b>Date:</b> ' +
             line(blank ? "" : opts.today) + "</p></div>");
      if (band === "35") {
        h.push('<p class="gs-row"><b>Something I\'m proud of from the first half of the year:</b> ' + line("") + "</p>");
      } else {
        h.push('<p class="gs-label"><b>Looking back:</b> what went well, what didn\'t, and why</p><div class="gs-box"></div>');
      }
      h.push('<p class="gs-row gs-big"><b>My goal:</b> ' + (blank ? (band === "35" ? "I will " : "") + line("") : line(fill(f.goal, w))) + "</p>");
      h.push('<p class="gs-row"><b>' + (band === "35" ? "I'll know I'm getting closer because:" : "Measure and target:") + "</b> " +
             line(measure) + "</p>");
      h.push('<p class="gs-label"><b>' + (band === "35" ? "My 3 steps:" : "Steps I control:") + '</b></p><ol class="gs-steps">');
      for (var i = 0; i < 3; i++) h.push("<li>" + line(blank ? "" : fill(f.steps[i], w)) + "</li>");
      h.push("</ol>");
      if (band === "35") {
        h.push('<p class="gs-row"><b>If it gets hard:</b> ' + (blank ? "If " + line("") : line(fill(f.ifthen, w))) + "</p>");
      } else {
        h.push('<p class="gs-row"><b>Likely obstacle → if</b> ' + line(blank ? "" : fill(f.obstacle, w)) + " <b>then</b> " +
               line(blank ? "" : fill(f.plan, w)) + "</p>");
        h.push('<p class="gs-row"><b>Who or what can help:</b> ' + line("") + "</p>");
      }
      h.push('<p class="gs-row"><b>Check-ins:</b> ' + line(blank ? "" : opts.checks.join("   ·   ")) +
             ' <b>Goal date:</b> ' + line(date) + "</p>");
      h.push('<p class="gs-row gs-sign"><b>Signed:</b> me ' + line("") + " my teacher " + line("") + "</p>");
    }
    h.push('<p class="gs-foot">Goal sheet from polytheseus.com/teacher-skills · free to copy for your class</p>');
    h.push("</div>");
    return h.join("");
  }

  function focusList() {
    var band = $("gs-band").value, w = WORDS[$("gs-style").value], sel = $("gs-focus"), keep = sel.value;
    sel.innerHTML = FOCUS[band].map(function (f) {
      return '<option value="' + f.key + '">' + esc(fill(f.label, w)) + "</option>";
    }).join("") + '<option value="own">My own goal (type it below)</option>';
    if ([].some.call(sel.options, function (o) { return o.value === keep; })) sel.value = keep;
    $("gs-measure").hidden = band === "k2";
    ownToggle();
  }

  function ownToggle() { $("gs-own-wrap").hidden = $("gs-focus").value !== "own"; }

  function make(blank) {
    var band = $("gs-band").value, style = $("gs-style").value, w = WORDS[style];
    var weeks = parseInt($("gs-weeks").value, 10) || 6, now = new Date(), end = new Date(now), checks = [];
    end.setDate(end.getDate() + weeks * 7);
    for (var k = 2; k < weeks; k += 2) { var c = new Date(now); c.setDate(c.getDate() + k * 7); checks.push(fmtDate(c, style)); }
    var f = null, notes = [];
    if (!blank) {
      var key = $("gs-focus").value;
      if (key === "own") {
        var g = $("gs-own").value.trim();
        if (!g) { $("gs-own").focus(); return; }
        f = { goal: g.replace(/\s+/g, " "), know: "", measure: "{cur} → {tgt}", steps: ["", "", ""], ifthen: "", obstacle: "", plan: "" };
        notes = checkGoal(g, band);
      } else {
        FOCUS[band].forEach(function (x) { if (x.key === key) f = x; });
      }
    }
    var out = "";
    if (notes.length) out += '<ul class="kc-issues">' + notes.map(function (n) { return "<li>" + tag(n[0]) + esc(n[1]) + "</li>"; }).join("") + "</ul>";
    if (f && band !== "k2" && !$("gs-tgt").value.trim())
      out += '<p class="small">No target typed, so the measure says <b>[target: your call]</b>. Pick a step the student could reach with practice in ' +
             weeks + " weeks, using your school's own benchmarks.</p>";
    out += sheet(band, style, f, { single: true, name: $("gs-name").value.trim(), date: fmtDate(end, style), today: fmtDate(now, style), checks: checks,
                                   cur: $("gs-cur").value.trim(), tgt: $("gs-tgt").value.trim() });
    out += '<p><button type="button" id="gs-print">Print this sheet</button> <span class="small">Every line on the sheet can be edited: click it and type.</span></p>';
    $("gs-out").innerHTML = out;
    $("gs-print").addEventListener("click", function () { printOnly("gs-out"); });
  }

  function printOnly(id) {
    $("gs-out").parentNode.classList.toggle("gs-pc", id === "gs-cout");
    window.print();
  }

  // ---- whole class: one line per student -> one sheet each + a teacher-only tracker ----
  var ALIAS = {
    sight: ["sight", "tricky", "words", "hfw", "high frequency"], sentences: ["capital", "full stop", "period", "punctuation", "sentence"],
    add10: ["add", "adding", "number facts", "facts to 10", "addition"], finish: ["finish", "finishing", "complete", "work done"],
    help: ["help", "asking", "ask", "stuck"], carpet: ["carpet", "listen", "listening", "rug"],
    fluency: ["fluency", "fluent", "read aloud", "wpm", "words a minute", "reading speed"], retell: ["retell", "comprehension", "understanding", "understand"],
    facts: ["times tables", "times table", "tables", "multiplication", "facts", "mtc"], paragraph: ["paragraph", "paragraphs", "writing"],
    homework: ["homework", "hand in", "turn in"], check: ["check", "checking", "careless", "mistakes"],
    deadlines: ["deadline", "deadlines", "on time", "missing", "late work", "missing work", "assignments"], tests: ["test", "tests", "study", "studying", "revision", "revise", "exam"],
    evidence: ["evidence", "essay", "essays", "pee", "quote"], corrections: ["correction", "corrections", "correcting", "redo", "quiz"],
    reading: ["reading", "read daily", "read every day", "independent reading", "20 minutes"], notes: ["notes", "focus", "phone", "note taking", "note-taking"]
  };

  function matchFocus(text, band) {
    var t = " " + text.toLowerCase().replace(/[^a-z0-9 -]+/g, " ").replace(/\s+/g, " ").trim() + " ", best = null, bestLen = 0;
    FOCUS[band].forEach(function (f) {
      var labels = ["us", "uk"].map(function (st) { return fill(f.label, WORDS[st]).toLowerCase().replace(/[^a-z0-9 -]+/g, " ").replace(/\s+/g, " ").trim(); });
      (ALIAS[f.key] || []).concat([f.key], labels).forEach(function (a) {
        if (t.indexOf(" " + a + " ") >= 0 && a.length > bestLen) { best = f; bestLen = a.length; }
      });
    });
    return best;
  }

  // "A.K., fluency, 68 wpm, 85 wpm"  or  "R.M. - I will hand in my homework every Friday"  (comma, tab, dash or colon after the name)
  function parseClass(text, band) {
    var rows = [], lines = String(text).split(/\r?\n/);
    lines.forEach(function (raw, i) {
      var l = raw.trim();
      if (!l) return;
      var parts = l.split(/\s*(?:,|\t|;|\s[-–—:]\s|:\s)\s*/);
      var name = (parts.shift() || "").trim(), rest = parts.join(", ").trim(), row = { line: i + 1, name: name, notes: [] };
      if (!rest) { row.error = "Add a focus after the name, e.g. \"" + name + ", " + fill(FOCUS[band][0].label, WORDS.us).toLowerCase() + "\"."; rows.push(row); return; }
      if (/^(i will|i'm going to|i am going to|i can)\b/i.test(rest)) {
        row.own = rest.replace(/\s+/g, " ");
        row.notes = checkGoal(row.own, band).filter(function (n) { return n[0] !== "ok"; });
      } else {
        var bits = rest.split(/\s*,\s*/);
        row.focus = matchFocus(bits[0], band);
        if (!row.focus) row.error = "Couldn't match \"" + bits[0] + "\" to a focus for this age group. Use one of the focus names, or write the goal as \"I will...\".";
        if (band !== "k2") { row.cur = (bits[1] || "").trim(); row.tgt = (bits[2] || "").trim(); }
      }
      if (name.split(/\s+/).length > 1 && /^[A-Z][a-z]+\s+[A-Z][a-z]+/.test(name))
        row.notes.push(["review", "Full name: first names or initials are enough on a goal sheet, and keep full names out of any AI tool."]);
      rows.push(row);
    });
    return rows;
  }

  function makeClass() {
    var band = $("gs-band").value, style = $("gs-style").value, w = WORDS[style];
    var weeks = parseInt($("gs-weeks").value, 10) || 6, now = new Date(), end = new Date(now), checks = [];
    end.setDate(end.getDate() + weeks * 7);
    for (var k = 2; k < weeks; k += 2) { var c = new Date(now); c.setDate(c.getDate() + k * 7); checks.push(fmtDate(c, style)); }
    var rows = parseClass($("gs-class").value, band), out = [], sheets = [], tr = [], problems = [];
    if (!rows.length) { $("gs-class").focus(); return; }
    if (rows.length > 40) { $("gs-cout").innerHTML = '<p class="small">That\'s ' + rows.length + " lines. Do up to 40 at a time.</p>"; return; }
    rows.forEach(function (r) {
      var label = r.name || "Line " + r.line;
      if (r.error) { problems.push("<li>" + tag("fix") + "<b>" + esc(label) + ":</b> " + esc(r.error) + "</li>"); return; }
      r.notes.forEach(function (n) { problems.push("<li>" + tag(n[0]) + "<b>" + esc(label) + ":</b> " + esc(n[1]) + "</li>"); });
      var f = r.own ? { goal: r.own, know: "", measure: "{cur} → {tgt}", steps: ["", "", ""], ifthen: "", obstacle: "", plan: "" } : r.focus;
      sheets.push(sheet(band, style, f, { name: r.name, date: fmtDate(end, style), today: fmtDate(now, style), checks: checks, cur: r.cur, tgt: r.tgt }));
      var short = r.own ? (r.own.length > 48 ? r.own.slice(0, 46) + "…" : r.own) : fill(r.focus.label, w);
      tr.push("<tr><td>" + esc(r.name) + "</td><td>" + esc(short) + "</td>" + (band === "k2" ? "" : "<td>" + esc(r.cur || "") + "</td><td>" + esc(r.tgt || "") + "</td>") +
              checks.map(function () { return "<td></td>"; }).join("") + "<td></td></tr>");
    });
    if (problems.length) out.push('<ul class="kc-issues">' + problems.join("") + "</ul>");
    if (!sheets.length) { $("gs-cout").innerHTML = out.join(""); return; }
    var missingTgt = band !== "k2" && rows.some(function (r) { return !r.error && !r.tgt; });
    if (missingTgt) out.push('<p class="small">Lines without a target say <b>[target: your call]</b> on the sheet. Fill them in by hand, or add "now, target" after the focus.</p>');
    out.push('<p><button type="button" id="gs-cprint">Print ' + sheets.length + " sheet" + (sheets.length > 1 ? "s" : "") + ' + tracker</button> <span class="small">One sheet per page, then your tracker on the last page. Every line can be edited before you print.</span></p>');
    out.push(sheets.join(""));
    out.push('<div class="gs-tracker"><h3>Goal tracker: teacher only, keep it off the wall</h3><table><thead><tr><th>Student</th><th>Goal</th>' +
             (band === "k2" ? "" : "<th>Start</th><th>Target</th>") + checks.map(function (d) { return "<th>Check-in " + esc(d) + "</th>"; }).join("") +
             "<th>Goal date " + esc(fmtDate(end, style)) + "</th></tr></thead><tbody>" + tr.join("") + "</tbody></table>" +
             '<p class="small">At each check-in: keep going, change a step, goal met (set the next one), or reset to a smaller goal.</p></div>');
    $("gs-cout").innerHTML = out.join("");
    $("gs-cprint").addEventListener("click", function () {
      var f = document.createElement("iframe"); f.hidden = true; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
      f.src = "/get/teacher-skills/goalsheet-class-print"; document.body.appendChild(f);
      printOnly("gs-cout");
    });
  }

  function init() {
    if (!$("gs-band")) return;
    ["gs-band", "gs-style"].forEach(function (id) { $(id).addEventListener("change", focusList); });
    $("gs-focus").addEventListener("change", ownToggle);
    $("gs-run").addEventListener("click", function () { make(false); });
    $("gs-blank").addEventListener("click", function () { make(true); });
    if ($("gs-crun")) $("gs-crun").addEventListener("click", makeClass);
    var q = /[?&]sheet=blank-(k2|35|612)(?:-(us|uk))?/.exec(location.search);
    if (q) { $("gs-band").value = q[1]; if (q[2]) $("gs-style").value = q[2]; }
    focusList();
    if (q) make(true);
  }
  if (typeof module !== "undefined") module.exports = { checkGoal: checkGoal, parseClass: parseClass, matchFocus: matchFocus, FOCUS: FOCUS, WORDS: WORDS, fill: fill };
  if (typeof document !== "undefined") init();
})();
