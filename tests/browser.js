// Opens every page at phone and desktop width, plays the quizzes and the interactive parts. Run: node tests/browser.js
// It starts five parts at once: desk, phone, quiz, tools, map. To run one: node tests/browser.js phone [folder for screenshots]
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), part = process.argv[2], out = process.argv[3];
if (!part || part === "all") { const { spawn } = require("child_process"); let left = 5, bad = 0; ["desk", "phone", "quiz", "tools", "map"].forEach(a => spawn(process.execPath, [__filename, a, ...(out ? [out] : [])], { stdio: "inherit" }).on("exit", c => { bad += !!c; if (!--left) process.exit(bad ? 1 : 0); })); return; }
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); const g = f.endsWith("/") ? f + "index.html" : f; if (!fs.existsSync(g)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": T[path.extname(g)] || "text/plain" }); fs.createReadStream(g).pipe(r); });
(async () => {
  await new Promise(k => srv.listen(0, k)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch(); let bad = 0; const fail = m => { bad++; console.log("FAIL", m); };
  const pages = ["index.html", "stories.html", "story.html?s=noah", "story.html?s=prodigal-son", "story.html?s=david-bathsheba", "story.html?s=nope", "faith.html", "bible.html", "bible.html?b=psalms&c=22", "map.html", "map.html?j=paul2", "map.html?p=babylon", "people.html", "cards.html", "cards.html?d=verses", "practice.html", "about.html", ...fs.readdirSync(root + "/faith").map(f => "faith/" + f)];
  for (const [n, w, h, dark] of [["desk", 1280, 900, false], ["phone", 375, 800, true]].filter(x => x[0] === part)) {
    const cx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? "dark" : "light", reducedMotion: "reduce" }), p = await cx.newPage(); let cur = "";
    p.on("pageerror", e => fail(`${n} ${cur}: ${e.message}`)); p.on("response", r => { if (r.status() >= 400) fail(`${n} ${cur}: ${r.status()} ${r.url()}`); });
    for (cur of pages) {
      await p.goto(base + cur); await p.waitForTimeout(150);
      const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) fail(`${n} ${cur}: ${o}px wider than the screen`);
      if (!await p.locator("h1").count()) fail(`${n} ${cur}: no h1`);
      if (out) await p.screenshot({ path: `${out}/${n}-${cur.replace(/[^a-z0-9]+/gi, "_")}.png`, fullPage: !/stories|people/.test(cur) });
    }
    await cx.close();
  }
  // play: answer a story quiz with some wrong answers first, and see the pane light
  const cx = await b.newContext({ viewport: { width: 1200, height: 900 }, reducedMotion: "reduce" }), p = await cx.newPage(); p.on("pageerror", e => fail("play: " + e.message));
  const play = async (wrongFirst, max) => { let k = 0; while (!await p.locator(".q-done").count() && k++ < max) {
    if (await p.locator(".ord").count()) { const order = await p.evaluate(() => { const t = document.querySelector(".q-t").textContent, s = STORIES.find(x => t.includes("“" + x.t + "”")); return s && s.b.map(x => x[0]); }); const bt = p.locator(".ord button:not(.btn)"); const c = await bt.count(); for (let i = 0; i < c; i++) order ? await p.locator(".ord button:not(.btn)", { hasText: order[i] }).first().click() : await bt.nth(i).click(); await p.click(".ord .btn"); }
    else { const a = await p.evaluate(() => { const t = document.querySelector(".q-t").innerHTML; const all = STORIES.flatMap(s => s.q).concat(Object.values(FAITHQ).flat()); const q = all.find(q => { const d = document.createElement("i"); d.innerHTML = q[0]; return d.innerHTML === t; }); return q && (() => { const d = document.createElement("i"); d.innerHTML = q[1]; return d.textContent; })(); }); const os = p.locator(".q-o button"), n = await os.count(); let hit = 0; for (let i = 0; i < n; i++) if ((await os.nth(i).textContent()) === a) hit = i; await os.nth(wrongFirst && k === 1 ? (hit + 1) % n : hit).click(); }
    await p.click(".q-f .btn >> nth=0"); } return k; };
  if (part === "quiz") {
  await p.goto(base + "story.html?s=noah"); await play(true, 12); if (!/lit/.test(await p.locator(".q-done").textContent())) fail("story quiz did not finish"); if (!(await p.evaluate(() => UI.lit())).includes("noah")) fail("pane not lit");
  if (await p.evaluate(() => UI.store.get("missed", []).length) !== 1) fail("missed question not saved");
  await p.click("#pass summary"); await p.waitForFunction(() => document.querySelector("#pass .bt").textContent.length > 5000); await p.selectOption("#pick select", "cpdv"); await p.waitForFunction(() => /arc in the clouds/.test(document.querySelector("#kv").textContent));
  await p.goto(base + "faith/mass.html"); await play(false, 20); if (!(await p.evaluate(() => UI.lit())).includes("f-mass")) fail("rose not lit"); for (let i = 0; i < 20; i++) await p.click("#mass .panel .btn:not(.quiet)"); if (!/dismissal/.test(await p.textContent("#mass .panel"))) fail("mass steps");
  await p.goto(base + "practice.html"); await p.click("#start"); await play(false, 15); if (!await p.locator(".q-done").count()) fail("practice did not finish"); if (out) await p.screenshot({ path: out + "/play-practice.png" }); await p.click("#more"); if (!await p.locator("table").count()) fail("no accuracy table"); if (out) await p.screenshot({ path: out + "/play-stats.png", fullPage: true });
  await p.goto(base + "index.html"); if (await p.locator(".window a.on").count() !== 2) fail("window shows " + await p.locator(".window a.on").count() + " lit");
  }
  if (part === "tools") {
  await p.goto(base + "faith/rosary.html"); const seen = new Set(); for (let i = 0; i < 67; i++) { seen.add(await p.locator(".beads").getAttribute("aria-label")); await p.click("#rosary [data-n='1']"); } if (seen.size !== 67) fail("rosary steps " + seen.size); await p.click(".beads circle[data-i='20']"); if (out) await p.locator("#rosary").screenshot({ path: out + "/play-rosary.png" });
  await p.goto(base + "faith/prayers.html#memorare"); if (!/Memorare/.test(await p.textContent("#prayers .panel h3"))) fail("prayer link"); await p.click("[data-a=a]"); if (await p.locator(".lines button").count() !== 12) fail("hide all");
  await p.goto(base + "cards.html?d=terms"); await p.click(".card"); await p.click("[data-a='1']"); if (!/1 of 42 known/.test(await p.textContent("#app"))) fail("cards");
  await p.goto(base + "stories.html"); await p.fill("#find", "goliath"); if (await p.locator("li:visible .glass").count() < 1) fail("search");
  }
  if (part === "map") {
  for (const v of ["holy", "world"]) { await p.goto(base + "map.html"); await p.click(`#v [data-v=${v}]`); await p.click("#g"); for (let i = 0; i < 10; i++) { const k = await p.evaluate(() => { const t = document.querySelector("#info h3").textContent.replace("Find ", ""); return Object.keys(PLACES).find(k => PLACES[k][0].replace(" ~", "") === t); }); const bx = await p.locator(`.pt[data-k="${k}"] .dot`).boundingBox(); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForFunction(k => { const h = document.querySelector("#info h3"); return h && h.textContent !== "Find " + PLACES[k][0].replace(" ~", ""); }, k); } if (!/10 of 10/.test(await p.textContent("#info"))) fail("map game " + v + ": " + await p.textContent("#info")); }
  }
  await b.close(); srv.close(); console.log(part + (bad ? `: ${bad} FAILED` : ": passed")); process.exit(bad ? 1 : 0);
})().catch(e => { console.log("FAIL", e.message); process.exit(1); });
