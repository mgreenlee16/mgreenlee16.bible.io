// Checks the content and question generators. Run: node tests/validate.js
const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), js = f => require(`${root}/assets/js/${f}.js`);
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
global.window = global; const store = {};
const B = {}; global.BIBLE = (v, s, c) => { (B[v] = B[v] || {})[s] = c; };
for (const v of ["drc", "cpdv"]) for (const f of fs.readdirSync(`${root}/assets/bible/${v}`)) require(`${root}/assets/bible/${v}/${f}`);
["stories-ot", "stories-nt", "verses", "people", "places", "books", "faith", "glass", "calendar", "mapgeo"].forEach(js);

// ui.js needs a page, so give the generators only what they use
const src = fs.readFileSync(`${root}/assets/js/ui.js`, "utf8");
global.ERAS = eval("(" + src.match(/window\.ERAS = (\{[\s\S]*?\});/)[1] + ")");
const pr = src.match(/const parseRef = [\s\S]*?999\]; \};/)[0]; const parseRef = eval("(()=>{" + pr + "return parseRef})()");
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
global.UI = { shuffle, ROOT: "./", esc: s => s, keyVerse: id => VERSES[id][0], refText: p => p.join(" "), store: { get: (k, d) => store[k] || d, set: (k, v) => { store[k] = v; } } };
js("quiz");

// Bible
ok(BOOKS.length === 73, "73 books"); ok(BOOKS.filter(b => b.dc).length === 7, "7 deuterocanonical");
const side = g => BOOK_GROUPS.find(x => x[0] === g)[2]; ok(BOOKS.filter(b => side(b.g) === "ot").length === 46, "46 OT books");
BOOKS.forEach(b => ["drc", "cpdv"].forEach(v => ok(B[v][b.s] && B[v][b.s].every(c => c.some(Boolean)), `text ${v} ${b.s}`)));

// stories
const ids = new Set(STORIES.map(s => s.id)); ok(ids.size === 88 && STORIES.length === 88, "88 unique stories");
ok(STORIES.filter(s => ERAS[s.e][1] === "ot").length === 44, "44 OT stories");
const uniq = (a, m) => ok(new Set(a).size === a.length, "repeated option: " + m);
const checkQ = (q, m) => { ok(q[0] && q[1] && q[2].length >= 2 && q[3], "question parts " + m); uniq([q[1], ...q[2]], m + " " + q[0]); };
STORIES.forEach(s => {
  ok(ERAS[s.e], "era " + s.id); ok(GLASS.ids.includes(s.id), "glass " + s.id); ok(s.b.length >= 3, "scenes " + s.id); uniq(s.b.map(b => b[0]), s.id); ok(s.q.length === 3, "3 questions " + s.id); s.q.forEach(q => checkQ(q, s.id));
  s.pl.forEach(p => ok(PLACES[p] || p === "tarshish", `place ${p} in ${s.id}`));
  s.p.forEach(([b, r]) => { const t = B.drc[b], [c1, v1, c2, v2] = parseRef(r); ok(t && t[c1 - 1] && t[c1 - 1][v1 - 1] && t[c2 - 1] && (v2 === 999 || t[c2 - 1].length >= v2), `passage ${s.id} ${b} ${r}`); });
  const [b, r] = s.kv, [c, vs] = r.split(":"), [a, z] = vs.split("-").map(Number); ["drc", "cpdv"].forEach((v, i) => ok(VERSES[s.id][i] === B[v][b][c - 1].slice(a - 1, z || a).join(" "), "verse " + s.id));
  ok(!s.clue.toLowerCase().includes(s.t.toLowerCase()), "clue gives title " + s.id);
  for (const m of s.c.matchAll(/href="([^"?]+)/g)) ok(fs.existsSync(`${root}/${m[1]}`), "link " + m[1]);
});
PEOPLE.forEach(p => { ok(ids.has(p[3]), "person story " + p[0]); ok(!p[2].includes(p[0]), "description names " + p[0]); }); uniq(PEOPLE.map(p => p[0]), "people");
JOURNEYS.forEach(j => { ok(ids.has(j.s), "journey " + j.id); const b = MAPGEO[j.v].b; j.pts.forEach(p => ok(p[0] > b[0] && p[0] < b[2] && p[1] > b[1] && p[1] < b[3], "off map " + j.id)); });

