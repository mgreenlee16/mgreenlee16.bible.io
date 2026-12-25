/*
 * calendar.js: the Roman Rite calendar as kept in most of the United States.
 * All dates are UTC-midnight day counts, so time zones and daylight saving never shift a day.
 */
(function () {
  "use strict";
  const DAY = 864e5;
  const ymd = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
  const parts = n => { const t = new Date(n * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; };
  const today = () => { const t = new Date(); return ymd(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
  // Gregorian Easter (Meeus/Jones/Butcher)
  const easter = y => {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114;
    return ymd(y, Math.floor(q / 31), q % 31 + 1);
  };
  const advent = y => { const x = ymd(y, 12, 25); return x - (parts(x).w || 7) - 21; };
  const epiphany = y => { let n = ymd(y, 1, 2); while (parts(n).w) n++; return n; };
  const baptism = y => { const e = epiphany(y); return parts(e).d >= 7 ? e + 1 : e + 7; };
  const holyFamily = y => { const x = ymd(y, 12, 25); return parts(x).w === 0 ? x + 5 : x + 7 - parts(x).w; };

  const FIXED = [
    ["01-01", "Mary, the Holy Mother of God", "white", 1], ["01-25", "Conversion of St. Paul", "white"], ["02-02", "Presentation of the Lord (Candlemas)", "white"],
    ["02-11", "Our Lady of Lourdes", "white"], ["02-22", "Chair of St. Peter", "white"], ["03-19", "St. Joseph", "white"], ["03-25", "Annunciation of the Lord", "white"],
    ["05-31", "Visitation of Mary", "white"], ["06-24", "Birth of St. John the Baptist", "white"], ["06-29", "Sts. Peter and Paul", "red"], ["07-22", "St. Mary Magdalene", "white"],
    ["08-06", "Transfiguration of the Lord", "white"], ["08-15", "Assumption of Mary", "white", 1], ["08-22", "Queenship of Mary", "white"], ["09-08", "Birth of Mary", "white"],
    ["09-14", "Exaltation of the Holy Cross", "red"], ["09-29", "Sts. Michael, Gabriel and Raphael", "white"], ["10-02", "Guardian Angels", "white"], ["10-07", "Our Lady of the Rosary", "white"],
    ["11-01", "All Saints", "white", 1], ["11-02", "All Souls", "violet"], ["11-09", "Dedication of the Lateran Basilica", "white"], ["12-08", "Immaculate Conception of Mary", "white", 1],
    ["12-12", "Our Lady of Guadalupe", "white"], ["12-25", "Christmas", "white", 1], ["12-26", "St. Stephen, the first martyr", "red"], ["12-27", "St. John the Apostle", "white"], ["12-28", "Holy Innocents", "red"]];

  const feasts = y => {
    const E = easter(y), A = advent(y);
    const mov = [[epiphany(y), "Epiphany of the Lord", "white"], [baptism(y), "Baptism of the Lord", "white"], [E - 46, "Ash Wednesday", "violet"], [E - 21, "Laetare Sunday", "rose"],
      [E - 7, "Palm Sunday", "red"], [E - 3, "Holy Thursday", "white"], [E - 2, "Good Friday", "red"], [E - 1, "Holy Saturday", "violet"], [E, "Easter Sunday", "white"], [E + 7, "Divine Mercy Sunday", "white"],
      [E + 39, "Ascension of the Lord", "white", 1], [E + 49, "Pentecost", "red"], [E + 56, "Most Holy Trinity", "white"], [E + 63, "The Body and Blood of Christ (Corpus Christi)", "white"], [E + 68, "Sacred Heart of Jesus", "white"],
      [A - 7, "Christ the King", "white"], [A, "First Sunday of Advent", "violet"], [A + 14, "Gaudete Sunday", "rose"], [holyFamily(y), "Holy Family", "white"]];
    const fix = FIXED.map(([md, n, c, h]) => [ymd(y, +md.slice(0, 2), +md.slice(3)), n, c, h]);
    return mov.concat(fix).sort((a, b) => a[0] - b[0]).map(([n, name, colour, holy]) => ({ n, name, colour, holy: !!holy }));
  };

  const season = n => {
    const { y } = parts(n), E = easter(y), A = advent(y), B = baptism(y);
    let name, colour, week = 0;
    if (n >= ymd(y, 12, 25) || n <= B) { name = "Christmas"; colour = "white"; }
    else if (n >= A) { name = "Advent"; colour = "violet"; week = Math.floor((n - A) / 7) + 1; }
    else if (n >= E && n <= E + 49) { name = "Easter"; colour = "white"; week = Math.floor((n - E) / 7) + 1; }
    else if (n >= E - 3 && n < E) { name = "Easter Triduum"; colour = n === E - 2 ? "red" : "white"; }
    else if (n >= E - 46 && n < E) { name = "Lent"; colour = "violet"; week = n >= E - 42 ? Math.floor((n - (E - 42)) / 7) + 1 : 0; }
    else {
      name = "Ordinary Time"; colour = "green";
      if (n < E) { const s = B - parts(B).w; week = Math.floor((n - s) / 7) + 1; }
      else week = 34 - Math.floor((A - 1 - n) / 7);
    }
    const day = feasts(y).filter(f => f.n === n);
    if (day.length && (day[0].colour !== colour)) colour = day[0].colour;
    const ly = n >= A ? y + 1 : y;
    return { name, colour, week, sunday: "CAB"[ly % 3], weekday: ly % 2 ? "I" : "II", feasts: day };
  };

  const MYSTERY = ["Glorious", "Joyful", "Sorrowful", "Glorious", "Luminous", "Sorrowful", "Joyful"];
  const mysteries = n => MYSTERY[parts(n).w];
  const upcoming = (n, k) => { const { y } = parts(n); return feasts(y).concat(feasts(y + 1)).filter(f => f.n > n).slice(0, k); };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fmt = (n, wd = true, yr = false) => { const p = parts(n); return (wd ? DAYS[p.w] + ", " : "") + MONTHS[p.m - 1] + " " + p.d + (yr ? ", " + p.y : ""); };
  window.CAL = { ymd, parts, today, easter, advent, epiphany, baptism, feasts, season, mysteries, upcoming, fmt };
})();
