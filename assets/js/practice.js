/* practice.js: choose topics and a length, or go back over missed questions. */
(function () {
  "use strict";
  const { $, $$, el, store, shuffle } = UI, app = $("#app"), TP = QUIZ.TOPICS;
  const home = () => {
    const on = store.get("topics", TP.map(t => t[0])), len = store.get("len", 10), st = store.get("stats", {}), miss = store.get("missed", []);
    app.innerHTML = `<p class="lead">Pick what you want to practice. New questions are drawn each time.</p>
      ${["Bible", "Faith"].map(g => `<h3>${g === "Bible" ? "The Bible" : "The Catholic faith"}</h3><div class="chips">${TP.filter(t => t[2] === g).map(t => `<label><input type="checkbox" value="${t[0]}"${on.includes(t[0]) ? " checked" : ""}>${t[1]}</label>`).join("")}</div>`).join("")}
      <div class="row"><button class="btn quiet" id="all">Select all</button><button class="btn quiet" id="noneb">Clear all</button></div>
      <div class="row"><label>How many <select id="len">${[[10, "10 questions"], [20, "20 questions"], [40, "40 questions"], [0, "Keep going until I stop"]].map(([v, t]) => `<option value="${v}"${v === len ? " selected" : ""}>${t}</option>`).join("")}</select></label></div>
      <div class="row"><button class="btn" id="start">Start practice</button>${miss.length ? `<button class="btn quiet" id="miss">Go over ${miss.length} missed question${miss.length > 1 ? "s" : ""}</button>` : ""}</div><p id="warn" role="status"></p>
      ${Object.keys(st).length ? `<section><h2>How you are doing</h2><div class="scroll"><table><thead><tr><th>Topic</th><th>Right</th><th>Accuracy</th></tr></thead><tbody>${TP.filter(t => st[t[0]]).map(t => { const [r, n] = st[t[0]], p = Math.round(100 * r / n); return `<tr><td>${t[1]}</td><td>${r} of ${n}</td><td><div class="bar" role="img" aria-label="${p} percent"><i style="width:${p}%"></i></div>${p}%</td></tr>`; }).join("")}</tbody></table></div></section>` : ""}`;
    const picked = () => $$("input:checked", app).map(x => x.value), keep = () => store.set("topics", picked());
    app.onchange = keep; $("#all").onclick = () => { $$("input", app).forEach(x => x.checked = true); keep(); }; $("#noneb").onclick = () => { $$("input", app).forEach(x => x.checked = false); keep(); };
    $("#start").onclick = () => { const t = picked(); if (!t.length) { $("#warn").textContent = "Choose at least one topic first."; return; } const n = +$("#len").value; store.set("len", n); let bag = []; go({ total: n, next: () => { if (!bag.length) bag = shuffle(t); return QUIZ.make(bag.pop()); } }); };
    if (miss.length) $("#miss").onclick = () => { const m = shuffle(miss); go({ total: m.length, next: i => m[i] }); };
  };
  const go = o => {
    app.onchange = null; app.innerHTML = '<div id="quiz"></div>';
    QUIZ.run($("#quiz"), { ...o, done: (r, n, ms) => `<h3>${n ? `${r} of ${n} right` : "No questions answered"}</h3>${ms.length ? `<p>Worth another look:</p><ul>${[...new Map(ms.filter(m => m.link).map(m => [m.link[0], m.link])).values()].map(l => `<li><a href="${l[0]}">${l[1]}</a></li>`).join("")}</ul>` : n ? "<p>You did not miss any.</p>" : ""}<div class="row"><button class="btn" id="more">Practice again</button></div>`, after: b => { $("#more", b).onclick = home; } });
    scrollTo(0, 0);
  };
  home();
})();
