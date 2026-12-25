/* reader.js: all 73 books. ?b=slug&c=chapter */
(function () {
  "use strict";
  const { $, el, store } = UI, app = $("#app"), q = new URLSearchParams(location.search);
  let b = q.get("b"), c = +q.get("c") || 1;
  const list = () => {
    document.title = "Read the Bible | Learn the Bible"; const last = store.get("last", null);
    app.innerHTML = `<p class="lead">The Catholic Bible has 73 books: 46 in the Old Testament and 27 in the New. Seven of them, marked with a star, are not in Protestant Bibles.</p>
      ${last && UI.bookName(last[0]) ? `<div class="row"><a class="btn" href="?b=${last[0]}&c=${last[1]}">Continue ${UI.bookName(last[0])} ${last[1]}</a></div>` : ""}
      <p class="prose">New to it? Start with Mark, the shortest Gospel, or with Genesis. A reference such as John 3:16 means the book of John, chapter 3, verse 16.</p>` +
      BOOK_GROUPS.map(([g, n, t, d], i) => `${i === 0 || BOOK_GROUPS[i - 1][2] !== t ? `<h2 style="margin-top:2.5rem">${t === "ot" ? "Old Testament" : "New Testament"}</h2>` : ""}<section style="margin-top:1.6rem"><h3>${n}</h3><p class="soft">${d}</p><ul class="who" style="margin-top:.4rem">${BOOKS.filter(x => x.g === g).map(x => `<li><a href="?b=${x.s}"><b>${x.n}</b></a>${x.dc ? ' <span title="Deuterocanonical">★</span>' : ""}<p>${x.d.replace(/\.$/, "")}.</p></li>`).join("")}</ul></section>`).join("") +
      `<section class="prose"><h2>Why 73 books?</h2><p>Early Christians mostly read the Old Testament in Greek, in a collection that included these seven books: Tobit, Judith, 1 and 2 Maccabees, Wisdom, Sirach and Baruch, with parts of Daniel and Esther. Church councils in the late 300s listed them as Scripture, and the Council of Trent confirmed the list in 1546, after the Protestant reformers had left them out. Catholics call them <b>deuterocanonical</b> (<i>Catechism</i> 120).</p></section>`;
  };
  const show = async () => {
    const i = BOOKS.findIndex(x => x.s === b), bk = BOOKS[i]; if (!bk) return list();
    app.innerHTML = "<p>Loading…</p>"; let t;
    try { t = await UI.book(b); } catch (e) { app.innerHTML = `<p>The text did not load. Check your connection and <a href="">try again</a>.</p>`; return; }
    c = Math.max(1, Math.min(t.length, c)); store.set("last", [b, c]); document.title = `${bk.n} ${c} | Learn the Bible`;
    const here = STORIES.filter(s => s.p.some(p => { const r = UI.parseRef(p[1]); return p[0] === b && c >= r[0] && c <= r[2]; }));
    const url = (x, y) => `?b=${x}&c=${y}`, P = BOOKS[i - 1], N = BOOKS[i + 1];
    app.innerHTML = `<p><a href="bible.html">All books</a></p><div class="row"><label>Chapter <select id="ch">${t.map((_, k) => `<option${k + 1 === c ? " selected" : ""}>${k + 1}</option>`).join("")}</select></label><span id="pk"></span></div>
      <h2>${b === "psalms" ? "Psalm" : bk.n} ${c}</h2><p class="soft">${bk.d.replace(/\.$/, "")}.${b === "psalms" && (c >= 10 && c <= 112 || c >= 116 && c <= 145) ? ` This is Psalm ${c + 1} in most modern Bibles.` : ""}</p>
      ${here.length ? `<p>Story here: ${here.map(s => `<a href="story.html?s=${s.id}">${s.t}</a>`).join(", ")}</p>` : ""}
      <div class="bt scr"><p>${t[c - 1].map((v, k) => v ? `<sup>${k + 1}</sup>${UI.esc(v)} ` : "").join("")}</p></div>
      <nav class="pn" aria-label="Chapters">${c > 1 ? `<a href="${url(b, c - 1)}">Previous chapter</a>` : P ? `<a href="${url(P.s, 1)}">${P.n}</a>` : "<span></span>"}${c < t.length ? `<a href="${url(b, c + 1)}">Next chapter</a>` : N ? `<a href="${url(N.s, 1)}">Next book: ${N.n}</a>` : ""}</nav>`;
    $("#pk").append(UI.trPick(show)); $("#ch").onchange = e => { location.search = url(b, e.target.value); };
  };
  b ? show() : list();
})();
