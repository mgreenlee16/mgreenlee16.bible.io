/* story.js: one story page, chosen by ?s=id */
(function () {
  "use strict";
  const { $, el, refText, ROOT } = UI, id = new URLSearchParams(location.search).get("s"), i = STORIES.findIndex(x => x.id === id), main = $("#main");
  if (i < 0) { main.innerHTML = `<div style="max-width:42rem;margin:auto;padding:3rem 1.2rem"><h1>Story not found</h1><p>This link does not match any story. <a href="stories.html">See all 88 stories</a>.</p></div>`; return; }
  const s = STORIES[i], prev = STORIES[i - 1], nxt = STORIES[i + 1], era = ERAS[s.e];
  document.title = s.t + " | Learn the Bible";
  const people = s.ppl.map(n => { const p = PEOPLE.find(x => x[0] === n); return `<li>${n}${p ? `<span>${p[2]}</span>` : ""}</li>`; }).join("");
  const pl = s.pl.filter(k => PLACES[k]).map(k => `<li><a href="map.html?p=${k}">${PLACES[k][0].replace(" ~", "")}</a><span>${PLACES[k][4]}</span></li>`).join("");
  main.append(el(`<div class="s-head"><div>${GLASS.svg(s.id, "", s.t)}<div><h1>${s.t}</h1><p>${s.p.map(refText).join("; ")}</p><p>${era[0]}, story ${i % 44 + 1} of 44 in the ${era[1] === "ot" ? "Old" : "New"} Testament</p></div></div></div>`));
  const body = el(`<div style="max-width:70rem;margin:auto;padding:2.6rem 1.2rem 4rem"><div class="s-body"><div>
    <ol class="scenes">${s.b.map(b => `<li><h3>${b[0]}</h3><p>${b[1]}</p></li>`).join("")}</ol>
    <div class="row"><button class="btn quiet" id="read" aria-pressed="false">Read it to me</button></div>
    <blockquote class="verse"><p class="scr" id="kv"></p><cite>${refText(s.kv)}</cite></blockquote>
    <div class="conn"><h3>In the Catholic faith</h3><p>${s.c}</p></div>
    </div><aside class="side"><h3>Who is in it</h3><ul>${people}</ul>${pl ? `<h3>Where it happened</h3><ul>${pl}</ul>` : ""}</aside></div>
    <section style="margin-top:1.5rem"><h2>Do you know it?</h2><p>Answer all of these to light the pane. Any you miss will come up again.</p><div id="quiz"></div></section>
    <section><h2>Read it in the Bible</h2><div class="row" id="pick"></div><div id="pass"></div></section>
    <nav class="pn" aria-label="Previous and next story">${prev ? `<a href="story.html?s=${prev.id}">Previous: ${prev.t}</a>` : "<span></span>"}${nxt ? `<a href="story.html?s=${nxt.id}">Next: ${nxt.t}</a>` : `<a href="faith.html">Next: the Catholic faith</a>`}</nav></div>`);
  main.append(body);
  const kv = () => { $("#kv").textContent = UI.keyVerse(s.id); }; kv();
  UI.speak($("#read"), () => [s.t + "."].concat(s.b.flatMap(b => [b[0] + ".", b[1]])));

  // passages load only when opened
  const pass = $("#pass"), load = async d => { const box = $(".bt", d); if (box.dataset.v === UI.tr()) return; const v = UI.tr(); box.textContent = "Loading…";
    try { box.innerHTML = await UI.passage(d.dataset.b, d.dataset.r, v); box.dataset.v = v; } catch (e) { box.textContent = "The text did not load. Check your connection, then close and open this passage again."; box.dataset.v = ""; } };
  const ps = c => c >= 10 && c <= 112 || c >= 116 && c <= 145 ? c + 1 : c;
  s.p.forEach(p => {
    const c = UI.parseRef(p[1])[0], d = el(`<details data-b="${p[0]}" data-r="${p[1]}"><summary>${refText(p)}</summary><div class="bt scr"></div><p><a href="${UI.usccb(p[0], p[0] === "psalms" ? ps(c) : c)}">Read this chapter in the New American Bible at usccb.org</a></p></details>`);
    d.addEventListener("toggle", () => { if (d.open) load(d); }); pass.append(d);
  });
  $("#pick").append(UI.trPick(() => { kv(); UI.$$("details[open]", pass).forEach(load); }));

  const qs = QUIZ.ofStory(s).concat(QUIZ.orderOf(s));
  const start = () => QUIZ.run($("#quiz"), { total: qs.length, retry: true, hideLink: true, next: n => qs[n],
    done: (r, t) => { UI.light(s.id); return `<h3>The pane is lit</h3><p>${r === t ? "You got every question right the first time." : `You got ${r} of ${t} right the first time, and then the rest.`}</p><div class="row">${nxt ? `<a class="btn" href="story.html?s=${nxt.id}">Next: ${nxt.t}</a>` : ""}<a class="btn quiet" href="index.html">See the window</a><button class="btn quiet" id="again">Ask me again</button></div>`; },
    after: box => { $("#again", box).onclick = start; } });
  start();
})();
