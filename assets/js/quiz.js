/*
 * quiz.js: question generators, the question runner, saved accuracy and missed questions.
 * A question is {k: key, t: topic, q, a, w: [wrong], why, link} or, for ordering, {k, t, q, order: [items in order], why, link}.
 */
(function () {
  "use strict";
  const { el, $, $$, shuffle, store, ROOT } = UI;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const some = (a, n) => shuffle(a).slice(0, n);
  const T = id => STORIES.find(s => s.id === id);
  const link = s => [`${ROOT}story.html?s=${s.id}`, s.t];
  const flink = t => [`${ROOT}faith/${t}.html`, FAITH_TOPICS.find(x => x[0] === t)[1]];
  const side = s => ERAS[s.e][1];
  const quote = s => `<q class="scr">${UI.esc(UI.keyVerse(s.id))}</q>`;

  // ---------- questions that belong to one story or topic ----------
  const ofStory = s => s.q.map(([q, a, w, why], i) => ({ k: `s:${s.id}:${i}`, t: side(s), q, a, w, why, link: link(s) }));
  const orderOf = s => ({ k: `o:${s.id}`, t: "order", q: `Put the scenes of “${s.t}” in order.`, order: s.b.map(b => b[0]), why: "", link: link(s) });
  const TOPIC_OF = { creed: "creed", church: "creed", mass: "mass", sacraments: "mass", commandments: "moral", virtues: "moral", prayers: "prayer", rosary: "prayer", stations: "prayer", year: "year", mary: "saints", saints: "saints" };
  const ofTopic = t => FAITHQ[t].map(([q, a, w, why], i) => ({ k: `f:${t}:${i}`, t: TOPIC_OF[t], q, a, w, why, link: flink(t) }));

  // ---------- generators ----------
  const G = {
    story: ts => { const s = pick(STORIES.filter(x => side(x) === ts)); return pick(ofStory(s)); },
    clue: ts => { const p = STORIES.filter(x => side(x) === ts), s = pick(p); return { k: `c:${s.id}`, t: ts, q: `Which story is this? ${s.clue}`, a: s.t, w: some(p.filter(x => x !== s), 3).map(x => x.t), why: "", link: link(s) }; },
    verse: () => { const s = pick(STORIES), p = STORIES.filter(x => x !== s && side(x) === side(s)); return { k: `v:${s.id}`, t: "verses", q: `Which story does this verse belong to?${quote(s)}`, a: s.t, w: some(p, 3).map(x => x.t), why: `This is ${UI.refText(s.kv)}.`, link: link(s) }; },
    where: () => { const s = pick(STORIES), b = s.p[0][0], g = BOOKS.find(x => x.s === b), used = s.p.map(x => x[0]), p = BOOKS.filter(x => !used.includes(x.s) && BOOK_GROUPS.find(y => y[0] === x.g)[2] === side(s) && !(["matthew", "mark", "luke"].includes(b) && g.g === "gospels" && x.g === "gospels"));
      return { k: `b:${s.id}`, t: "books", q: `In which book would you read “${s.t}”?`, a: g.n, w: some(p, 3).map(x => x.n), why: `You will find it in ${s.p.map(UI.refText).join("; ")}.`, link: link(s) }; },
    who: () => { const p = pick(PEOPLE), o = some(PEOPLE.filter(x => x[1] === p[1] && x !== p && !(x[3] === p[3] && Math.random() < .5)), 3);
      return Math.random() < .65 ? { k: `w:${p[0]}`, t: "who", q: `Who is this? ${p[2]}.`, a: p[0], w: o.map(x => x[0]), why: "", link: link(T(p[3])) }
        : { k: `W:${p[0]}`, t: "who", q: `Who was ${p[0]}?`, a: p[2], w: o.map(x => x[2]), why: "", link: link(T(p[3])) }; },
    order: () => {
      if (Math.random() < .5) return orderOf(pick(STORIES));
      const keys = Object.keys(ERAS).filter(e => !["miracles", "parables", "road"].includes(e)), es = some(keys, 4).sort((a, b) => keys.indexOf(a) - keys.indexOf(b));
      const ss = es.map(e => pick(STORIES.filter(s => s.e === e && !s.u)));
      return { k: "t:" + ss.map(s => s.id).join(), t: "order", q: "Put these events in the order they happen in the Bible's history.", order: ss.map(s => s.t), why: ss.map(s => ERAS[s.e][0]).join(", then ") + ".", link: null };
    },
    book: () => {
      const r = Math.random(), i = Math.floor(Math.random() * BOOKS.length), b = BOOKS[i], gr = BOOK_GROUPS.find(g => g[0] === b.g), t = "books", same = BOOKS.filter(x => x !== b && BOOK_GROUPS.find(g => g[0] === x.g)[2] === gr[2]);
      const lk = [`${ROOT}bible.html?b=${b.s}`, "Read " + b.n];
      if (r < .4) return { k: "bd:" + b.s, t, q: `Which book is this? ${b.d.replace(/\.$/, "")}.`, a: b.n, w: some(same, 3).map(x => x.n), why: `${b.n} belongs to this group: ${gr[1]}.`, link: lk };
      if (r < .7) { const c = BOOK_GROUPS.filter(g => !["acts", "revelation"].includes(g[0])); if (!c.includes(gr)) return G.book(); return { k: "bg:" + b.s, t, q: `Which part of the Bible does ${b.n} belong to?`, a: gr[1], w: some(c.filter(g => g !== gr), 3).map(g => g[1]), why: gr[3], link: lk }; }
      if (i === BOOKS.length - 1) return G.book();
      const nx = BOOKS[i + 1]; return { k: "bn:" + b.s, t, q: `Which book comes right after ${b.n}?`, a: nx.n, w: some(BOOKS.filter(x => x !== b && x !== nx && Math.abs(BOOKS.indexOf(x) - i) < 12), 3).map(x => x.n), why: "", link: [`${ROOT}bible.html`, "All 73 books"] };
    },
    place: () => { const ids = Object.keys(PLACES).filter(k => k !== "golgotha" && k !== "olives"), k = pick(ids), p = PLACES[k], nm = x => PLACES[x][0].replace(" ~", "");
      return { k: "p:" + k, t: "places", q: `Which place is this? ${p[4]}`, a: nm(k), w: some(ids.filter(x => x !== k), 3).map(nm), why: "", link: [`${ROOT}map.html?p=${k}`, "Find it on the map"] }; },
    // Catholic faith
    fixed: ts => pick(ts.flatMap(ofTopic)),
    commandment: () => { const i = Math.floor(Math.random() * 10), c = FAITH.commandments, th = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth"], o = some([...Array(10).keys()].filter(x => x !== i), 3);
      return Math.random() < .5 ? { k: "cn:" + i, t: "moral", q: `Which commandment is this? “${c[i][0]}”`, a: th[i], w: o.map(x => th[x]), why: "This is the Catholic numbering.", link: flink("commandments") }
        : { k: "ct:" + i, t: "moral", q: `What is the ${th[i].toLowerCase()} commandment?`, a: c[i][0], w: o.map(x => c[x][0]), why: c[i][1], link: flink("commandments") }; },
    beatitude: () => { const b = FAITH.beatitudes.slice(1, 7), x = pick(b); return { k: "be:" + x[0], t: "moral", q: `Finish the beatitude: “${x[0]}…”`, a: x[1], w: some(b.filter(y => y !== x), 3).map(y => y[1]), why: "See Matthew 5:3–10.", link: flink("virtues") }; },
    sortVirtue: () => { const r = Math.random(), F = FAITH, k = "virtues";
      if (r < .34) { const x = pick(F.sins); return { k: "si:" + x[0], t: "moral", q: `Which virtue is the traditional remedy for ${x[0].toLowerCase()}?`, a: x[1], w: some(F.sins.filter(y => y !== x), 3).map(y => y[1]), why: "", link: flink(k) }; }
      if (r < .67) { const x = pick(F.gifts); return { k: "gi:" + x[0], t: "moral", q: `Which gift of the Holy Spirit is this? ${x[1]}.`, a: x[0], w: some(F.gifts.filter(y => y !== x), 3).map(y => y[0]), why: "", link: flink(k) }; }
      const c = Math.random() < .5, A = c ? F.corporal : F.spiritual, B = c ? F.spiritual : F.corporal, x = pick(A); return { k: "wm:" + x, t: "moral", q: `Which of these is a ${c ? "corporal" : "spiritual"} work of mercy?`, a: x, w: some(B, 3), why: c ? "Corporal works care for the body." : "Spiritual works care for the soul.", link: flink(k) }; },
    sacrament: () => { const F = FAITH.sacraments, x = pick(F), o = F.filter(y => y !== x);
      return Math.random() < .5 ? { k: "sa:" + x.n, t: "mass", q: `Which sacrament is this? ${x.does.replace(/ It is also called.*$/, "").replace(/\s*It is received only once\./, "")}`, a: x.n, w: some(o, 3).map(y => y.n), why: "", link: flink("sacraments") }
        : { k: "sg:" + x.n, t: "mass", q: `Which group does ${x.n} belong to?`, a: { Initiation: "Sacraments of initiation", Healing: "Sacraments of healing", Service: "Sacraments at the service of communion" }[x.g], w: ["Sacraments of initiation", "Sacraments of healing", "Sacraments at the service of communion"].filter(y => !y.toLowerCase().includes(x.g.toLowerCase())), why: "", link: flink("sacraments") }; },
    massOrder: () => { const i = some([...FAITH.mass.keys()], 4).sort((a, b) => a - b); return { k: "mo:" + i, t: "mass", q: "Put these parts of the Mass in order.", order: i.map(x => FAITH.mass[x][1]), why: "", link: flink("mass") }; },
    mystery: () => { const M = FAITH.mysteries, ks = Object.keys(M);
      if (Math.random() < .4) { const k = pick(ks); return { k: "mr:" + k, t: "prayer", q: `Put the ${k} Mysteries in order.`, order: M[k].m.map(x => x[0]), why: "", link: flink("rosary") }; }
      const k = pick(ks), x = pick(M[k].m); return { k: "my:" + x[0], t: "prayer", q: `Which set of mysteries includes ${x[0].replace(/^The /, "the ")}?`, a: k, w: ks.filter(y => y !== k), why: `The ${k} Mysteries are prayed on ${M[k].days}.`, link: flink("rosary") }; },
    prayerLine: () => { const p = pick(FAITH.prayers.filter(x => x.x.length > 5)), i = Math.floor(Math.random() * (p.x.length - 1)), nx = p.x[i + 1], o = shuffle(FAITH.prayers.flatMap(y => y === p ? y.x.filter((_, j) => j > 0 && j !== i + 1 && j !== i) : [])).filter((l, j, a) => a.indexOf(l) === j && l !== nx).slice(0, 3);
      return { k: `pl:${p.t}:${i}`, t: "prayer", q: `${p.t}: what comes after “${p.x[i]}”`, a: nx, w: o, why: "", link: flink("prayers") }; },
    station: () => { const n = Math.floor(Math.random() * 14), S = FAITH.stations; if (Math.random() < .4) { const i = some([...S.keys()].filter(x => ![2, 6, 8].includes(x)), 4).sort((a, b) => a - b); return { k: "so:" + i, t: "prayer", q: "Put these Stations of the Cross in order.", order: i.map(x => S[x][0]), why: "", link: flink("stations") }; }
      return { k: "sn:" + n, t: "prayer", q: `Which is station ${n + 1} of the Stations of the Cross?`, a: S[n][0], w: some(S.filter((_, i) => i !== n), 3).map(x => x[0]), why: "", link: flink("stations") }; },
    saint: () => { const F = FAITH.saints, x = pick(F), o = some(F.filter(y => y !== x), 3), strip = y => y[3];
      return Math.random() < .5 ? { k: "sp:" + x[0], t: "saints", q: `Whose patronage is this: ${x[2].charAt(0).toLowerCase() + x[2].slice(1)}?`, a: x[0], w: o.map(y => y[0]), why: x[3], link: flink("saints") }
        : { k: "sw:" + x[0], t: "saints", q: `What is ${x[0]} known for?`, a: strip(x), w: o.map(strip), why: "", link: flink("saints") }; },
    term: () => { const g = FAITH.glossary, x = pick(g); return { k: "gl:" + x[0], t: "creed", q: `Which word means this? ${x[1]}`, a: x[0], w: some(g.filter(y => y !== x), 3).map(y => y[0]), why: "", link: [`${ROOT}cards.html?d=terms`, "Catholic words flashcards"] }; }
  };

  const TOPICS = [
    ["ot", "Old Testament stories", "Bible", () => Math.random() < .65 ? G.story("ot") : G.clue("ot")],
    ["nt", "New Testament stories", "Bible", () => Math.random() < .65 ? G.story("nt") : G.clue("nt")],
    ["who", "Who's who", "Bible", G.who], ["verses", "Key verses", "Bible", G.verse], ["order", "What happened first", "Bible", G.order],
    ["books", "Books of the Bible", "Bible", () => Math.random() < .5 ? G.book() : G.where()], ["places", "Places", "Bible", G.place],
    ["creed", "Creed, Church and Catholic words", "Faith", () => Math.random() < .5 ? G.fixed(["creed", "church"]) : G.term()],
    ["mass", "Mass and sacraments", "Faith", () => pick([() => G.fixed(["mass", "sacraments"]), G.sacrament, G.massOrder])()],
    ["moral", "Commandments, virtues and mercy", "Faith", () => pick([() => G.fixed(["commandments", "virtues"]), G.commandment, G.beatitude, G.sortVirtue])()],
    ["prayer", "Prayers, Rosary and Stations", "Faith", () => pick([() => G.fixed(["prayers", "rosary", "stations"]), G.mystery, G.prayerLine, G.station])()],
    ["year", "The Church year", "Faith", () => G.fixed(["year"])],
    ["saints", "Mary and the saints", "Faith", () => Math.random() < .45 ? G.fixed(["mary", "saints"]) : G.saint()]];
  const make = t => TOPICS.find(x => x[0] === t)[3]();

  // ---------- saved results ----------
  const record = (q, ok) => {
    const st = store.get("stats", {}); st[q.t] = st[q.t] || [0, 0]; st[q.t][1]++; if (ok) st[q.t][0]++; store.set("stats", st);
    const m = store.get("missed", []).filter(x => x.k !== q.k); if (!ok) m.unshift(q); store.set("missed", m.slice(0, 80));
  };

  // ---------- runner ----------
  // o: {next: () => question or null, total, retry: re-ask misses until right, done: (right, total, missed) => html}
  function run(box, o) {
    let n = 0, right = 0, cur; const misses = [], retry = [], seen = new Set();
    box.classList.add("quiz");
    const get = () => { if (o.total && n >= o.total) return o.retry && retry.length ? retry.shift() : null; for (let i = 0; i < 12; i++) { const q = o.next(n); if (!q || !seen.has(q.k) || i === 11) return q; } };
    const finish = () => { box.innerHTML = ""; box.append(el(`<div class="q-done" tabindex="-1">${o.done(right, n, misses)}</div>`)); box.firstChild.focus({ preventScroll: true }); if (o.after) o.after(box, right, n); };
    const show = first => {
      cur = get(); if (!cur) return finish();
      const again = n >= (o.total || Infinity); if (!again) n++; seen.add(cur.k);
      box.innerHTML = "";
      const f = el(`<div class="q"><p class="q-n">${again ? "Try this one again" : o.total ? `Question ${n} of ${o.total}` : `Question ${n}`}${o.total && !again ? "" : again ? "" : `, ${right} right so far`}</p><h3 class="q-t" tabindex="-1">${cur.q}</h3><div class="q-o"></div><div class="q-f" role="status"></div></div>`);
      box.append(f); const opts = $(".q-o", f), fb = $(".q-f", f);
      const answered = (ok, msg) => {
        if (!again) { if (ok) right++; record(cur, ok); } if (!ok) { if (!again) misses.push(cur); retry.push(cur); }
        fb.className = "q-f " + (ok ? "ok" : "no");
        fb.innerHTML = `<p><b>${ok ? "Right." : "Not quite."}</b> ${msg} ${cur.why || ""}</p>${cur.link && !o.hideLink ? `<p><a href="${cur.link[0]}">${cur.link[1]}</a></p>` : ""}`;
        const last = o.total && n >= o.total && !(o.retry && retry.length), b = el(`<button class="btn">${last ? "Finish" : "Next question"}</button>`);
        const row = el('<div class="row"></div>'); row.append(b); b.onclick = () => show();
        if (!o.total) { const e = el('<button class="btn quiet">Finish here</button>'); e.onclick = finish; row.append(e); }
        fb.append(row); b.focus({ preventScroll: true });
      };
      if (cur.order) {
        const items = shuffle(cur.order); if (items.join() === cur.order.join()) items.reverse();
        opts.classList.add("ord"); let seq = [];
        opts.append(el('<p class="hint">Tap them in order, first to last. Tap again to undo.</p>'));
        const btns = items.map(t => { const b = el(`<button><span class="num"></span><span>${t}</span></button>`); b.onclick = () => { seq = seq.includes(t) ? seq.filter(x => x !== t) : seq.concat(t); draw(); }; opts.append(b); return [b, t]; });
        const chk = el('<button class="btn" disabled>Check the order</button>'); opts.append(chk);
        const draw = () => { btns.forEach(([b, t]) => { const i = seq.indexOf(t); $(".num", b).textContent = i < 0 ? "" : i + 1; b.setAttribute("aria-pressed", i >= 0); }); chk.disabled = seq.length < items.length; };
        chk.onclick = () => { const ok = seq.every((t, i) => t === cur.order[i]); btns.forEach(([b, t]) => { b.disabled = true; b.classList.add(seq.indexOf(t) === cur.order.indexOf(t) ? "ok" : "no"); }); chk.remove(); answered(ok, ok ? "" : `The order is:</p><ol>${cur.order.map(t => `<li>${t}</li>`).join("")}</ol><p>`); };
      } else {
        const list = shuffle([cur.a, ...cur.w]);
        list.forEach(t => { const b = el(`<button>${t}</button>`); opts.append(b); b.onclick = () => { const ok = t === cur.a; $$("button", opts).forEach((x, i) => { x.disabled = true; if (list[i] === cur.a) x.classList.add("ok"); }); if (!ok) b.classList.add("no"); answered(ok, ok ? "" : `The answer is: ${cur.a}${/[.?!”]$/.test(cur.a) ? "" : "."}`); }; });
      }
      if (!first) $(".q-t", f).focus({ preventScroll: true });
      if (!first && f.getBoundingClientRect().top < 60) f.scrollIntoView({ block: "start" });
    };
    show(true);
  }

  window.QUIZ = { G, TOPICS, make, run, ofStory, orderOf, ofTopic, record };
})();
