# Mockup

The app mockups: coded copies of the Alice app, so they stay sharp at any size. One file draws them all, and each element says which one it wants. The case is the fictional Harry Logistics case. The texts are in the page's language: English, Dutch or French (see Languages).

## The whole app

For wide frames, such as Home's steps and the Product page's navy band. They show the rail, the case menu and a page.

- `understand`: the factual analysis. The map with the parties, the people who act for them and their relations (seven on the map, as the app now draws this case), and the panel with Overview, Facts, Actors, Relations, Procedure, Positions and Open items. The panel covers the lower part of the map, as in the app. A click on a party or a relation puts it in focus, as in the app: it stays with what it connects, the rest fades, the Show selector names it (with an × to leave it), the tabs count what belongs to it, and the panel shows its details. A second click, a click on the map or the × shows everyone again. The tabs and the rows under Actors and Relations can be clicked too.
- `strategize`: the Strategy page, with a Strategy item under Intelligence in the case menu. The app has no strategy screen yet: the page and the menu item are made from the app's own parts (the panel with tabs, cards, chips, filters and toggle). Its tabs: Paths (three paths with their risk, the arguments for the chosen path, how the other side may respond, and the chosen direction with "Draft the arguments"), Strengthen (evidence to obtain, weaknesses to address, actions) and Next steps (two tracks side by side: negotiate a settlement while preparing proceedings). The tabs and paths can be clicked.
- `execute`: the Document Generator's Rewrite screen for the rebuttal letter Alice drafted for the case: the letter with its source links, and the options it was written with (the submission it answers, instructions, sources).

## One page of the app

For the Product page's chapters. These leave out the rail and the case menu and keep the app's top bar. They are drawn at least at the app's own tablet width (856 pixels) and at most at its desktop width (1104), so the text stays larger than in the whole app; under 560 pixels wide they are drawn at 600 pixels and leave out the side lists (the filters, the list of claims, Browse), so the main content stays readable. With `data-alice-app` on the element, a one-page mockup is drawn inside the whole app instead (rail, case menu with that page selected, and the size and layouts of the whole app), as on Home.

- `facts`: the factual analysis scrolled up, as the app shows it when you scroll in the panel: the map is hidden and Facts is open (the chart, the filters and the facts by month). The other tabs can be clicked.
- `legal`: the legal analysis scrolled up, on Claims, as the app shows it now. A claim has its assessment (the assessment, the relevant legal findings, what supports and limits it, what could still change it) and its underlying legal questions; clicking one opens it. A legal question has its conclusion, the legal framework (each source with Why it matters, and How Alice applies it), the criteria with their status (met, not met or open; some an exception or a defence; each opens to its rule, how it applies to the facts and what holds it up) and the reasoning. The questions are grouped as in the app. Assessment and Legal questions can be clicked too. The content is written for the fictional case.
- `map`: the case map on the whole page, with the panel down to its tabs at the bottom, as the app shows it when you pull the panel down (Case Anatomy). A click on a party or a relation puts it in focus as in `understand`, but the panel stays down: the tabs show the counts and the Show selector its name.
- `ask`: Ask Alice. When at least half of it is on screen it plays once: the question is typed and sent, Alice thinks and searches, the answer streams in, then its citations and sources appear and the conversation gets its title. The answer is the one the app gave for this question about the case. Pointing at a citation lists its passages; clicking a citation, a passage or a source opens the document viewer with the passage marked. The documents in the viewer are short fictional versions.
- `strategy`: the Strategy page on its own (see `strategize`).
- `argument`: an argument for the client ("Harry Logistics warned too late"): the argument, its draft with citations, the reasoning (closed; it opens with a click), the sources and the related arguments, with the other side's counter-argument. Below 896 pixels the app puts Sources and Related under the cards, so this does too.
- `rewrite`: the Rewrite screen of `execute` on its own. In frames narrower than 1000 pixels the options go under the letter, as in the app's tablet layout.
- `templates`: the Document Generator with the firm's own templates in folders, next to the documents Alice drafts. The folders and templates are invented examples, shown in the Document Generator's own lists. The folders and "Alice documents" can be clicked.

## On the website

The loader loads `alice-mockup.js` on pages with an element that has `data-alice-mockup`. The still image goes inside that element and stays until the code has drawn the mockup over it:

```html
<div data-alice-mockup="understand" data-nosnippet>
  <img src="(the still)" alt="(what it shows)">
</div>
```

