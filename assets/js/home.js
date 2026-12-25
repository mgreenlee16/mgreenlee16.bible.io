/* home.js: the window. Two lancets of 44 panes (4 across, 11 up, read from the bottom) under a rose of 12 faith topics. */
(function () {
  "use strict";
  const { $, $$, lit, store } = UI, on = lit(), K = GLASS.C.k;
  const P = 53, ROWS = 11, COLS = 4, TOP = 402, X = { ot: 26, nt: 262 }, W = P * COLS, BOT = TOP + P * ROWS;
  const defs = [], out = []; let i = 0, mark = "";
  const next = STORIES.find(s => !on.includes(s.id));
  const pane = (id, x, y, s, shape, href, label, key, extra) => {
    const c = "p" + i;
    defs.push(`<clipPath id="${c}">${shape}</clipPath>`);
    out.push(`<a href="${href}" class="${on.includes(key) ? "on" : ""}" data-t="${UI.esc(label)}" data-d="${UI.esc(extra)}" aria-label="${UI.esc(label)}${on.includes(key) ? ", learned" : ""}" style="--i:${i}">
      <g clip-path="url(#${c})"><g transform="translate(${x} ${y}) scale(${s / 100})">${GLASS.pane(id)}</g></g>${shape.replace("/>", ' class="shade"/>')}${shape.replace("/>", ` fill="none" stroke="${K}" stroke-width="4"/>`)}${shape.replace("/>", ' class="ring"/>')}</a>`);
    if (next && next.id === key) mark = shape.replace("/>", ' class="nextring"/>');
    i++;
  };
  const arch = (x, y, w, h) => `M${x} ${y + h}Q${x} ${y + h * .35} ${x + w / 2} ${y}Q${x + w} ${y + h * .35} ${x + w} ${y + h}Z`;
  // stone and arch heads
  let bg = "";
  for (const k of ["ot", "nt"]) {
    const x = X[k], h = 118;
    bg += `<path d="M${x - 9} ${BOT + 9}V${TOP}Q${x - 9} ${TOP - h * .72} ${x + W / 2} ${TOP - h - 12}Q${x + W + 9} ${TOP - h * .72} ${x + W + 9} ${TOP}V${BOT + 9}Z" fill="#8d99b5" stroke="${K}" stroke-width="3"/>
      <path d="${arch(x, TOP - h, W, h)}" fill="${k === "ot" ? "#17337d" : "#7d1826"}" stroke="${K}" stroke-width="4"/>`;
    const cx = x + W / 2, cy = TOP - 45;
    bg += k === "ot" ? `<g transform="translate(${cx} ${cy})" stroke="${K}" stroke-width="2.5" fill="#f0b429"><path d="M-27 32V-6Q-27 -20 -14 -20T-1 -6V32Z"/><path d="M1 32V-6Q1 -20 14 -20T27 -6V32Z"/><path d="M-20 2H-8M-20 11H-8M-20 20H-8M8 -2H20M8 5H20M8 12H20M8 19H20M8 26H20" stroke-width="2"/></g>`
      : `<g transform="translate(${cx} ${cy + 2})" fill="none" stroke-linecap="round"><g stroke="${K}" stroke-width="10"><path d="M0 -36V32M-21 -12L21 26M21 -12L-21 26"/><path d="M0 -34Q20 -34 20 -22T0 -9"/></g><g stroke="#f0b429" stroke-width="5.5"><path d="M0 -36V32M-21 -12L21 26M21 -12L-21 26"/><path d="M0 -34Q20 -34 20 -22T0 -9"/></g></g>`;
  }
  const cx = 250, cy = 152, RR = 146;
  bg += `<circle cx="${cx}" cy="${cy}" r="${RR}" fill="#8d99b5" stroke="${K}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${RR - 9}" fill="#17337d" stroke="${K}" stroke-width="3"/>`;
  for (let k = 0; k < 12; k++) { const a = (k + .5) * Math.PI / 6 - Math.PI / 2; bg += `<circle cx="${(cx + 126 * Math.cos(a)).toFixed(1)}" cy="${(cy + 126 * Math.sin(a)).toFixed(1)}" r="8" fill="#b4202f" stroke="${K}" stroke-width="2.5"/><circle cx="${(cx + 69 * Math.cos(a)).toFixed(1)}" cy="${(cy + 69 * Math.sin(a)).toFixed(1)}" r="7" fill="#f0b429" stroke="${K}" stroke-width="2.5"/>`; }
  bg += `<circle cx="${cx}" cy="${cy}" r="50" fill="#b4202f" stroke="${K}" stroke-width="4"/>` + [...Array(16)].map((_, k) => { const a = k * Math.PI / 8; return `<path d="M${cx} ${cy}L${(cx + 48 * Math.cos(a - .1)).toFixed(1)} ${(cy + 48 * Math.sin(a - .1)).toFixed(1)}L${(cx + 48 * Math.cos(a + .1)).toFixed(1)} ${(cy + 48 * Math.sin(a + .1)).toFixed(1)}Z" fill="#f0b429"/>`; }).join("") +
    `<path d="M250 184V120M229 140H271" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="M250 184V120M229 140H271" stroke="#e8eef7" stroke-width="9" stroke-linecap="round"/>`;

  for (const k of ["ot", "nt"]) STORIES.filter(s => ERAS[s.e][1] === k).forEach((s, n) => {
    const x = X[k] + (n % COLS) * P, y = BOT - P * (Math.floor(n / COLS) + 1);
    pane(s.id, x, y, P, `<rect x="${x}" y="${y}" width="${P}" height="${P}"/>`, `story.html?s=${s.id}`, s.t, s.id, UI.refText(s.p[0]) + ". " + s.clue);
  });
  FAITH_TOPICS.forEach(([s, t, d], n) => {
    const a = n * Math.PI / 6 - Math.PI / 2, r = 25, x = +(cx + 97 * Math.cos(a)).toFixed(1), y = +(cy + 97 * Math.sin(a)).toFixed(1);
    pane(s, x - r, y - r, 2 * r, `<circle cx="${x}" cy="${y}" r="${r}"/>`, `faith/${s}.html`, t, "f-" + s, d);
  });
  $("#window").innerHTML = `<svg class="window" viewBox="0 0 500 ${BOT + 14}" role="group" aria-label="Stained-glass window of stories and topics"><defs>${defs.join("")}</defs>${bg}${out.join("")}${mark}</svg>`;
  const win = $(".window");
  try { if (!sessionStorage.getItem("lb.dawn")) { win.classList.add("dawn"); sessionStorage.setItem("lb.dawn", "1"); setTimeout(() => win.classList.remove("dawn"), 4200); } } catch (e) { /* storage unavailable */ }

  // caption, button, count
  const cap = $("#cap"), say = (t, d) => { cap.innerHTML = `<b>${t}</b>${d}`; };
  const rest = () => next ? say(`Next: ${next.t}`, next.clue) : say("The window is full", "You have learned every story. Keep them fresh on the Practice page.");
  rest();
  $$("a", win).forEach(a => { const f = () => say(a.dataset.t, a.dataset.d); a.addEventListener("mouseenter", f); a.addEventListener("focus", f); a.addEventListener("mouseleave", rest); a.addEventListener("blur", rest); });
  const total = STORIES.length + FAITH_TOPICS.length, n = on.length, go = $("#go");
  if (next && n) { go.href = "story.html?s=" + next.id; go.textContent = "Continue: " + next.t; } else if (!next) { go.href = "practice.html"; go.textContent = "Practice what you know"; }
  $("#count").textContent = n ? `${n} of ${total} panes lit.` : "Your progress is saved in this browser.";

  // today
  const t = CAL.today(), s = CAL.season(t), my = CAL.mysteries(t), up = CAL.upcoming(t, 2), p = CAL.parts(t), md = String(p.m).padStart(2, "0") + "-" + String(p.d).padStart(2, "0"), st = FAITH.saints.find(x => x[1] === md);
  const col = { green: "#2a8a55", violet: "#71409f", white: "#f0b429", red: "#b4202f", rose: "#d8708f" };
  $("#today").style.setProperty("--day", col[s.colour]);
  const wk = s.week ? (s.name === "Ordinary Time" ? `Week ${s.week} of Ordinary Time` : `Week ${s.week} of ${s.name}`) : s.name === "Christmas" ? "The Christmas season" : s.name;
  $("#today").innerHTML = `<div><h3>${CAL.fmt(t)}</h3><p>${s.feasts.length ? s.feasts.map(f => f.name).join("; ") : st ? st[0] : wk}. ${s.feasts.length || st ? wk + "." : ""}</p></div>
    <div><h3>Today's Rosary</h3><p><a href="faith/rosary.html">The ${my} Mysteries</a></p></div>
    <div><h3>Coming up</h3><p>${up.map(f => `${f.name}, ${CAL.fmt(f.n, false)}`).join("<br>")}<br><a href="faith/year.html">See the Church year</a></p></div>`;
})();