// faith
ok(FAITH.commandments.length === 10 && FAITH.sacraments.length === 7 && FAITH.stations.length === 14 && FAITH.beatitudes.length === 8 && FAITH.gifts.length === 7 && FAITH.fruits.length === 12 && FAITH.corporal.length === 7 && FAITH.spiritual.length === 7 && FAITH.precepts.length === 5, "counts");
Object.values(FAITH.mysteries).forEach(m => { ok(m.m.length === 5, "5 mysteries"); m.m.forEach(x => ok(ids.has(x[1]), x[0])); });
FAITH.sacraments.forEach(s => ok(ids.has(s.s), s.n)); FAITH.stations.forEach(s => ok(GLASS.ids.includes(s[3]), s[0])); FAITH.prayers.forEach(p => ok(!p.la || p.la.length === p.x.length, "Latin " + p.t));
FAITH_TOPICS.forEach(([t]) => { ok(fs.existsSync(`${root}/faith/${t}.html`), "page " + t); ok(GLASS.ids.includes(t), "glass " + t); FAITHQ[t].forEach(q => checkQ(q, t)); });

// links in every page
const pages = ["", "faith/"].flatMap(d => fs.readdirSync(`${root}/${d}`).filter(f => f.endsWith(".html")).map(f => d + f));
pages.forEach(p => { const h = fs.readFileSync(`${root}/${p}`, "utf8"); for (const m of h.matchAll(/(?:href|src)="([^"#$][^"$]*)"/g)) { if (/^(https?:|\$|\?)/.test(m[1])) continue; const [f, q] = m[1].split("#")[0].split("?"); ok(fs.existsSync(path.join(root, path.dirname(p), f)), `${p} -> ${m[1]}`); if (q && q.startsWith("s=")) ok(ids.has(q.slice(2)), `${p} -> ${m[1]}`); } });

// calendar, against known dates
const D = CAL.ymd, eq = (a, b, m) => ok(a === b, `${m}: got ${CAL.fmt(a, true, true)}`);
[[2024, 3, 31], [2025, 4, 20], [2026, 4, 5], [2027, 3, 28], [2028, 4, 16], [2038, 4, 25]].forEach(([y, m, d]) => eq(CAL.easter(y), D(y, m, d), "Easter " + y));
[[2022, 11, 27], [2023, 12, 3], [2024, 12, 1], [2025, 11, 30], [2026, 11, 29]].forEach(([y, m, d]) => eq(CAL.advent(y), D(y, m, d), "Advent " + y));
eq(CAL.baptism(2024), D(2024, 1, 8), "Baptism 2024"); eq(CAL.baptism(2026), D(2026, 1, 11), "Baptism 2026");
const sn = (y, m, d) => { const s = CAL.season(D(y, m, d)); return [s.name, s.week, s.colour, s.sunday].join(); };
const se = (a, b, m) => ok(a === b, `season ${m}: ${a}`);
se(sn(2026, 12, 25), "Christmas,0,white,B", "Christmas 2026"); se(sn(2025, 11, 23), "Ordinary Time,34,white,C", "Christ the King 2025"); se(sn(2026, 11, 29), "Advent,1,violet,B", "Advent 2026");
se(sn(2026, 2, 18), "Lent,0,violet,A", "Ash Wednesday 2026"); se(sn(2026, 5, 24), "Easter,8,red,A", "Pentecost 2026"); se(sn(2026, 6, 14), "Ordinary Time,11,green,A", "June 14 2026"); se(sn(2026, 1, 18), "Ordinary Time,2,green,A", "Jan 18 2026"); se(sn(2026, 4, 3), "Easter Triduum,0,red,A", "Good Friday 2026");
for (let n = D(2024, 1, 1); n < D(2040, 1, 1); n++) { const s = CAL.season(n); if (s.name === "Ordinary Time") ok(s.week >= 1 && s.week <= 34, "week " + CAL.fmt(n, true, true)); }

// generators
let made = 0; const kinds = {};
QUIZ.TOPICS.forEach(([t]) => { for (let i = 0; i < 3000; i++) { const q = QUIZ.make(t); made++; kinds[q.k.split(":")[0]] = 1; ok(q.t && q.q && !/undefined|NaN/.test(JSON.stringify(q)), "generated " + JSON.stringify(q).slice(0, 200)); if (q.order) uniq(q.order, q.k); else { ok(q.a && q.w.length >= 2, "options " + q.k); uniq([q.a, ...q.w], q.k); } } });
console.log(`${made} generated questions of ${Object.keys(kinds).length} kinds; ${STORIES.length * 3 + Object.values(FAITHQ).flat().length} hand-written questions; ${pages.length} pages`);
console.log(fails ? `${fails} FAILED` : "All checks passed"); process.exit(fails ? 1 : 0);
