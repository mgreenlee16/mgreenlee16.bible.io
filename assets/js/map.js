/* map.js: two views, places, journeys and the find-the-place game. ?p=place or ?j=journey */
(function () {
  "use strict";
  const { $, $$, el, shuffle } = UI, app = $("#app"), q = new URLSearchParams(location.search);
  const nm = k => PLACES[k][0].replace(" ~", ""), inB = (v, x, y) => { const b = MAPGEO[v].b; return x > b[0] + .05 && x < b[2] - .05 && y > b[1] + .02 && y < b[3] - .02; };
  const inHoly = k => inB("holy", PLACES[k][1], PLACES[k][2]);
  // on the wide map, only Jerusalem and a few others stand for the Holy Land, to keep it readable
  const shown = v => Object.keys(PLACES).filter(k => v === "holy" ? inHoly(k) : inB("world", PLACES[k][1], PLACES[k][2]) && (!inHoly(k) || ["jerusalem", "nazareth", "joppa"].includes(k)));
  let view = "holy", sel = q.get("p"), jr = q.get("j"), game = null;
  if (jr) view = (JOURNEYS.find(j => j.id === jr) || { v: view }).v; else if (sel && PLACES[sel]) view = inHoly(sel) ? "holy" : "world"; else sel = null;
  app.innerHTML = `<div class="chips" id="v" role="group" aria-label="Map area"><button data-v="holy">The Holy Land</button><button data-v="world">The wider Bible world</button></div>
    <div class="mapbox"><div id="m"></div><div><div class="mapinfo" id="info" aria-live="polite"></div>
    <h3>Journeys</h3><div class="chips" id="j">${JOURNEYS.map(j => `<button data-j="${j.id}">${j.t}</button>`).join("")}</div>
    <h3>Find the place</h3><p>The labels disappear, and you find ten places by memory.</p><button class="btn quiet" id="g">Start the game</button></div></div>`;
  const draw = () => {
    const G = MAPGEO[view], X = x => (x - G.b[0]) * G.c * G.s, Y = y => (G.b[3] - y) * G.s, big = view === "holy" ? 17 : 15, ids = shown(view), J = !game && JOURNEYS.find(j => j.id === jr);
    const boxes = [], lab = ids.slice().sort((a, b) => (b === sel) - (a === sel) || PLACES[b][3] - PLACES[a][3]).map(k => {
      const p = PLACES[k], x = X(p[1]), y = Y(p[2]), t = nm(k), w = t.length * big * .5, fits = r => r[0] > 2 && r[2] < G.w - 2 && !boxes.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]);
      for (const [ax, ty, x0] of [["start", 5, x + 9], ["end", 5, x - 9 - w], ["middle", -11, x - w / 2], ["middle", 21, x - w / 2]]) { const r = [x0, y + ty - big * .8, x0 + w, y + ty + 3]; if (fits(r) || k === sel) { boxes.push(r); return `<text x="${(ax === "start" ? x + 9 : ax === "end" ? x - 9 : x).toFixed(1)}" y="${(y + ty).toFixed(1)}" text-anchor="${ax}" font-size="${big}">${t}</text>`; } }
      return "";
    }).join("");
    $("#m").innerHTML = `<svg class="map" viewBox="0 0 ${G.w} ${G.h}" role="group" aria-label="Map of ${view === "holy" ? "the Holy Land" : "the wider Bible world"}"><path class="land" d="${G.land}"/><path class="riv" d="${G.rivers}"/><path class="water" d="${G.lakes}"/>
      ${J ? `<path class="path" pathLength="1" d="M${J.pts.map(p => X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("L")}"/>` : ""}
      ${ids.map(k => `<g class="pt${k === sel ? " sel" : ""}" data-k="${k}" tabindex="0" role="button" aria-label="${game ? "A place on the map" : nm(k)}"><circle class="hit" cx="${X(PLACES[k][1]).toFixed(1)}" cy="${Y(PLACES[k][2]).toFixed(1)}" r="15"/><circle class="dot" cx="${X(PLACES[k][1]).toFixed(1)}" cy="${Y(PLACES[k][2]).toFixed(1)}" r="5.5"/></g>`).join("")}${game ? "" : lab}</svg>`;
    // choose the nearest dot, so crowded places stay easy to tap
    const svg = $(".map"); svg.onclick = e => { const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); let best, d = 26; ids.forEach(k => { const r = Math.hypot(X(PLACES[k][1]) - pt.x, Y(PLACES[k][2]) - pt.y); if (r < d) { d = r; best = k; } }); if (best) choose(best); };
    $$(".pt").forEach(g => g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(g.dataset.k); } });
    $$("#v button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === view)); $$("#j button").forEach(b => b.setAttribute("aria-pressed", !game && b.dataset.j === jr));
  };
  const info = () => {
    const J = JOURNEYS.find(j => j.id === jr), box = $("#info");
    if (sel) { const p = PLACES[sel], st = STORIES.filter(s => s.pl.includes(sel)); box.innerHTML = `<h3>${nm(sel)}</h3><p>${p[4]}</p>${st.length ? `<p>${st.map(s => `<a href="story.html?s=${s.id}">${s.t}</a>`).join("<br>")}</p>` : ""}`; }
    else if (J) box.innerHTML = `<h3>${J.t}</h3><p>${J.d}</p><p><a href="story.html?s=${J.s}">${UI.story(J.s).t}</a></p>`;
    else box.innerHTML = "<h3>Choose a place</h3><p>Tap a dot on the map. Sites whose exact location is debated say so.</p>";
  };
  const ask = () => { const k = game.list[game.i]; $("#info").innerHTML = `<p class="soft">Place ${game.i + 1} of ${game.list.length}, ${game.ok} found first time</p><h3>Find ${nm(k)}</h3><p id="gm">${PLACES[k][4]}</p><button class="btn quiet" id="stop">Stop the game</button>`; $("#stop").onclick = end; };
  const end = () => { const g = game; game = null; sel = null; draw(); $("#info").innerHTML = g && g.i >= g.list.length ? `<h3>${g.ok} of ${g.list.length} found first time</h3><p>${g.ok === g.list.length ? "You know this map by heart." : "Look over the labels, then play again."}</p>` : ""; if (!$("#info").innerHTML) info(); };
  const choose = k => {
    if (!game) { sel = k; draw(); return info(); }
    const want = game.list[game.i]; if (game.wait) return;
    if (k === want) { if (!game.miss) game.ok++; game.wait = true; $(`.pt[data-k="${want}"]`).classList.add("right"); $("#gm").innerHTML = `<b>Right.</b> That is ${nm(want)}.`;
      setTimeout(() => { if (!game) return; game.i++; game.miss = 0; game.wait = false; $$(".pt.sel").forEach(x => x.classList.remove("sel")); game.i >= game.list.length ? end() : ask(); }, 1100); }
    else { game.miss++; $("#gm").innerHTML = `That is ${nm(k)}. ${game.miss > 1 ? "The gold dot shows where it is." : "Try again."}`; if (game.miss > 1) $(`.pt[data-k="${want}"]`).classList.add("sel"); }
  };
  $("#v").onclick = e => { const v = e.target.dataset.v; if (!v) return; view = v; if (game) game = null; jr = null; sel = null; draw(); info(); };
  $("#j").onclick = e => { const j = e.target.dataset.j; if (!j) return; game = null; sel = null; jr = j; view = JOURNEYS.find(x => x.id === j).v; draw(); info(); };
  $("#g").onclick = () => { sel = null; jr = null; const far = view === "holy" ? 26 : 30, G = MAPGEO[view], ps = [], X = k => (PLACES[k][1] - G.b[0]) * G.c * G.s, Y = k => (G.b[3] - PLACES[k][2]) * G.s;
    // skip dots that sit on top of each other
    shuffle(shown(view)).sort((a, b) => PLACES[b][3] - PLACES[a][3]).forEach(k => { if (!shown(view).some(o => o !== k && Math.hypot(X(k) - X(o), Y(k) - Y(o)) < far * .45)) ps.push(k); });
    game = { list: shuffle(ps).slice(0, 10), i: 0, ok: 0, miss: 0 }; draw(); ask(); $("#m").scrollIntoView({ block: "start" }); };
  draw(); info();
})();