- `data-alice-mockup`: which mockup to draw (see above).
- `data-alice-tab`: optional, the tab to start on. Changing it later switches the tab, so a page can drive one mockup from its own text, for example the Strategize chapter's three items. `strategize` and `strategy`: `paths`, `strengthen`, `next`. `legal`: `assessment`, `claims`, `questions`, or `criteria`: the legal questions, scrolled so the criteria of the chosen question are at the top. `understand` and `facts`: `overview`, `facts`, `actors`, `relations`, `procedure`, `positions`, `open`.
- `data-alice-app`: optional, on a one-page mockup: draws it inside the whole app (see above). In the whole app, Ask Alice shows the list of conversations next to the chat, as the app does on a wide screen.
- `data-alice-explore`: optional. After a click in the mockup the visitor can scroll inside it (the lists, the answer, the letter), until the pointer leaves it or they tap elsewhere. In `understand` and `facts` it then works as in the app: scrolling down first slides the panel up over the map, then scrolls in the panel; scrolling back up from its top brings the map back (the grip and the expand button do the same). Without this option, scrolling over the mockup always scrolls the page, as on Home.
- `data-alice-theme`: optional, `dark` or `light`: fixes this mockup in that mode, whatever the page does (see Light and dark).
- The event `alice-mockup:play` on an `ask` element plays its answer again: `el.dispatchEvent(new Event('alice-mockup:play'))`.
- `data-nosnippet`: keeps the mockup's text out of Google's snippets. Set it on the element in Webflow, so it is in the page from the start.
- Screen readers get one image (`role="img"`) with one short label in the page's language. An `aria-label` set on the element in Webflow replaces it.
- The element needs a size. Without one from the page, the whole app (and `data-alice-app`) takes an aspect ratio of 16:9 and one page 5:4. Under 560 pixels wide the whole app shows the app's tablet layout, with the case menu as a strip of icons; there `execute` shows the place where the letter ends and the options begin.
- Each mockup is drawn when its element comes within 600 pixels of the screen (or is shown, if it was hidden). Until then the still shows.
- Only `ask` moves by itself, once. With "reduce motion" on, it shows the answer straight away.
- It uses the site's Inter font and keeps its own styles apart from the site's (shadow DOM).

## Languages

The mockups follow the page: Dutch when the page's `<html lang="…">` starts with `nl` (as on /nl-be), French when it starts with `fr` (as on /fr-be), and English otherwise. The language is picked once, when the script loads. Everything is translated: the app's menus, tabs and buttons, the whole case, the legal analysis, the letter, the question and answer in `ask`, the documents in its viewer and the label for screen readers. Only names stay the same everywhere: the people, the companies, and the names of the documents, as in the app.

- The names of menus, tabs, buttons and statuses are the ones the app itself uses in Dutch and French (read in December 2026).
- Every text stands in the file three times, next to each other: `T('English', 'Dutch', 'French')`. To change a text, change it there. `\u00a0` is a space that doesn't break, as French wants before `:` `;` `?` `!`. Keep the citation marks (`[[1]]`) and the bold marks (`**…**`) as they are.
- Dutch and French words are longer, so a few boxes get more room in those languages (the styles that start with `.app.lw`). English looks exactly as with v1.12.1.
- The still image inside the element is a picture, so it keeps the language it was made in. It only shows until the mockup is drawn.

## Light and dark

The mockups follow the page: they are drawn dark while the page's `<html>` element has `data-theme="dark"`, and light otherwise. They switch as soon as that attribute changes, so a light/dark switch on the site only has to set or remove it on `<html>`. They don't follow the device setting by themselves: the site's own script decides and sets `data-theme`.

The dark mockups use the colours of the app's own dark mode: the near-black surfaces, the grey map canvas, the blue for what is selected, the app's dark status and chart colours. In light they look as with v1.11.0, except the case map: since v1.12.1 its canvas is the app's grey in `map` too, and its dots are the app's. A document opened in the `ask` viewer stays a white page.

`data-alice-theme="dark"` or `"light"` on an element fixes that one mockup in that mode.

## Loader line

```js
{ on: '[data-alice-mockup]', file: 'v1.14.0/mockup/alice-mockup.js',
  integrity: 'sha384-cnVX3XlY/9/ecsiN4zK5s4wsApXkmwrnMzRDVX0ATmS5XudVynaFrD7g9GAx8XYk',
  data: {} }
```

## Changing it

The file isn't minified, so it can be edited as it is. After a change, its new integrity is:

```sh
openssl dgst -sha384 -binary alice-mockup.js | openssl base64 -A
```

