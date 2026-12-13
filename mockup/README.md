# Mockup

The app mockups: coded copies of the Alice app, so they stay sharp at any size and the tabs can be clicked. One file draws them all, and each element says which one it wants. For now there is one: `understand`, the factual analysis of the fictional Harry Logistics case, in English.

## On the website

The loader loads `alice-mockup.js` on pages with an element that has `data-alice-mockup`. The still image goes inside that element and stays until the code has drawn the mockup over it:

```html
<div data-alice-mockup="understand" data-nosnippet>
  <img src="(the still)" alt="(what it shows)">
</div>
```

- `data-alice-mockup`: which mockup to draw.
- `data-nosnippet`: keeps the mockup's text out of Google's snippets. Set it on the element in Webflow, so it is in the page from the start.
- Screen readers get one image (`role="img"`) with one short English label. An `aria-label` set on the element in Webflow (per language) replaces it.
- The element needs a size, for example an aspect ratio. Under 560 pixels wide it shows the app's tablet layout, with the case menu as a strip of icons.
- Tabs, the parties and lines on the map, and the rows under Actors and Relations can be clicked. Nothing moves by itself.
- It uses the site's Inter font and keeps its own styles apart from the site's (shadow DOM).

## Loader line

```js
{ on: '[data-alice-mockup]', file: 'v1.7.0/mockup/alice-mockup.js',
  integrity: 'sha384-TgUvOEql4NRJfiXCVRIkGH68+6JjUH4pCOJyFF94f3icuEmCeRMcx6XomKkYmlKf',
  data: {} }
```

## Changing it

The file isn't minified, so it can be edited as it is. After a change, its new integrity is:

```sh
openssl dgst -sha384 -binary alice-mockup.js | openssl base64 -A
```

(put `sha384-` in front). Then follow "Shipping a change" in the main README.

## Versions

- v1.7.0: first version. Understand: the map with the three parties, and the panel with Overview, Facts, Actors, Relations, Procedure, Positions and Open items. Integrity `sha384-TgUvOEql4NRJfiXCVRIkGH68+6JjUH4pCOJyFF94f3icuEmCeRMcx6XomKkYmlKf`.
