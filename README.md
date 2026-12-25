# Learn the Bible

An interactive site for learning the stories of the Bible, Old and New Testament, and the basics of the Catholic faith.

The home page is a stained-glass window with 100 panes: 44 Old Testament stories, 44 New Testament stories and 12 faith topics. Finish a pane's questions and it lights up. There is also practice with generated questions, flashcards, a map with journeys and a find-the-place game, a Rosary guide, the Church year, and all 73 books of the Catholic Bible in two translations.

It is plain HTML, CSS and JavaScript with nothing to build. Open `index.html`, or serve the folder with GitHub Pages. Progress is saved only in the browser.

## Where things are

| To change | Edit |
| --- | --- |
| Stories and their questions | `assets/js/stories-ot.js`, `assets/js/stories-nt.js` |
| Faith lessons, prayers, saints, glossary, questions | `assets/js/faith.js` and the pages in `faith/` |
| People, places, books | `assets/js/people.js`, `places.js`, `books.js` |
| Generated questions | `assets/js/quiz.js` |
| Feasts and seasons | `assets/js/calendar.js` |
| Stained-glass drawings | `assets/js/glass.js` |

If you change a story's key verse (`kv`), run `node scripts/build-verses.js`.

## Checks

```bash
node tests/validate.js
```

```bash
node tests/browser.js
```

The second needs Playwright with Chromium.

## Sources

Douay-Rheims (Challoner) and Catholic Public Domain Version texts from [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases). Map shapes from [Natural Earth](https://www.naturalearthdata.com/). Fonts under the SIL Open Font License; licenses are in `assets/fonts`.

This is a personal study site, not an official publication of the Catholic Church.