(put `sha384-` in front). Then follow "Shipping a change" in the main README.

## Versions

- v1.14.0: Dutch and French. The mockups follow the page's language, with the app's own names for menus and buttons, and the whole case translated (see Languages). In English they look exactly as with v1.12.1. (v1.13.0 was a release of the hero video and the film; the mockup didn't change in it.) Integrity `sha384-cnVX3XlY/9/ecsiN4zK5s4wsApXkmwrnMzRDVX0ATmS5XudVynaFrD7g9GAx8XYk`.
- v1.12.1: the case map as in the app, in light: `map` now stands on the app's grey canvas (it was white), and the dots on the map are the app's (its grey text colour at 30%), a little lighter than before (seen in `understand` and `map`). When the panel's tabs don't all fit next to the selector, the row now ends with the last tab that fits completely, instead of cutting the next one off beside the selector (seen after a click on a party in `map`). Dark is unchanged. Integrity `sha384-+wLWXve+Q4Hc6RXOydwf3sYljnaao5WYsbgBWKHD6ggf7jNNxUs5bYBALMr2GUrL`.
- v1.12.0: light and dark. The mockups are drawn dark while the page's `<html>` has `data-theme="dark"`, in the colours of the app's own dark mode, and switch when it changes; `data-alice-theme` fixes one mockup in a mode. In light they look exactly as with v1.11.0. Integrity `sha384-uVqhghYY8y3aLGGFLOquz1Zfinp0Rs5aQ5rJ+ppOMzm4Q0KoBGSeQ7nHT/Kmavsg`.
- v1.11.0: the legal analysis as the app shows it now: claims with what supports and limits them, what could still change them and their underlying legal questions; legal questions in the app's groups, with Why it matters, How Alice applies it, the criteria with their status and the reasoning. `data-alice-tab="criteria"` starts `legal` at the criteria. The case map has the parties and the people who act for them (seven, six relations, as the app now draws this case), in `understand`, `facts` and `map`; the tab counts follow that analysis. A click on a party or a relation puts it in focus, as in the app. `map` is now the whole-page map with the panel down to its tabs. Integrity `sha384-W75TFIUusc1Gcz36n1hA4xjnMEKKHFy48n6aT3ciWzBpRR8NVC81Nft4fom63eiy`.
- v1.10.1: the same mockups as v1.10.0 (only the version in the file's first line differs). The v1.10.0 release on GitHub holds the v1.9.0 file by mistake, so the site uses v1.10.1. Integrity `sha384-G/YXL2hR6UsPKXjI433/1GjoMI8U0KEjBdgnNEOlmDMwUr7usRPHoxa4NDIljNfz`.
- v1.10.0: adds the one-page mockups for the Product page (`facts`, `legal`, `map`, `ask`, `strategy`, `argument`, `rewrite`, `templates`), and the options `data-alice-tab`, `data-alice-app` (a one-page mockup inside the whole app), `data-alice-explore` (scrolling inside after a click; in `understand` and `map` the panel slides over the map, as in the app) and the event `alice-mockup:play`. `strategize` becomes the tabbed Strategy page, with a Strategy item under Intelligence in the case menu (all whole-app mockups show the item). The Ask alice menu icon follows the app's current one. Mockups are now drawn when they come near the screen. `understand` and `execute` look the same otherwise. Integrity of the file as built: `sha384-u2ZVz9Vo6TFQSCGZn9HhOGTSiLY72bOJiPjynaoOu0Os9okiCxLeKqnTD3Q23Zaq` (not in the v1.10.0 release).
- v1.9.0: adds `strategize`, the strategic paths for the client. In `execute` the opposing submission now has the English file name the other mockups use. `understand` looks the same. Integrity `sha384-YDeZyGrHQMTlCoicHcWI57tFZAsTBcu8U715tTjMn3u/miViXg3edCZkqPC/7SBN`.
- v1.8.0: adds `execute`, the Document Generator's Rewrite screen with the drafted rebuttal letter and its options. `understand` looks the same. Integrity `sha384-rxueAuu8V1G5WJ0l/+LZ6Dj3yYkl3rAkWGQ+CcnWRWCwu+GrG6IevVHg34IFRVd6`.
- v1.7.0: first version. `understand`: the map with the three parties, and the panel with Overview, Facts, Actors, Relations, Procedure, Positions and Open items. Integrity `sha384-TgUvOEql4NRJfiXCVRIkGH68+6JjUH4pCOJyFF94f3icuEmCeRMcx6XomKkYmlKf`.
