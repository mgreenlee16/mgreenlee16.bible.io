/* faith-ui.js: header, quiz and interactive parts of the faith pages. Each part runs only if its element is on the page. */
(function () {
  "use strict";
  const { $, $$, el, shuffle } = UI, main = $("#main"), slug = main.dataset.topic, ti = FAITH_TOPICS.findIndex(t => t[0] === slug), [, title, desc] = FAITH_TOPICS[ti], F = FAITH;
  const st = (id, t) => `<a href="../story.html?s=${id}">${t || UI.story(id).t}</a>`;
  main.prepend(el(`<div class="s-head"><div>${GLASS.svg(slug)}<div><h1>${title}</h1><p>${desc}</p></div></div></div>`));
  const P = FAITH_TOPICS[ti - 1], N = FAITH_TOPICS[ti + 1];
  $("#pn").innerHTML = (P ? `<a href="${P[0]}.html">Previous: ${P[1]}</a>` : `<a href="../faith.html">All twelve topics</a>`) + (N ? `<a href="${N[0]}.html">Next: ${N[1]}</a>` : `<a href="../faith.html">All twelve topics</a>`);

  // list on the left, one item at a time on the right
  const stepper = (box, items, view, o = {}) => {
    let g = null; const w = el(`<div class="steps"><ul class="list">${items.map((x, i) => { const h = o.group && o.group(x) !== g ? `<li><h4>${g = o.group(x)}</h4></li>` : ""; return `${h}<li><button data-i="${i}">${o.label(x, i)}</button></li>`; }).join("")}</ul><div class="panel" aria-live="polite"></div></div>`);
    box.append(w); const pn = $(".panel", w), bs = $$(".list button", w);
    const go = (i, user) => { bs.forEach((b, j) => j === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")); pn.innerHTML = view(items[i], i);
      if (user) { const l = $(".list", w), b = bs[i]; if (l.scrollHeight > l.clientHeight) l.scrollTop = b.offsetTop - l.offsetTop - 60; }
      const row = el('<div class="row"></div>'); if (i) { const b = el('<button class="btn quiet">Back</button>'); b.onclick = () => go(i - 1, true); row.append(b); } if (i < items.length - 1) { const b = el(`<button class="btn">${o.next || "Next"}</button>`); b.onclick = () => go(i + 1, true); row.append(b); }
      pn.append(row); if (o.after) o.after(pn, items[i], i); };
    bs.forEach((b, i) => b.onclick = () => go(i)); go(o.start || 0); return go;
  };
  const dl = (id, a) => { const d = $("#" + id); if (d) d.innerHTML = a.map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join(""); };
  const ul = (id, a) => { const d = $("#" + id); if (d) d.innerHTML = a.map(x => `<li>${x}</li>`).join(""); };

  if ($("#mass")) stepper($("#mass"), F.mass, m => `<h3>${m[1]}</h3><p class="soft">${m[2]}</p><p>${m[3]}</p>${m[4] ? `<p class="soft" style="margin-bottom:.2rem">You say or sing</p><p class="say">${m[4]}</p>` : ""}`, { group: m => m[0], label: m => m[1] });
  if ($("#sacraments")) stepper($("#sacraments"), F.sacraments, s => `<h3>${s.n}</h3><dl><dt>What it does</dt><dd>${s.does}</dd><dt>The sign</dt><dd>${s.sign}</dd><dt>Who gives it</dt><dd>${s.who}</dd><dt>In the Bible</dt><dd>${s.where}. Story: ${st(s.s)}</dd><dt>In the Catechism</dt><dd>${s.ccc}</dd></dl>`, { group: s => ({ Initiation: "Initiation", Healing: "Healing", Service: "Service of communion" }[s.g]), label: s => s.n });
  if ($("#commandments")) { stepper($("#commandments"), F.commandments, (c, i) => `<h3>${["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth"][i]} commandment</h3><p class="say">${c[0]}</p><p>${c[1]}</p>`, { group: c => c[2] === "love of God" ? "Loving God" : "Loving our neighbor", label: (c, i) => `${i + 1}. ${c[0]}` }); ul("precepts", F.precepts); }
  if ($("#stations")) stepper($("#stations"), F.stations, (s, i) => `<div style="max-width:12rem;margin-bottom:1rem">${GLASS.svg(s[3] === "annunciation" ? "mary" : s[3])}</div><h3>${i + 1}. ${s[0]}</h3><p>${s[1]}</p><p class="say">${s[2]}</p>`, { label: (s, i) => `${i + 1}. ${s[0]}`, next: "Next station" });

  if ($("#prayers")) {
    const id = p => p.t.toLowerCase().replace(/[^a-z ]/g, "").replace(/ /g, "-"), K = { basic: "The basics", confession: "For Confession", daily: "Every day", marian: "To Mary", other: "More prayers" };
    const at = () => Math.max(0, F.prayers.findIndex(p => id(p) === location.hash.slice(1)));
    const go = stepper($("#prayers"), F.prayers, p => `<h3>${p.t}</h3>${p.n ? `<p class="soft">${p.n}</p>` : ""}<ol class="lines"></ol>`, { group: p => K[p.k], label: p => p.t, start: at(), after: (pn, p) => {
      let hid = new Set(), la = false; const ls = $(".lines", pn), row = el(`<div class="row"><button class="btn" data-a="h">Hide a line</button><button class="btn quiet" data-a="a">Hide all</button><button class="btn quiet" data-a="s">Show all</button>${p.la ? '<button class="btn quiet" data-a="l" aria-pressed="false">Latin</button>' : ""}</div>`);
      ls.after(row); const src = () => la ? p.la : p.x;
      const draw = () => { ls.innerHTML = src().map((t, i) => `<li>${hid.has(i) ? `<button data-i="${i}" aria-label="Hidden line. Show it.">${t.split(" ")[0].replace(/[,.;]/, "")} …</button>` : t}</li>`).join(""); ls.lang = la ? "la" : "en"; }; draw();
      ls.onclick = e => { const i = e.target.dataset.i; if (i !== undefined) { hid.delete(+i); draw(); } };
      row.onclick = e => { const a = e.target.dataset.a; if (!a) return; const n = src().length; if (a === "h") { const r = shuffle([...Array(n).keys()].filter(i => !hid.has(i))); if (r.length) hid.add(r[0]); } if (a === "a") hid = new Set(Array(n).keys()); if (a === "s") hid.clear(); if (a === "l") { la = !la; e.target.textContent = la ? "English" : "Latin"; } draw(); };
    } });
    addEventListener("hashchange", () => go(at()));
  }

  if ($("#rosary")) {
    const M = F.mysteries, today = CAL.mysteries(CAL.today()), pr = t => F.prayers.find(p => p.t === t).x.join(" ");
    let set = today, at = 0;
    const seq = () => { const s = [["cross", "Sign of the Cross and Apostles' Creed", pr("Sign of the Cross") + "<br><br>" + pr("Apostles' Creed")], ["big", "Our Father", pr("Our Father")]];
      ["faith", "hope", "charity"].forEach(v => s.push(["small", "Hail Mary, for " + v, pr("Hail Mary")])); s.push(["gb", "Glory Be", pr("Glory Be")]);
      M[set].m.forEach((m, i) => { s.push(["big", "Our Father", pr("Our Father"), i]); for (let k = 1; k <= 10; k++) s.push(["small", `Hail Mary, ${k} of 10`, pr("Hail Mary"), i]); s.push(["gb", "Glory Be and Fátima Prayer", pr("Glory Be") + "<br><br>" + pr("Fátima Prayer"), i]); });
      s.push(["end", "Hail, Holy Queen", pr("Hail, Holy Queen") + "<br><br>Finish with the Sign of the Cross."]); return s; };
    const box = $("#rosary"); box.innerHTML = `<div class="chips" role="group" aria-label="Mysteries">${Object.keys(M).map(k => `<button data-k="${k}">${k}${k === today ? " (today)" : ""}</button>`).join("")}</div><div class="two"><div class="panel" aria-live="polite" style="max-width:none"></div><div id="bd"></div></div>`;
    // positions: pendant (5 beads and cross) below a loop of 54 beads
    const cx = 200, cy = 165, R = 145, pos = i => { const a = Math.PI / 2 + (i + 1) * 2 * Math.PI / 55; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
    const draw = user => {
      const s = seq(), c = s[at], m = c[3] !== undefined ? M[set].m[c[3]] : null; let loop = 0, pend = 0, last;
      const beads = s.map((x, i) => { let p, big = x[0] === "big"; if (x[0] === "cross") p = [200, 452]; else if (i < 6) { if (x[0] === "gb") p = last; else p = [200, 418 - 22 * pend++]; } else if (x[0] === "end") p = [200, cy + R]; else if (x[0] === "gb") p = last; else if (i === 6) p = [200, 418 - 22 * pend++]; else p = pos(loop++); last = p; return { p, big, t: x[0], i }; });
      const vis = beads.filter(b => b.t === "big" || b.t === "small"), cur = beads[at];
      $("#bd").innerHTML = `<svg class="beads" viewBox="0 0 400 490" role="img" aria-label="Rosary beads. You are on step ${at + 1} of ${s.length}."><circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:var(--soft);cursor:default"/><path d="M200 ${cy + R}V440" stroke="var(--soft)"/><path d="M200 438V482M187 451H213" stroke="${at === 0 ? "var(--ruby)" : "var(--ink)"}" stroke-width="7" stroke-linecap="round"/><circle cx="200" cy="${cy + R}" r="9" class="big${at === s.length - 1 ? " now" : ""}" data-i="${s.length - 1}"/>${vis.map(b => `<circle cx="${b.p[0].toFixed(1)}" cy="${b.p[1].toFixed(1)}" r="${b.big ? 7.5 : 5.5}" data-i="${b.i}" class="${b.big ? "big " : ""}${b.i < at ? "done " : ""}${cur.p[0] === b.p[0] && cur.p[1] === b.p[1] ? "now" : ""}"/>`).join("")}</svg>`;
      const pn = $(".panel", box); pn.innerHTML = `${m ? `<p class="soft">Mystery ${c[3] + 1} of 5</p><h3>${m[0]}</h3><p>Pray for: ${m[2].toLowerCase().replace("jesus", "Jesus").replace("mary", "Mary").replace("holy spirit", "Holy Spirit").replace("god", "God")}. Story: ${st(m[1])}</p>` : `<h3>The ${set} Mysteries</h3>`}<p><b>${c[1]}</b></p><p class="scr">${c[2]}</p><div class="row"><button class="btn" data-n="1">${at === s.length - 1 ? "Begin again" : "Next bead"}</button>${at ? '<button class="btn quiet" data-n="-1">Back</button>' : ""}</div>`;
      if (user) $("[data-n='1']", pn).focus({ preventScroll: true });
      $$("[data-k]", box).forEach(b => b.setAttribute("aria-pressed", b.dataset.k === set));
    };
    box.onclick = e => { const t = e.target; if (t.dataset.k) { set = t.dataset.k; at = 0; draw(); } else if (t.dataset.n) { const n = seq().length; at = (at + +t.dataset.n + n) % n; draw(true); } else if (t.dataset.i) { at = +t.dataset.i; draw(); } };
    draw();
    $("#mysteries").innerHTML = Object.entries(M).map(([k, v]) => `<div><h3>The ${k} Mysteries</h3><p class="soft">${v.days}</p><ol>${v.m.map(x => `<li>${x[1] === "revelation" ? x[0] : st(x[1], x[0])}</li>`).join("")}</ol></div>`).join("");
  }

  if ($("#yearnow")) {
    const COL = { green: "#2a8a55", violet: "#71409f", white: "#f4f1e6", red: "#b4202f", rose: "#d8708f" }, t = CAL.today(), s = CAL.season(t), { y } = CAL.parts(t);
    // the wheel runs from one First Sunday of Advent to the next
    const y0 = t >= CAL.advent(y) ? y : y - 1, a0 = CAL.advent(y0), a1 = CAL.advent(y0 + 1), E = CAL.easter(y0 + 1), seg = [["Advent", a0, CAL.ymd(y0, 12, 25), "violet"], ["Christmas", CAL.ymd(y0, 12, 25), CAL.baptism(y0 + 1) + 1, "white"], ["Ordinary Time", CAL.baptism(y0 + 1) + 1, E - 46, "green"], ["Lent", E - 46, E - 3, "violet"], ["Triduum", E - 3, E, "red"], ["Easter", E, E + 50, "white"], ["Ordinary Time", E + 50, a1, "green"]];
    const A = d => 2 * Math.PI * (d - a0) / (a1 - a0) - Math.PI / 2, pt = (r, a) => (200 + r * Math.cos(a)).toFixed(1) + " " + (200 + r * Math.sin(a)).toFixed(1), K = GLASS.C.k;
    const arcs = seg.map(([n, f, g, c]) => { const a = A(f), b = A(g), big = b - a > Math.PI ? 1 : 0; return `<path d="M${pt(90, a)}L${pt(170, a)}A170 170 0 ${big} 1 ${pt(170, b)}L${pt(90, b)}A90 90 0 ${big} 0 ${pt(90, a)}Z" fill="${COL[c]}" stroke="${K}" stroke-width="3"><title>${n}</title></path>`; }).join("");
    const lab = seg.filter(x => x[2] - x[1] > 14).map(([n, f, g, c]) => { const m = A((f + g) / 2), [x, yy] = pt(131, m).split(" "); return n.split(" ").map((w, i, z) => `<text x="${x}" y="${+yy + 4 + (i - (z.length - 1) / 2) * 14}" text-anchor="middle" fill="${c === "white" ? K : "#fff"}">${w}</text>`).join(""); }).join("");
    const wk = s.week ? (s.name === "Ordinary Time" ? `week ${s.week} of Ordinary Time` : `week ${s.week} of ${s.name}`) : s.name === "Christmas" ? "the Christmas season" : s.name === "Lent" ? "the first days of Lent" : "the Easter Triduum";
    $("#yearnow").innerHTML = `<div class="two" style="align-items:center"><div><h2>Today</h2><p class="lead">${CAL.fmt(t, true, true)}: ${wk}.</p>${s.feasts.length ? `<p><b>${s.feasts.map(f => f.name).join("; ")}</b></p>` : ""}<p><span class="sw" style="background:${COL[s.colour]}"></span>The color of the day is ${s.colour === "white" ? "white (or gold)" : s.colour}.</p><p>The Sunday readings are from Year ${s.sunday}. Weekday readings are from Year ${s.weekday}.</p><p>Today's Rosary: <a href="rosary.html">the ${CAL.mysteries(t)} Mysteries</a>.</p><h3>Coming up</h3><ul>${CAL.upcoming(t, 4).map(f => `<li>${f.name}: ${CAL.fmt(f.n)}</li>`).join("")}</ul></div>
      <svg class="wheel" viewBox="0 0 400 400" role="img" aria-label="Wheel of the Church year ${y0} to ${y0 + 1}, with a marker for today">${arcs}${lab}<path d="M200 200L${pt(182, A(t))}" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M200 200L${pt(182, A(t))}" stroke="#f0b429" stroke-width="4" stroke-linecap="round"/><circle cx="200" cy="200" r="12" fill="#f0b429" stroke="${K}" stroke-width="3"/><text x="200" y="240" text-anchor="middle" fill="currentColor">${y0}–${y0 + 1}</text></svg></div>`;
    const tb = yy => { $("#feasts").innerHTML = `<div class="row"><label>Year <select id="fy">${[-1, 0, 1, 2, 3].map(k => `<option${y + k === yy ? " selected" : ""}>${y + k}</option>`).join("")}</select></label></div><div class="scroll"><table style="max-width:44rem"><thead><tr><th>Date</th><th>Feast</th><th>Color</th></tr></thead><tbody>${CAL.feasts(yy).map(f => `<tr><td>${CAL.fmt(f.n)}</td><td>${f.name}${f.holy ? " <b>(holy day)</b>" : ""}</td><td><span class="sw" style="background:${COL[f.colour]}"></span>${f.colour}</td></tr>`).join("")}</tbody></table></div><p class="soft prose" style="margin-top:.8rem">When a feast falls on a Sunday or in Holy Week, it may be moved or give way to the Sunday. The Ascension is listed on its Thursday.</p>`; $("#fy").onchange = e => tb(+e.target.value); }; tb(y);
  }

  if ($("#saints")) {
    const S = F.saints.slice().sort((a, b) => a[1].localeCompare(b[1])), box = $("#saints"), fd = s => CAL.fmt(CAL.ymd(2024, +s[1].slice(0, 2), +s[1].slice(3)), false);
    box.innerHTML = `<ul class="who">${S.map(s => `<li data-x="${UI.esc((s[0] + s[2] + s[3]).toLowerCase())}"><b>${s[0]}</b><p>${s[3]}</p><p>Patron: ${s[2]}. Feast: ${fd(s)}.</p></li>`).join("")}</ul>`;
    $("#sf").oninput = e => { const q = e.target.value.trim().toLowerCase(); let n = 0; $$("li", box).forEach(l => { l.hidden = !l.dataset.x.includes(q); n += !l.hidden; }); $("#sn").hidden = !!n; };
  }
  dl("beat", F.beatitudes.map(b => [b[0] + ",", b[1] + "."])); dl("theo", F.virtues.slice(0, 3).map(v => [v[0], v[2] + "."])); dl("card", F.virtues.slice(3).map(v => [v[0], v[2] + "."])); dl("gifts", F.gifts.map(g => [g[0], g[1] + "."]));
  ul("fruits", F.fruits.map(f => f[0].toUpperCase() + f.slice(1))); ul("corp", F.corporal); ul("spir", F.spiritual); if ($("#sins")) $("#sins").innerHTML = F.sins.map(s => `<tr><td>${s[0]}</td><td>${s[1]}</td></tr>`).join("");

  const qs = QUIZ.ofTopic(slug), start = () => { const o = shuffle(qs); QUIZ.run($("#quiz"), { total: o.length, retry: true, hideLink: true, next: n => o[n], done: (r, t) => { UI.light("f-" + slug); return `<h3>This part of the rose is lit</h3><p>${r === t ? "You got every question right the first time." : `You got ${r} of ${t} right the first time, and then the rest.`}</p><div class="row">${N ? `<a class="btn" href="${N[0]}.html">Next: ${N[1]}</a>` : ""}<a class="btn quiet" href="../index.html">See the window</a><button class="btn quiet" id="again">Ask me again</button></div>`; }, after: b => { $("#again", b).onclick = start; } }); };
  start();
})();
