/*
 * glass.js: stained-glass panes drawn from a small set of shapes.
 * GLASS.pane(id) returns the inside of a 100 x 100 drawing. GLASS.svg(id, cls) wraps it in an <svg>.
 */
(function () {
  "use strict";
  const C = { b: "#2456b8", n: "#17337d", r: "#b4202f", g: "#f0b429", G: "#2a8a55", v: "#71409f", w: "#e8eef7",
    s: "#c98f62", o: "#8b5528", t: "#2b97a6", y: "#ffdf7a", a: "#8d99b5", p: "#d8708f", k: "#0c1024", d: "#4a2f1b" };
  const K = `stroke="${C.k}" stroke-width="2" stroke-linejoin="round"`;
  const col = c => C[c] || c;
  const P = (d, c) => `<path d="${d}" fill="${col(c)}" ${K}/>`;
  const R = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""} fill="${col(c)}" ${K}/>`;
  const O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col(c)}" ${K}/>`;
  const E = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col(c)}" ${K}/>`;
  // a colored bar with lead on both sides
  const L = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${C.k}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const f1 = n => +n.toFixed(1);
  const star = (x, y, r, c = "g", n = 5) => {
    let d = "";
    for (let i = 0; i < 2 * n; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + f1(x + q * Math.cos(a)) + " " + f1(y + q * Math.sin(a)); }
    return P(d + "Z", c);
  };
  const rays = (x, y, c = "y", n = 12, r = 130) => {
    let d = "";
    for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n, h = Math.PI / n / 2; d += `M${x} ${y}L${f1(x + r * Math.cos(a - h))} ${f1(y + r * Math.sin(a - h))}L${f1(x + r * Math.cos(a + h))} ${f1(y + r * Math.sin(a + h))}Z`; }
    return `<path d="${d}" fill="${col(c)}" opacity=".45"/>`;
  };
  const hill = (c = "G", y = 72) => P(`M0 ${y + 6}Q28 ${y - 10} 55 ${y + 2}T100 ${y - 2}V100H0Z`, c);
  const ground = (c = "o", y = 82) => P(`M0 ${y}H100V100H0Z`, c);
  const mount = (c = "a") => P("M4 100L42 26L54 18L66 30L98 100Z", c);
  const wave = (c = "t", y = 66) => P(`M0 ${y}Q12 ${y - 8} 25 ${y}T50 ${y}T75 ${y}T100 ${y}V100H0Z`, c) + L(`M0 ${y + 15}Q12 ${y + 8} 25 ${y + 15}T50 ${y + 15}T75 ${y + 15}T100 ${y + 15}`, "w", 1.5);
  // a robed figure: x centre, y feet, h height. o: halo, veil, beard, arms [[x,y],[x,y]]
  const man = (x, y, h, c, o = {}) => {
    const w = h * .46, hy = y - h * .84, r = h * .115, sy = y - h * .66; let s = "";
    if (o.halo) s += O(x, hy, f1(h * .2), o.halo === true ? "g" : o.halo);
    (o.arms || []).forEach(([ax, ay]) => { s += L(`M${x} ${f1(sy)}L${ax} ${ay}`, c, h * .085); });
    s += P(`M${f1(x - w / 2)} ${y}Q${f1(x - w * .42)} ${f1(y - h * .5)} ${f1(x - w * .2)} ${f1(y - h * .72)}H${f1(x + w * .2)}Q${f1(x + w * .42)} ${f1(y - h * .5)} ${f1(x + w / 2)} ${y}Z`, c);
    if (o.sash) s += P(`M${f1(x - w * .2)} ${f1(y - h * .72)}H${f1(x)}L${f1(x + w * .42)} ${f1(y - h * .1)}L${f1(x + w * .2)} ${y}Z`, o.sash);
    if (o.veil) s += P(`M${f1(x - r * 1.7)} ${f1(hy + r * 2.3)}Q${f1(x - r * 1.7)} ${f1(hy - r * 1.6)} ${x} ${f1(hy - r * 1.6)}T${f1(x + r * 1.7)} ${f1(hy + r * 2.3)}Z`, o.veil);
    s += O(x, f1(hy), f1(r), "s");
    if (o.beard) s += P(`M${f1(x - r)} ${f1(hy + r * .2)}Q${x} ${f1(hy + r * 2.6)} ${f1(x + r)} ${f1(hy + r * .2)}Q${x} ${f1(hy + r)} ${f1(x - r)} ${f1(hy + r * .2)}Z`, o.beard === true ? "d" : o.beard);
    if (o.crown) s += P(`M${f1(x - r)} ${f1(hy - r * .5)}L${f1(x - r * 1.1)} ${f1(hy - r * 1.9)}L${f1(x - r * .4)} ${f1(hy - r * 1.2)}L${x} ${f1(hy - r * 2.2)}L${f1(x + r * .4)} ${f1(hy - r * 1.2)}L${f1(x + r * 1.1)} ${f1(hy - r * 1.9)}L${f1(x + r)} ${f1(hy - r * .5)}Z`, "g");
    return s;
  };
  const J = (x, y, h, o = {}) => man(x, y, h, "w", { halo: true, beard: true, sash: "r", ...o });   // Jesus
  const M = (x, y, h, o = {}) => man(x, y, h, "b", { halo: true, veil: "b", ...o });                  // Mary
  const wing = (x, y, h, c = "w") => P(`M${x} ${f1(y - h * .6)}Q${f1(x - h * .55)} ${f1(y - h * 1.05)} ${f1(x - h * .5)} ${f1(y - h * .15)}Q${f1(x - h * .3)} ${f1(y - h * .4)} ${x} ${f1(y - h * .35)}Z`, c) + P(`M${x} ${f1(y - h * .6)}Q${f1(x + h * .55)} ${f1(y - h * 1.05)} ${f1(x + h * .5)} ${f1(y - h * .15)}Q${f1(x + h * .3)} ${f1(y - h * .4)} ${x} ${f1(y - h * .35)}Z`, c);
  const angel = (x, y, h, c = "y", o = {}) => wing(x, y, h) + man(x, y, h, c, { halo: true, ...o });
  const cross = (x, y, h, c = "o", w = 7) => L(`M${x} ${y}V${y - h}M${f1(x - h * .32)} ${f1(y - h * .68)}H${f1(x + h * .32)}`, c, w);
  const flame = (x, y, h, c = "r", c2 = "g") => P(`M${x} ${y}Q${f1(x - h * .5)} ${f1(y - h * .25)} ${f1(x - h * .2)} ${f1(y - h * .6)}Q${f1(x - h * .1)} ${f1(y - h * .45)} ${x} ${f1(y - h)}Q${f1(x + h * .15)} ${f1(y - h * .6)} ${f1(x + h * .28)} ${f1(y - h * .55)}Q${f1(x + h * .5)} ${f1(y - h * .2)} ${x} ${y}Z`, c) + P(`M${x} ${y}Q${f1(x - h * .24)} ${f1(y - h * .2)} ${x} ${f1(y - h * .55)}Q${f1(x + h * .24)} ${f1(y - h * .2)} ${x} ${y}Z`, c2);
  const dove = (x, y, s = 1, c = "w") => `<g transform="translate(${x} ${y}) scale(${s})">` + P("M-20 4Q-8 10 2 6Q14 6 18 -4L24 -6L17 -9Q12 -12 8 -6Q4 0 -4 0L-22 -4Z", c) + P("M-4 0Q-12 -20 2 -26Q12 -14 8 -5Z", c) + "</g>";
  const doveDown = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + P("M0 16Q-6 8 -5 -2Q-22 -2 -28 -16Q-12 -14 0 -10Q12 -14 28 -16Q22 -2 5 -2Q6 8 0 16Z", "w") + "</g>";
  const fish = (x, y, s = 1, c = "a") => `<g transform="translate(${x} ${y}) scale(${s})">` + P("M-18 0Q-4 -13 14 0Q-4 13 -18 0ZM12 0L24 -9V9Z", c) + `<circle cx="-10" cy="-2" r="1.6" fill="${C.k}"/></g>`;
  const sheep = (x, y, s = 1, c = "w") => `<g transform="translate(${x} ${y}) scale(${s})">` + L("M-7 6V14M7 6V14", "d", 2) + E(0, 0, 14, 9, c) + E(14, -5, 5, 4.5, "a") + "</g>";
  const tree = (x, y, h, c = "G") => L(`M${x} ${y}V${y - h * .5}`, "o", h * .1) + O(x - h * .18, y - h * .58, h * .2, c) + O(x + h * .18, y - h * .58, h * .2, c) + O(x, y - h * .78, h * .23, c);
  const boat = (x, y, s = 1, c = "o") => `<g transform="translate(${x} ${y}) scale(${s})">` + P("M-34 0H34Q28 18 14 18H-14Q-28 18 -34 0Z", c) + "</g>";
  const sun = (x, y, r = 11) => rays(x, y, "y", 14, 40) + O(x, y, r, "g");
  const cup = (x, y, s = 1, c = "g") => `<g transform="translate(${x} ${y}) scale(${s})">` + P("M-15 -30H15Q15 -8 4 -5V6L12 12H-12L-4 6V-5Q-15 -8 -15 -30Z", c) + "</g>";
  const crowd = (y, h = 22, cs = "rGvtb") => [...cs].map((c, i) => man(12 + i * 19, y + (i % 2) * 3, h, c)).join("");
  const wall = (x, y, w, h, c = "a") => P(`M${x} ${y + h}V${y}h${f1(w / 5)}v5h${f1(w / 5)}v-5h${f1(w / 5)}v5h${f1(w / 5)}v-5h${f1(w / 5)}V${y + h}Z`, c);
  const horn = (x, y, a = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">` + P("M-24 14Q-6 14 6 0Q14 -10 28 -12L34 4Q18 4 10 12Q-4 24 -24 18Z", "y") + E(31, -4, 4, 9, "g") + "</g>";
  const donkey = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + L("M-16 8V28M-8 8V28M8 8V28M16 8V28", "a", 4) + E(0, 0, 25, 12, "a") + P("M14 -4L28 -24L38 -16L25 6Z", "a") + P("M28 -26L26 -40L33 -28ZM32 -27L36 -40L38 -25Z", "a") + E(38, -17, 11, 6.5, "a") + `<circle cx="36" cy="-19" r="1.5" fill="${C.k}"/><path d="M46 -14l3 1" stroke="${C.k}" stroke-width="1.5"/></g>`;
  const temple = (x = 50, y = 84, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + P("M-34 -36L0 -58L34 -36Z", "g") + R(-32, -36, 64, 36, "w") + [-26, -12, 6, 20].map(k => R(k, -36, 6, 36, "y")).join("") + "</g>";
  const serpent = (d, c = "G", w = 5) => L(d, c, w);

  // [background color, drawing]
  const A = {
    creation: ["n", () => rays(50, 50) + O(50, 50, 26, "b") + P("M26 44Q40 34 48 46T62 58Q48 74 34 70Q24 58 26 44Z", "G") + P("M56 28Q70 34 73 46Q62 48 56 28Z", "G") + star(16, 18, 6) + O(84, 18, 8, "y") + star(84, 82, 5) + star(16, 84, 5)],
    fall: ["t", () => tree(50, 98, 92) + O(36, 44, 4, "r") + O(62, 40, 4, "r") + O(50, 28, 4, "r") + serpent("M40 92Q64 84 48 74T54 56Q66 50 72 58", "y", 5)],
    "cain-abel": ["r", () => ground("o") + R(10, 62, 24, 20, "a") + flame(22, 62, 30, "g", "y") + R(66, 62, 24, 20, "a") + P("M78 62Q60 50 82 44T74 28", "none") + sheep(48, 74, .8)],
    noah: ["b", () => ["r", "g", "G", "v"].map((c, i) => `<path d="M${8 + i * 6} 62A${42 - i * 6} ${42 - i * 6} 0 0 1 ${92 - i * 6} 62" fill="none" stroke="${C[c]}" stroke-width="6"/>`).join("") + R(34, 46, 32, 16, "y") + P("M30 46L50 34L70 46Z", "r") + boat(50, 62, 1.05) + wave("t", 78) + dove(80, 24, .55)],
    babel: ["g", () => P("M22 92L30 70H70L78 92Z", "o") + P("M30 70L36 50H64L70 70Z", "r") + P("M36 50L41 32H59L64 50Z", "o") + P("M41 32L45 18H55L59 32Z", "r") + L("M40 81H46M56 81H62M44 60H48M54 60H58", "y", 2) + ground("G", 92)],
    "abraham-call": ["n", () => [[14, 14], [34, 24], [54, 12], [74, 22], [90, 12], [22, 40], [84, 42], [62, 36]].map(([x, y], i) => star(x, y, i % 3 ? 5 : 7)).join("") + hill("o", 78) + man(46, 92, 52, "r", { beard: "w", arms: [[66, 44]] })],
    "three-visitors": ["g", () => hill("G", 80) + tree(86, 90, 60) + ["b", "r", "G"].map((c, i) => man(20 + i * 22, 90, 56, c, { halo: "y" })).join("")],
    isaac: ["v", () => mount("a") + R(38, 58, 26, 16, "o") + flame(51, 58, 18) + angel(24, 42, 34, "w") + sheep(80, 84, .9)],
    "jacob-esau": ["o", () => ground("d", 84) + man(28, 90, 58, "r", { beard: true }) + man(74, 90, 54, "G") + P("M38 70H62Q60 86 50 86T38 70Z", "a") + E(50, 70, 12, 4, "r")],
    "jacob-ladder": ["n", () => rays(50, 0, "y", 16) + L("M34 96L44 4M66 96L56 4", "g", 3.5) + [16, 30, 44, 58, 72, 86].map(y => L(`M${f1(45 - y * .11)} ${y}H${f1(55 + y * .11)}`, "g", 2.5)).join("") + angel(24, 46, 32, "w") + angel(78, 82, 32, "w")],
    "joseph-sold": ["t", () => rays(50, 20, "w") + P("M34 18H66L88 40L76 50L68 42V92H32V42L24 50L12 40Z", "r") + ["g", "G", "b", "v"].map((c, i) => R(32, 48 + i * 11, 36, 6, c)).join("") + P("M42 18Q50 30 58 18Z", "y")],
    "joseph-egypt": ["g", () => P("M52 84L78 40L104 84Z", "o") + ground("y", 84) + man(28, 92, 62, "w", { sash: "b", crown: true }) + [54, 66, 78].map(x => L(`M${x} 94V68`, "G", 2) + E(x, 64, 4, 9, "g")).join("")],
    "moses-basket": ["t", () => wave("b", 60) + P("M24 56H76Q74 76 50 76T24 56Z", "o") + E(50, 55, 25, 7, "w") + O(38, 53, 6, "s") + [8, 16, 84, 92].map((x, i) => L(`M${x} 96V${24 + i * 5}`, "G", 3) + E(x, 22 + i * 5, 4, 9, "o")).join("")],
    "burning-bush": ["v", () => hill("o", 80) + flame(50, 84, 74) + L("M50 88V52M50 70L34 54M50 66L66 50M50 58L42 42M50 54L60 38", "G", 3)],
    passover: ["n", () => R(24, 20, 52, 80, "o") + R(34, 32, 32, 68, "d") + P("M24 20H76V32H24Z", "r") + R(24, 36, 10, 26, "r") + R(66, 36, 10, 26, "r") + O(84, 14, 8, "y") + sheep(48, 80, .75)],
    "red-sea": ["g", () => P("M0 10Q22 0 30 30Q38 62 34 100H0Z", "b") + P("M100 10Q78 0 70 30Q62 62 66 100H100Z", "b") + L("M8 30Q20 34 22 60M92 30Q80 34 78 60", "w", 1.5) + P("M34 100L42 56H58L66 100Z", "y") + man(50, 92, 46, "r", { beard: "w", arms: [[34, 48], [66, 48]] })],
    manna: ["n", () => ground("y", 70) + [[14, 14], [36, 26], [58, 12], [80, 24], [24, 44], [48, 46], [72, 48], [90, 50]].map(([x, y]) => O(x, y, 4, "w")).join("") + P("M28 74H72L64 94H36Z", "o") + [36, 46, 56, 64].map(x => O(x, 72, 5, "w")).join("")],
    sinai: ["r", () => rays(50, 40) + P("M14 88V34Q14 18 31 18T48 34V88Z", "a") + P("M52 88V34Q52 18 69 18T86 34V88Z", "a") + [38, 52, 66].map(y => L(`M22 ${y}H40`, "w", 2)).join("") + [36, 46, 56, 66, 76, 82].map(y => L(`M60 ${y}H78`, "w", 1.6)).join("")],
    "golden-calf": ["v", () => R(18, 74, 64, 20, "a") + L("M34 58V72M44 60V72M60 60V72M68 58V72", "g", 5) + E(50, 52, 24, 13, "g") + P("M68 46L74 30L88 34L86 46L74 52Z", "g") + L("M76 30L72 20M84 32L88 22", "w", 2.5)],
    "bronze-serpent": ["b", () => hill("o", 84) + L("M50 94V14M30 28H70", "o", 6) + serpent("M34 76Q66 72 60 60T42 48T56 34T48 18", "g", 6) + O(48, 17, 5, "g")],
    jericho: ["g", () => wall(8, 40, 38, 46, "o") + `<g transform="rotate(16 72 60)">${wall(56, 44, 34, 40, "o")}</g>` + ground("d", 86) + horn(30, 20, -8, .9) + P("M44 92L52 74L58 84L66 78L70 94Z", "a")],
    deborah: ["t", () => hill("y", 84) + L("M70 90Q66 60 74 34", "o", 6) + ["M74 34Q56 22 46 38Q60 32 74 34Z", "M74 34Q60 10 52 14Q64 20 74 34Z", "M74 34Q84 10 94 16Q82 22 74 34Z", "M74 34Q92 24 98 40Q86 34 74 34Z"].map(d => P(d, "G")).join("") + man(34, 92, 56, "r", { veil: "g", arms: [[54, 54]] })],
    gideon: ["n", () => ground("G", 84) + horn(32, 54, -20, .95) + P("M66 52H86L82 84H70Z", "o") + flame(76, 54, 34, "r", "y") + star(20, 20, 6) + star(80, 12, 4)],
    samson: ["r", () => R(12, 10, 16, 80, "w") + R(72, 10, 16, 80, "w") + R(6, 4, 88, 10, "a") + ground("d", 90) + man(50, 92, 66, "g", { beard: true, arms: [[26, 40], [74, 40]] })],
    ruth: ["g", () => sun(80, 20, 9) + ground("y", 78) + man(42, 94, 62, "v", { veil: "w" }) + [62, 70, 78, 86].map((x, i) => L(`M${x} 96V${58 + i * 3}`, "o", 2) + E(x, 54 + i * 3, 4, 9, "g")).join("")],
    samuel: ["n", () => P("M0 0H34Q24 40 0 60Z", "v") + rays(80, 8, "y", 14) + R(24, 74, 66, 12, "o") + man(52, 78, 46, "w", { arms: [[70, 36]] }) + O(14, 78, 5, "g") + flame(14, 74, 14)],
    "david-goliath": ["G", () => man(70, 94, 86, "a", { beard: true, arms: [[92, 44]] }) + O(56, 58, 12, "r") + L("M92 96V8", "o", 3) + man(22, 94, 44, "r", { arms: [[34, 50]] }) + `<path d="M34 50Q46 26 26 24" fill="none" stroke="${C.y}" stroke-width="2.5"/>` + O(26, 24, 3.5, "w")],
    "david-bathsheba": ["v", () => rays(20, 0, "y", 18) + man(38, 94, 58, "r", { beard: true, crown: true }) + P("M62 88Q56 44 76 34Q94 40 90 56Q80 48 78 62L82 88Z", "g") + L("M70 50V86M75 48V86M80 56V86", "w", 1.2)],
    solomon: ["b", () => temple(50, 88, 1.15) + star(18, 16, 6) + star(82, 16, 6)],
    "elijah-carmel": ["n", () => hill("G", 80) + flame(50, 66, 62, "r", "y") + R(30, 64, 40, 20, "a") + L("M30 74H70M44 64V74M56 74V84", "k", .1) + P("M20 90Q50 82 80 90L76 98H24Z", "t")],
    "elijah-horeb": ["t", () => P("M0 100V20Q40 10 60 44T100 100Z", "a") + P("M20 100Q18 50 42 48T62 100Z", "d") + man(42, 98, 44, "g", { veil: "G" }) + `<path d="M58 22Q74 12 82 22T98 24M64 36Q80 28 90 38" fill="none" stroke="${C.w}" stroke-width="3" stroke-linecap="round"/>`],
    naaman: ["G", () => sun(78, 18, 9) + man(50, 88, 58, "s", { beard: true, arms: [[34, 28], [66, 28]] }) + wave("b", 64) + O(24, 56, 3, "w") + O(74, 52, 3, "w")],
    jonah: ["b", () => wave("n", 30) + P("M6 62Q20 34 58 42Q78 46 86 60L98 46V80L86 70Q70 92 38 86Q14 82 6 62Z", "t") + P("M6 62Q24 60 36 70Q22 76 14 74Z", "r") + O(30, 54, 3.5, "w") + man(56, 78, 26, "y")],
    isaiah: ["r", () => rays(50, 10, "y", 16) + wing(50, 66, 66, "w") + `<g transform="rotate(180 50 52)">${wing(50, 74, 50, "y")}</g>` + O(50, 40, 11, "s") + O(50, 76, 7, "g") + flame(50, 74, 14, "g", "y")],
    jeremiah: ["d", () => [10, 32, 56, 76].map((x, i) => wall(x, 38 + (i % 2) * 8, 18, 40, "a")).join("") + flame(20, 42, 34) + flame(48, 46, 40) + flame(80, 42, 32) + ground("k", 78) + man(50, 98, 34, "v", { beard: "w", veil: "a" })],
    "dry-bones": ["g", () => ground("o", 74) + `<path d="M4 20Q24 8 40 20T76 18T98 22M10 34Q30 24 46 34T90 32" fill="none" stroke="${C.w}" stroke-width="3" stroke-linecap="round"/>` + [[22, 84, 20], [70, 90, -24], [48, 66, 80]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">` + L("M-14 0H14", "w", 4) + O(-15, -3, 3.5, "w") + O(-15, 3, 3.5, "w") + O(15, -3, 3.5, "w") + O(15, 3, 3.5, "w") + "</g>").join("") + man(76, 74, 36, "w")],
    "fiery-furnace": ["d", () => flame(18, 96, 78) + flame(82, 96, 78) + flame(50, 98, 92) + ["b", "G", "v"].map((c, i) => man(28 + i * 22, 94, 44, c)).join("") + angel(50, 58, 38, "w")],
    "daniel-lions": ["n", () => P("M0 0H100V18Q80 34 50 30T0 22Z", "a") + ground("o", 84) + man(50, 92, 56, "b", { beard: true, arms: [[34, 40], [66, 40]] }) + [18, 82].map(x => O(x, 74, 15, "o") + O(x, 75, 9, "g") + `<circle cx="${x - 3}" cy="73" r="1.4" fill="${C.k}"/><circle cx="${x + 3}" cy="73" r="1.4" fill="${C.k}"/>` + P(`M${x - 2} 78H${x + 2}L${x} 81Z`, "k")).join("")],
    return: ["t", () => sun(50, 24, 10) + wall(4, 52, 40, 36, "a") + wall(58, 60, 38, 28, "a") + ground("G", 88) + man(50, 94, 46, "r", { beard: true, arms: [[34, 58], [68, 54]] }) + L("M68 58V38", "w", 2)],
    esther: ["v", () => R(66, 14, 28, 78, "r") + P("M66 14H94V28Q80 36 66 28Z", "g") + ground("o", 90) + man(38, 94, 72, "p", { crown: true, veil: "w" }) + L("M56 60L84 50", "g", 3) + O(86, 49, 4, "g")],
    judith: ["n", () => P("M50 4L98 94H2Z", "r") + P("M50 20L70 94H30Z", "d") + man(50, 94, 56, "b", { veil: "g", arms: [[72, 38]] }) + L("M72 38L84 10", "w", 3) + L("M67 34L78 40", "g", 3) + star(12, 16, 5)],
    tobit: ["G", () => ground("y", 84) + angel(34, 92, 66, "r") + man(66, 92, 48, "b") + fish(82, 62, .7, "a") + E(88, 88, 8, 5, "o") + O(95, 82, 4, "o")],
    job: ["a", () => `<path d="M50 6Q90 14 70 28T40 44T62 58" fill="none" stroke="${C.w}" stroke-width="5" stroke-linecap="round"/>` + ground("d", 84) + P("M22 88Q30 58 50 60T78 88Z", "o") + O(48, 56, 8, "s") + P("M40 58Q48 80 56 58Q48 66 40 58Z", "w")],
    maccabees: ["n", () => rays(50, 26, "y", 18, 60) + L("M50 90V34M22 36Q22 62 50 62T78 36M34 36Q34 52 50 52T66 36M12 36Q12 72 50 72T88 36", "g", 4) + [12, 22, 34, 50, 66, 78, 88].map(x => flame(x, 34, 16)).join("") + P("M34 94L50 84L66 94Z", "g")],
    // New Testament
    annunciation: ["b", () => rays(50, 0, "y", 18) + angel(26, 92, 66, "y", { arms: [[48, 44]] }) + M(74, 92, 58) + doveDown(56, 16, .5) + L("M46 92V60", "G", 2) + star(46, 56, 7, "w", 6)],
    visitation: ["G", () => sun(50, 16, 8) + hill("y", 82) + M(36, 92, 62, { arms: [[54, 58]] }) + man(64, 92, 60, "g", { halo: true, veil: "w", arms: [[46, 60]] })],
    nativity: ["n", () => star(50, 14, 11, "y", 8) + P("M6 50L50 26L94 50L86 54L50 36L14 54Z", "o") + M(26, 92, 50) + man(76, 92, 54, "G", { halo: true, beard: true }) + P("M36 76H64L60 90H40Z", "o") + E(50, 75, 13, 5, "y") + O(43, 72, 5, "s") + E(54, 73, 8, 4, "w")],
    magi: ["v", () => star(78, 18, 13, "y", 8) + ground("y", 84) + [["r", "o"], ["G", true], ["b", "w"]].map(([c, b], i) => man(18 + i * 26, 92, 60 - i * 3, c, { crown: true, beard: b })).join("") + R(26, 62, 9, 8, "g") + R(52, 63, 9, 8, "w") + R(78, 64, 9, 8, "r")],
    finding: ["y", () => R(4, 6, 10, 88, "w") + R(86, 6, 10, 88, "w") + ground("a", 86) + man(24, 92, 46, "v", { beard: "w" }) + man(78, 92, 46, "G", { beard: "a" }) + R(36, 72, 28, 18, "o") + J(50, 74, 44, { beard: false, arms: [[62, 34]] })],
    baptism: ["b", () => rays(50, 0, "y", 18) + doveDown(50, 14, .7) + J(44, 92, 58) + man(80, 90, 62, "o", { beard: true, arms: [[54, 32]] }) + wave("t", 76)],
    temptation: ["o", () => hill("y", 78) + J(32, 92, 62) + [[64, 86, 9], [80, 88, 8], [72, 74, 7]].map(([x, y, r]) => E(x, y, r, r * .7, "a")).join("") + serpent("M60 22Q78 14 82 28T66 42T84 54", "G", 5)],
    fishermen: ["t", () => J(30, 60, 46, { arms: [[52, 34]] }) + man(66, 60, 38, "G", { beard: "w" }) + boat(48, 58, 1.2) + wave("b", 76) + fish(24, 88, .6, "g") + fish(56, 90, .6, "w") + fish(84, 86, .6, "g")],
    cana: ["r", () => J(28, 90, 62, { sash: "b", arms: [[48, 54]] }) + ground("o", 88) + [54, 72, 88].map((x, i) => P(`M${x - 8} 90Q${x - 12} 66 ${x - 4} 60H${x + 4}Q${x + 12} 66 ${x + 8} 90Z`, i % 2 ? "y" : "a") + E(x, 60, 5, 2, "v")).join("") + L("M56 18Q70 30 88 18", "G", 3) + [62, 70, 78].map(x => O(x, 30, 4, "v")).join("")],
    nicodemus: ["n", () => O(82, 16, 9, "y") + star(16, 14, 5) + star(54, 10, 4) + J(32, 92, 62) + man(74, 92, 58, "v", { beard: "w", veil: "g" }) + R(48, 78, 12, 14, "o") + flame(54, 78, 18, "g", "y")],
    "samaritan-woman": ["y", () => sun(84, 14, 8) + J(24, 88, 56) + man(80, 90, 58, "r", { veil: "v" }) + R(38, 66, 28, 24, "a") + E(52, 66, 14, 4, "b") + L("M38 66V40H66V66", "o", 3) + L("M52 40V60", "w", 1.2)],
    "sermon-mount": ["b", () => sun(82, 16, 8) + P("M0 100L20 60Q50 44 80 60L100 100Z", "G") + J(50, 62, 46, { arms: [[34, 26], [66, 26]] }) + crowd(98, 26)],
    paralytic: ["o", () => R(0, 0, 32, 14, "y") + R(68, 0, 32, 14, "y") + `<path d="M34 0V44M66 0V44" stroke="${C.w}" stroke-width="2.5"/>` + R(26, 44, 48, 7, "r") + E(52, 41, 18, 4.5, "G") + O(32, 40, 5.5, "s") + ground("d", 88) + J(50, 96, 40, { arms: [[34, 66], [66, 66]] })],
    storm: ["a", () => P("M0 0H100V22Q86 32 74 22T48 24T24 22T0 26Z", "n") + P("M78 20L68 40H76L66 58L90 34H80L86 20Z", "g") + J(44, 62, 48, { arms: [[62, 24], [26, 24]] }) + boat(46, 60, 1.1) + wave("b", 74)],
    jairus: ["v", () => R(18, 68, 72, 10, "o") + R(18, 78, 6, 16, "o") + R(84, 78, 6, 16, "o") + E(62, 64, 24, 6, "w") + man(72, 68, 36, "y") + J(28, 94, 66, { arms: [[62, 46]] })],
    loaves: ["G", () => P("M14 58H86L76 90H24Z", "o") + L("M20 68H80M22 78H78", "y", 1.5) + [28, 42, 58, 72].map(x => E(x, 56, 10, 7, "g")).join("") + E(50, 46, 11, 7, "g") + fish(34, 28, .8, "w") + fish(68, 24, .8, "a")],
    "walk-water": ["n", () => O(16, 16, 8, "y") + wave("t", 78) + J(34, 84, 66, { arms: [[58, 52]] }) + man(74, 98, 44, "g", { beard: "w", arms: [[58, 52]] }) + P("M52 90Q64 80 76 90T100 90V100H48Z", "b")],
    "blind-man": ["g", () => rays(50, 40, "w", 16) + P("M12 46Q50 10 88 46Q50 80 12 46Z", "w") + O(50, 46, 16, "b") + O(50, 46, 7, "k") + O(55, 40, 3, "w") + wave("t", 84)],
    lazarus: ["d", () => P("M34 96V44Q34 14 62 14T92 44V96Z", "k") + man(64, 94, 60, "w", { veil: "w" }) + L("M54 60L74 56M53 72L76 68M52 84L77 80", "a", 1.2) + J(20, 96, 58, { arms: [[40, 46]] }) + O(94, 82, 13, "a")],
    sower: ["y", () => sun(16, 16, 8) + ground("o", 74) + L("M0 84H100M0 93H100", "d", 1.5) + man(42, 88, 60, "b", { beard: true, arms: [[68, 46]] }) + [[72, 52], [80, 58], [86, 50], [78, 68], [90, 66]].map(([x, y]) => O(x, y, 2.6, "g")).join("") + L("M14 82V64M14 72L20 66M14 70L8 64", "G", 2)],
    "good-samaritan": ["o", () => hill("y", 76) + `<g transform="translate(74 60) scale(.62)">${donkey(0, 0)}</g>` + man(54, 90, 54, "G", { beard: true, veil: "r", arms: [[38, 74]] }) + E(32, 86, 22, 6, "a") + O(12, 82, 6, "s") + R(24, 78, 10, 6, "w") + ""],
    "prodigal-son": ["b", () => R(66, 30, 30, 60, "y") + P("M60 32L81 14L100 32Z", "r") + R(76, 58, 12, 32, "o") + ground("G", 88) + man(46, 94, 66, "r", { beard: "w", arms: [[26, 60]] }) + man(26, 96, 44, "o", { arms: [[44, 62]] })],
    "rich-man": ["v", () => R(6, 54, 46, 7, "g") + R(12, 61, 5, 30, "o") + R(42, 61, 5, 30, "o") + cup(18, 48, .5) + E(38, 50, 7, 4, "r") + man(28, 52, 40, "p", { beard: true, crown: true }) + R(58, 10, 7, 84, "a") + P("M68 94Q74 66 84 68T98 94Z", "o") + O(82, 62, 7, "s")],
    "sheep-goats": ["r", () => rays(50, 26, "y", 18) + J(50, 72, 60, { crown: true, arms: [[24, 40], [76, 40]] }) + ground("G", 78) + sheep(20, 82, .8) + sheep(40, 90, .7) + sheep(80, 84, .8, "d")],
    "martha-mary": ["t", () => J(28, 88, 60) + P("M40 92Q44 66 56 68T68 92Z", "b") + O(54, 62, 7, "s") + man(82, 92, 62, "r", { veil: "w", arms: [[68, 48]] }) + E(68, 48, 9, 3, "g") + ground("o", 90)],
    zacchaeus: ["b", () => tree(64, 94, 88) + man(64, 46, 28, "r", { beard: true }) + ground("y", 92) + J(22, 94, 52, { arms: [[40, 46]] })],
    "adulterous-woman": ["o", () => man(74, 92, 60, "p", { veil: "v" }) + ground("y", 86) + P("M18 90Q22 58 40 60T54 90Z", "w") + P("M34 60Q48 66 54 90H44Z", "r") + O(42, 52, 13, "g") + O(42, 52, 7.5, "s") + L("M46 72L60 90", "w", 4) + `<path d="M58 94q4 -3 7 0t7 0t7 0" fill="none" stroke="${C.k}" stroke-width="1.8"/>` + O(10, 92, 5, "a") + O(92, 94, 5, "a")],
    keys: ["r", () => rays(50, 50, "g") + `<g transform="rotate(38 50 54)">${L("M50 40V88M50 78H62M50 86H60", "g", 5)}${O(50, 28, 13, "g")}${O(50, 28, 6, "r")}</g><g transform="rotate(-38 50 54)">${L("M50 40V88M50 78H38M50 86H40", "w", 5)}${O(50, 28, 13, "w")}${O(50, 28, 6, "r")}</g>`],
    transfiguration: ["n", () => rays(50, 36, "y", 20) + mount("a") + O(50, 34, 26, "y") + J(50, 62, 52, { sash: "y" }) + man(16, 66, 40, "r", { beard: "w" }) + man(84, 66, 40, "G", { beard: "w" }) + man(30, 98, 24, "g") + man(50, 98, 22, "b") + man(70, 98, 24, "v")],
    "palm-sunday": ["g", () => donkey(48, 64, .95) + J(46, 62, 50) + ground("G", 90) + L("M8 90Q6 50 16 24M8 60L20 54M8 72L20 66M10 46L22 40", "G", 3)],
    "last-supper": ["r", () => rays(50, 30, "g") + E(50, 32, 19, 19, "w") + cross(50, 42, 20, "y", 2) + cup(50, 82, 1.1) + ground("w", 92)],
    gethsemane: ["n", () => O(80, 16, 9, "y") + tree(16, 92, 66) + ground("G", 86) + P("M38 92Q40 62 56 62T70 92Z", "w") + P("M52 62Q66 66 70 92H60Z", "r") + O(54, 52, 13, "g") + O(54, 52, 7.5, "s") + L("M60 70L74 62", "w", 5) + R(74, 66, 20, 26, "a") + cup(84, 60, .5)],
    "peter-denies": ["b", () => `<g transform="translate(62 48)">` + P("M-22 6Q-34 -20 -40 -14Q-44 4 -26 22Q-8 34 8 18Q14 4 12 -12Q2 -4 -6 2Z", "r") + P("M12 -12Q10 -26 2 -28Q-8 -24 -6 2Q4 4 12 -12Z", "g") + P("M2 -28L-2 -38L4 -34L8 -40L10 -32L14 -30L10 -24Z", "r") + P("M10 -24L20 -21L10 -18Z", "y") + L("M-12 28V38M-4 28V38", "y", 2.5) + "</g>" + ground("o", 88) + R(48, 84, 26, 6, "a") + flame(20, 90, 28, "r", "y")],
    crucifixion: ["r", () => P("M0 0H100V30Q50 46 0 30Z", "n") + hill("d", 82) + cross(20, 88, 48, "o", 4) + cross(80, 88, 48, "o", 4) + cross(50, 94, 84, "d", 9) + O(50, 31, 12, "g") + L("M28 34L50 42L72 34", "s", 5) + P("M43 40H57L55 60L53 82H47L45 60Z", "s") + O(50, 31, 6, "s") + P("M43 54H57L58 66H42Z", "w")],
    resurrection: ["g", () => rays(50, 40, "w", 18) + P("M6 96V66Q6 48 26 48H74Q94 48 94 66V96Z", "a") + P("M30 96V74Q30 60 50 60T70 74V96Z", "k") + J(50, 82, 70, { arms: [[28, 28], [72, 30]] }) + L("M72 58V8M64 18H80", "g", 2.5) + P("M74 10H94L88 17L94 24H74Z", "w") + O(90, 88, 11, "o")],
    emmaus: ["v", () => R(8, 62, 84, 8, "o") + P("M8 70H92L86 92H14Z", "w") + man(18, 62, 42, "G", { beard: true }) + man(82, 62, 42, "b", { beard: true }) + J(50, 62, 50) + E(42, 58, 8, 5, "g") + E(59, 58, 8, 5, "g")],
    thomas: ["t", () => rays(36, 40, "y") + J(36, 94, 72, { arms: [[14, 40], [60, 34]] }) + O(60, 34, 3, "r") + man(76, 94, 56, "G", { beard: true, arms: [[46, 56]] }) + O(42, 56, 3, "r")],
    "feed-sheep": ["b", () => sun(82, 14, 8) + wave("t", 54) + ground("y", 76) + J(24, 92, 58) + flame(50, 88, 20) + fish(50, 66, .6, "a") + sheep(76, 78, .75) + sheep(82, 92, .7)],
    ascension: ["b", () => rays(50, 30, "y", 20) + P("M14 60Q10 46 26 46Q34 34 50 42Q66 34 74 46Q90 46 86 60Q70 68 50 64T14 60Z", "w") + J(50, 58, 54, { arms: [[30, 16], [70, 16]] }) + crowd(98, 28, "rGvgt")],
    pentecost: ["r", () => rays(50, 14, "g", 20) + doveDown(50, 18, .8) + [12, 31, 69, 88].map((x, i) => man(x, 96, 42, "GvtG"[i]) + flame(x, 52, 14, "g", "y")).join("") + M(50, 96, 48) + flame(50, 46, 13, "g", "y")],
    stephen: ["g", () => rays(50, 0, "w", 18) + P("M30 94Q34 58 50 58T70 94Z", "r") + O(50, 46, 14, "y") + O(50, 46, 8, "s") + L("M40 70L26 50M60 70L74 50", "r", 5) + [[10, 30], [88, 34], [16, 74], [86, 78], [78, 14]].map(([x, y]) => E(x, y, 8, 6, "a")).join("") + ground("o", 92)],
    paul: ["n", () => P("M60 0H100L30 100H0V80Z", "y") + ground("o", 84) + P("M20 90Q30 70 52 74L74 82L72 92Z", "r") + O(76, 80, 7, "s") + L("M56 78L46 52", "r", 5) + L("M10 94L44 96", "w", 2.5)],
    "paul-journeys": ["t", () => L("M50 74V12", "o", 4) + P("M54 16Q88 34 80 62H54Z", "w") + P("M46 20Q18 38 24 62H46Z", "r") + cross(66, 54, 22, "r", 2.5) + boat(50, 66, 1.2) + wave("b", 82)],
    revelation: ["v", () => rays(50, 44, "y", 20) + O(50, 46, 32, "g") + [...Array(12)].map((_, i) => star(f1(50 + 42 * Math.cos(i * Math.PI / 6)), f1(46 + 42 * Math.sin(i * Math.PI / 6)), 4, "w")).join("") + `<g transform="translate(48 50) scale(1.35)">${sheep(0, 0, 1)}</g>` + L("M36 74V22M28 32H44", "r", 2.5) + P("M38 24H58L52 30L58 36H38Z", "w")],
    // Faith topics (rose window)
    creed: ["n", () => rays(50, 50, "y") + `<g fill="none" stroke="${C.k}" stroke-width="9"><circle cx="50" cy="36" r="17"/><circle cx="36" cy="60" r="17"/><circle cx="64" cy="60" r="17"/></g><g fill="none" stroke-width="5.5"><circle cx="50" cy="36" r="17" stroke="${C.g}"/><circle cx="36" cy="60" r="17" stroke="${C.r}"/><circle cx="64" cy="60" r="17" stroke="${C.w}"/></g>`],
    mass: ["r", () => rays(50, 32, "g") + O(50, 30, 16, "w") + cross(50, 40, 18, "y", 1.8) + cup(50, 80, 1.05)],
    sacraments: ["t", () => P("M20 40Q28 14 50 14T80 40Z", "w") + L("M34 40L50 16L66 40M50 16V40", "a", 1.2) + [26, 38, 50, 62, 74].map((x, i) => P(`M${x} ${56 + (i % 2) * 12}q-6 9 0 12q6 -3 0 -12Z`, "b")).join("") + P("M14 84H86L78 96H22Z", "a")],
    commandments: ["v", () => A.sinai[1]()],
    prayers: ["b", () => rays(50, 50, "y") + P("M50 12Q38 30 36 52L28 74L40 86H60L72 74L64 52Q62 30 50 12Z", "s") + L("M50 14V72", "k", .1) + P("M26 72L40 88L32 98L16 84Z", "r") + P("M74 72L60 88L68 98L84 84Z", "r")],
    rosary: ["p", () => [...Array(16)].map((_, i) => O(f1(50 + 28 * Math.cos(i * Math.PI / 8)), f1(38 + 26 * Math.sin(i * Math.PI / 8)), i % 4 === 0 ? 5 : 3.8, i % 4 === 0 ? "g" : "b")).join("") + O(50, 71, 3.5, "w") + cross(50, 97, 20, "g", 3.5)],
    year: ["n", () => ["v", "w", "G", "v", "w", "G"].map((c, i) => { const a = i * Math.PI / 3 - Math.PI / 2, b = a + Math.PI / 3, r = 38; return P(`M50 50L${f1(50 + r * Math.cos(a))} ${f1(50 + r * Math.sin(a))}A${r} ${r} 0 0 1 ${f1(50 + r * Math.cos(b))} ${f1(50 + r * Math.sin(b))}Z`, c); }).join("") + O(50, 50, 9, "g")],
    mary: ["b", () => rays(50, 40, "y") + M(50, 96, 80, { crown: true, arms: [[28, 62], [72, 62]] })],
    saints: ["g", () => O(50, 38, 32, "y") + man(50, 96, 80, "o", { beard: true, halo: "w" }) + L("M72 90V40", "G", 2.5) + star(72, 36, 8, "w", 6)],
    virtues: ["r", () => rays(50, 50, "y") + P("M50 84Q12 56 18 34Q26 16 42 24Q48 28 50 36Q52 28 58 24Q74 16 82 34Q88 56 50 84Z", "p") + cross(50, 34, 20, "g", 3) + flame(50, 32, 14, "g", "y")],
    church: ["G", () => R(26, 46, 48, 46, "w") + P("M20 48L50 22L80 48Z", "r") + cross(50, 24, 18, "g", 2.5) + P("M42 92V72Q42 62 50 62T58 72V92Z", "o") + O(50, 48, 6, "b") + ground("y", 92)],
    stations: ["a", () => hill("o", 82) + L("M22 88L78 18M46 24L82 46", "o", 7) + J(40, 96, 56)],
  };
  // simple corner lattice, as in old window glass
  const lattice = '<path d="M0 0L100 100M100 0L0 100M50 0L100 50L50 100L0 50Z" fill="none" stroke="#0c1024" stroke-width=".8" opacity=".5"/>';
  const pane = id => { const a = A[id]; return a ? `<rect width="100" height="100" fill="${col(a[0])}"/>${lattice}${a[1]()}` : ""; };
  let uid = 0;
  const svg = (id, cls = "", label = "") => { const c = "gc" + (++uid); return `<svg class="glass ${cls}" viewBox="0 0 100 100" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><clipPath id="${c}"><rect width="100" height="100"/></clipPath><g clip-path="url(#${c})">${pane(id)}</g></svg>`; };
  window.GLASS = { pane, svg, ids: Object.keys(A), C };
})();
