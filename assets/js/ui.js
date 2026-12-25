/* ui.js: top bar, footer, theme, text size, saved progress, Bible text loading. Pages set <body data-root="./" or "../">. */
(function () {
  "use strict";
  const ROOT = document.body.dataset.root || "./";
  const store = {
    get(k, d) { try { const v = localStorage.getItem("lb." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("lb." + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    clear() { try { Object.keys(localStorage).filter(k => k.startsWith("lb.")).forEach(k => localStorage.removeItem(k)); } catch (e) { /* storage unavailable */ } }
  };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- theme and text size ----------
  const html = document.documentElement;
  const setTheme = t => { html.dataset.theme = t; store.set("theme", t); };
  const setSize = s => { s = Math.max(85, Math.min(140, s)); html.style.fontSize = s + "%"; store.set("size", s); };
  html.dataset.theme = store.get("theme", window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  html.style.fontSize = store.get("size", 100) + "%";

  // ---------- top bar and footer ----------
  const NAV = [["stories.html", "Stories"], ["faith.html", "Catholic faith"], ["bible.html", "Read"], ["map.html", "Map"], ["people.html", "People"], ["cards.html", "Flashcards"], ["practice.html", "Practice"]];
  const here = location.pathname.split("/").pop() || "index.html", sec = location.pathname.includes("/faith/") ? "faith.html" : here === "story.html" ? "stories.html" : here;
  document.body.prepend(el(`<header class="top"><a class="skip" href="#main">Skip to content</a><div class="top-in">
    <a class="brand" href="${ROOT}index.html"><svg viewBox="0 0 24 32" aria-hidden="true"><path d="M2 31V13Q2 5 12 1Q22 5 22 13V31Z" fill="#2456b8" stroke="#0c1024" stroke-width="2"/><path d="M2 20H22V31H2Z" fill="#b4202f" stroke="#0c1024" stroke-width="2"/><path d="M12 1V31" stroke="#0c1024" stroke-width="2"/><circle cx="12" cy="17" r="5" fill="#f0b429" stroke="#0c1024" stroke-width="2"/></svg>Learn the Bible</a>
    <button class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">${NAV.map(([h, t]) => `<a href="${ROOT}${h}"${h === sec ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
    <div class="tools"><button data-s="-1" aria-label="Smaller text">A−</button><button data-s="1" aria-label="Larger text">A+</button><button data-t aria-label="Switch between light and dark">◐</button></div>
  </div></header>`));
  $(".menu").onclick = e => { const o = $(".top").classList.toggle("open"); e.target.setAttribute("aria-expanded", o); };
  $$(".tools [data-s]").forEach(b => b.onclick = () => setSize(store.get("size", 100) + 8 * b.dataset.s));
  $(".tools [data-t]").onclick = () => setTheme(html.dataset.theme === "dark" ? "light" : "dark");
  document.body.append(el(`<footer class="foot"><div><p>Learn the Bible is a personal study site. It is not an official publication of the Catholic Church. For the full teaching, see the <a href="https://www.vatican.va/archive/ENG0015/_INDEX.HTM">Catechism of the Catholic Church</a>.</p><p><a href="${ROOT}about.html">About this site, sources and your saved progress</a></p></div></footer>`));

  // ---------- progress ----------
  const lit = () => store.get("lit", []);
  const light = id => { const a = lit(); if (!a.includes(id)) { a.push(id); store.set("lit", a); return true; } return false; };

  // ---------- references ----------
  const S = window.STORIES || [], story = id => S.find(s => s.id === id);
  const names = {}; (window.BOOKS || []).forEach(b => names[b.s] = b.n);
  const bookName = s => names[s] || s.replace(/(^|-)([a-z])/g, (m, a, b) => (a ? " " : "") + b.toUpperCase());
  const refText = ([b, r]) => (b === "psalms" ? "Psalm" : bookName(b)) + (["philemon", "obadiah"].includes(b) && r === "1" ? "" : " " + r.replace(/-/g, "–"));
  const parseRef = r => { const [a, b] = r.split("-"); const p = x => x.split(":").map(Number); const [c1, v1] = p(a);
    if (!b) return [c1, v1 || 1, c1, v1 || 999]; const q = p(b); if (q.length === 2) return [c1, v1 || 1, q[0], q[1]]; return v1 ? [c1, v1, c1, q[0]] : [c1, 1, q[0], 999]; };

  // ---------- Bible text ----------
  const TR = { drc: ["Douay-Rheims", "the traditional Catholic translation"], cpdv: ["Catholic Public Domain Version", "plainer modern English"] };
  const tr = () => store.get("tr", "drc");
  const texts = {}, waiting = {};
  window.BIBLE = (v, s, c) => { const k = v + "/" + s; texts[k] = c; (waiting[k] || []).forEach(f => f[0](c)); delete waiting[k]; };
  const book = (s, v = tr()) => new Promise((ok, no) => {
    const k = v + "/" + s; if (texts[k]) return ok(texts[k]);
    if (waiting[k]) return waiting[k].push([ok, no]);
    waiting[k] = [[ok, no]]; const t = document.createElement("script"); t.src = `${ROOT}assets/bible/${k}.js`;
    t.onerror = () => { (waiting[k] || []).forEach(f => f[1](new Error("load"))); delete waiting[k]; t.remove(); }; document.head.append(t);
  });
  const passage = async (b, r, v) => {
    const [c1, v1, c2, v2] = parseRef(r), chs = await book(b, v); let h = "";
    for (let c = c1; c <= c2; c++) {
      const vs = chs[c - 1] || []; if (c1 !== c2) h += `<h4>Chapter ${c}</h4>`;
      h += "<p>" + vs.map((t, i) => (t && (c > c1 || i + 1 >= v1) && (c < c2 || i + 1 <= v2)) ? `<sup>${i + 1}</sup>${esc(t)} ` : "").join("") + "</p>";
    }
    return h;
  };
  const trPick = on => { const s = el(`<label class="pick">Translation <select>${Object.entries(TR).map(([k, [n, d]]) => `<option value="${k}">${n} (${d})</option>`).join("")}</select></label>`);
    const q = $("select", s); q.value = tr(); q.onchange = () => { store.set("tr", q.value); on(q.value); }; return s; };
  const keyVerse = id => window.VERSES[id][tr() === "drc" ? 0 : 1];

  // Our USCCB chapter links use the New American Bible's own book addresses.
  const usccb = (b, c) => `https://bible.usccb.org/bible/${({ "song-of-solomon": "songofsongs" }[b] || b.replace(/-/g, ""))}/${c}`;

  // ---------- read aloud ----------
  const speak = (btn, text) => {
    const y = window.speechSynthesis; if (!y) { btn.hidden = true; return; }
    const label = btn.textContent;
    const stop = () => { btn.textContent = label; btn.setAttribute("aria-pressed", "false"); };
    btn.onclick = () => {
      if (btn.getAttribute("aria-pressed") === "true") { y.cancel(); return stop(); }
      y.cancel(); btn.textContent = "Stop reading"; btn.setAttribute("aria-pressed", "true");
      const list = text(); list.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = .95; if (i === list.length - 1) u.onend = stop; y.speak(u); });
    };
    addEventListener("pagehide", () => y.cancel());
  };

  window.ERAS = {
    beginnings: ["In the beginning", "ot", "Creation, the Fall and the Flood"], patriarchs: ["The patriarchs", "ot", "Abraham, Isaac, Jacob and Joseph, roughly 2000–1600 BC"],
    exodus: ["Out of Egypt", "ot", "Moses and the covenant at Sinai, around the 1200s BC"], land: ["The Promised Land", "ot", "Joshua, the judges and Samuel, about 1200–1050 BC"],
    kings: ["Kings and prophets", "ot", "David to the fall of Jerusalem, about 1050–587 BC"], exile: ["Exile and after", "ot", "Babylon, the return and the Maccabees, 587 to about 160 BC, with other tales of faith"],
    infancy: ["The birth and childhood of Jesus", "nt", "About 6 BC to AD 7"], ministry: ["Jesus begins his work", "nt", "Baptism, the first disciples and the Sermon on the Mount, about AD 28"],
    miracles: ["Miracles", "nt", "Signs of who Jesus is"], parables: ["Parables", "nt", "Stories Jesus told"], road: ["On the way to Jerusalem", "nt", "People Jesus met, and moments that showed who he is"],
    passion: ["Holy Week", "nt", "From the entry into Jerusalem to the cross, about AD 30"], easter: ["Easter", "nt", "The risen Jesus"], church: ["The early Church", "nt", "Acts and Revelation, about AD 30–95"] };

  window.UI = { ROOT, store, $, $$, el, esc, shuffle, lit, light, story, bookName, refText, parseRef, TR, tr, book, passage, trPick, keyVerse, usccb, speak };
})();
