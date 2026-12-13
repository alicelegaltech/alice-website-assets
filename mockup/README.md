# Mockup

The app mockups: coded copies of the Alice app, so they stay sharp at any size. One file draws them all, and each element says which one it wants. The case is the fictional Harry Logistics case, in English.

- `understand`: the factual analysis. The map with the parties and their relations, and the panel with Overview, Facts, Actors, Relations, Procedure, Positions and Open items. The tabs, the parties and lines on the map, and the rows under Actors and Relations can be clicked.
- `strategize`: the strategic paths for the client: three path cards, each with its risk and number of arguments, the arguments behind the chosen path with the documents they come from, and the chosen direction with "Draft the arguments". A path can be clicked. The app has no strategy screen yet, so the layout follows the website's earlier still; the frame and the parts (cards, tags, chips, buttons) are the app's.
- `execute`: the Document Generator's Rewrite screen for the rebuttal letter Alice drafted for the case: the letter with its source links on the left, and on the right the options it was written with (the submission it answers, instructions, sources). Nothing in it can be clicked.

## On the website

The loader loads `alice-mockup.js` on pages with an element that has `data-alice-mockup`. The still image goes inside that element and stays until the code has drawn the mockup over it:

```html
<div data-alice-mockup="understand" data-nosnippet>
  <img src="(the still)" alt="(what it shows)">
</div>
```

- `data-alice-mockup`: which mockup to draw: `understand`, `strategize` or `execute`.
- `data-nosnippet`: keeps the mockup's text out of Google's snippets. Set it on the element in Webflow, so it is in the page from the start.
- Screen readers get one image (`role="img"`) with one short English label. An `aria-label` set on the element in Webflow replaces it.
- The element needs a size, for example an aspect ratio. Under 560 pixels wide it shows the app's tablet layout, with the case menu as a strip of icons. In that layout the app puts the Rewrite options under the letter, so `execute` shows the place where the letter ends and the options begin.
- Nothing moves by itself.
- It uses the site's Inter font and keeps its own styles apart from the site's (shadow DOM).

## Loader line

```js
{ on: '[data-alice-mockup]', file: 'v1.9.0/mockup/alice-mockup.js',
  integrity: 'sha384-YDeZyGrHQMTlCoicHcWI57tFZAsTBcu8U715tTjMn3u/miViXg3edCZkqPC/7SBN',
  data: {} }
```

## Changing it

The file isn't minified, so it can be edited as it is. After a change, its new integrity is:

```sh
openssl dgst -sha384 -binary alice-mockup.js | openssl base64 -A
```

(put `sha384-` in front). Then follow "Shipping a change" in the main README.

## Versions

- v1.9.0: adds `strategize`, the strategic paths for the client. In `execute` the opposing submission now has the English file name the other mockups use. `understand` looks the same. Integrity `sha384-YDeZyGrHQMTlCoicHcWI57tFZAsTBcu8U715tTjMn3u/miViXg3edCZkqPC/7SBN`.
- v1.8.0: adds `execute`, the Document Generator's Rewrite screen with the drafted rebuttal letter and its options. `understand` looks the same. Integrity `sha384-rxueAuu8V1G5WJ0l/+LZ6Dj3yYkl3rAkWGQ+CcnWRWCwu+GrG6IevVHg34IFRVd6`.
- v1.7.0: first version. `understand`: the map with the three parties, and the panel with Overview, Facts, Actors, Relations, Procedure, Positions and Open items. Integrity `sha384-TgUvOEql4NRJfiXCVRIkGH68+6JjUH4pCOJyFF94f3icuEmCeRMcx6XomKkYmlKf`.
