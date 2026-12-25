/* cards.js: flashcards. Cards you know drop out of the round and come back when you restart the deck. ?d=deck */
(function () {
  "use strict";
  const { $, el, store, shuffle } = UI, app = $("#app"), ord = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
  const DECKS = {
    who: ["People of the Bible", () => PEOPLE.map(p => [p[2], p[0]])],
    verses: ["Key verses", () => STORIES.map(s => [`<span class="scr">${UI.esc(UI.keyVerse(s.id))}</span>`, `${s.t}<small>${UI.refText(s.kv)}</small>`])],
    books: ["Books of the Bible", () => BOOKS.map(b => [b.d, b.n])],
    terms: ["Catholic words", () => FAITH.glossary.map(g => [g[0], g[1]])],
    saints: ["Saints", () => FAITH.saints.map(s => [s[0], `${s[3]}<small>Patron: ${s[2]}. Feast: ${CAL.fmt(CAL.ymd(2024, +s[1].slice(0, 2), +s[1].slice(3)), false)}</small>`])],
    commandments: ["The Ten Commandments", () => FAITH.commandments.map((c, i) => [`What is the ${ord[i]} commandment?`, `${c[0]}<small>${c[1]}</small>`])],
    sacraments: ["Sacraments, gifts and virtues", () => FAITH.sacraments.map(s => [s.n, s.does]).concat(FAITH.gifts, FAITH.virtues.map(v => [v[0], `${v[2]}<small>${v[1]} virtue</small>`])).map(([a, b], i) => i > 6 && i < 14 ? [a + "<small>Gift of the Holy Spirit</small>", b] : [a, b])]
  };
  let d = new URLSearchParams(location.search).get("d");
  const menu = () => {
    app.innerHTML = `<p class="lead">Choose a deck. Say the answer to yourself, turn the card, and be honest about whether you knew it.</p><ul class="who">${Object.entries(DECKS).map(([k, [n, f]]) => { const t = f().length, kn = store.get("cards", {})[k] || []; return `<li><a href="?d=${k}"><b>${n}</b></a><p>${t} cards${kn.length ? `, ${kn.length} known` : ""}</p></li>`; }).join("")}</ul>`;
  };
  if (!DECKS[d]) return menu();
  const [name, f] = DECKS[d], all = f(); let known = (store.get("cards", {})[d] || []).filter(i => i < all.length), queue, back = false, flip = false;
  const save = () => { const s = store.get("cards", {}); s[d] = known; store.set("cards", s); };
  const fill = () => { queue = shuffle([...all.keys()].filter(i => !known.includes(i))); };
  fill();
  const show = focus => {
    app.innerHTML = `<p><a href="cards.html">All decks</a></p><h2>${name}</h2><p>${known.length} of ${all.length} known</p>`;
    if (!queue.length) { app.append(el(`<div><p class="lead">You know the whole deck.</p><button class="btn">Start it again</button></div>`)); $(".btn", app).onclick = () => { known = []; save(); fill(); show(); }; return; }
    const [a, b] = all[queue[0]], front = flip ? b : a, rear = flip ? a : b;
    const c = el(`<button class="card${back ? " back" : ""}"><span>${back ? rear : front}</span></button>`); app.append(c);
    const row = el(`<div class="row">${back ? '<button class="btn" data-a="1">I knew it</button><button class="btn quiet" data-a="0">Show me again</button>' : '<button class="btn" data-a="t">Turn the card</button>'}<button class="btn quiet" data-a="f">Swap front and back</button></div>`); app.append(row);
    const turn = () => { back = !back; show(true); }; c.onclick = turn;
    row.onclick = e => { const x = e.target.dataset.a; if (!x) return; if (x === "t") return turn(); if (x === "f") { flip = !flip; back = false; return show(); }
      const i = queue.shift(); if (x === "1") { known.push(i); save(); } else queue.splice(Math.min(4, queue.length), 0, i); back = false; show(true); };
    if (focus) c.focus({ preventScroll: true });
  };
  show();
})();
