/*! Alice website: app mockups v1.12.1. github.com/alicelegaltech/alice-website-assets
    Draws a coded copy of the Alice app inside every element with data-alice-mockup, so it stays sharp at any
    size. The case is fictional (Harry Logistics) and the text is English.
    The whole app (rail, case menu and a page), for wide frames:
      "understand"  the factual analysis: the map of the parties, with tabs for the facts, actors, relations…
      "strategize"  the Strategy page (the app has no strategy screen yet: this page is made from its own parts)
      "execute"     the Rewrite screen of a letter Alice drafted in the Document Generator
    One page of the app, without the rail and the case menu, drawn narrower so the text stays larger:
      "facts"      the factual analysis scrolled to its tabs, on Facts
      "legal"      the legal analysis, on Claims
      "map"        the case map on the whole page, with the tabs at the bottom (the app's full view of the map)
      "ask"        Ask Alice: a question and the answer with its sources (plays once, when first shown)
      "strategy"   the Strategy page on its own
      "argument"   an argument with its draft, reasoning and counter-argument
      "rewrite"    the Rewrite screen of the drafted letter
      "templates"  the Document Generator with the firm's own template folders
    Options on the element: data-alice-tab="…" picks the tab it starts on, and switches it when changed
    (strategy: paths, strengthen, next; legal: assessment, claims, questions, or criteria for the legal
    questions scrolled to the criteria of the chosen question; understand and facts: overview, facts, actors,
    relations, procedure, positions, open); data-alice-app draws any one-page view inside the whole app;
    data-alice-explore lets the visitor scroll inside the drawing after clicking it, until the pointer leaves or
    they tap elsewhere; the event "alice-mockup:play" on the element replays the Ask Alice answer.
    Light and dark: the drawing follows the page. It is dark while the page's <html> element has
    data-theme="dark", and light otherwise; data-alice-theme="dark" or "light" on the element fixes it for that
    drawing. The dark drawing uses the colours of the app's own dark mode.
    On the map a click on a party or a relation puts it in focus, as in the app: it stays, with the parties and
    lines it connects, the rest fades, and the counts in the tabs show what belongs to it. On the analysis page
    the panel also shows its details; on "map" the panel stays down. A second click, a click on the map or the
    × next to its name shows everyone again.
    In a small element the whole app shows the app's tablet layout, with the case menu as a strip of icons.
    When the panel's tabs don't all fit next to the selector, the row shows the tabs that fit completely.
    Anything inside the element (the still image) stays as the fallback until the drawing is made, which
    happens when the element comes near the screen.
    The drawing is hidden from screen readers and search snippets: the element gets role="img" and one short
    label, and should carry data-nosnippet in the page. Icons: Lucide (ISC licence). */
(function () {
  'use strict';
  if (!window.ShadowRoot || !Element.prototype.attachShadow) return;
  var hosts = [].slice.call(document.querySelectorAll('[data-alice-mockup]'));
  if (!hosts.length) return;

  var W = 1440, WS = 1000;              /* the whole app is drawn at this width (WS in a small element), then scaled */
  var FW = 856, FX = 1104, FN = 600;    /* one page: at least the app's tablet width, at most its desktop width;
                                           FN in an element narrower than 560 pixels */
  var RAIL = 80, MENU = 256, STRIP = 64, TOP = 48;
  var NW = 224, NH = 58;                /* a node on the case map at 100% */
  var FULL = { understand: 1, strategize: 1, execute: 1 };
  var FOCUS = { facts: 1, legal: 1, map: 1, ask: 1, strategy: 1, argument: 1, rewrite: 1, templates: 1 };
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- icons ---------- */
  var ICONS = {"arrow-left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","arrow-right":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","arrow-up":"<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>","book-open-check":"<path d=\"M12 21V7\"/><path d=\"m16 12 2 2 4-4\"/><path d=\"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3\"/>","arrow-up-right":"<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","bookmark":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>","briefcase":"<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","calendar-clock":"<path d=\"M16 14v2.2l1.6 1\"/><path d=\"M16 2v3\"/><path d=\"M21 7.338V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h2.338\"/><path d=\"M3 9h5.859\"/><path d=\"M8 2v3\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/>","chart-network":"<path d=\"m13.11 7.664 1.78 2.672\"/><path d=\"m14.162 12.788-3.324 1.424\"/><path d=\"m20 4-6.06 1.515\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><circle cx=\"12\" cy=\"6\" r=\"2\"/><circle cx=\"16\" cy=\"12\" r=\"2\"/><circle cx=\"9\" cy=\"15\" r=\"2\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","chevron-down":"<path d=\"m6 9 6 6 6-6\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","chevron-up":"<path d=\"m18 15-6-6-6 6\"/>","chevrons-up":"<path d=\"m17 11-5-5-5 5\"/><path d=\"m17 18-5-5-5 5\"/>","chevrons-up-down":"<path d=\"m7 15 5 5 5-5\"/><path d=\"m7 9 5-5 5 5\"/>","circle-question-mark":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","crosshair":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M22 12h-4\"/><path d=\"M6 12H2\"/><path d=\"M12 6V2\"/><path d=\"M12 22v-4\"/>","download":"<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>","ellipsis":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/>","file-plus-corner":"<path d=\"M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M14 19h6\"/><path d=\"M17 16v6\"/>","file-question-mark":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M12 17h.01\"/><path d=\"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3\"/>","file-search":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><circle cx=\"11.5\" cy=\"14.5\" r=\"2.5\"/><path d=\"M13.3 16.3 15 18\"/>","file-text":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","files":"<path d=\"M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"/><path d=\"M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z\"/><path d=\"M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1\"/>","flag":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>","folder":"<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/>","folder-open":"<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\"/>","gallery-horizontal-end":"<path d=\"M2 7v10\"/><path d=\"M6 5v14\"/><rect width=\"12\" height=\"18\" x=\"10\" y=\"3\" rx=\"2\"/>","gavel":"<path d=\"m14 13-8.381 8.38a1 1 0 0 1-3.001-3l8.384-8.381\"/><path d=\"m16 16 6-6\"/><path d=\"m21.5 10.5-8-8\"/><path d=\"m8 8 6-6\"/><path d=\"m8.5 7.5 8 8\"/>","git-branch":"<path d=\"M15 6a9 9 0 0 0-9 9V3\"/><circle cx=\"18\" cy=\"6\" r=\"3\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/>","handshake":"<path d=\"m11 17 2 2a1 1 0 1 0 3-3\"/><path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\"/><path d=\"m21 3 1 11h-2\"/><path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\"/><path d=\"M3 4h8\"/>","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","landmark":"<path d=\"M10 18v-7\"/><path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/>","layout-grid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","layout-template":"<rect width=\"18\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"9\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/><rect width=\"5\" height=\"7\" x=\"16\" y=\"14\" rx=\"1\"/>","library":"<path d=\"m16 6 4 14\"/><path d=\"M12 6v14\"/><path d=\"M8 8v12\"/><path d=\"M4 4v16\"/>","lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","link-2":"<path d=\"M9 17H7A5 5 0 0 1 7 7h2\"/><path d=\"M15 7h2a5 5 0 1 1 0 10h-2\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","list-checks":"<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>","list-filter":"<path d=\"M3 6h18\"/><path d=\"M7 12h10\"/><path d=\"M10 18h4\"/>","loader-circle":"<path d=\"M21 12a9 9 0 1 1-6.219-8.56\"/>","lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>","mail":"<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>","maximize-2":"<path d=\"M15 3h6v6\"/><path d=\"m21 3-7 7\"/><path d=\"m3 21 7-7\"/><path d=\"M9 21H3v-6\"/>","menu":"<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>","message-square":"<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\"/>","messages-square":"<path d=\"M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z\"/><path d=\"M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1\"/>","panel-left-close":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m16 15-3-3 3-3\"/>","panel-left-open":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m14 9 3 3-3 3\"/>","pen-line":"<path d=\"M13 21h8\"/><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","radar":"<path d=\"M19.07 4.93A10 10 0 0 0 6.99 3.34\"/><path d=\"M4 6h.01\"/><path d=\"M2.29 9.62A10 10 0 1 0 21.31 8.35\"/><path d=\"M16.24 7.76A6 6 0 1 0 8.23 16.67\"/><path d=\"M12 18h.01\"/><path d=\"M17.99 11.66A6 6 0 0 1 15.77 16.67\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"m13.41 10.59 5.66-5.66\"/>","refresh-cw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","reply":"<path d=\"M20 18v-2a4 4 0 0 0-4-4H4\"/><path d=\"m9 17-5-5 5-5\"/>","route":"<path d=\"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>","scale":"<path d=\"M12 3v18\"/><path d=\"m19 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1\"/><path d=\"m5 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M7 21h10\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","square-pen":"<path d=\"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7\"/><path d=\"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z\"/>","target":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","trash-2":"<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>","trending-up":"<path d=\"M16 7h6v6\"/><path d=\"m22 7-8.5 8.5-5-5L2 17\"/>","triangle-alert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>","wand-sparkles":"<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\"/><path d=\"m14 7 3 3\"/><path d=\"M5 6v4\"/><path d=\"M19 14v4\"/><path d=\"M10 2v2\"/><path d=\"M7 8H3\"/><path d=\"M21 16h-4\"/><path d=\"M11 3H9\"/>","waypoints":"<path d=\"m10.586 5.414-5.172 5.172\"/><path d=\"m18.586 13.414-5.172 5.172\"/><path d=\"M6 12h12\"/><circle cx=\"12\" cy=\"20\" r=\"2\"/><circle cx=\"12\" cy=\"4\" r=\"2\"/><circle cx=\"20\" cy=\"12\" r=\"2\"/><circle cx=\"4\" cy=\"12\" r=\"2\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","zoom-in":"<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"11\" x2=\"11\" y1=\"8\" y2=\"14\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>","zoom-out":"<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>"};
  function ic(name, size, extra) {
    return '<svg class="ic' + (extra ? ' ' + extra : '') + '" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"' +
      ' stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }
  var LOGO = '<svg viewBox="0 0 26.6 20" fill="none" aria-hidden="true"><path d="M16.1946 0H11.2368C10.0717 0 9.32314 1.23564 9.8614 2.26788L18.6645 19.1656C18.9316 19.679 19.4615 20 20.0399 20H24.9977C26.1628 20 26.9114 18.7644 26.3731 17.7321L17.57 0.834371C17.3029 0.321018 16.773 0 16.1946 0Z" fill="currentColor"/><path d="M3.0253 14.0732C2.44553 14.0732 1.91557 14.3956 1.64852 14.9104L1.50876 15.1788L0.177642 17.7331C-0.360617 18.7654 0.389349 20.001 1.55304 20.001H6.51084C7.08922 20.001 7.61918 19.68 7.88624 19.1666L9.58127 15.9136C9.8165 15.4639 10.2814 15.1816 10.7892 15.1816H21.307C21.7221 15.1816 21.9891 14.7402 21.7982 14.3721C21.7027 14.1895 21.5131 14.0746 21.307 14.0746H3.0253V14.0732Z" fill="url(#alg)"/><defs><linearGradient id="alg" x1="8" y1="17.04" x2="16.5" y2="17.04" gradientUnits="userSpaceOnUse"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs></svg>';

  function logo(id) { return LOGO.replace(/alg/g, 'alg-' + id); } /* each copy needs its own fade */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* [[n]] in a text marks a citation, **x** a phrase the app sets in bold */
  function rich(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[\[([^\]]+)\]\]/g, '<span class="cite rc">[$1]</span>');
  }

  /* ---------- the case (fictional) ---------- */
  var ADA = 'ADA Concept & Support N.V.', HL = 'Harry Logistics Nederland B.V.', SUP = 'ADA’s Chinese supplier';
  var ANOUK = 'Anouk Visser', BAS = 'Bas Mulder', SOFIE = 'Sofie Claes', HANNE = 'Hanne Ada';
  var COL = { agreed: 'var(--am-agreed)', uncertain: 'var(--am-uncertain)', disputed: 'var(--am-disputed)', client: 'var(--am-ok)', opp: '#EF4444',
    other: 'var(--am-mfg)', contract: '#8A8F4F', otherRel: 'var(--am-rel-other)', pre: 'var(--am-pre)', proc: '#4F8F79',
    resolved: 'var(--am-agreed)', unavailable: 'var(--am-border)' };

  var CASE = {
    label: 'The Alice app: the factual analysis of a case, with the parties and their relations on a map and tabs for the facts, actors, relations, procedure, positions and open items.',
    tabs: [
      { id: 'overview', name: 'Overview' }, { id: 'facts', name: 'Facts', n: 105 },
      { id: 'actors', name: 'Actors', n: 32 }, { id: 'relations', name: 'Relations', n: 14 },
      { id: 'procedure', name: 'Procedure', n: 8 }, { id: 'positions', name: 'Positions', n: 10 },
      { id: 'open', name: 'Open items', n: 19 }
    ],
    /* the map, as the app now draws it for this case: the parties, and the people who act for them */
    nodes: {
      anouk: { x: 210, y: 0, name: ANOUK, role: 'Logistics manager', kind: 'other' },
      bas: { x: 630, y: 0, name: BAS, role: 'Logistics representative', kind: 'other' },
      harry: { x: 420, y: 160, name: HL, role: 'Opponent · Logistics provider', kind: 'opp' },
      sofie: { x: 0, y: 320, name: SOFIE, role: 'Coordinator', kind: 'other' },
      ada: { x: 420, y: 320, name: ADA, role: 'Client · Customer', kind: 'client' },
      hanne: { x: 840, y: 320, name: HANNE, role: 'Representative', kind: 'other' },
      sup: { x: 420, y: 480, name: SUP, role: 'Supplier', kind: 'other' }
    },
    edges: [
      { id: 'rep1', from: 'anouk', to: 'harry', dash: true, label: 'Representation' },
      { id: 'rep2', from: 'bas', to: 'harry', dash: true, label: 'Representation' },
      { id: 'rail', from: 'harry', to: 'ada', dash: false, label: 'Rail transport' },
      { id: 'coord', from: 'sofie', to: 'ada', dash: true, label: 'Project coordination' },
      { id: 'rep3', from: 'ada', to: 'hanne', dash: true, label: 'Representation' },
      { id: 'supply', from: 'ada', to: 'sup', dash: true, label: 'Supply relationship' }
    ],
    summary: {
      paras: [
        ['ADA Concept & Support N.V. engaged Harry Logistics Nederland B.V. for the rail transport of motors from China to Belgium. ADA’s Chinese supplier warned of possible problems with transit through Russia. ADA asked Harry Logistics for clarity about additional Russian controls; according to ADA, the answer only came after the train had left. The containers were then held for inspection and returning them to China came up. Harry Logistics states that under Russian rules the cargo was classified as dual-use goods.', '1, 5'],
        ['The parties disagree about who bears the risk and the costs of the delay. ADA accuses Harry Logistics of warning it insufficiently or too late and claims compensation for delay damage and the cost of replacement air freight. Harry Logistics states that it pointed out the risk, that ADA had to decide whether to accept it, and that ADA must bear the extra container costs. The parties also dispute which contractual terms apply: Harry Logistics relies on an earlier quotation that limits its responsibility, while ADA regards the order confirmation as the only contractual document.', '1, 6']
      ],
      cols: [
        ['Subject', 'The allocation of risk, damage and extra costs after rail shipments of ADA’s motors got stuck in transit through Russia.'],
        ['Trigger', 'After warnings about Russian controls, the containers carried for ADA were held for inspection and returning them to China came up.'],
        ['Current situation', 'According to the status updates provided, the handling and return of the containers were delayed. ADA and Harry Logistics hold each other liable for the financial consequences; their claims have not been settled in the context provided.']
      ]
    },
    glance: [
      { name: 'Relevant facts', icon: 'calendar-clock', tint: 'blue', n: 105,
        parts: [['Agreed', 78, COL.agreed], ['Uncertain', 21, COL.uncertain], ['Disputed', 6, COL.disputed]] },
      { name: 'Actors', icon: 'users', tint: 'grey', n: 32,
        parts: [['Client side', 1, COL.client], ['Opposing side', 1, COL.opp], ['Other', 30, COL.other]] },
      { name: 'Relations', icon: 'waypoints', tint: 'olive', n: 14,
        parts: [['Contractual', 2, COL.contract], ['Other relation', 12, COL.otherRel]] },
      { name: 'Procedure', icon: 'landmark', tint: 'green', n: 8,
        parts: [['Pre-procedural', 8, COL.pre], ['Procedural', 0, COL.proc]] },
      { name: 'Positions', icon: 'flag', tint: 'blue', n: 10,
        parts: [['Agreed', 4, COL.agreed], ['Uncertain', 3, COL.uncertain], ['Disputed', 3, COL.disputed]] },
      { name: 'Open items', icon: 'file-question-mark', tint: 'red', n: 19,
        parts: [['Open', 19, COL.uncertain], ['Resolved', 0, COL.resolved], ['Unavailable', 0, COL.unavailable]] }
    ],
    /* facts per month, May 2023 to May 2025: [agreed, uncertain, disputed] */
    factMonths: { start: [2023, 4], count: 25, data: { 0: [6, 1, 0], 1: [2, 0, 0], 5: [1, 0, 0], 11: [2, 0, 0], 15: [1, 1, 0],
      16: [3, 0, 0], 17: [16, 6, 2], 18: [9, 3, 1], 19: [8, 2, 0], 20: [6, 2, 1], 21: [9, 3, 1], 22: [6, 2, 1], 23: [3, 1, 0], 24: [6, 0, 0] },
      ticks: { 2: 'Jul 2023', 8: 'Jan 2024', 14: 'Jul', 20: 'Jan 2025' } },
    facts: [
      ['May 2023', [
        ['29 May 2023', 'agreed', 'Harry Logistics issued a quotation for rail transport of a shipment to Kortrijk, for a total of €2,711.70 and with an indicative transit time of 20 days. According to the quotation, Harry Logistics accepted no responsibility for train delays.'],
        ['29 May 2023', 'agreed', 'According to the quotation, the work was subject to the Dutch Forwarding Conditions of FENEX, Dutch law and a choice of forum for the court in Amsterdam or Rotterdam. The quotation also stated a limitation of Harry Logistics’ liability for rail freight services and that transport insurance was not included.']
      ]],
      ['October 2024', [
        ['14 Oct 2024', 'agreed', 'ADA placed a new booking for super-express rail transport. According to Sofie Claes, the goods were ready at the manufacturer in Ningbo.'],
        ['14 Oct 2024', 'agreed', 'Bas Mulder confirmed the new order on behalf of Harry Logistics and wrote that Harry Logistics was relying on the previous quotation.'],
        ['15 Oct 2024', 'uncertain', 'According to Hanne Ada, the Russian authorities reported that certain goods, including the electric motors ADA had bought, could be blocked during rail transport to Belgium.'],
        ['15 Oct 2024', 'uncertain', 'According to ADA, its supplier contacted Harry Logistics in China about the risk, and Harry Logistics replied that the Russian notice would not affect the goods.'],
        ['25 Oct 2024', 'agreed', 'Sofie Claes asked Anouk Visser to check whether the report about additional Russian controls on rail shipments was correct, and pointed out that products of the manufacturer in Ningbo were on the watchlist.'],
        ['29 Oct 2024', 'agreed', 'Anouk Visser replied that the measure had taken effect on 20 October and that the customer had to decide whether to accept the risk of inspection or seizure.'],
        ['29 Oct 2024', 'uncertain', 'According to ADA, the train had already left at 00:00 when Harry Logistics’ reply came.'],
        ['29 Oct 2024', 'disputed', 'Harry Logistics states that ADA chose to let the shipments leave despite the risk; ADA states that it had no answer before departure.'],
        ['30 Oct 2024', 'uncertain', 'According to Harry Logistics, the cargo was classified as dual-use goods under the Russian rules.']
      ]],
      ['November 2024', [
        ['12 Nov 2024', 'agreed', 'Harry Logistics reported that both containers were held at the border for inspection.']
      ]],
      ['December 2024', [
        ['9 Dec 2024', 'agreed', 'Harry Logistics wrote that returning the containers to China was being considered.']
      ]],
      ['February 2025', [
        ['3 Feb 2025', 'uncertain', 'According to ADA, it sent other motors to its end customer by air freight to make up for the delay.'],
        ['27 Feb 2025', 'agreed', 'Harry Logistics wrote that ADA would be held liable for all costs Harry Logistics incurs because of the situation with the containers.'],
        ['28 Feb 2025', 'agreed', 'ADA rejected those costs and held Harry Logistics liable for the delay damage and the cost of the air freight.']
      ]],
      ['March 2025', [
        ['14 Mar 2025', 'agreed', 'Harry Logistics sent ADA an invoice for the extra container costs.']
      ]],
      ['May 2025', [
        ['6 May 2025', 'agreed', 'Harry Logistics reported that both containers had been released and that the goods were on their way to Belgium.']
      ]]
    ],
    factFilters: [['Status', [['Disputed', 6, COL.disputed], ['Uncertain', 21, COL.uncertain], ['Agreed', 78, COL.agreed], ['No date', 4, 'var(--am-border)']]],
      ['Source document', [['FW Booking confirmation LCL rai…', 41], ['FW Eurasia rail - ADA shipments…', 29], ['FW_ Dossier_Ada_Harry_Logistic…', 18]]]],
    actors: {
      list: [
        ['ada', 'AC', ADA, 'principal', 'client'], ['harry', 'HL', HL, 'logistics provider', 'opp'],
        ['sup', 'AS', SUP, 'supplier'], [null, 'LP', 'Lanxin Precision Motor Co., Ltd.', 'manufacturer'],
        [null, 'RC', 'Russian customs', 'customs authority'], [null, 'RA', 'Russian authorities', 'authorities'],
        [null, 'R', 'Russia', 'state']
      ],
      /* the people who act for the parties: the app lists them with the other actors */
      people: [
        ['anouk', 'AV', ANOUK, 'logistics manager'], ['bas', 'BM', BAS, 'logistics representative'],
        ['sofie', 'SC', SOFIE, 'coordinator'], ['hanne', 'HA', HANNE, 'representative']
      ],
      detail: {
        ada: { ini: 'AC', name: ADA, badge: ['Client', 'client'], edges: ['rail', 'coord', 'rep3', 'supply'],
          sub: 'principal · also ADA, ADA Concept & Support NV, ADA concept & support NV, ADA Concept & Support',
          text: 'Principal of the shipments from China under discussion and customer of Harry Logistics; claims damage and costs because of the delayed shipments.' },
        harry: { ini: 'HL', name: HL, badge: ['Opponent', 'opp'], edges: ['rep1', 'rep2', 'rail'],
          sub: 'logistics provider · also Harry Logistics, HARRY LOGISTICS',
          text: 'Logistics service provider that issued a transport quotation, handles ADA’s shipments and raises costs with ADA.' },
        sup: { ini: 'AS', name: SUP, badge: null, edges: ['supply'],
          sub: 'supplier · also Chinese supplier, ADA’s supplier in China',
          text: 'Supplier of the electric motors in China. Warned ADA about possible problems with rail transport through Russia and, according to the correspondence, contacted Harry Logistics in China about it.' },
        anouk: { ini: 'AV', name: ANOUK, badge: null, edges: ['rep1'], sub: 'logistics manager · also A. Visser',
          text: 'Logistics manager at Harry Logistics. Answered ADA’s question about the Russian controls on 29 October 2024 and wrote that the customer had to decide whether to accept the risk.' },
        bas: { ini: 'BM', name: BAS, badge: null, edges: ['rep2'], sub: 'logistics representative · also B. Mulder',
          text: 'Represents Harry Logistics in the booking. Confirmed ADA’s new order of 14 October 2024 and wrote that Harry Logistics relied on the earlier quotation.' },
        sofie: { ini: 'SC', name: SOFIE, badge: null, edges: ['coord'], sub: 'coordinator · also S. Claes',
          text: 'Coordinates the shipments for ADA. Placed the booking of 14 October 2024 and asked Harry Logistics on 25 October 2024 to check the report about additional Russian controls.' },
        hanne: { ini: 'HA', name: HANNE, badge: null, edges: ['rep3'], sub: 'representative · also H. Ada',
          text: 'Represents ADA in the correspondence. Passed on the report that the Russian authorities could block certain goods, including the electric motors, in rail transit.' }
      }
    },
    relations: {
      parties: ['rail', 'supply'],
      people: ['rep1', 'rep2', 'coord', 'rep3'],
      detail: {
        rail: { a: 'ada', aRole: 'principal and party claiming damage', b: 'harry', bRole: 'logistics service provider and party claiming costs',
          label: 'Rail transport', type: 'Contractual', cite: [1, 2, 3],
          src: ['FW_ Dossier_Ada_Harry_Logistic…', 'FW Booking confirmation LCL rai…', 'FW Eurasia rail - ADA shipments…'],
          text: 'ADA engaged Harry Logistics to transport motors from China to Belgium by rail. The booking and the order confirmation referred to an earlier quotation. ADA disputes which contractual documents and terms apply and wants to recover the damage caused by the delayed shipments; Harry Logistics in turn raises costs relating to the containers.' },
        supply: { a: 'sup', aRole: 'supplier of the electric motors', b: 'ada', bRole: 'buyer of the motors',
          label: 'Supply relationship', type: 'Other relation', cite: [1], src: ['FW_ Dossier_Ada_Harry_Logistic…'],
          text: 'The Chinese supplier sold the electric motors to ADA and had them ready for transport in Ningbo. It warned ADA about possible problems with rail transport through Russia.' },
        rep1: { a: 'anouk', aRole: 'logistics manager', b: 'harry', bRole: 'employer',
          label: 'Representation', type: 'Other relation', cite: [1], src: ['FW Eurasia rail - ADA shipments…'],
          text: 'Anouk Visser acts for Harry Logistics in the correspondence about the Russian controls. Her answer of 29 October 2024 is central to the question of when Harry Logistics warned ADA.' },
        rep2: { a: 'bas', aRole: 'logistics representative', b: 'harry', bRole: 'employer',
          label: 'Representation', type: 'Other relation', cite: [1], src: ['FW Booking confirmation LCL rai…'],
          text: 'Bas Mulder confirmed ADA’s order on behalf of Harry Logistics and referred to the earlier quotation. His confirmation matters for which terms apply to the booking.' },
        coord: { a: 'sofie', aRole: 'coordinator of the shipments', b: 'ada', bRole: 'principal',
          label: 'Project coordination', type: 'Other relation', cite: [1, 2], src: ['FW Booking confirmation LCL rai…', 'FW Eurasia rail - ADA shipments…'],
          text: 'Sofie Claes coordinates the shipments for ADA: she placed the booking of 14 October 2024 and asked Harry Logistics to check the report about the Russian controls.' },
        rep3: { a: 'ada', aRole: 'represented company', b: 'hanne', bRole: 'representative',
          label: 'Representation', type: 'Other relation', cite: [1], src: ['FW Eurasia rail - ADA shipments…'],
          text: 'Hanne Ada represents ADA in the correspondence and passed on the report that the Russian authorities could block certain goods in rail transit.' }
      }
    },
    /* steps per month, October 2024 to May 2025 */
    stepMonths: { count: 8, data: { 0: 3, 1: 1, 3: 1, 4: 2, 7: 1 },
      ticks: { 0: 'Oct 2024', 1: 'Nov', 2: 'Dec', 3: 'Jan 2025', 4: 'Feb', 5: 'Mar', 6: 'Apr', 7: 'May' } },
    steps: [
      ['October 2024', [
        ['25 Oct 2024', 'On behalf of ADA, Sofie Claes asked Anouk Visser to check whether the report about additional Russian controls on rail shipments was correct, and pointed out that products of the manufacturer in Ningbo were on the watchlist.'],
        ['29 Oct 2024', 'After making enquiries in China, Anouk Visser replied that the measure had taken effect on 20 October. She explained the exceptions for, among others, dual-use goods and wrote that the customer had to decide on the risk of inspection or seizure.']
      ]]
    ],
    stepFilters: [['Stage', [['Pre-procedural', 8, COL.pre], ['Procedural', 0, COL.proc]]],
      ['Kind', [['Other step before proceedings', 8]]]],
    positions: [
      ['disputed', 'Contractual arrangements for the rail transport', 'Which quotation and terms applied to the new booking, including the indicative transit time, the exclusion of responsibility for train delays and the limitation of liability?'],
      ['uncertain', 'Costs and damage resulting from the transport problems', 'Which extra costs and damage do ADA and Harry Logistics say they suffered because of the delay and the situation with the containers, and which costs do they want to recover from each other?'],
      ['agreed', 'Warnings and communication about the risk of blocking', 'What did ADA and Harry Logistics know before departure about the risk of Russian controls or blocking, what did Harry Logistics communicate about it, and did its answer come before or after the train left?'],
      ['agreed', 'Inspection, blocking and delay of the containers', 'What happened to the containers during transport, how far were the problems linked to the nature or classification of the cargo, and how long were the containers held?']
    ],
    positionFilters: [['Status', [['Disputed', 3, COL.disputed], ['Uncertain', 3, COL.uncertain], ['Agreed', 4, COL.agreed]]],
      ['Importance', [['High', 4], ['Medium', 4], ['Low', 2]]]],
    open: [
      ['Russian notice and list of goods', 'The original Russian notice about the additional controls on goods in rail transit, with the accompanying list of goods and the date it took effect.'],
      ['Contact between the supplier and Harry Logistics', 'The messages or call record of the contact on 15 October 2024 between ADA’s Chinese supplier and Harry Logistics in China about the risk of blocking, including Harry Logistics’ reply.'],
      ['Booking and departure records', 'The booking, freight and departure records of the October shipments, linking the booking of 14 October 2024 to both shipments and their two containers.'],
      ['Inspection and customs documents', 'The inspection reports, customs findings and any formal decisions on the inspection, blocking or return of the cargo in both containers.'],
      ['Onward transport and delivery', 'The follow-up records of the return and onward transport of both containers, including proof of arrival, release, any reshipment and delivery of the goods.']
    ],
    openFilters: [['Status', [['Open', 19, COL.uncertain, true], ['Resolved', 0, COL.resolved], ['Unavailable', 0, COL.unavailable]]],
      ['Kind', [['Documents', 9], ['Questions', 10]]], ['Importance', []]],
    /* the counts in the tabs with one party or relation in focus: facts, procedure, positions, open items
       (the actors and relations are the ones it connects on the map) */
    focus: {
      harry: [62, 4, 7, 5], ada: [71, 6, 8, 7], sup: [12, 1, 3, 2], anouk: [11, 2, 3, 1], bas: [6, 1, 2, 1], sofie: [9, 2, 2, 1],
      hanne: [7, 1, 2, 1], rail: [44, 4, 6, 4], supply: [10, 0, 2, 2], rep1: [9, 2, 2, 1], rep2: [5, 1, 1, 0], coord: [8, 2, 2, 1], rep3: [6, 1, 1, 0]
    }
  };

  /* the size of the map at 100%, and where several lines meet one side of a party (the app spreads them a little) */
  var GW = 0, GH = 0, SLOT = {};
  (function () {
    var sides = {};
    Object.keys(CASE.nodes).forEach(function (k) { var n = CASE.nodes[k]; GW = Math.max(GW, n.x + NW); GH = Math.max(GH, n.y + NH); });
    CASE.edges.forEach(function (e) {
      var a = CASE.nodes[e.from], b = CASE.nodes[e.to];
      if (a.y === b.y) return;
      var u = a.y < b.y ? e.from : e.to, w = a.y < b.y ? e.to : e.from;
      (sides[u + ':b'] = sides[u + ':b'] || []).push({ e: e.id, x: CASE.nodes[w].x });
      (sides[w + ':t'] = sides[w + ':t'] || []).push({ e: e.id, x: CASE.nodes[u].x });
    });
    Object.keys(sides).forEach(function (k) {
      sides[k].sort(function (p, q) { return p.x - q.x; }).forEach(function (it, i, l) { SLOT[it.e + '@' + k] = (i - (l.length - 1) / 2) * 12; });
    });
  })();

  /* the letter Alice drafted for the case in the Document Generator (Execute), on its Rewrite screen.
     [[n]] marks where the app links a passage to its sources. */
  var LETTER = {
    label: 'The Alice app: a rebuttal letter that Alice drafted from the analysis of a case, with its sources, next to the options to rewrite it.',
    name: 'Rebuttal', type: 'Rebuttal Letter',
    head: ['[Place], [date]', ['To', 'Harry Logistics Nederland B.V.', '[Address]'], 'BY REGISTERED MAIL AND EMAIL', 'Dear Sir or Madam,'],
    body: [
      'I write on behalf of my client, ADA Concept & Support N.V., about the rail transport of electric motors from China to Belgium, and in reply to your email of 27 February 2025, in which you state that my client will be held liable for all costs Harry Logistics incurs because of the situation with the containers. [[1…3]]',
      'The facts are as follows. On 14 October 2024 my client booked super-express rail transport with you, and Mr Bas Mulder confirmed the order on your behalf. [[4]] [[5]] Before departure, my client’s Chinese supplier warned that transit through Russia could be blocked. [[6]] On 25 October 2024 my client asked you in writing to check whether the reported additional Russian controls were correct. [[7]] Your answer, that the measure had already taken effect on 20 October, only came after the train had left. [[8]] The containers were then held for inspection, and their return to China came up. [[9]]',
      'You take the position that Harry Logistics pointed out the risk, that it was up to my client to decide whether to accept it, and that the goods were classified as dual-use under Russian rules. [[10]] [[11]] My client disputes this. As a professional freight forwarder, Harry Logistics had to assess the risk it was asked about and inform its principal in time. An answer that arrives after departure leaves no decision to take.',
      'Nor can you rely on the limitations in your earlier quotation. [[12]] The new booking was confirmed with its own order confirmation, which my client regards as the only contractual document for this transport. [[13]]',
      'My client therefore rejects your claim for the container costs. It holds Harry Logistics liable for the damage caused by the late delivery, including the cost of the urgent air shipment of other motors it needed to supply its end customer. [[14]]',
      'My client remains open to discussing an amicable solution, provided that Harry Logistics acknowledges its responsibility in principle.',
      'This letter is sent under reservation of all rights and without any prejudicial admission.'
    ],
    end: ['Yours faithfully,', ['[Lawyer’s name]', 'Counsel for ADA Concept & Support N.V.']],
    sources: 5,
    /* the options on the right of the Rewrite screen */
    submission: 'FW Eurasia rail - ADA shipments in Russia Kazakhstan #G2507118#.msg (2).pdf',
    instructions: 'Firm but open to a settlement. Stress that Harry Logistics only flagged the new measure after departure.',
    parties: HL
  };


  /* the documents of the case, as the app names them in source chips (the chips cut long names short) */
  var DOCS = { russia: 'RE Russia decides to stop certa…', eurasia: 'FW Eurasia rail - ADA shipments…',
    dossier: 'FW_ Dossier_Ada_Harry_Logistic…', booking: 'FW Booking confirmation LCL rai…', offer: 'DBLI047225 - Import LCL _1-10-…' };

  /* Strategy (the app has no strategy screen yet; this page is made from its own parts): the paths for the client,
     what would strengthen the position, and the next steps as parallel tracks. Each argument names its document. */
  var STRAT = {
    label: 'The Alice app: the strategy for the client in a case, with the paths and their risks, what would strengthen the position and the next steps.',
    objective: 'Quick resolution',
    tabs: [{ id: 'paths', name: 'Paths', n: 3 }, { id: 'strengthen', name: 'Strengthen', n: 7 }, { id: 'next', name: 'Next steps', n: 6 }],
    paths: [
      { title: 'Hold Harry Logistics liable for the delay', tag: 'Strongest', risk: 'medium',
        text: 'Harry warned about the Russian controls too late. ADA claims the delay damage and the cost of the replacement air freight.',
        args: [['ADA asked Harry for clarity about the extra Russian controls before departure.', 'russia'],
          ['According to ADA, Harry’s answer only came after the train had left.', 'eurasia'],
          ['The delay forced ADA to send replacement motors by air freight.', 'dossier']],
        resp: [['ADA heard of the risk from its own supplier and still chose to ship by rail.', 'eurasia']] },
      { title: 'Contest the extra container costs', tag: 'Reinforcement', risk: 'medium',
        text: 'The quotation Harry relies on was overtaken by the order confirmation, so its limits may not apply.',
        args: [['ADA placed a new booking on 14 October 2024, confirmed with its own order confirmation.', 'booking'],
          ['The quotation dates from 29 May 2023, well before this booking.', 'offer']],
        resp: [['The order confirmation refers to the earlier quotation, so its terms still apply.', 'booking']] },
      { title: 'Negotiated settlement', tag: 'Commercial', risk: 'low',
        text: 'Share the extra costs of the delay against a discharge, and avoid proceedings over Harry’s role.',
        args: [['Both sides claim costs from each other, and neither claim has been settled yet.', 'eurasia']],
        resp: [['Harry has already said it holds ADA liable for all container costs.', 'eurasia']] }
    ],
    strengthen: [
      ['Evidence to obtain', 'file-search', 'var(--am-agreed)', [
        ['Departure record of the October train', 'Shows that the train left before Harry Logistics’ reply of 29 October 2024.'],
        ['Reply from Harry Logistics’ team in China', 'The message in which the team in China told the supplier that the notice would not affect the goods.'],
        ['Invoices for the replacement air freight', 'Needed to prove the amount of the damage.']]],
      ['Weaknesses to address', 'triangle-alert', 'var(--am-bad)', [
        ['The limitation in the quotation', 'Harry Logistics relies on the quotation of 29 May 2023. Show that the order confirmation replaced it.'],
        ['ADA heard of the risk from its supplier', 'Harry Logistics may argue that ADA accepted the risk. Show that ADA asked for a check before departure.']]],
      ['Actions', 'list-checks', 'var(--am-ok)', [
        ['Send Harry Logistics a notice of liability', 'Puts the claim on record before the container costs are settled.'],
        ['Ask the supplier for a written statement', 'Confirms what Harry Logistics’ team in China said on 15 October 2024.']]]
    ],
    strengthenFilters: [['Kind', [['Evidence', 3, 'var(--am-agreed)'], ['Weaknesses', 2, 'var(--am-bad)'], ['Actions', 2, 'var(--am-ok)']]],
      ['Path', [['Path 01', 5], ['Path 02', 1], ['Path 03', 1]]]],
    next: [
      { title: 'Negotiate a settlement', icon: 'handshake', weeks: 'Weeks 1–4', steps: [
        ['Week 1', 'Send the rebuttal letter to Harry Logistics', ['reply', 'Rebuttal Letter']],
        ['Week 2', 'Propose a meeting about the container costs'],
        ['Week 4', 'Draft the settlement agreement', ['handshake', 'Settlement agreement']]] },
      { title: 'Prepare proceedings', icon: 'gavel', weeks: 'Weeks 2–8', steps: [
        ['Week 2', 'Collect the departure and inspection records'],
        ['Week 5', 'Send a notice of default', ['mail', 'Notice of default']],
        ['Week 8', 'Draft the writ of summons', ['file-text', 'Writ of summons']]] }
    ]
  };

  /* the legal analysis of the case: the claims by and against the client, the legal questions, the assessment.
     A claim lists its underlying legal questions; a legal question has its conclusion, the legal framework (with
     why each source matters and how Alice applies it), the criteria with their status, and the reasoning. */
  var LEGAL = {
    label: 'The Alice app: the legal analysis of a case, with the claims by and against the client, the legal questions with their criteria and reasoning, and the assessment.',
    matter: 'Dispute over the delayed rail shipments',
    tabs: [{ id: 'assessment', name: 'Assessment' }, { id: 'claims', name: 'Claims', n: 3 }, { id: 'questions', name: 'Legal questions', n: 6 }],
    arises: 'Forwarding contract of 14 October 2024',
    claims: [
      { id: 'delay', by: true, done: true, title: 'Compensation for the delay damage', from: ADA, to: HL,
        text: 'ADA claims compensation from Harry Logistics for the damage caused by the late delivery of the motors, which it attributes to a late warning about the Russian controls.',
        assess: ['The claim has a basis, but its outcome turns on two points that are still open: which terms apply to the booking, and what Harry Logistics knew about the Russian controls before the train left. [[1]] [[2]]',
          'If the Dutch Forwarding Conditions apply, their limitation of liability reduces what ADA can recover, even if the warning came too late. [[3]]'],
        findings: [['Duty of care of the freight forwarder', 'A freight forwarder must look after its principal’s interests with the care of a good forwarder. A warning that only reaches the principal after departure leaves it no choice to make. [[4]]'],
          ['Terms of the booking', 'The order confirmation refers to the quotation of 29 May 2023, which declares the Dutch Forwarding Conditions applicable. ADA regards the order confirmation as the only contractual document. [[5]] [[6]]']],
        supports: ['For ADA: it asked Harry Logistics to check the risk before the train left, and the answer only came after departure. [[4]]',
          'Against ADA: the quotation excluded responsibility for train delays, and the forwarding conditions may limit what it can recover. [[3]] [[5]]'],
        change: ['Proof of when the supplier’s warning reached Harry Logistics in China could move the assessment either way. [[2]]',
          'If the order confirmation turns out to be the only contractual document, the limitation in the quotation falls away. [[6]]'],
        qs: ['law', 'terms', 'time', 'limit'] },
      { id: 'air', by: true, done: false, title: 'Cost of the replacement air freight', from: ADA, to: HL,
        text: 'ADA claims the cost of the urgent air shipment of other motors that it needed to supply its end customer.',
        assess: ['This claim follows the claim for the delay damage. It also needs proof that the air shipment was necessary because of the delay, and of what it cost; the invoices are not in the file yet. [[1]]'],
        findings: [['Causation and damage', 'ADA must show that the air shipment followed from the delay and that its cost was reasonable. [[2]]']],
        supports: ['For ADA: the air shipment kept its end customer supplied and may count as a reasonable cost of limiting the damage. [[2]]',
          'Against ADA: the invoices are not in the file yet, and Harry Logistics may argue that the cost would have arisen anyway. [[1]]'],
        change: ['The invoices of the air shipment and ADA’s correspondence with its end customer. [[1]]'],
        qs: ['airq', 'time', 'limit'] },
      { id: 'containers', by: false, done: true, title: 'Payment of the extra container costs', from: HL, to: ADA,
        text: 'Harry Logistics claims the extra costs of the containers from ADA, including the costs of their inspection and return.',
        assess: ['Harry Logistics relies on its position that ADA chose to accept the risk of shipping by rail. If its warning only came after departure, that position is weak. [[1]] [[2]]'],
        findings: [['Who bears the transport risk', 'Under the quotation, Harry Logistics accepted no responsibility for train delays. Whether that exclusion also covers costs caused by a late warning is disputed. [[3]]']],
        supports: ['For Harry Logistics: the forwarding conditions let a forwarder charge costs it incurs on its principal’s behalf. [[3]]',
          'Against Harry Logistics: if its warning came too late, ADA had no chance to decide on the risk before the costs arose. [[1]] [[2]]'],
        change: ['The inspection and return records, showing which costs were caused by the controls and which by the return to China. [[4]]'],
        qs: ['costs', 'terms'] }
    ],
    groups: ['Applicable legal framework', 'Merits', 'Defences and exceptions', 'Legal consequences'],
    /* crit: [status, kind, criterion, label, the rule, how it applies to the facts, tags]; status: me = met,
       established; ml = met, likely; nl = not met, likely; op = open; na = not applicable */
    questions: [
      { id: 'law', group: 0, title: 'Which law governs the forwarding contract between ADA and Harry Logistics?',
        conclusion: 'Dutch law, if the terms of the quotation apply to the booking: the quotation chooses Dutch law, and the order confirmation contains no choice of law of its own. [[1]]',
        text: 'The answer decides which rules apply to the duty to warn and to the limitation of liability. [[2]]',
        frame: [['Rome I Regulation', 'Sets which law governs a contract between parties in different countries, starting from the law the parties chose.',
            'ADA and Harry Logistics are established in different countries, so the law that governs their contract has to be determined first.'],
          ['Rome I Regulation, Article 4', 'Without a choice, a contract for services is governed by the law of the country where the service provider has its habitual residence.',
            'If the choice in the quotation does not cover the booking, this rule decides which law applies instead.']],
        how: [['Alice treats the quotation’s choice of Dutch law as the starting point, because a choice made by the parties takes priority over the rules that apply without one. [[1]]', 'This applies if the quotation’s terms are part of the booking of 14 October 2024.'],
          ['Without a valid choice, Alice applies the rule for contracts for services: Harry Logistics, the forwarder, is established in the Netherlands. [[2]]', 'This applies if the forwarding contract is not treated as a contract for the carriage of goods.']],
        crit: [['me', '', 'The quotation of 29 May 2023 contains a choice of Dutch law.', 'Condition', 'A choice of law must be made expressly or be clearly demonstrated by the terms of the contract or the circumstances of the case. [[1]]', 'The quotation states that the work is subject to Dutch law and the Dutch Forwarding Conditions. [[3]]', ''],
          ['ml', '', 'The choice in the quotation also covers the booking of 14 October 2024.', 'Element', 'The choice only applies to the booking if the quotation’s terms became part of that contract. [[1]]', 'The order confirmation refers to the quotation, which points to one contractual framework. ADA disputes that the quotation still applied. [[4]]', 'Depends on another criterion'],
          ['op', '', 'Without a valid choice, the forwarder has its habitual residence in the Netherlands.', 'Condition', 'For a contract for services, the law of the service provider’s habitual residence applies when no law was chosen. [[2]]', 'Harry Logistics Nederland B.V. is established in the Netherlands, but the file does not show from which office the booking was handled. [[5]]', 'Missing document']],
        reason: [['Starting point', ['ADA is established in Belgium and Harry Logistics in the Netherlands, so the forwarding contract has a cross-border element and the Rome I Regulation applies. [[1]]']],
          ['Legal test', ['A choice of law made by the parties takes priority. Without a valid choice, a contract for services is governed by the law of the service provider’s habitual residence. [[1]] [[2]]']],
          ['What is established', ['The quotation of 29 May 2023 chooses Dutch law. The order confirmation of 14 October 2024 refers to that quotation but contains no choice of its own. [[3]] [[4]]']],
          ['Did the choice of law carry over to the booking?', ['The reference in the order confirmation supports that the quotation’s terms, including the choice of law, also apply to the new booking. ADA’s position that the order confirmation is the only contractual document points the other way. [[4]]']],
          ['What could still change the answer', ['A record showing that ADA rejected the quotation’s terms when it booked. The rule for contracts for services would then apply, which most likely also leads to Dutch law. [[2]] [[5]]']]] },
      { id: 'terms', group: 0, title: 'Do the Dutch Forwarding Conditions apply to the booking of 14 October 2024?',
        conclusion: 'Probably, but this is not settled. The order confirmation refers to the earlier quotation, which declares the conditions applicable. ADA regards the order confirmation as the only contractual document. [[1]] [[2]]',
        text: 'The answer matters for every claim: the conditions limit Harry Logistics’ liability and contain their own rules on costs. [[3]]',
        frame: [['Dutch Civil Code, Book 6 (standard terms)', 'When standard terms bind the other party, and when they can be challenged.',
            'It decides whether the forwarding conditions, and their limitation of liability, bind ADA.'],
          ['Dutch Forwarding Conditions (FENEX)', 'The forwarding conditions the quotation refers to, including the limitation of the forwarder’s liability.',
            'Their limitation of liability and their rules on costs affect every claim in this matter.']],
        how: [['Alice checks whether the conditions were declared applicable and accepted, and then whether ADA can annul a clause because it was not given a reasonable opportunity to take note of the conditions or because the clause is unreasonably onerous. [[1]]', 'This applies if Dutch law governs the contract.']],
        crit: [['me', '', 'The quotation of 29 May 2023 declares the Dutch Forwarding Conditions applicable.', 'Condition', 'Standard terms bind the other party if they were declared applicable to the contract and accepted. [[1]]', 'The quotation states that all work is subject to the Dutch Forwarding Conditions of FENEX. [[3]]', ''],
          ['ml', '', 'The order confirmation for the booking of 14 October 2024 refers to the quotation.', 'Element', 'A reference in a later document can make earlier terms part of a new booking. [[1]]', 'Harry Logistics confirmed the order and wrote that it relied on the previous quotation. ADA regards the order confirmation as the only contractual document. [[4]] [[5]]', ''],
          ['op', '', 'ADA accepted the conditions for this booking, expressly or tacitly.', 'Condition', 'Acceptance can follow from the parties’ conduct, for example earlier bookings on the same terms. [[1]]', 'The file shows one earlier quotation, but not whether ADA booked on these terms before. [[6]]', 'Missing document'],
          ['nl', 'Exception', 'ADA was not given a reasonable opportunity to take note of the conditions.', 'Exception', 'A party can annul a clause in standard terms if it was not given a reasonable opportunity to take note of them, unless that protection does not apply to it as a larger company. [[2]]', 'The quotation names the conditions. Nothing in the file suggests that ADA asked for them and did not receive them. [[3]]', 'Insufficient evidence'],
          ['op', 'Exception', 'The limitation of liability is unreasonably onerous for ADA.', 'Exception', 'A clause in standard terms can be annulled if it is unreasonably onerous, taking into account the nature of the contract and how the terms came about. [[2]]', 'Limitations of this kind are common in forwarding, but whether relying on it is acceptable may depend on when Harry Logistics warned ADA. [[7]]', 'Depends on another criterion']],
        reason: [['Starting point', ['This analysis assumes Dutch law, as chosen in the quotation. The applicable law is examined in a separate question. [[1]]']],
          ['Legal test', ['Standard terms apply if they were declared applicable and accepted. Even then, the other party can annul a clause that is unreasonably onerous, or when it was not given a reasonable opportunity to take note of the terms. [[1]] [[2]]']],
          ['What is established', ['The quotation declares the Dutch Forwarding Conditions applicable. The order confirmation of 14 October 2024 refers to that quotation. [[3]] [[4]]']],
          ['Were the conditions part of the new booking?', ['The reference in the order confirmation is the strongest indication that they were. ADA’s position that the order confirmation stands on its own does not explain why it refers to the quotation. [[4]] [[5]]']],
          ['Can ADA set the limitation aside?', ['An annulment for lack of opportunity to take note of the conditions is unlikely on this file. Whether the limitation is unreasonably onerous is still open and depends on what Harry Logistics knew before departure. [[2]] [[7]]']],
          ['What could still change the answer', ['Earlier bookings on the same terms would strengthen the acceptance. Proof that ADA objected to the conditions when it booked would weaken it. [[6]]']]] },
      { id: 'time', group: 1, title: 'Did Harry Logistics warn ADA in time about the risk of Russian controls?',
        conclusion: 'On the documents so far, no. ADA asked for a check on 25 October 2024, and Harry Logistics answered on 29 October 2024, after the train had left. [[1]] [[2]]',
        text: 'The timing decides whether ADA could still accept the risk or change the transport before departure. [[3]]',
        frame: [['Dutch Civil Code, Book 8 (forwarding contract)', 'The obligations of a freight forwarder towards its principal.',
            'It sets the standard against which Harry Logistics’ answer to ADA’s question is judged.'],
          ['Dutch Civil Code, Book 6 (failure in performance)', 'When a party must compensate the damage caused by a failure to perform.',
            'A late warning only leads to compensation if it caused damage that would otherwise not have arisen.']],
        how: [['Alice compares the moment ADA asked for a check with the moment Harry Logistics answered, and with the departure of the train. [[1]] [[2]]', 'This applies if the forwarder’s duty of care includes answering the principal’s question about a risk in time.']],
        crit: [['me', '', 'ADA asked Harry Logistics before departure to check the report about Russian controls.', 'Element', 'A forwarder must act with the care of a good forwarder, which includes answering a principal’s question about a known risk. [[3]]', 'Sofie Claes asked Anouk Visser on 25 October 2024 to check whether the report was correct. [[1]]', ''],
          ['ml', '', 'Harry Logistics’ answer reached ADA only after the train had left.', 'Element', 'A warning is only useful if the principal can still act on it. [[3]]', 'Anouk Visser answered on 29 October 2024. According to ADA, the train left at 00:00 that day. [[2]] [[4]]', 'Insufficient evidence'],
          ['op', '', 'Harry Logistics knew about the risk earlier, through ADA’s supplier in China.', 'Element', 'What the forwarder knew determines what it should have communicated. [[3]]', 'ADA states that its supplier contacted Harry Logistics in China on 15 October 2024. There is no record of that contact yet. [[5]]', 'Missing document'],
          ['op', 'Defence', 'ADA would have let the containers leave even with an earlier warning.', 'Defence', 'Damage is only attributable to the failure if it would not have arisen without it. [[6]]', 'Harry Logistics states that ADA had to decide on the risk itself. Nothing in the file shows what ADA would have decided. [[4]]', 'Depends on another criterion']],
        reason: [['Starting point', ['This analysis assumes Dutch law and that the forwarding conditions apply to the booking. Both are examined in separate questions. [[1]]']],
          ['Legal test', ['A forwarder must look after its principal’s interests with the care of a good forwarder. When the principal asks about a known risk, the forwarder must answer in time for the principal to act. [[3]]']],
          ['What is established', ['ADA asked for a check on 25 October 2024. Harry Logistics answered on 29 October 2024 that the measure had taken effect on 20 October and that the customer had to decide on the risk. [[1]] [[2]]']],
          ['Did the answer come before or after departure?', ['According to ADA, the train left at 00:00 on 29 October 2024, before the answer came. The departure records are not in the file yet, so this is likely but not established. [[4]]']],
          ['What could still change the answer', ['The departure records of the train, and the messages between the supplier and Harry Logistics in China on 15 October 2024. [[5]]']]] },
      { id: 'costs', group: 1, title: 'Can Harry Logistics charge ADA for the extra container costs?',
        conclusion: 'That depends on who bears the transport risk under the terms that apply, and on whether ADA could still decide on that risk before departure. [[1]] [[2]]',
        text: 'The costs include the inspection, the waiting time at the border and the return of the containers to China. [[3]]',
        frame: [['Dutch Forwarding Conditions (FENEX)', 'The costs a forwarder may charge to its principal.',
            'They are the basis on which Harry Logistics charges the container costs to ADA.'],
          ['Dutch Civil Code, Book 6 (reasonableness and fairness)', 'When relying on a contract term would be unacceptable in the circumstances.',
            'It can stop Harry Logistics from passing on costs that its own late warning caused.']],
        how: [['Alice first checks whether the conditions let the forwarder charge these costs, and then whether relying on them is acceptable if the forwarder’s own late warning caused them. [[1]] [[2]]', 'This applies if the forwarding conditions are part of the booking.']],
        crit: [['ml', '', 'The costs were incurred for ADA’s shipments.', 'Element', 'A forwarder can recover costs it incurs on behalf of its principal. [[1]]', 'The invoice of 14 March 2025 relates to the two containers carried for ADA. [[3]]', ''],
          ['op', '', 'The costs follow from the Russian controls, not from a failure by Harry Logistics.', 'Condition', 'Costs caused by the forwarder’s own failure cannot be passed on to the principal. [[1]]', 'If the warning came too late, part of the costs may have been caused by that delay. [[4]]', 'Depends on another criterion'],
          ['op', 'Exception', 'Relying on the conditions would be unacceptable because of the late warning.', 'Exception', 'A contract term does not apply where relying on it would be unacceptable by standards of reasonableness and fairness. [[2]]', 'This depends on when Harry Logistics knew of the risk and when it told ADA. [[4]]', 'Depends on another criterion']],
        reason: [['Starting point', ['This analysis assumes Dutch law and that the forwarding conditions apply to the booking. [[1]]']],
          ['Legal test', ['The conditions let a forwarder charge costs it incurs for its principal, unless those costs were caused by its own failure. Reasonableness and fairness can also limit reliance on the conditions. [[1]] [[2]]']],
          ['What is established', ['Harry Logistics wrote on 27 February 2025 that ADA would be held liable for these costs and invoiced them on 14 March 2025. ADA rejected the costs and holds Harry Logistics liable for the delay. [[3]]']],
          ['Who bears the transport risk?', ['Under the quotation, Harry Logistics accepted no responsibility for train delays. Whether that also covers costs caused by a late warning is disputed and not yet settled. [[5]]']],
          ['What could still change the answer', ['A breakdown of the invoice into inspection, waiting and return costs, and the departure records of the train. [[3]] [[4]]']]] },
      { id: 'limit', group: 2, title: 'Can Harry Logistics rely on the limitation of liability in the forwarding conditions?',
        conclusion: 'Probably, if the conditions apply to the booking. Between companies a limitation of this kind is generally valid; it is only set aside in exceptional cases, such as intent or deliberate recklessness. [[1]] [[2]]',
        text: 'The answer determines how much of ADA’s damage can be recovered, even if Harry Logistics warned too late. [[3]]',
        frame: [['Dutch Forwarding Conditions (FENEX)', 'The limitation of the forwarder’s liability and the exceptions to it.',
            'It caps what ADA can recover, even if Harry Logistics is liable.'],
          ['Dutch Civil Code, Book 6 (reasonableness and fairness)', 'When relying on a contract term would be unacceptable in the circumstances.',
            'It is the route by which a limitation can be set aside in exceptional cases.']],
        how: [['Alice applies the limitation as agreed, unless relying on it would be unacceptable, for example because of intent or deliberate recklessness on the forwarder’s side. [[1]] [[2]]', 'This applies if the forwarding conditions are part of the booking.']],
        crit: [['ml', '', 'The forwarding conditions apply to the booking of 14 October 2024.', 'Condition', 'The limitation only applies if the conditions became part of the contract. [[1]]', 'The order confirmation refers to the quotation, which declares the conditions applicable. [[4]]', 'Depends on another criterion'],
          ['me', '', 'ADA’s claim falls within the scope of the limitation.', 'Element', 'The limitation covers the forwarder’s liability for damage arising from its services. [[1]]', 'ADA claims damage caused by the delayed delivery of the motors. [[3]]', ''],
          ['nl', 'Exception', 'Harry Logistics acted with intent or deliberate recklessness.', 'Exception', 'Relying on a limitation can be unacceptable when the damage results from intent or deliberate recklessness. [[2]]', 'A late answer to a question does not by itself show deliberate recklessness. Nothing in the file points to a conscious decision to withhold the warning. [[5]]', 'Insufficient evidence'],
          ['na', 'Exception', 'Harry Logistics committed to a fixed delivery date.', 'Exception', 'A forwarder that commits to a delivery date may not be able to rely on a general exclusion of responsibility for delays. [[1]]', 'The quotation gives an indicative transit time of 20 days, not a fixed delivery date. [[4]]', '']],
        reason: [['Starting point', ['This analysis assumes Dutch law and that the forwarding conditions are part of the booking. [[1]]']],
          ['Legal test', ['Between companies, a limitation of liability in standard terms is generally valid. Relying on it can be unacceptable in exceptional cases, such as intent or deliberate recklessness. [[1]] [[2]]']],
          ['What is established', ['The quotation limits Harry Logistics’ liability for rail freight services and excludes responsibility for train delays. [[4]]']],
          ['Was there intent or deliberate recklessness?', ['The file shows a late answer, not a conscious choice to hide the risk. On the current documents, the exception is unlikely to succeed. [[5]]']],
          ['What could still change the answer', ['Proof that Harry Logistics knew of the blocking risk through the supplier on 15 October 2024 and chose not to pass it on. [[6]]']]] },
      { id: 'airq', group: 3, title: 'If Harry Logistics is liable, can ADA recover the cost of the replacement air freight?',
        conclusion: 'Only if Harry Logistics is liable for the delay, and ADA proves that the air shipment was needed and what it cost. [[1]]',
        text: 'The cost is part of the damage ADA claims next to the delay damage itself. [[2]]',
        frame: [['Dutch Civil Code, Book 6 (damages)', 'Which damage can be recovered, and when it is caused by the failure.',
            'It decides whether the cost of the replacement air freight counts as recoverable damage.']],
        how: [['Reasonable costs to prevent or limit damage can be recovered as damage. Alice checks whether the air shipment was such a cost and whether it follows from the delay. [[1]]', 'This applies if Harry Logistics is liable for the delay.']],
        crit: [['op', '', 'Harry Logistics is liable for the delay damage.', 'Condition', 'Costs can only be recovered from a party that is liable for the underlying damage. [[1]]', 'This is examined in the questions on the warning and on the limitation of liability. [[3]]', 'Depends on another criterion'],
          ['ml', '', 'The air shipment was needed to limit the damage of the delay.', 'Element', 'Reasonable costs to prevent or limit damage count as damage. [[1]]', 'ADA sent other motors by air to supply its end customer while the containers were held. [[2]]', ''],
          ['op', '', 'ADA can show what the air shipment cost.', 'Element', 'The party claiming damage must prove its extent. [[4]]', 'The air freight invoices are not in the file yet. [[2]]', 'Missing document']],
        reason: [['Starting point', ['This analysis assumes Dutch law and that Harry Logistics is liable for the delay. Both points are examined in separate questions. [[1]]']],
          ['Legal test', ['Damage includes reasonable costs made to prevent or limit damage, provided they follow from the event for which the other party is liable. [[1]]']],
          ['What is established', ['According to ADA, it sent other motors to its end customer by air freight in February 2025 to make up for the delay. [[2]]']],
          ['Was the air shipment a reasonable cost?', ['Keeping an end customer supplied is a common reason for replacement transport. Whether air freight was reasonable depends on the alternatives ADA had. [[2]]']],
          ['What could still change the answer', ['The invoices of the air shipment and ADA’s agreements with its end customer. [[4]]']]] }
    ],
    assessment: [
      ['Context', ['ADA engaged Harry Logistics for the rail transport of electric motors from China to Belgium. After warnings about Russian controls, the containers were held for inspection. ADA holds Harry Logistics liable for the delay; Harry Logistics claims the extra container costs from ADA. [[1]]']],
      ['The client’s objective position', ['ADA has a reasonable basis to hold Harry Logistics liable, provided it can show that Harry Logistics’ answer about the Russian controls only came after departure. [[2]]',
        'Its position is weaker on the amount: the limitation in the forwarding conditions may apply, and the cost of the air freight is not documented yet. [[3]] [[4]]']],
      ['Contribution of each claim', ['The claim for the delay damage carries the case. The claim for the air freight follows from it and adds to the amount. [[5]]',
        'Harry Logistics’ claim for the container costs largely stands or falls with the question of when it warned ADA. [[6]]']],
      ['Decisive legal findings', [], [['Duty of care of the freight forwarder', 'A freight forwarder must look after its principal’s interests with the care of a good forwarder. That includes informing the principal in time about a risk it is asked about. [[7]]'],
        ['Terms of the booking', 'If the order confirmation replaced the quotation, the limitation of liability in the quotation does not apply. [[8]]']]]
    ]
  };

  /* Ask Alice: the question, and the answer the app gave for this case. **x** is bold, [[n]] a citation. */
  var ASK = {
    label: 'The Alice app: Ask Alice answers a question about a case, with the source of every point.',
    q: 'What did Harry Logistics tell ADA about the risk of the Russian controls before the train left, and when?',
    title: 'Russian Control Risk Warning',
    answer: ['Before the train left, **ADA says** Harry Logistics’ team in China told its supplier that the Russian warning would not affect these goods. ADA says the supplier raised the issue on **15 October 2024**; the available correspondence establishes this as ADA’s account, not as an independently verified statement from the China team. [[1]] [[2]] [[3]]',
      'ADA then asked Harry Logistics on **25 October** to check a report of extra Russian controls, noting that its manufacturer’s products were on a watchlist. [[4…7]] Harry Logistics’ written response warning of **extra inspection or possible seizure** was sent on **29 October**, after the train’s reported **00:00 departure**. In that response, Harry Logistics said the measure appeared to have taken effect on 20 October and that the customer had to decide whether to accept the risk of shipping by rail. [[8…12]]'],
    groups: { '1': [1], '2': [2], '3': [3], '4…7': [4, 5, 6, 7], '8…12': [8, 9, 10, 11, 12] },
    /* citation number: the document and the passage it points to */
    cites: { 1: ['eurasia', 'p1'], 2: ['eurasia', 'p0'], 3: ['eurasia', 'p2'], 4: ['russia', 'q1'], 5: ['russia', 'q2'], 6: ['eurasia', 'p3'],
      7: ['russia', 'q0'], 8: ['russia', 'a1'], 9: ['russia', 'a2'], 10: ['russia', 'a3'], 11: ['eurasia', 'p4'], 12: ['russia', 'a0'] },
    sources: ['russia', 'eurasia'],
    /* the documents as the viewer shows them: k is a header line, t text, b bold, s a gap, other keys a passage */
    docs: {
      eurasia: { name: 'FW Eurasia rail - ADA shipments in Russia Kazakhstan #G2507118#.msg (2).pdf', lines: [
        ['t', 'Begin forwarded message:'], ['k', 'From:', 'Sofie Claes (ADA Concept & Support N.V.)'],
        ['k', 'Subject:', 'RE: Eurasia rail - ADA shipments in Russia / Kazakhstan'], ['k', 'Date:', '28 February 2025 at 14:38 CET'],
        ['k', 'To:', 'Anouk Visser (Harry Logistics Nederland B.V.)'], ['b', '[External email]'], ['s'],
        ['t', 'Dear Anouk,'], ['t', 'Thank you for your update about the two containers.'],
        ['t', 'We have shipped these goods by this rail connection for some time.'],
        ['p0', 'On 15 October 2024 the Russian authorities reported that certain goods, including the electric motors we buy in China, could be blocked during rail transport to Belgium.'],
        ['p1', 'Our supplier contacted Harry Logistics in China straight away. Harry Logistics replied that it would have no effect on these goods, although our supplier asked them to take the information seriously.'],
        ['p2', 'Our supplier received that reply from Harry Logistics’ office in China by WhatsApp (see attachment).'],
        ['p3', 'On 25 October 2024 we asked your team in the Benelux to check whether the report was correct.'],
        ['p4', 'You replied on 29 October 2024, when the train had already left at 00:00.'],
        ['t', 'We had expected you, as professionals, to inform us of the new rules in time.'],
        ['t', 'In these circumstances we consider Harry Logistics responsible, and we will pass on to Harry Logistics the damage our customers claim from us, including the cost of the air freight.'],
        ['t', 'We look forward to your reply.'], ['t', 'Kind regards,'], ['b', 'Sofie Claes'], ['t', 'ADA Concept & Support N.V.']] },
      russia: { name: 'RE Russia decides to stop certain goods.msg (2) (1).pdf', lines: [
        ['k', 'From:', 'Anouk Visser (Harry Logistics Nederland B.V.)'], ['a0', 'Sent: 29 October 2024 10:57'],
        ['k', 'To:', 'Sofie Claes (ADA Concept & Support N.V.)'], ['k', 'Subject:', 'RE: Russia decides to stop certain goods'], ['s'],
        ['t', 'Dear Sofie,'],
        ['a1', 'After enquiries with our office in China: the measure appears to have taken effect on 20 October.'],
        ['a2', 'Goods that may have a dual use can be inspected further or seized.'],
        ['a3', 'It is up to the customer to decide whether to accept the risk of shipping by rail.'],
        ['t', 'Kind regards,'], ['b', 'Anouk Visser'], ['t', 'Harry Logistics Nederland B.V.'], ['s'],
        ['k', 'From:', 'Sofie Claes (ADA Concept & Support N.V.)'], ['q0', 'Sent: 25 October 2024 09:14'],
        ['k', 'Subject:', 'Russia decides to stop certain goods'], ['s'], ['t', 'Dear Anouk,'],
        ['q1', 'Could you please check whether this report about additional Russian controls on rail shipments is correct?'],
        ['q2', 'The products of our manufacturer in Ningbo appear on the watchlist.'],
        ['t', 'Kind regards,'], ['t', 'Sofie Claes']] }
    }
  };

  /* Arguments: an argument of the client with its draft and reasoning; the other side has answered it */
  var ARG = {
    label: 'The Alice app: an argument for the client, with its draft, its reasoning and the counter-argument of the other side.',
    title: 'Harry Logistics warned too late',
    claim: 'Harry Logistics only warned ADA about the Russian controls after the train had left, so ADA could no longer decide whether to accept the risk.',
    draftTitle: 'Harry Logistics breached its duty to inform ADA and is liable for the damage caused by the delay',
    draft: ['ADA’s central position is that Harry Logistics did not warn it in time about the risk of the Russian controls. On 25 October 2024 ADA asked Harry Logistics in writing to check whether the reported additional controls were correct, and pointed out that the products of its manufacturer in Ningbo were on the watchlist. [[1]] [[2]]',
      'Harry Logistics only answered on 29 October 2024, after the train had left. In that answer it wrote that the measure had already taken effect on 20 October and that the customer had to decide whether to accept the risk. [[3]] [[4]] An answer that arrives after departure leaves the principal no decision to take.',
      'As a professional freight forwarder, Harry Logistics had to assess the risk it was asked about and inform its principal before departure. Its failure to do so makes it liable for the damage caused by the delay, including the cost of the replacement air freight. [[5]]'],
    sources: 5,
    reasoningTitle: 'The liability of Harry Logistics for the delay',
    reasoning: [['A. Principles', ['A freight forwarder must look after its principal’s interests with the care of a good forwarder. That includes informing the principal in time about a risk it knows of or is asked about. [[6]]']],
      ['B. Application to the case', ['ADA asked Harry Logistics before departure to check the reported controls. Harry Logistics answered after departure, so ADA could no longer accept the risk knowingly or choose another route. [[1]] [[3]]']]],
    counter: 'ADA accepted the risk of shipping by rail'
  };

  /* the Document Generator: the documents Alice drafts, and the firm's own templates in folders */
  var TPL = {
    label: 'The Alice app: the Document Generator, with the firm’s own templates in folders next to the documents Alice drafts.',
    alice: [['file-search', 'Legal analysis'], ['trending-up', 'Success chance'], ['mail', 'Notice of default'], ['reply', 'Rebuttal Letter'],
      ['file-text', 'Writ of summons'], ['gavel', 'Trial brief'], ['handshake', 'Settlement agreement']],
    folders: [
      { id: 'demand', name: 'Demand letters', items: ['Notice of default · firm template', 'Notice of default · Van Dam matter, 2024', 'Demand for payment', 'Final demand before proceedings'] },
      { id: 'pleadings', name: 'Pleadings', items: ['Writ of summons · commercial court', 'Statement of defence', 'Statement of reply'] },
      { id: 'advice', name: 'Advice', items: ['Advice letter to the client', 'Litigation risk memo', 'Settlement advice'] },
      { id: 'contracts', name: 'Contracts', items: ['Settlement agreement', 'Engagement letter'] }
    ]
  };

  /* ---------- styles ---------- */
  var CSS = [
    ':host{color-scheme:light;--am-fg:#09090B;--am-mfg:#71717A;--am-faint:#A1A1AA;--am-t700:#3F3F46;--am-t800:#27272A;--am-t600:#52525B;--am-badge:#52525B;--am-pri:#18181B;--am-pri-fg:#FAFAFA;--am-tile:#141416;--am-tile-fg:#FFFFFF;--am-on-fill:#FFFFFF;--am-card:#FFFFFF;--am-kbd:#FFFFFF;--am-canvas:#FFFFFF;--am-canvas2:#FCFCFC;--am-map:#F4F4F5;--am-panel:#FAFAFA;--am-muted:#F4F4F5;--am-soft:#F1F1F3;--am-row-on:#EFEFF1;--am-row-hov:#F2F2F4;--am-row-hov2:#F0F0F2;--am-hov:#F8F8F9;--am-rail-on:#ECEDF1;--am-sel-row:#E0E3ED;--am-search:#FAFAFB;--am-half:rgba(255,255,255,.5);--am-accent:#F4F5F9;--am-accent2:#F2F5FA;--am-accent-line:#B2BDD8;--am-chrome0:#FBFBFD;--am-chrome1:#F4F5F9;--am-chrome2:#EEEFF4;--am-orb:#FFFFFF;--am-orb-line:#DCDEE5;--am-border:#D4D4D8;--am-line:#E4E4E7;--am-line-top:#E4E4E6;--am-line-rail:#ECECEE;--am-line-sheet:#E2E2E5;--am-line-grid:#DCDCE0;--am-line-q:#B4B4B8;--am-mark:#E4E4E7;--am-row:#F1F1F3;--am-dots:rgba(113,113,122,.3);--am-slot:#C4C4CA;--am-todo:#C3C3C7;--am-edge:rgba(113,113,122,.72);--am-mfg-a40:rgba(113,113,122,.4);--am-muted-a40:rgba(244,244,245,.4);--am-muted-a60:rgba(244,244,245,.6);--am-veil:rgba(9,9,11,.2);--am-fg-a05:rgba(9,9,11,.05);--am-fg-a04:rgba(9,9,11,.04);--am-dot-ring:rgba(9,9,11,.18);--am-sel:#1E3A8A;--am-brand-bg:#E8EBF3;--am-ok:#16A34A;--am-ok-text:#15803D;--am-ok-bg:#E8F6ED;--am-ok-bg2:#EAF6EE;--am-ok-bg3:#E9F6EC;--am-ok-line:#B9E3C9;--am-ok-line2:#BFE3C8;--am-bad:#EF4444;--am-bad-text:#B91C1C;--am-pdf:#DC2626;--am-bad-bg:#FDECEC;--am-bad-line:#F5C2C2;--am-amber-bg:#FEF5E7;--am-amber-bg2:#FAF5EE;--am-teal:#2F7C86;--am-teal-bg:#EAF2F3;--am-teal-bg2:#F0F4F4;--am-info:#2563EB;--am-link:#1D4ED8;--am-agreed:#4A74B4;--am-uncertain:#E5A536;--am-disputed:#9E1C14;--am-ring-raised:rgba(0,0,0,.03);--am-ring-ctl:rgba(0,0,0,.02);--am-fab-ring:rgba(255,255,255,.9);--am-rel-other:#D0D2B9;--am-pre:#B9D2C9;--am-gi-blue:#EEF2FB;--am-gi-olive:#F3F3EA;--am-gi-green:#EDF4F1;--am-gi-red:#FBEEEE;--am-party-edge:#8E94A8;--am-party-glow:rgba(142,148,168,.16);--am-client-edge:#9EC6A4;--am-client-glow:rgba(22,163,74,.08);--am-opp-edge:#EDB5BA;--am-opp-glow:rgba(239,68,68,.07);--am-ok-a30:rgba(22,163,74,.3);--am-ok-a42:rgba(22,163,74,.42);--am-sel-a1:rgba(30,58,138,.1);--am-sel-a12:rgba(30,58,138,.12);--am-sel-a14:rgba(30,58,138,.14);--am-sel-a2:rgba(30,58,138,.2);--am-sel-a3:rgba(30,58,138,.3);--am-sel-a4:rgba(30,58,138,.4);--am-sel-a42:rgba(30,58,138,.42)}',
    ':host{display:block;position:relative;overflow:hidden;aspect-ratio:16/9;contain:content;-webkit-tap-highlight-color:transparent}',
    ':host([data-alice-mockup=facts]),:host([data-alice-mockup=legal]),:host([data-alice-mockup=map]),:host([data-alice-mockup=ask]),' +
      ':host([data-alice-mockup=strategy]),:host([data-alice-mockup=argument]),:host([data-alice-mockup=rewrite]),:host([data-alice-mockup=templates]){aspect-ratio:5/4}',
    ':host([data-alice-app]){aspect-ratio:16/9}',
    '.app{position:absolute;left:0;top:0;transform-origin:0 0;display:grid;grid-template-columns:' + RAIL + 'px ' + MENU + 'px 1fr;grid-template-rows:' + TOP + 'px 1fr;',
    'background:linear-gradient(165deg,var(--am-chrome0) 0%,var(--am-chrome1) 55%,var(--am-chrome2) 100%);color:var(--am-fg);',
    'font:400 14px/1.5 Inter,"Inter Variable",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;',
    '-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;letter-spacing:0;user-select:none;-webkit-user-select:none;cursor:default}',
    '.app *{box-sizing:border-box}',
    '.app.still,.app.still *{transition:none!important}',
    '.app.strip{grid-template-columns:' + RAIL + 'px ' + STRIP + 'px 1fr}.app.strip .menu{display:none}.app.strip .search{width:256px}',
    '.app.strip .tabs{right:344px;overflow:hidden}',
    '.smenu{grid-row:2;grid-column:2;background:var(--am-card);border-right:1px solid var(--am-line);display:none;flex-direction:column;align-items:center;padding-top:8px;color:var(--am-mfg)}',
    '.app.strip .smenu{display:flex}',
    '.sx{width:32px;height:32px;display:flex;align-items:center;justify-content:center}',
    '.sh{width:36px;height:36px;margin:8px 0 12px;border-radius:8px;background:var(--am-tile);color:var(--am-tile-fg);font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:center}',
    '.si{width:48px;height:40px;margin-bottom:4px;border-radius:8px;display:flex;align-items:center;justify-content:center}.si.on{background:var(--am-muted);color:var(--am-pri)}',
    '.ss{display:block;width:16px;height:1px;background:var(--am-line);margin:16px 0 19px}',
    '.ic{display:block;flex:none}',
    '.k{cursor:pointer}',
    /* rail */
    '.rail{grid-row:1/3;grid-column:1;display:flex;flex-direction:column;align-items:center;border-right:1px solid var(--am-line-rail);padding:14px 0 0}',
    '.logo{width:34px;height:26px;color:var(--am-fg);margin:2px 0 20px}.logo svg{width:100%;height:100%}',
    '.ritem{width:64px;height:52px;margin-bottom:7px;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--am-t600);font-size:11.5px;line-height:1}',
    '.ritem.on{background:var(--am-rail-on);color:var(--am-fg)}',
    '.rfoot{margin-top:auto;width:100%;display:flex;flex-direction:column;align-items:center}',
    '.orb{width:36px;height:36px;border-radius:50%;background:var(--am-orb);border:2px solid var(--am-orb-line);display:flex;align-items:center;justify-content:center;color:#25358C;margin-bottom:12px}',
    '.orb svg{width:16px;height:12px}',
    '.me{width:100%;border-top:1px solid var(--am-line);padding:13px 0 14px;display:flex;justify-content:center}',
    '.av{position:relative;width:34px;height:34px;border-radius:50%;background:var(--am-soft);border:1px solid var(--am-line);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:500;color:var(--am-t800)}',
    '.av i{position:absolute;right:-5px;bottom:-3px;width:17px;height:11px;border-radius:6px;background:var(--am-card);border:1px solid var(--am-line);font:700 8px/7px Inter,system-ui,sans-serif;text-align:center;color:var(--am-t700);font-style:normal}',
    /* top bar */
    '.top{grid-row:1;grid-column:2/4;display:flex;align-items:center;justify-content:space-between;padding:0 24px;border-bottom:1px solid var(--am-line-top)}',
    '.crumbs{display:flex;align-items:center;gap:10px;color:var(--am-mfg);font-size:14px}.crumbs b{font-weight:400;color:var(--am-fg)}.crumbs .ic{color:var(--am-faint)}',
    '.search{width:320px;height:34px;border-radius:999px;border:1px solid var(--am-line);background:var(--am-search);display:flex;align-items:center;gap:8px;padding:0 6px 0 12px;color:var(--am-mfg);font-size:12px}',
    '.search span{flex:1}.kbd{font-style:normal;font-size:10.5px;border:1px solid var(--am-line);border-radius:5px;padding:1px 5px;background:var(--am-kbd);color:var(--am-mfg)}',
    /* case menu */
    '.menu{grid-row:2;grid-column:2;background:var(--am-card);border-right:1px solid var(--am-line);display:flex;flex-direction:column;padding:16px 0 0}',
    '.mtop{padding:0 24px;color:var(--am-mfg);height:16px;margin-bottom:16px}',
    '.case{margin:0 12px 12px;height:58px;border:1px solid var(--am-line);border-radius:12px;display:flex;align-items:center;gap:10px;padding:0 10px}',
    '.case .h{width:36px;height:36px;border-radius:8px;background:var(--am-tile);color:var(--am-tile-fg);font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:center}',
    '.case .t{flex:1;min-width:0;line-height:1.3}.case .t b{display:block;font-weight:600;font-size:14px;color:var(--am-fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.case .t span{font-size:12px;color:var(--am-mfg)}',
    '.case>.ic{color:var(--am-mfg)}',
    '.mi{margin:0 8px 5px;height:36px;border-radius:8px;display:flex;align-items:center;gap:10px;padding:0 16px;color:var(--am-mfg);font-size:14px;white-space:nowrap}',
    '.mi.on{background:var(--am-muted);color:var(--am-pri);font-weight:500}',
    '.mi .n{margin-left:auto;min-width:20px;height:20px;border-radius:10px;background:var(--am-muted);color:var(--am-t700);font-size:11px;font-weight:500;display:flex;align-items:center;justify-content:center}',
    '.mg{padding:0 24px;margin:7px 0 5px;height:24px;line-height:24px;font-size:12px;color:var(--am-mfg)}',
    /* main area: canvas with the panel over it */
    '.main{grid-row:2;grid-column:3;position:relative;overflow:hidden;background:var(--am-muted)}',
    '.dots{position:absolute;inset:0;background-image:radial-gradient(circle,var(--am-dots) 0 1px,transparent 1.4px);background-size:22px 22px;background-position:3px 9px}',
    '.cv{position:absolute;left:0;right:0;top:0}',
    '.ctl{position:absolute;left:16px;top:16px;display:flex;gap:6px}',
    '.ctl i{width:26px;height:26px;border-radius:50%;background:var(--am-card);box-shadow:0 1px 3px rgba(0,0,0,.09),0 0 0 1px var(--am-ring-ctl);display:flex;align-items:center;justify-content:center;color:var(--am-pri)}',
    '.zoom{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);height:42px;padding:0 14px;border-radius:999px;background:var(--am-card);box-shadow:0 4px 14px rgba(0,0,0,.07),0 0 0 1px var(--am-ring-raised);display:flex;align-items:center;gap:6px;color:var(--am-pri)}',
    '.zoom span{width:52px;text-align:center;font-size:12px;color:var(--am-mfg);font-variant-numeric:tabular-nums}',
    '.loose{position:absolute;right:16px;bottom:16px;height:30px;padding:0 12px;border-radius:999px;background:var(--am-card);border:1px solid var(--am-line);font-size:12px;color:var(--am-t700);display:flex;align-items:center}',
    '.graph{position:absolute;left:0;top:0;width:' + GW + 'px;height:' + GH + 'px;transform-origin:0 0}',
    '.graph svg.e{position:absolute;left:0;top:0;overflow:visible}',
    '.edge{fill:none;stroke:var(--am-edge);stroke-width:2}.edge.d{stroke-dasharray:8 6}',
    '.node{position:absolute;width:' + NW + 'px;height:' + NH + 'px;background:var(--am-card);border:1px solid var(--am-border);border-radius:12px;padding:8px 12px;transition:box-shadow .2s}',
    '.node b{display:block;font-size:12px;line-height:20px;font-weight:500;color:var(--am-fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.node span{display:flex;align-items:center;gap:7px;font-size:12px;line-height:20px;color:var(--am-mfg);white-space:nowrap;overflow:hidden}.node em{font-style:normal;overflow:hidden;text-overflow:ellipsis}',
    '.dot{width:8px;height:8px;border-radius:50%;flex:none;display:inline-block}',
    '.node.other{border-color:var(--am-party-edge);box-shadow:0 0 0 3px var(--am-party-glow)}',
    '.node.opp{border-color:var(--am-opp-edge);box-shadow:0 0 0 3px var(--am-opp-glow)}',
    '.node.client{border-color:var(--am-client-edge);box-shadow:0 0 0 3px var(--am-client-glow)}',
    '.node.k:hover{box-shadow:0 0 0 3px var(--am-sel-a12),0 4px 12px rgba(0,0,0,.08)}',
    '.pill{position:absolute;transform:translate(-50%,-50%);max-width:214px;height:28px;padding:0 12px;border-radius:999px;background:var(--am-card);border:1px solid var(--am-mark);box-shadow:0 1px 2px rgba(0,0,0,.05);font-size:12px;line-height:26px;color:var(--am-pri);white-space:nowrap;display:flex;align-items:center;gap:6px}',
    '.pill span{min-width:0;overflow:hidden;text-overflow:ellipsis}',
    '.pill.k:hover{border-color:var(--am-faint)}',
    '.fab{position:absolute;right:16px;bottom:16px;width:40px;height:40px;border-radius:50%;background:#1F2547;box-shadow:0 4px 12px rgba(20,30,70,.3),0 0 0 2px var(--am-fab-ring);display:flex;align-items:center;justify-content:center;color:#fff;z-index:3}',
    '.fab svg{width:18px;height:14px}',
    /* panel */
    '.panel{position:absolute;left:0;right:0;bottom:0;background:var(--am-card);border-radius:12px 12px 0 0;box-shadow:0 -1px 0 var(--am-line-sheet),0 -6px 16px rgba(0,0,0,.05);z-index:2}',
    '.phead{position:relative;height:64px;background:var(--am-panel);border-radius:12px 12px 0 0;border-bottom:1px solid var(--am-line)}',
    '.grip{position:absolute;left:50%;top:10px;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:var(--am-border)}',
    '.tabs{position:absolute;left:24px;bottom:-1px;height:40px;display:flex;gap:4px}',
    '.tab{position:relative;flex:none;height:40px;padding:0 12px;display:flex;align-items:center;gap:7px;font-size:14px;color:var(--am-mfg);white-space:nowrap;transition:color .2s}',
    '.tab small{font-size:11.5px;color:var(--am-faint)}.tab.on{color:var(--am-fg)}.tab.k:hover{color:var(--am-pri)}',
    '.bar{position:absolute;left:0;bottom:0;height:2px;background:var(--am-sel);border-radius:1px;transition:transform .35s cubic-bezier(.4,0,.2,1),width .35s cubic-bezier(.4,0,.2,1)}',
    '.pright{position:absolute;right:20px;bottom:5px;display:flex;align-items:center;gap:6px}',
    '.sel{width:252px;height:30px;border:1px solid var(--am-line);border-radius:8px;background:var(--am-card);display:flex;align-items:center;gap:7px;padding:0 8px 0 10px;color:var(--am-mfg);font-size:12px}',
    '.sel b{font-weight:400;font-size:14px;color:var(--am-fg);flex:1}',
    '.ib{width:28px;height:28px;display:flex;align-items:center;justify-content:center;color:var(--am-t700)}',
    '.pbody{position:absolute;left:0;right:0;top:64px;bottom:0;overflow:hidden}',
    '.pane{position:absolute;inset:0;padding:16px 32px 0;visibility:hidden;opacity:0;overflow:hidden}',
    '.pane.on{visibility:visible;opacity:1}',
    '.pane.in{animation:pin .28s cubic-bezier(.2,0,0,1)}',
    '@keyframes pin{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}',
    /* overview */
    '.ov{padding-top:28px}',
    '.sum{background:var(--am-accent);border:1px solid var(--am-sel-a2);border-radius:12px;padding:24px}',
    '.lab{font-size:12px;font-weight:500;letter-spacing:.02em;text-transform:uppercase;color:var(--am-sel)}',
    '.sum p{margin:12px 0 0;font-size:14px;line-height:21px;color:var(--am-fg)}',
    '.cite{color:var(--am-info);font-size:10.5px;font-weight:500;vertical-align:super;line-height:0;margin-left:2px}',
    '.cols3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:32px;margin-top:24px;padding-top:22px;border-top:1px solid var(--am-sel-a14)}',
    '.cols3 p{margin-top:8px}',
    '.srcs{display:flex;align-items:center;gap:8px;margin-top:16px;font-size:12px;color:var(--am-mfg)}',
    '.chip{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px 0 10px;border:1px solid var(--am-line);border-radius:999px;background:var(--am-card);font-size:12px;color:var(--am-pri);white-space:nowrap}',
    '.hr{height:1px;background:var(--am-line);margin:36px 0 40px}',
    '.h3{font-size:24px;line-height:32px;font-weight:500;letter-spacing:-.01em;margin:0 0 20px}',
    '.glance{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}',
    '.gc{border:1px solid var(--am-line);border-radius:12px;padding:16px 16px 14px;background:var(--am-card)}',
    '.gh{display:flex;align-items:center;gap:12px}.gh b{flex:1;font-size:14px;font-weight:500}.gh em{font-style:normal;font-size:24px;line-height:28px;font-weight:500;font-variant-numeric:tabular-nums}',
    '.gi{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center}',
    '.gi.blue{background:var(--am-gi-blue);color:#4A6FA8}.gi.grey{background:var(--am-soft);color:var(--am-mfg)}.gi.olive{background:var(--am-gi-olive);color:#7D8247}.gi.green{background:var(--am-gi-green);color:#4F8F79}.gi.red{background:var(--am-gi-red);color:#C24135}',
    '.gbar{display:flex;gap:2px;height:8px;margin-top:16px}.gbar i{border-radius:4px;min-width:8px}',
    '.leg{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:12px;color:var(--am-t600)}',
    '.leg span{display:flex;align-items:center;gap:6px}.leg i{width:8px;height:8px;border-radius:2px}.leg em{font-style:normal;color:var(--am-mfg)}',
    /* toolbars, charts, lists */
    '.tb{display:flex;align-items:center;gap:8px;height:40px;margin-bottom:24px}',
    '.find{width:288px;height:36px;border:1px solid var(--am-line);border-radius:8px;display:flex;align-items:center;gap:8px;padding:0 12px;color:var(--am-faint);font-size:14px;background:var(--am-card)}',
    '.find .ic{color:var(--am-mfg)}',
    '.sq{width:34px;height:34px;border:1px solid var(--am-line);border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--am-t700);background:var(--am-card)}',
    '.add{height:34px;border-radius:8px;background:var(--am-tile);color:var(--am-tile-fg);display:flex;align-items:center;gap:6px;padding:0 12px 0 10px;font-size:13px;font-weight:500}',
    '.sp{flex:1}',
    '.chart{background:var(--am-muted);border-radius:12px;padding:14px 16px 10px}',
    '.chead{display:flex;align-items:center;justify-content:space-between;height:28px}.chead b{font-size:14px;font-weight:500}',
    '.chips{display:flex;gap:6px}.chips .chip{height:24px;padding:0 9px;gap:6px}.chips i{width:8px;height:8px;border-radius:2px}.chips em{font-style:normal;color:var(--am-mfg)}',
    '.plot{position:relative;height:112px;margin-top:14px;display:flex;align-items:flex-end}',
    '.grid{position:absolute;left:0;right:0;border-top:1px dashed var(--am-line-grid)}',
    '.slot{position:relative;flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px}',
    '.slot i{display:block;width:18px;border-radius:3px}',
    '.slot .o{width:5px;height:5px;border-radius:50%;border:1.5px solid var(--am-slot);margin-bottom:-2px}',
    '.axis{position:relative;height:26px;display:flex}.axis span{flex:1;position:relative}',
    '.axis em{position:absolute;left:50%;top:8px;transform:translateX(-50%);font-style:normal;font-size:12px;color:var(--am-mfg);white-space:nowrap}',
    '.two{display:grid;grid-template-columns:240px minmax(0,1fr);gap:32px;margin-top:24px}',
    '.two.wide{grid-template-columns:288px minmax(0,1fr);gap:24px;margin-top:0;height:calc(100% - 24px)}',
    '.two.wide>.card{position:relative;overflow:hidden;height:100%}',
    '.card{background:var(--am-panel);border:1px solid var(--am-line);border-radius:12px;padding:12px}',
    '.ch{display:flex;align-items:center;gap:8px;height:28px;padding:0 4px;font-size:14px;font-weight:500;margin-bottom:8px}.ch b{font-weight:500;flex:1}.ch .ic{color:var(--am-mfg)}',
    '.ch u{text-decoration:none;font-size:12px;font-weight:500;color:var(--am-t700)}',
    '.badge{min-width:18px;height:18px;border-radius:9px;background:var(--am-badge);color:var(--am-on-fill);font-size:11px;font-weight:600;display:inline-flex;align-items:center;justify-content:center}',
    '.fl{font-size:11px;font-weight:500;letter-spacing:.03em;text-transform:uppercase;color:var(--am-mfg);padding:6px 4px 4px}',
    '.fr{display:flex;align-items:center;gap:8px;height:26px;padding:0 4px;font-size:13px;color:var(--am-t800)}',
    '.fr .cb{width:14px;height:14px;border:1px solid var(--am-border);border-radius:4px;background:var(--am-card);flex:none;display:flex;align-items:center;justify-content:center;color:var(--am-on-fill)}',
    '.fr .cb.on{background:var(--am-sel);border-color:var(--am-sel)}',
    '.fr i{width:8px;height:8px;border-radius:2px;flex:none}.fr span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fr em{font-style:normal;font-size:12px;color:var(--am-mfg)}',
    '.mh{font-size:12px;font-weight:500;letter-spacing:.03em;text-transform:uppercase;color:var(--am-mfg);padding:6px 0 8px;border-bottom:1px solid var(--am-line)}',
    '.mh em{font-style:normal;margin-left:6px;color:var(--am-faint)}',
    '.row{display:grid;grid-template-columns:96px 14px 1fr;align-items:start;gap:0;padding:12px 0;border-bottom:1px solid var(--am-row)}',
    '.row time{font-size:12px;line-height:20px;color:var(--am-mfg)}',
    '.row .dot{margin-top:6px}',
    '.row p{margin:0;font-size:14px;line-height:20px;color:var(--am-fg);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.row p b{font-weight:500;display:block}.row p span{display:block;font-size:12px;color:var(--am-mfg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.trow{display:flex;align-items:flex-start;gap:10px;padding:12px 4px;border-bottom:1px solid var(--am-row)}',
    '.trow>.ic{color:var(--am-mfg);margin-top:2px}.trow .dot{margin-top:6px}',
    '.trow div{flex:1;min-width:0}.trow b{display:block;font-size:14px;font-weight:500;line-height:20px}',
    '.trow span{display:block;font-size:12px;line-height:18px;color:var(--am-mfg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    /* actors and relations */
    '.lrow{display:flex;align-items:center;gap:10px;height:52px;padding:0 8px;border-radius:8px;margin-bottom:6px}',
    '.lrow.on{background:var(--am-row-on)}.lrow.k:hover{background:var(--am-row-hov)}.lrow.on.k:hover{background:var(--am-row-on)}',
    '.ini{width:28px;height:28px;border-radius:50%;background:var(--am-card);border:1px solid var(--am-line);font-size:10px;font-weight:500;color:var(--am-t600);display:flex;align-items:center;justify-content:center;flex:none}',
    '.lt{flex:1;min-width:0;line-height:16px}.lt b{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:500;color:var(--am-fg);white-space:nowrap;overflow:hidden}.lt b span{overflow:hidden;text-overflow:ellipsis}',
    '.lt>span{display:block;font-size:11px;color:var(--am-mfg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.gl{display:flex;align-items:center;justify-content:space-between;padding:6px 4px 8px;font-size:11px;font-weight:500;letter-spacing:.03em;text-transform:uppercase;color:var(--am-mfg)}',
    '.gl em{font-style:normal;color:var(--am-faint);margin-left:4px}',
    '.pair{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:500;white-space:nowrap}',
    '.pair span{max-width:92px;overflow:hidden;text-overflow:ellipsis}',
    '.pair s{width:18px;border-top:1.5px solid var(--am-faint);flex:none}.pair s.d{border-top-style:dashed}',
    '.det{min-width:0}',
    '.dh{display:flex;align-items:flex-start;gap:12px}',
    '.dav{width:40px;height:40px;border-radius:50%;border:1px solid var(--am-line);background:var(--am-card);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:500;color:var(--am-t600);flex:none}',
    '.dt{flex:1;min-width:0}.dt h4{margin:0;display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.01em}',
    '.dt p{margin:2px 0 0;font-size:12px;line-height:18px;color:var(--am-mfg)}',
    '.tag{font-size:12px;font-weight:500;line-height:20px;padding:0 8px;border-radius:999px;letter-spacing:0}',
    '.tag.client{background:var(--am-ok-bg3);color:var(--am-ok-text);border:1px solid var(--am-ok-line2)}.tag.opp{background:var(--am-bad-bg);color:var(--am-bad-text);border:1px solid var(--am-bad-line)}',
    '.acts{display:flex;gap:6px;flex:none}',
    '.btn{height:30px;border:1px solid var(--am-line);border-radius:8px;background:var(--am-card);display:flex;align-items:center;gap:6px;padding:0 10px;font-size:12px;font-weight:500;color:var(--am-pri)}',
    '.mini{position:relative;margin-top:20px;height:300px;border-radius:12px;background:var(--am-muted);overflow:hidden}',
    '.mini .graph .edge{stroke:var(--am-sel);stroke-width:2;opacity:.85}',
    '.mini .node{box-shadow:none}',
    '.rmini{position:relative;margin-top:20px;height:92px;border-radius:12px;background:var(--am-muted);display:flex;align-items:center;padding:0 16px}',
    '.rmini .node{position:relative;width:184px;height:52px;padding:6px 10px;box-shadow:none}',
    '.rmini .node b,.rmini .node span{line-height:18px;font-size:11.5px}',
    '.rline{flex:1;position:relative;height:2px;border-top:2px solid var(--am-faint);margin:0 -1px}.rline.d{border-top:2px dotted var(--am-faint)}',
    '.rline em{position:absolute;left:50%;top:-14px;transform:translateX(-50%);height:26px;padding:0 10px;border:1px solid var(--am-line);border-radius:999px;background:var(--am-card);font-style:normal;font-size:11.5px;line-height:24px;white-space:nowrap}',
    '.dtext{margin:16px 0 0;font-size:14px;line-height:21px}',
    '.srcs .chip .pdf{color:var(--am-pdf)}',
    /* Document Generator: the Rewrite screen of a drafted letter */
    '.rw{position:absolute;inset:0;background:var(--am-panel);overflow:hidden}',
    '.rwh{height:61px;display:flex;align-items:center;gap:12px;padding:0 24px;background:var(--am-card);border-bottom:1px solid var(--am-border)}',
    '.bk{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--am-fg);flex:none}',
    '.rwt{font-size:18px;line-height:23px;font-weight:700;white-space:nowrap}',
    '.tg{margin-left:auto;height:36px;padding:4px;border-radius:999px;background:var(--am-muted);display:flex;gap:4px}',
    '.tg span{height:28px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:500;line-height:28px;letter-spacing:-.18px;color:var(--am-mfg)}',
    '.tg .on{background:var(--am-sel);color:var(--am-on-fill)}',
    '.rwc{position:absolute;left:0;right:0;top:61px;bottom:0;overflow:hidden;padding:24px 32px}',
    '.rwg{display:grid;grid-template-columns:minmax(0,1fr) 416px;gap:16px;align-items:stretch}',
    '.app.strip .rwc,.app.focus:not(.m10) .rwc{padding:24px}.app:not(.m10) .rwg{grid-template-columns:minmax(0,1fr)}',
    '.rwl,.rwo{background:var(--am-card);border:1px solid var(--am-border);border-radius:12px;padding:16px;min-width:0}',
    '.rwl{font-size:14px;line-height:21px;color:var(--am-fg)}',
    '.rwl p{margin:0 0 8px}',
    '.rc{vertical-align:baseline;position:relative;top:-.5em;margin:0}',
    '.rwl .srcs{margin-top:8px}.rwl .chip{border-color:var(--am-border);padding:0 8px}',
    '.rwf{display:flex;flex-direction:column;gap:24px}',
    '.og{display:flex;flex-direction:column;gap:8px}',
    '.ol{font-size:14px;font-weight:500;line-height:14px;letter-spacing:-.21px}',
    '.mut{color:var(--am-mfg)}',
    '.osel{height:39px;border:1px solid var(--am-border);border-radius:12px;display:flex;align-items:center;gap:8px;padding:0 16px 0 12px;font-size:14px}',
    '.osel span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ota{height:96px;border:1px solid var(--am-border);border-radius:12px;padding:8px 12px;font-size:14px;line-height:21px;letter-spacing:-.21px;overflow:hidden}',
    '.orow{height:36px;border:1px solid var(--am-border);border-radius:999px;display:flex;align-items:center;gap:6px;padding:0 16px 0 22px;font-size:14px;font-weight:500;letter-spacing:-.21px}',
    '.orow b{font-weight:500;flex:none;white-space:nowrap}',
    '.orow em{flex:1;min-width:0;text-align:right;font-size:12px;font-style:italic;font-weight:400;letter-spacing:0;color:var(--am-mfg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ofoot{border-top:1px solid var(--am-border);padding-top:20px;display:flex;justify-content:flex-end}',
    '.ogo{height:40px;padding:0 16px;border-radius:999px;background:var(--am-pri);color:var(--am-pri-fg);font-size:14px;font-weight:500;letter-spacing:-.21px;display:flex;align-items:center;gap:8px}',
    /* Strategize: the strategic paths (the app's page frame, cards, tags, source chips and buttons) */
    '.stg{display:grid;grid-template-columns:minmax(0,1fr) 384px;gap:32px;margin-top:24px;align-items:start}',
    '.stp{display:flex;flex-direction:column;gap:12px}',
    '.pc{background:var(--am-card);border:1px solid var(--am-line);border-radius:12px;padding:16px 20px 14px;transition:border-color .2s,box-shadow .2s}',
    '.pc.on{border-color:var(--am-sel);box-shadow:0 0 0 3px var(--am-sel-a12)}.pc.k:hover{border-color:var(--am-faint)}.pc.on.k:hover{border-color:var(--am-sel)}',
    '.pch{display:flex;align-items:center;gap:10px}',
    '.pcn{font-size:12px;color:var(--am-mfg);white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.pch b{flex:1;min-width:0;font-size:15px;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pct{height:26px;padding:0 12px;border-radius:999px;background:var(--am-muted);color:var(--am-pri);font-size:12px;font-weight:500;letter-spacing:-.18px;line-height:26px;white-space:nowrap}',
    '.pc p{margin:8px 0 0;font-size:14px;line-height:21px;color:var(--am-t700)}',
    '.pcm{display:flex;gap:16px;margin-top:10px;font-size:12px;color:var(--am-mfg)}.pcm span{display:flex;align-items:center;gap:6px}.pcm .dot{width:6px;height:6px}',
    '.sah{display:flex;align-items:center;justify-content:space-between;height:28px;margin-bottom:8px;font-size:14px;font-weight:500;letter-spacing:-.21px}',
    '.cnt{min-width:20px;height:20px;border-radius:10px;background:var(--am-muted);color:var(--am-t700);font-size:11px;font-weight:500;display:flex;align-items:center;justify-content:center;letter-spacing:0}',
    '.ac{display:flex;gap:12px;background:var(--am-card);border:1px solid var(--am-line);border-radius:12px;padding:12px 14px;margin-bottom:8px}',
    '.aci{width:28px;height:28px;border-radius:8px;background:var(--am-ok-bg2);color:var(--am-ok);display:flex;align-items:center;justify-content:center;flex:none}',
    '.ac p{margin:3px 0 0;font-size:14px;line-height:22px;color:var(--am-fg)}',
    '.ac .chip{vertical-align:middle;margin-left:4px;position:relative;top:-1px}',
    '.stb{position:absolute;left:0;right:0;bottom:0;height:73px;border-top:1px solid var(--am-line);background:var(--am-card);display:flex;align-items:center;justify-content:space-between;gap:24px;padding:0 32px}',
    '.stb div{min-width:0}.stb div span{display:block;font-size:12px;line-height:18px;color:var(--am-mfg)}.stb b{display:block;font-size:14px;line-height:21px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.stgo{height:36px;padding:0 16px;border-radius:999px;background:var(--am-pri);color:var(--am-pri-fg);font-size:14px;font-weight:500;letter-spacing:-.21px;display:flex;align-items:center;gap:8px;flex:none}',
    '.app:not(.m10) .stg{grid-template-columns:minmax(0,1fr);gap:24px}.app:not(.m9) .stb{padding:0 24px}',
    '.fab.up{bottom:89px}',   /* Strategize: the Alice button floats above the bar */
    /* one page of the app, without the rail and the case menu */
    '.app.focus{grid-template-columns:minmax(0,1fr)}.app.focus .top{grid-column:1}.app.focus .main{grid-column:1;background:var(--am-card)}',
    '.app.focus.fs .main{background:var(--am-map)}',
    '.app.narrow .search{width:180px}.app.narrow .top{padding:0 16px}',
    /* scrolling inside the drawing: only after a click on an element with data-alice-explore */
    '[hidden]{display:none!important}',
    '.top{gap:16px}.crumbs{min-width:0;overflow:hidden;white-space:nowrap}.crumbs b{min-width:0;overflow:hidden;text-overflow:ellipsis}.search{flex:none}',
    '.app.explore .scr,.app.explore .pane,.app.explore .two.wide>.card{overflow-y:auto}.app.explore .tabs{overflow-x:auto}',
    '.pane::after{content:"";display:block;height:24px}',
    '.scr,.pane,.two.wide>.card{scrollbar-width:thin;scrollbar-color:var(--am-border) transparent}.tabs{scrollbar-width:none}',
    '.scr::-webkit-scrollbar,.pane::-webkit-scrollbar{width:8px}.scr::-webkit-scrollbar-thumb,.pane::-webkit-scrollbar-thumb{background:var(--am-border);border-radius:4px}.tabs::-webkit-scrollbar{display:none}',
    /* the panel of an analysis page, scrolled up over the map ("snap"), with a title row ("tall") */
    '.panel.snap{top:0;border-radius:0;box-shadow:0 -1px 0 var(--am-line-sheet)}.panel.snap .phead{border-radius:0}',
    '.phead.tall{height:104px}',
    '.panel.mv{transition:top .42s cubic-bezier(.2,0,0,1),box-shadow .42s}',
    '.grip.k{cursor:pointer}.grip.k::after{content:"";position:absolute;left:-14px;right:-14px;top:-8px;bottom:-8px}',
    '.pcr{position:absolute;left:24px;right:20px;top:26px;height:32px;display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:-.18px;color:var(--am-mfg);white-space:nowrap}',
    '.pcr .ic{color:var(--am-mfg)}.pcr i{font-style:normal;color:var(--am-faint)}.pcr b{display:flex;align-items:center;gap:6px;min-width:0;font-size:14px;font-weight:500;letter-spacing:-.21px;color:var(--am-fg)}',
    '.pcr b span{overflow:hidden;text-overflow:ellipsis}.pcr .sp{flex:1}',
    '.phead.tall .pright{position:static;margin-left:8px}',
    '.pc1{display:flex;align-items:center;gap:6px}.pc1 em{font-style:normal}.app.narrow .pc1 em{display:none}',
    '.phead.ng{height:90px}.phead.ng .pcr{top:10px}.phead.tall+.pbody{top:104px}.phead.ng+.pbody{top:90px}',
    '.app.narrow .sel{width:auto}.app.narrow .sel b,.app.narrow .sel>span{display:none}',
    '.app:not(.m10) .phead:not(.tall) .tabs{right:344px;overflow:hidden}.app.narrow .phead:not(.tall) .tabs{right:120px}',
    /* tabs that don't fit next to the selector are left out, not cut in half */
    '.app:not(.m10) .phead:not(.tall) .tabs,.app.narrow .phead:not(.tall) .tabs{flex-wrap:wrap;align-content:flex-start;overflow:hidden}',
    '.app.narrow .pane{padding:16px 20px 0}',
    '.app.narrow .two{grid-template-columns:minmax(0,1fr)}.app.narrow .two>.card:first-child{display:none}',
    '.tb.r{margin-bottom:32px}.tb.r .find{height:40px;border-radius:12px}.tb.r .sq{width:36px;height:36px;border-radius:999px}',
    '.app.narrow .tb .find{width:auto;flex:1;min-width:0}.app.narrow .tb .sp{display:none}',
    /* the legal analysis: a list of claims or legal questions, and the one chosen */
    '.lgg{display:grid;grid-template-columns:288px minmax(0,1fr);gap:32px;align-items:start}',
    '.app.narrow .lgg{grid-template-columns:minmax(0,1fr)}.app.narrow .lgg>.nv{display:none}',
    '.nv{background:var(--am-panel);border:1px solid var(--am-border);border-radius:12px;overflow:hidden;padding-bottom:4px}',
    '.nvh{height:48px;display:flex;align-items:center;gap:8px;padding:0 8px 0 16px;font-size:14px;font-weight:500;letter-spacing:-.21px}.nvh b{flex:1;font-weight:500}.nvh .ic{color:var(--am-mfg);margin-right:6px}',
    '.nvg{padding:0 4px 12px}.nvg+.nvg{border-top:1px solid var(--am-border);padding-top:4px}',
    '.nvgh{display:flex;align-items:center;gap:8px;height:28px;padding:0 6px 0 8px;margin-bottom:8px;font-size:12px;font-weight:500;letter-spacing:-.18px;text-transform:uppercase;color:var(--am-mfg)}',
    '.nvgh em{font-style:normal;font-weight:400}.nvgh .sp{flex:1}',
    '.nvi{display:flex;align-items:center;gap:10px;padding:8px;border-radius:8px;margin-bottom:4px;transition:background .15s}',
    '.nvi.on{background:var(--am-sel-row)}.nvi.k:hover{background:var(--am-row-hov2)}.nvi.on.k:hover{background:var(--am-sel-row)}',
    '.nvi .dot{flex:none}.nvi div{min-width:0;flex:1;line-height:18px;font-size:12px;letter-spacing:-.18px}',
    '.nvi b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-weight:500;color:var(--am-fg)}',
    '.nvi span{display:block;color:var(--am-mfg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.lgd{min-width:0}',
    '.lgh{display:flex;align-items:flex-start;gap:16px}',
    '.lgi{width:40px;height:40px;border-radius:50%;border:1px solid var(--am-line);background:var(--am-card);display:flex;align-items:center;justify-content:center;color:var(--am-pri);flex:none}',
    '.lgt{flex:1;min-width:0}',
    '.lgt h4{margin:0;font-size:24px;line-height:28.8px;font-weight:700;letter-spacing:-.36px;color:var(--am-fg)}',
    '.lgt p{margin:6px 0 0;font-size:14px;line-height:21px;letter-spacing:-.21px;color:var(--am-mfg)}',
    '.del{height:32px;flex:none;border:1px solid var(--am-border);border-radius:999px;background:var(--am-card);display:flex;align-items:center;gap:6px;padding:0 12px;font-size:12px;font-weight:500;letter-spacing:-.18px}',
    '.dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 24px;margin:4px 0 0;font-size:14px;line-height:21px;letter-spacing:-.21px}',
    '.dl dt{color:var(--am-mfg)}.dl dd{margin:0;color:var(--am-fg)}',
    '.lgp{margin:24px 0 12px;font-size:14px;line-height:21px;letter-spacing:-.21px}',
    '.abox{background:var(--am-accent2);border:1px solid var(--am-accent-line);border-radius:12px;padding:24px;display:flex;flex-direction:column;gap:16px;font-size:14px;line-height:21px;letter-spacing:-.21px}',
    '.abl{font-size:12px;line-height:18px;font-weight:500;letter-spacing:-.18px;text-transform:uppercase;color:var(--am-sel)}',
    '.abox h5{margin:0;font-size:16px;line-height:24px;font-weight:500;letter-spacing:-.24px}.abox h6{margin:0;font-size:14px;line-height:21px;font-weight:500}',
    '.abox p{margin:0}.abox .grp{display:flex;flex-direction:column;gap:8px}',
    '.qsub{margin:6px 0 0;font-size:14px;line-height:21px;color:var(--am-mfg)}',
    '.lgq{margin:20px 0 0}.lgq .abox{gap:12px}',
    '.qhr{height:1px;background:var(--am-border);margin:24px 0}',
    '.qfh{margin:0 0 12px;font-size:18px;line-height:23.4px;font-weight:700;letter-spacing:-.18px}',
    '.qf{margin-bottom:16px;font-size:14px;line-height:21px;letter-spacing:-.21px}',
    '.qf a{display:block;color:var(--am-link);font-weight:500;text-decoration:none}.qf p{margin:2px 0 4px}',
    '.qf em{display:flex;align-items:center;gap:4px;font-style:normal;font-size:12px;color:var(--am-mfg)}',
    '.pane .abox.full{margin-bottom:24px}',
    /* Ask Alice: the conversation in the app's narrow layout (the list of conversations folded into the header) */
    '.chat{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--am-canvas)}',
    '.askd{position:absolute;inset:0;display:flex;background:var(--am-card)}.askd .chat{position:relative;inset:auto;flex:1;min-width:0}.askd .chh{display:none}',
    '.app.strip .askd .cvl{display:none}.app.strip .askd .chh{display:flex}',
    '.cvl{width:288px;flex:none;border-right:1px solid var(--am-line);padding:12px 8px 0;display:flex;flex-direction:column;gap:2px;overflow:hidden}',
    '.cvh{height:24px;display:flex;align-items:center;gap:10px;padding:0 8px;margin-bottom:18px;color:var(--am-mfg)}.cvh b{font-size:14px;font-weight:500;color:var(--am-fg)}',
    '.cvn{height:34px;flex:none;display:flex;align-items:center;gap:8px;padding:0 8px;border-radius:8px;font-size:12px;font-weight:500;letter-spacing:-.18px}',
    '.cvt{display:flex;margin:4px -8px 0;padding:0 8px;border-bottom:1px solid var(--am-line)}',
    '.cvt span{flex:1;height:36px;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--am-mfg);border-bottom:2px solid transparent;margin-bottom:-1px}',
    '.cvt .on{color:var(--am-fg);border-bottom-color:var(--am-sel)}',
    '.cvg{padding:14px 8px 6px;font-size:12px;line-height:18px;color:var(--am-mfg)}',
    '.cvi{height:34px;flex:none;display:flex;align-items:center;padding:0 4px 0 8px;border-radius:8px;font-size:12px;letter-spacing:-.18px;color:var(--am-fg)}',
    '.cvi span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cvi.on{background:var(--am-muted)}',
    '.chh{height:48px;flex:none;display:flex;align-items:center;gap:8px;padding:0 24px;border-bottom:1px solid var(--am-border)}',
    '.chh .tt{flex:1;min-width:0;padding:0 4px;font-size:14px;line-height:21px;font-weight:500;letter-spacing:-.21px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.chh .ic:last-child{color:var(--am-mfg)}',
    '.msgs{position:relative;flex:1;min-height:0;overflow:hidden;padding:8px 8px 24px;display:flex;flex-direction:column;gap:24px}',
    '.emp{margin:auto;display:flex;flex-direction:column;align-items:center;gap:14px;font-size:16px;line-height:24px;font-weight:500;color:var(--am-fg);transition:opacity .25s}',
    '.emp .lg{width:40px;height:30px;color:var(--am-fg)}.emp .lg svg{width:100%;height:100%}',
    '.uq{align-self:flex-end;max-width:85%;display:flex;flex-direction:column;align-items:flex-end;gap:4px}',
    '.ub{background:rgba(59,91,169,.9);color:#FAFAFA;border-radius:16px;padding:10px 16px;font-size:14px;line-height:21px;letter-spacing:-.21px}',
    '.uacts{display:flex}.uacts span,.aacts span{width:28px;height:28px;display:flex;align-items:center;justify-content:center;color:var(--am-mfg)}',
    '.aw{display:flex;flex-direction:column;gap:4px}',
    '.ans{border:1px solid var(--am-border);border-radius:16px;padding:12px 16px;background:var(--am-card);font-size:14px;line-height:21px;letter-spacing:-.21px;color:var(--am-fg)}',
    '.ans p{margin:0 0 8px}.ans strong{font-weight:600}',
    '.ans .cite{cursor:pointer;margin-left:3px}.ans .cite:hover{text-decoration:underline}',
    '.asrc{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding-top:4px;font-size:12px;line-height:18px;color:var(--am-mfg);min-height:28px}',
    '.sch{height:24px;max-width:220px;border:1px solid var(--am-border);border-radius:999px;background:var(--am-card);padding:0 8px;display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--am-fg);cursor:pointer}',
    '.sch span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sch .ic,.cpt .ic{color:var(--am-bad)}.sch:hover{border-color:var(--am-faint)}',
    '.thk{display:flex;align-items:center;gap:8px;padding:0 4px;font-size:12px;line-height:18px;color:var(--am-mfg)}',
    '.thk .ic{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}',
    '.w.h,.ld .cite,.ld .sch{display:none}.w{animation:fadein .3s ease}.ans .cite,.ans .sch{animation:fadein .5s ease}@keyframes fadein{from{opacity:0}to{opacity:1}}',
    '.uq.in,.aw.in{animation:pin .3s cubic-bezier(.2,0,0,1)}',
    '.cmp{flex:none;padding:0 80px 8px 8px}',
    '.cbx{border:1px solid var(--am-border);border-radius:16px;padding:8px;background:var(--am-card);box-shadow:0 1px 2px rgba(0,0,0,.05);display:flex;flex-direction:column;gap:8px}',
    '.cta{min-height:33px;padding:6px 8px;font-size:14px;line-height:21px;letter-spacing:-.21px;color:var(--am-fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cta.ph{color:var(--am-mfg)}',
    '.cta.tp::after{content:"";display:inline-block;width:1px;height:16px;margin-left:1px;vertical-align:-3px;background:var(--am-fg)}',
    '.crow{display:flex;align-items:center;gap:6px}',
    '.cc{height:32px;border:1px solid var(--am-border);border-radius:999px;background:var(--am-card);padding:0 16px;display:flex;align-items:center;gap:6px;font-size:14px;font-weight:500;letter-spacing:-.21px;white-space:nowrap}',
    '.cc i{min-width:20px;height:20px;border-radius:10px;background:var(--am-mfg);color:var(--am-on-fill);font-style:normal;font-size:12px;line-height:20px;text-align:center;padding:0 6px}',
    '.app.narrow .cc span{display:none}.app.narrow .cmp{padding-right:64px}',
    '.snd{margin-left:auto;width:36px;height:36px;border-radius:50%;background:var(--am-pri);color:var(--am-pri-fg);display:flex;align-items:center;justify-content:center;opacity:.5;transition:opacity .2s}.snd.on{opacity:1}',
    /* a citation's passages, and the document viewer */
    '.cpop{position:absolute;z-index:6;width:288px;max-height:320px;overflow:hidden;background:var(--am-card);border:1px solid var(--am-border);border-radius:12px;padding:8px;box-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1);display:flex;flex-direction:column;gap:2px}',
    '.cpop[hidden]{display:none}.app.explore .cpop{overflow-y:auto}',
    '.cpi{display:flex;gap:10px;padding:8px;border-radius:8px;cursor:pointer;flex:none}.cpi:hover{background:var(--am-hov)}',
    '.cpn{margin-top:2px;height:20px;min-width:24px;border-radius:6px;background:var(--am-muted);color:var(--am-mfg);font-size:12px;line-height:20px;text-align:center;padding:0 4px;flex:none}',
    '.cpc{display:flex;flex-direction:column;gap:4px;min-width:0}',
    '.cpt{display:flex;align-items:center;gap:6px;font-size:12px;line-height:18px;font-weight:500;color:var(--am-fg);white-space:nowrap;overflow:hidden}',
    '.cpt span{overflow:hidden;text-overflow:ellipsis}.cpx{font-size:12px;line-height:16.5px;color:var(--am-mfg);overflow-wrap:anywhere}',
    '.dvo{position:absolute;inset:0;z-index:7;background:var(--am-veil);opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s}',
    '.dv{position:absolute;top:0;right:0;bottom:0;z-index:8;width:720px;max-width:calc(100% - 40px);background:var(--am-card);border-left:1px solid var(--am-border);box-shadow:0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1);display:flex;flex-direction:column;transform:translateX(102%);visibility:hidden;transition:transform .3s cubic-bezier(.2,0,0,1),visibility .3s}',
    '.dvw.on .dvo{opacity:1;visibility:visible}.dvw.on .dv{transform:none;visibility:visible}',
    '.dvh{height:56px;flex:none;display:flex;align-items:center;gap:8px;padding:0 12px;border-bottom:1px solid var(--am-border)}',
    '.dvh b{flex:1;min-width:0;padding:0 4px;font-size:18px;line-height:18px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.dvh span{width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:999px;color:var(--am-fg);flex:none}.dvh span.k:hover{background:var(--am-muted)}',
    '.dvb{position:relative;flex:1;min-height:0;overflow:hidden;background:var(--am-muted)}',
    '.pg{width:596px;max-width:calc(100% - 24px);min-height:844px;margin:8px auto 72px;background:#fff;border:1px solid var(--am-border);box-shadow:0 1px 2px rgba(0,0,0,.05);padding:56px 52px;font:9.5px/13px Arial,Helvetica,sans-serif;color:#111;user-select:text;-webkit-user-select:text}',
    '.pg p{margin:0}.pg .gap{height:10px}.pg b{font-weight:700}',
    '.pg mark{background:transparent;color:inherit;transition:background .3s,color .3s}.pg mark.on{background:#FBD89D;color:#67450B}',
    '.dvz{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);height:42px;padding:0 14px;border-radius:999px;background:var(--am-card);box-shadow:0 4px 14px rgba(0,0,0,.07),0 0 0 1px var(--am-ring-raised);display:flex;align-items:center;gap:6px;color:var(--am-pri);z-index:2}',
    '.dvz span{width:52px;text-align:center;font-size:12px;color:var(--am-mfg)}',
    /* the Strategy page: the same panel as the analysis pages, with three tabs */
    '.pane .stg{margin-top:0}',
    '.pane.paths{padding-bottom:97px}',
    '.stb[hidden]{display:none}',
    '.aci.opp{background:var(--am-bad-bg);color:var(--am-bad)}',
    '.trow .gi2{width:24px;height:24px;border-radius:6px;display:flex;align-items:center;justify-content:center;flex:none;margin-top:-2px}',
    '.tracks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}.app.narrow .tracks{grid-template-columns:minmax(0,1fr)}',
    '.trk{background:var(--am-card);border:1px solid var(--am-border);border-radius:12px;overflow:hidden}',
    '.trkh{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--am-line)}',
    '.trkh b{flex:1;min-width:0;font-size:15px;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.tst{display:grid;grid-template-columns:52px 16px minmax(0,1fr);padding:12px 16px;border-bottom:1px solid var(--am-row)}.tst:last-child{border-bottom:0}',
    '.tst time{font-size:12px;line-height:20px;color:var(--am-mfg)}.tst .dot{margin-top:6px}',
    '.tst p{margin:0;font-size:14px;line-height:20px}.tst .chip{margin-top:8px;gap:6px}.tst .chip .ic{color:var(--am-teal)}',
    '.tl{margin-bottom:20px;padding-bottom:10px}',
    '.tlr{display:grid;grid-template-columns:96px minmax(0,1fr);align-items:center;height:30px}.tlr>span{font-size:12px;color:var(--am-t600)}',
    '.tlr>div{position:relative;height:100%;border-left:1px solid var(--am-line-grid)}',
    '.tlr b{position:absolute;top:8px;height:14px;border-radius:7px}',
    '.tlr i{position:absolute;top:11px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:var(--am-card);box-shadow:0 0 0 1.5px var(--am-dot-ring)}',
    '.tla{height:24px}.tla>div{display:flex;border-left:0}.tla>div span{flex:1;text-align:center;font-size:12px;line-height:24px;color:var(--am-mfg);white-space:nowrap}',
    '.app.narrow .tlr{grid-template-columns:80px minmax(0,1fr)}',
    /* an argument: the page with its cards (Argument, Draft, Reasoning) and, next to or under them, Sources and Related */
    '.ap{position:absolute;inset:0;background:var(--am-canvas2);display:flex;flex-direction:column}',
    '.aph{height:61px;flex:none;display:flex;align-items:center;gap:12px;padding:0 24px;background:var(--am-card);border-bottom:1px solid var(--am-border)}',
    '.aph h1{flex:1;min-width:0;margin:0;font-size:24px;line-height:28.8px;font-weight:500;letter-spacing:-.36px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.own{height:28px;flex:none;padding:0 12px;border-radius:999px;background:var(--am-ok-bg);border:1px solid var(--am-ok-line);color:var(--am-ok);font-size:12px;line-height:26px;font-weight:500;letter-spacing:-.18px}',
    '.apc{position:relative;flex:1;min-height:0;overflow:hidden;padding:24px}.app.m9 .apc{padding:24px 32px}',
    '.apg{display:flex;flex-direction:column;gap:20px}.app.m9 .apg{flex-direction:row;align-items:flex-start}',
    '.apm{flex:1;min-width:0;display:flex;flex-direction:column;gap:20px}',
    '.apa{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start}.app.m9 .apa{width:320px;flex:none;display:flex;flex-direction:column;align-items:stretch}',
    '.app.narrow .apa{grid-template-columns:minmax(0,1fr)}',
    '.acd{background:var(--am-card);border:1px solid var(--am-border);border-radius:12px;overflow:hidden}',
    '.ahd{height:56px;display:flex;align-items:center;gap:10px;padding:0 20px}',
    '.ahd h3{flex:1;min-width:0;margin:0;font-size:18px;line-height:23.4px;font-weight:700;letter-spacing:-.18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ahd .ib{width:28px;height:28px;color:var(--am-fg);border-radius:999px}.ahd .k:hover{background:var(--am-muted)}',
    '.ahd .ib.tw .ic{transition:transform .2s}.acd.shut .ahd .ib.tw .ic{transform:rotate(-90deg)}',
    '.aq{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex:none}',
    '.aq.g{background:var(--am-ok-bg);color:var(--am-ok)}.aq.b{background:var(--am-brand-bg);color:#1E3A8A}.aq.a{background:var(--am-amber-bg);color:#F59E0B}.aq.m{background:var(--am-muted);color:var(--am-mfg)}',
    '.acb{border-top:1px solid var(--am-border);padding:16px 20px;font-size:14px;line-height:21px;letter-spacing:-.21px;color:var(--am-fg)}',
    '.acd.shut .acb{display:none}',
    '.acb p{margin:0 0 10px}.acb p:last-child{margin-bottom:0}.acb .ttl{font-weight:500}.acb h4{margin:14px 0 6px;font-size:14px;line-height:21px;font-weight:500}',
    '.acb h4.big{margin-top:0;font-size:16px;line-height:24px}',
    '.acb .srcs{margin-top:12px}',
    '.rt{display:flex;flex-direction:column;gap:8px}',
    '.rr{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;font-size:12px;line-height:18px;letter-spacing:-.18px}',
    '.rr.on{background:var(--am-muted);font-weight:500}.rr span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rk{display:flex;align-items:stretch}.rk>s{position:relative;width:16px;flex:none}',
    '.rk>s::before{content:"";position:absolute;left:8px;top:0;height:50%;width:1px;background:var(--am-border)}.rk>s::after{content:"";position:absolute;left:8px;top:50%;width:8px;height:1px;background:var(--am-border)}',
    '.rk .rr{flex:1;min-width:0}',
    '.rlg{display:flex;flex-wrap:wrap;gap:4px 12px;border-top:1px solid var(--am-border);padding-top:8px;font-size:12px;line-height:18px;color:var(--am-mfg)}',
    '.rlg span{display:flex;align-items:center;gap:6px}.rlg .dot{width:8px;height:8px}',
    '.ok{color:var(--am-ok)}.no{color:var(--am-bad)}',
    /* the Document Generator */
    '.dg{position:absolute;inset:0;display:flex;flex-direction:column;padding:24px 32px 18px;background:var(--am-canvas)}.app:not(.m9) .dg{padding:24px 24px 18px}',
    '.dg h2{margin:0;font-size:18px;line-height:23.4px;font-weight:700;letter-spacing:-.18px}.dg>p{margin:4px 0 0;font-size:12px;line-height:18px;color:var(--am-mfg)}',
    '.dgt{display:flex;align-items:center;gap:12px;margin-top:16px}',
    '.dgs{width:320px;height:39px;border:1px solid var(--am-border);border-radius:12px;background:var(--am-half);display:flex;align-items:center;gap:8px;padding:0 12px;color:var(--am-mfg);font-size:14px;letter-spacing:-.21px;min-width:0}',
    '.dgs span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.seg{margin-left:auto;display:flex;gap:4px;padding:4px;border:1px solid var(--am-border);border-radius:999px;background:var(--am-panel);flex:none}',
    '.seg span{height:28px;padding:0 10px;border-radius:999px;font-size:12px;line-height:28px;font-weight:500;letter-spacing:-.18px;color:var(--am-mfg);white-space:nowrap}',
    '.seg em{font-style:normal;margin-left:6px}.seg .on{background:var(--am-sel);color:var(--am-on-fill)}',
    '.dgb{flex:1;min-height:0;display:flex;gap:12px;margin-top:16px}',
    '.bw{width:320px;flex:none;background:var(--am-panel);border:1px solid var(--am-border);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}',
    '.app.narrow .bw{display:none}.app.narrow .dgs{width:auto;flex:1}',
    '.bwg{margin:0 6px 6px;border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:2px}.bwg.t{background:var(--am-teal-bg2)}.bwg.a{background:var(--am-amber-bg2)}',
    '.bwl{display:flex;align-items:center;gap:8px;height:24px;padding:0 8px;font-size:12px;letter-spacing:-.18px;color:var(--am-mfg)}.bwl .dot{width:6px;height:6px}',
    '.bwr{display:flex;align-items:center;gap:10px;height:30px;padding:0 8px;border-radius:6px;font-size:12px;letter-spacing:-.18px;color:var(--am-fg);transition:background .15s}',
    '.bwr span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bwr em{font-style:normal;color:var(--am-mfg)}',
    '.bwr.on{background:var(--am-fg-a05)}.bwr.k:hover{background:var(--am-fg-a04)}.bwr .chk{display:none;color:var(--am-sel)}.bwr.on .chk{display:block}',
    '.bwr .t{color:var(--am-teal)}.bwr .a{color:#F59E0B}',
    '.dgr{flex:1;min-width:0;background:var(--am-card);border:1px solid var(--am-border);border-radius:12px;padding:8px;display:flex;flex-direction:column;overflow:hidden}',
    '.dgh{padding:4px 8px 8px}.dgh b{display:block;font-size:14px;line-height:21px;font-weight:500;letter-spacing:-.21px}.dgh span{font-size:12px;line-height:18px;color:var(--am-mfg)}',
    '.dgl{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:2px}',
    '.dgi{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px;border-radius:6px;font-size:12px;letter-spacing:-.18px;flex:none}',
    '.dgi:hover{background:var(--am-hov)}.dgi span{flex:1;min-width:0}.dgi em{font-style:normal;font-size:11px;letter-spacing:.02em;color:var(--am-faint)}',
    '.dgi .dq{flex:none}.dq{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex:none}.dq.t{background:var(--am-teal-bg);color:var(--am-teal)}.dq.a{background:var(--am-amber-bg);color:#F59E0B}',
    '.dgf{margin-top:14px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font-size:12px;line-height:18px;color:var(--am-mfg)}',
    '.dgf b{display:flex;align-items:center;gap:6px;font-weight:500;color:var(--am-fg)}',
    '.dgl.in{animation:pin .28s cubic-bezier(.2,0,0,1)}',
    /* the map: a party or a relation in focus, as the app shows it */
    '.node,.pill{transition:box-shadow .2s,opacity .2s,border-color .2s,background-color .2s}.edge{transition:opacity .2s,stroke .2s}',
    '.nx{display:none;color:var(--am-mfg)}.node .nx{position:absolute;right:8px;top:7px}.node.pk .nx,.pill.pk .nx{display:block}.node.pk b{padding-right:18px}',
    '.graph.fo .node:not(.hi),.graph.fo .pill:not(.hi){opacity:.4}.graph.fo .edge:not(.hi){opacity:.25}.graph.fo .edge.hi{stroke:var(--am-sel)}',
    '.graph.fo .node.hi{border-color:var(--am-sel-a4);box-shadow:0 0 4px -1px var(--am-sel-a3),0 0 14px -5px var(--am-sel-a3)}',
    '.graph.fo .node.hi.opp{box-shadow:0 0 4px -1px rgba(239,68,68,.3),0 0 14px -5px rgba(239,68,68,.3)}.graph.fo .node.hi.client{box-shadow:0 0 4px -1px var(--am-ok-a30),0 0 14px -5px var(--am-ok-a30)}',
    '.graph .node.pk{border-color:var(--am-sel);background:var(--am-accent);box-shadow:0 0 0 2px var(--am-sel-a3),0 2px 6px -2px var(--am-sel-a42),0 8px 20px -6px var(--am-sel-a42)}',
    '.graph .node.pk.client{box-shadow:0 0 0 2px var(--am-sel-a3),0 2px 6px -2px var(--am-ok-a42),0 8px 20px -6px var(--am-ok-a42)}',
    '.graph .node.pk.opp{box-shadow:0 0 0 2px var(--am-sel-a3),0 2px 6px -2px rgba(239,68,68,.42),0 8px 20px -6px rgba(239,68,68,.42)}',
    '.graph .pill.pk{border-color:var(--am-sel);background:var(--am-accent);box-shadow:0 0 0 2px var(--am-sel-a3)}',
    /* the Show selector, with a party or a relation in focus */
    '.sel.on{height:32px;border-radius:12px;border-color:var(--am-sel-a4);background:var(--am-sel-a1);color:var(--am-sel);padding:0 8px 0 12px;gap:8px}',
    '.sel.on b{color:var(--am-sel);min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sel .cd{display:flex;gap:3px;flex:none}',
    '.cx{width:22px;height:22px;border-radius:6px;display:flex;align-items:center;justify-content:center;flex:none}.cx:hover{background:var(--am-sel-a12)}',
    /* "map": the map on the whole page, with the panel down to its tabs */
    '.app.fs .tab{cursor:default}.app.fs .tab:hover{color:var(--am-mfg)}.app.fs .tab.on:hover{color:var(--am-fg)}',
    /* the legal questions as the app now shows them: sections with the framework, the criteria and the reasoning */
    '.qs{border-top:1px solid var(--am-line-q);padding-top:24px;margin-top:24px}',
    '.qsh{margin:0;font-size:18px;line-height:23.4px;font-weight:700;letter-spacing:-.18px;color:var(--am-fg)}',
    '.qsl{padding-top:16px}',
    '.qf em{font-weight:500;width:max-content}.qf em .ic{transition:transform .2s}.qf.open em .ic{transform:rotate(90deg)}',
    '.qf .why{display:none;margin:6px 0 0 16px;color:var(--am-t700)}.qf.open .why{display:block}',
    '.how{display:inline-flex;align-items:center;gap:6px;padding:2px 0;font-size:12px;font-weight:500;line-height:18px;letter-spacing:-.18px;color:var(--am-mfg)}.how i{font-style:normal}',
    '.how .ic{transition:transform .2s}.how.open .ic{transform:rotate(90deg)}',
    '.howl{display:none;flex-direction:column;gap:8px;margin:8px 0 0;padding-left:20px;font-size:14px;line-height:21px;letter-spacing:-.21px;color:var(--am-fg)}.how.open+.howl{display:flex}',
    '.howl li span{display:block;margin-top:2px;font-size:12px;line-height:18px;letter-spacing:-.18px;color:var(--am-mfg)}',
    '.crl{display:flex;flex-direction:column;gap:8px;padding-top:16px}',
    '.cr{border:1px solid transparent;border-radius:12px;transition:background-color .2s,box-shadow .2s}.cr:hover{background:var(--am-muted-a40)}',
    '.cr.open{background:var(--am-card);box-shadow:0 2px 6px -2px rgba(0,0,0,.1),0 4px 10px -1px rgba(0,0,0,.1);margin:4px 0}',
    '.crh{display:flex;align-items:flex-start;gap:12px;padding:8px 12px}',
    '.crlead{width:16px;flex:none;display:flex;padding-top:2px}.crd{width:8px;height:8px;border-radius:50%;background:var(--am-mfg-a40);margin:4px 0 0 4px}',
    '.crk{color:var(--am-ok)}.crn{color:#F59E0B}',
    '.crt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.crt b{font-size:14px;line-height:21px;font-weight:500;letter-spacing:-.21px;color:var(--am-fg)}.crt span{font-size:12px;line-height:18px;letter-spacing:-.18px;color:var(--am-mfg)}',
    '.crc{color:var(--am-mfg);margin-top:2px;transition:transform .2s}.cr.open .crc{transform:rotate(180deg)}',
    '.crx{display:none;flex-direction:column;gap:20px;border-top:1px solid var(--am-border);background:var(--am-panel);padding:16px 12px;border-radius:0 0 12px 12px}.cr.open .crx{display:flex}',
    '.crx>div{display:flex;flex-direction:column;gap:8px}.crx>div+div{gap:2px}',
    '.crx em{font-style:normal;font-size:12px;line-height:18px;letter-spacing:-.18px;color:var(--am-mfg)}.crx p{margin:0;font-size:14px;line-height:21px;letter-spacing:-.21px;color:var(--am-fg)}',
    '.rs h6{margin:16px 0 8px;font-size:16px;line-height:24px;font-weight:500;letter-spacing:-.24px;color:var(--am-fg)}.rs h6:first-child{margin-top:0}',
    '.rs p{margin:0 0 8px;font-size:14px;line-height:21px;letter-spacing:-.21px;color:var(--am-fg)}',
    '.ulq{display:flex;align-items:flex-start;gap:12px;padding:8px 12px;border-radius:8px;transition:background-color .15s}.ulq:hover{background:var(--am-muted-a60)}',
    '.ulq>.ic{color:var(--am-mfg);margin-top:2.5px}.ulq .dot{margin-top:6.5px}',
    '.ulqt{flex:1;min-width:0}.ulqt b{display:block;font-size:14px;line-height:21px;font-weight:500;letter-spacing:-.21px;color:var(--am-fg)}',
    '.ulqt span{display:block;font-size:12px;line-height:18px;letter-spacing:-.18px;color:var(--am-mfg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.uqo{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--am-fg);flex:none;margin-top:-3px;opacity:0;transition:opacity .15s}.ulq:hover .uqo{opacity:1}',
    '.lgg>.nv{position:sticky;top:8px}',
    '@media (prefers-reduced-motion:reduce){.pane.in,.dgl.in,.uq.in,.aw.in,.w,.ans .cite,.ans .sch,.thk .ic{animation:none}.bar,.tab,.node,.pill,.edge,.pc,.dv,.dvo,.emp,.pg mark,.nvi,.bwr,.cr,.crc,.how .ic,.qf em .ic,.ulq,.uqo{transition:none}}'
  ].join('');

  /* ---------- markup ---------- */
  function railHTML() {
    var items = [['house', 'Home'], ['briefcase', 'Cases', 1], ['library', 'Libraries'], ['layout-template', 'Templates'],
      ['search', 'Research'], ['sparkles', 'Prompts']];
    return '<div class="rail"><div class="logo">' + logo('r') + '</div>' + items.map(function (it) {
      return '<div class="ritem' + (it[2] ? ' on' : '') + '">' + ic(it[0], 20) + '<span>' + it[1] + '</span></div>';
    }).join('') + '<div class="rfoot"><div class="orb">' + logo('o') + '</div><div class="me"><div class="av">D<i>···</i></div></div></div></div>';
  }
  function topHTML(crumbs) {
    var last = crumbs.length - 1;
    return '<div class="top"><div class="crumbs">' + crumbs.map(function (c, i) {
      return i === last ? '<b>' + esc(c) + '</b>' : esc(c) + ic('chevron-right', 14);
    }).join('') + '</div><div class="search">' + ic('search', 15) + '<span>Search…</span><i class="kbd">⌘K</i></div></div>';
  }
  function menuHTML(active) {
    function mi(icon, name, extra, on) {
      return '<div class="mi' + (on ? ' on' : '') + '">' + ic(icon, 16) + '<span>' + name + '</span>' + (extra || '') + '</div>';
    }
    return '<div class="menu"><div class="mtop">' + ic('panel-left-close', 16) + '</div>' +
      '<div class="case"><div class="h">H</div><div class="t"><b>Harry Logistics</b><span>Pre-proceedings</span></div>' + ic('chevrons-up-down', 16) + '</div>' +
      mi('info', 'Information') + mi('file-text', 'Documents', '<span class="n">6</span>') + mi('message-square', 'Ask alice', '', active === 'ask') +
      mi('chart-network', 'Analysis') + '<div class="mg">Intelligence</div>' + mi('radar', 'Factual analysis', '', active === 'factual') +
      mi('book-open-check', 'Legal analysis', '', active === 'legal') + mi('route', 'Strategy', '', active === 'strategy') + '<div class="mg">Work</div>' +
      mi('gallery-horizontal-end', 'Arguments', '', active === 'args') + mi('file-plus-corner', 'Document Generator', '', active === 'docgen') + '</div>';
  }

  /* where an edge runs between two nodes (graph units at 100%) */
  function geo(e) {
    var a = CASE.nodes[e.from], b = CASE.nodes[e.to];
    if (a.y === b.y) {
      var l = a.x < b.x ? a : b, r = a.x < b.x ? b : a, y = l.y + NH / 2;
      return { d: 'M' + (l.x + NW) + ' ' + y + 'L' + r.x + ' ' + y, x: (l.x + NW + r.x) / 2, y: y };
    }
    var ui = a.y < b.y ? e.from : e.to, wi = a.y < b.y ? e.to : e.from, u = CASE.nodes[ui], w = CASE.nodes[wi];
    var sx = u.x + NW / 2 + (SLOT[e.id + '@' + ui + ':b'] || 0), sy = u.y + NH;
    var tx = w.x + NW / 2 + (SLOT[e.id + '@' + wi + ':t'] || 0), ty = w.y, my = (sy + ty) / 2;
    return { d: 'M' + sx + ' ' + sy + 'C' + sx + ' ' + my + ' ' + tx + ' ' + my + ' ' + tx + ' ' + ty, x: (sx + tx) / 2, y: my };
  }
  function nodeHTML(id, n, click) {
    var dot = n.kind === 'client' ? COL.client : n.kind === 'opp' ? COL.opp : '';
    return '<div class="node ' + n.kind + (click ? ' k" data-node="' + id : '') + '" style="left:' + n.x + 'px;top:' + n.y + 'px">' +
      '<b>' + esc(n.name) + '</b><span>' + (dot ? '<i class="dot" style="background:' + dot + '"></i>' : '') + '<em>' + esc(n.role) + '</em></span>' +
      (click ? '<i class="nx">' + ic('ellipsis', 14) + '</i>' : '') + '</div>';
  }
  /* the map, or (edgeIds) only these lines and the parties they connect, as in a party's details */
  function graphHTML(edgeIds, click) {
    var edges = CASE.edges.filter(function (e) { return !edgeIds || edgeIds.indexOf(e.id) > -1; });
    var keep = edgeIds ? edges.reduce(function (o, e) { o[e.from] = o[e.to] = 1; return o; }, {}) : null;
    var svg = '<svg class="e" width="' + GW + '" height="' + GH + '" aria-hidden="true">' + edges.map(function (e) {
      return '<path class="edge' + (e.dash ? ' d' : '') + '" data-e="' + e.id + '" d="' + geo(e).d + '"/>';
    }).join('') + '</svg>';
    var pills = edges.map(function (e) {
      var g = geo(e);
      return '<div class="pill' + (click ? ' k" data-edge="' + e.id : '') + '" style="left:' + g.x + 'px;top:' + g.y + 'px"><span>' + esc(e.label) + '</span>' +
        (click ? '<i class="nx">' + ic('ellipsis', 14) + '</i>' : '') + '</div>';
    }).join('');
    var nodes = Object.keys(CASE.nodes).filter(function (id) { return !keep || keep[id]; }).map(function (id) { return nodeHTML(id, CASE.nodes[id], click); }).join('');
    return svg + pills + nodes;
  }
  /* the box around the parties of some lines, to fit them in a party's details */
  function bbox(edgeIds) {
    var b = [1e9, 1e9, -1e9, -1e9];
    CASE.edges.forEach(function (e) {
      if (edgeIds.indexOf(e.id) < 0) return;
      [e.from, e.to].forEach(function (k) {
        var n = CASE.nodes[k];
        b = [Math.min(b[0], n.x), Math.min(b[1], n.y), Math.max(b[2], n.x + NW), Math.max(b[3], n.y + NH)];
      });
    });
    return b;
  }
  function canvasHTML() {
    return '<div class="dots"></div><div class="cv"><div class="graph">' + graphHTML(null, true) + '</div>' +
      '<div class="ctl"><i>' + ic('info', 14) + '</i><i>' + ic('lock', 14) + '</i><i>' + ic('maximize-2', 14) + '</i><i>' + ic('plus', 14) + '</i></div>' +
      '<div class="zoom">' + ic('zoom-out', 18) + '<span>100%</span>' + ic('zoom-in', 18) + '</div>' +
      '<div class="loose">4 not in any relation</div></div>';
  }

  function legend(parts) {
    return '<div class="leg">' + parts.map(function (p) {
      return '<span><i style="background:' + p[2] + '"></i>' + p[0] + '<em>' + p[1] + '</em></span>';
    }).join('') + '</div>';
  }
  function gbar(parts) {
    return '<div class="gbar">' + parts.filter(function (p) { return p[1] > 0; }).map(function (p) {
      return '<i style="flex:' + p[1] + ' 1 0;background:' + p[2] + '"></i>';
    }).join('') + '</div>';
  }
  function overviewHTML() {
    var s = CASE.summary;
    return '<div class="pane ov" data-pane="overview"><div>' +
      '<div class="sum"><div class="lab">What this case is about</div>' + s.paras.map(function (p) {
        return '<p>' + esc(p[0]) + '<span class="cite">[' + p[1] + ']</span></p>';
      }).join('') + '<div class="cols3">' + s.cols.map(function (c) {
        return '<div><div class="lab">' + c[0] + '</div><p>' + esc(c[1]) + '</p></div>';
      }).join('') + '</div></div>' +
      '<div class="srcs">Sources:<span class="chip">6 sources' + ic('chevron-down', 13) + '</span></div><div class="hr"></div>' +
      '<div class="h3">The case at a glance</div><div class="glance">' + CASE.glance.map(function (g) {
        return '<div class="gc"><div class="gh"><span class="gi ' + g.tint + '">' + ic(g.icon, 16) + '</span><b>' + g.name + '</b><em>' + g.n + '</em></div>' +
          gbar(g.parts) + legend(g.parts) + '</div>';
      }).join('') + '</div></div></div>';
  }
  function toolbar(placeholder, addLabel, filter, caret) {
    return '<div class="tb"><div class="find">' + ic('search', 16) + placeholder + '</div>' + (filter ? '<div class="sq">' + ic('list-filter', 16) + '</div>' : '') +
      '<div class="sp"></div><div class="sq">' + ic('copy', 15) + '</div><div class="add">' + ic('plus', 15) + addLabel + (caret ? ic('chevron-down', 14) : '') + '</div></div>';
  }
  function chips(list) {
    return '<div class="chips">' + list.map(function (c) {
      return '<span class="chip"><i style="background:' + c[2] + '"></i>' + c[0] + '<em>' + c[1] + '</em></span>';
    }).join('') + '</div>';
  }
  /* a bar chart over months: data maps a month index to a number or [agreed, uncertain] */
  function unitFor(m) {
    var top = 1;
    Object.keys(m.data).forEach(function (k) {
      var v = m.data[k];
      top = Math.max(top, typeof v === 'number' ? v : v.reduce(function (x, y) { return x + y; }, 0));
    });
    return Math.floor(104 / top * 10) / 10;
  }
  function plot(m, unit, colors) {
    var grid = '<div class="grid" style="top:0"></div><div class="grid" style="top:33.3%"></div><div class="grid" style="top:66.6%"></div><div class="grid" style="bottom:0;border-top-style:solid;border-color:var(--am-line)"></div>';
    var slots = '', axis = '';
    for (var i = 0; i < m.count; i++) {
      var v = m.data[i], bars = '';
      if (v == null) bars = '<span class="o"></span>';
      else {
        var parts = typeof v === 'number' ? [v] : v;
        for (var j = parts.length - 1; j >= 0; j--) if (parts[j]) bars += '<i style="height:' + (parts[j] * unit - 2) + 'px;background:' + colors[j] + '"></i>';
      }
      slots += '<div class="slot">' + bars + '</div>';
      axis += '<span>' + (m.ticks[i] ? '<em>' + m.ticks[i] + '</em>' : '') + '</span>';
    }
    return '<div class="plot">' + grid + slots + '</div><div class="axis">' + axis + '</div>';
  }
  function filters(groups, head) {
    return '<div class="card">' + (head || '<div class="ch"><b>Filters</b>' + ic('panel-left-close', 15) + '</div>') + groups.map(function (g) {
      return '<div class="fl">' + g[0] + '</div>' + g[1].map(function (r) {
        return '<div class="fr"><span class="cb' + (r[3] ? ' on' : '') + '" style="flex:none">' + (r[3] ? ic('check', 11) : '') + '</span>' +
          (r[2] ? '<i style="background:' + r[2] + '"></i>' : '') + '<span>' + esc(r[0]) + '</span><em>' + r[1] + '</em></div>';
      }).join('');
    }).join('') + '</div>';
  }
  function factsHTML() {
    return '<div class="pane" data-pane="facts">' + toolbar('Search facts', 'Add fact') +
      '<div class="chart"><div class="chead"><b>Facts over time</b>' + chips([['Agreed', 78, COL.agreed], ['Uncertain', 21, COL.uncertain], ['Disputed', 6, COL.disputed]]) + '</div>' +
      plot(CASE.factMonths, unitFor(CASE.factMonths), [COL.agreed, COL.uncertain, COL.disputed]) + '</div>' +
      '<div class="two">' + filters(CASE.factFilters) + '<div>' + CASE.facts.map(function (g) {
        return '<div class="mh">' + g[0] + '</div>' + g[1].map(function (f) {
          return '<div class="row"><time>' + f[0] + '</time><i class="dot" style="background:' + COL[f[1]] + '"></i><p>' + esc(f[2]) + '</p></div>';
        }).join('');
      }).join('') + '</div></div></div>';
  }
  function actorRow(a, sel) {
    var dot = a[4] ? '<i class="dot" style="background:' + COL[a[4]] + '"></i>' : '';
    return '<div class="lrow' + (a[0] === sel ? ' on' : '') + (a[0] ? ' k" data-actor="' + a[0] : '') + '"><span class="ini">' + a[1] + '</span>' +
      '<div class="lt"><b>' + dot + '<span>' + esc(a[2]) + '</span></b><span>' + esc(a[3]) + '</span></div></div>';
  }
  /* the list of actors: the factual parties and the people; with a focus, only what it connects (keep) */
  function actorList(sel, keep) {
    var f = CASE.actors.list.filter(function (a) { return !keep || keep[a[0]]; });
    var p = CASE.actors.people.filter(function (a) { return !keep || keep[a[0]]; });
    function group(name, n, rows) {
      return '<div class="gl"><span>' + name + '<em>' + n + '</em></span>' + ic('chevron-up', 14) + '</div>' + rows.map(function (a) { return actorRow(a, sel); }).join('');
    }
    return group('Factual parties', f.length, f) + (p.length || !keep ? group('Other', keep ? p.length : 25, p) : '');
  }
  /* the buttons of a party's or relation's details: Focus, or Exit focus when it is the one in focus */
  function buttons(kind, id, foc) {
    var on = foc === id;
    return '<div class="acts"><span class="btn k" data-' + (on ? 'unfocus' : kind) + '="' + id + '">' + ic('crosshair', 14) + (on ? 'Exit focus' : 'Focus') + '</span>' +
      '<span class="btn">' + ic('pencil', 13) + 'Edit</span><span class="btn">' + ic('trash-2', 13) + 'Delete</span></div>';
  }
  function actorDetail(id, foc) {
    var d = CASE.actors.detail[id];
    return '<div class="dh"><span class="dav">' + d.ini + '</span><div class="dt"><h4>' + esc(d.name) +
      (d.badge ? '<span class="tag ' + d.badge[1] + '">' + d.badge[0] + '</span>' : '') + '</h4><p>' + esc(d.sub) + '</p></div>' + buttons('fn', id, foc) + '</div>' +
      '<div class="mini"><div class="graph" data-bb="' + bbox(d.edges).join(',') + '">' + graphHTML(d.edges, false) + '</div></div>' +
      '<p class="dtext">' + esc(d.text) + '<span class="cite">[1]</span></p>';
  }
  function actorsHTML() {
    return '<div class="pane" data-pane="actors">' + toolbar('Search name, alias or role', 'Add actor', true) +
      '<div class="two wide"><div class="card"><div class="ch"><b>Actors</b>' + ic('panel-left-close', 15) + '</div>' +
      '<div data-actors>' + actorList('ada', null) + '</div></div>' +
      '<div class="det" data-actor-detail>' + actorDetail('ada', null) + '</div></div></div>';
  }
  function relRow(id, sel) {
    var r = CASE.relations.detail[id], a = CASE.nodes[r.a], b = CASE.nodes[r.b];
    function side(n) {
      var c = n.kind === 'client' ? COL.client : n.kind === 'opp' ? COL.opp : '';
      return (c ? '<i class="dot" style="background:' + c + '"></i>' : '') + '<span>' + esc(n.name) + '</span>';
    }
    return '<div class="lrow' + (id === sel ? ' on' : '') + ' k" data-rel="' + id + '" style="height:auto;padding:9px 8px;display:block">' +
      '<div class="pair">' + side(a) + '<s' + (r.type === 'Contractual' ? '' : ' class="d"') + '></s>' + side(b) + '</div>' +
      '<div class="lt"><span style="margin-top:3px">' + esc(r.label) + '</span></div></div>';
  }
  /* the list of relations: between the factual parties and with the other actors; with a focus, only its lines */
  function relList(sel, keep) {
    var a = CASE.relations.parties.filter(function (id) { return !keep || keep[id]; });
    var b = CASE.relations.people.filter(function (id) { return !keep || keep[id]; });
    function group(name, n, ids) {
      return '<div class="gl"><span>' + name + '<em>' + n + '</em></span>' + ic('chevron-up', 14) + '</div>' + ids.map(function (id) { return relRow(id, sel); }).join('');
    }
    return (a.length || !keep ? group('Between factual parties', a.length, a) : '') + (b.length || !keep ? group('With third parties', keep ? b.length : 12, b) : '');
  }
  function relDetail(id, foc) {
    var r = CASE.relations.detail[id], a = CASE.nodes[r.a], b = CASE.nodes[r.b];
    function n(x, role) {
      var dot = x.kind === 'client' ? COL.client : x.kind === 'opp' ? COL.opp : '';
      return '<div class="node ' + x.kind + '"><b>' + esc(x.name) + '</b><span>' + (dot ? '<i class="dot" style="background:' + dot + '"></i>' : '') + '<em>' + esc(role) + '</em></span></div>';
    }
    return '<div class="dh"><span class="dav">' + ic('link-2', 16) + '</span><div class="dt"><h4>' + esc(a.name + ' – ' + b.name) + '</h4><p>' + esc(r.label) + '</p></div>' + buttons('fe', id, foc) + '</div>' +
      '<div class="rmini">' + n(a, r.aRole) + '<div class="rline' + (r.type === 'Contractual' ? '' : ' d') + '"><em>' + r.type + '</em></div>' + n(b, r.bRole) + '</div>' +
      '<p class="dtext">' + esc(r.text) + r.cite.map(function (c) { return '<span class="cite">[' + c + ']</span>'; }).join('') + '</p>' +
      '<div class="srcs">Sources:' + r.src.map(function (s) { return '<span class="chip">' + ic('file-text', 13, 'pdf') + esc(s) + '</span>'; }).join('') + '</div>';
  }
  function relationsHTML() {
    return '<div class="pane" data-pane="relations">' + toolbar('Search relations', 'Add relation', true) +
      '<div class="two wide"><div class="card"><div class="ch"><b>Relations</b>' + ic('panel-left-close', 15) + '</div>' +
      '<div data-rels>' + relList('rail', null) + '</div></div>' +
      '<div class="det" data-rel-detail>' + relDetail('rail', null) + '</div></div></div>';
  }
  function procedureHTML() {
    return '<div class="pane" data-pane="procedure">' + toolbar('Search steps', 'Add step') +
      '<div class="chart"><div class="chead"><b>Steps over time</b>' + chips([['Pre-procedural', 8, COL.pre], ['Procedural', 0, COL.proc]]) + '</div>' +
      plot(CASE.stepMonths, unitFor(CASE.stepMonths), [COL.pre]) + '</div>' +
      '<div class="two">' + filters(CASE.stepFilters) + '<div>' + CASE.steps.map(function (g) {
        return '<div class="mh">' + g[0] + '</div>' + g[1].map(function (s) {
          return '<div class="row"><time>' + s[0] + '</time><i class="dot" style="background:' + COL.pre + '"></i><p><b>Other step before proceedings</b><span>' + esc(s[1]) + '</span></p></div>';
        }).join('');
      }).join('') + '</div></div></div>';
  }
  function topicRows(rows, icon, color) {
    return rows.map(function (r) {
      var c = color || COL[r[0]], t = color ? r[0] : r[1], q = color ? r[1] : r[2];
      return '<div class="trow">' + ic(icon, 16) + '<i class="dot" style="background:' + c + '"></i><div><b>' + esc(t) + '</b><span>' + esc(q) + '</span></div>' + ic('chevron-down', 16) + '</div>';
    }).join('');
  }
  function positionsHTML() {
    return '<div class="pane" data-pane="positions">' + toolbar('Search topics', 'Add topic') +
      '<div class="two" style="margin-top:0">' + filters(CASE.positionFilters) + '<div><div class="mh">High<em>4</em></div>' +
      topicRows(CASE.positions, 'messages-square') + '</div></div></div>';
  }
  function openHTML() {
    var head = '<div class="ch"><b style="flex:none">Filters</b><span class="badge">1</span><span class="sp"></span><u>Clear filters</u>' + ic('panel-left-close', 15) + '</div>';
    return '<div class="pane" data-pane="open">' + toolbar('Search open items', 'Add', false, true) +
      '<div class="two" style="margin-top:0">' + filters(CASE.openFilters, head) + '<div><div class="mh">High importance<em>5</em></div>' +
      topicRows(CASE.open, 'file-question-mark', COL.uncertain) + '</div></div></div>';
  }
  /* the case menu as the app shows it below 1024 pixels: icons only */
  function stripHTML(active) {
    function si(icon, on) { return '<div class="si' + (on ? ' on' : '') + '">' + ic(icon, 16) + '</div>'; }
    return '<div class="smenu"><div class="sx">' + ic('panel-left-open', 16) + '</div><div class="sh">H</div>' +
      si('info') + si('file-text') + si('message-square', active === 'ask') + si('chart-network') + '<i class="ss"></i>' +
      si('radar', active === 'factual') + si('book-open-check', active === 'legal') + si('route', active === 'strategy') + '<i class="ss"></i>' + si('gallery-horizontal-end', active === 'args') + si('file-plus-corner', active === 'docgen') + '</div>';
  }
  /* the Rewrite screen of a drafted letter, as the Document Generator shows it: the letter with its source
     links on the left, the options it was written with on the right */
  function rewriteHTML() {
    function cited(s) { return esc(s).replace(/\[\[([^\]]+)\]\]/g, '<span class="cite rc">[$1]</span>'); }
    function p(x, tail) {
      return '<p' + (tail ? ' data-tail' : '') + '>' + (typeof x === 'string' ? cited(x) : x.map(esc).join('<br>')) + '</p>';
    }
    function row(icon, name, value) {
      return '<div class="orow">' + ic(icon, 16) + '<b>' + name + '</b><em>' + esc(value || '') + '</em>' + ic('chevron-down', 16, 'mut') + '</div>';
    }
    return '<div class="rw"><div class="rwh"><span class="bk">' + ic('arrow-left', 16) + '</span><b class="rwt">' + LETTER.type + '</b>' +
      '<div class="tg"><span class="on">Rewrite</span><span>Edit</span></div></div>' +
      '<div class="rwc scr"><div class="rwg"><div class="rwl">' +
      LETTER.head.map(function (x) { return p(x); }).join('') + LETTER.body.map(function (x) { return p(x); }).join('') +
      LETTER.end.map(function (x, i) { return p(x, i === 0); }).join('') +
      '<div class="srcs">Sources:<span class="chip">' + LETTER.sources + ' sources' + ic('chevron-down', 13) + '</span></div></div>' +
      '<div class="rwo"><div class="rwf">' +
      '<div class="og"><span class="ol">Opposing submission</span><div class="osel"><span>' + esc(LETTER.submission) + '</span>' + ic('chevron-down', 16, 'mut') + '</div></div>' +
      '<div class="og"><span class="ol">Instructions</span><div class="ota">' + esc(LETTER.instructions) + '</div></div>' +
      '<div class="og"><span class="ol">Sources</span>' + row('file-text', 'Case documents', 'All selected') + row('users', 'Opposing parties', LETTER.parties) +
      row('library', 'Internal library') + row('landmark', 'External library') + '</div>' +
      '<div class="ofoot"><span class="ogo">' + ic('wand-sparkles', 16) + 'Rewrite</span></div></div></div></div></div></div>';
  }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
  function plain(s) { return String(s).replace(/\s*\[\[[^\]]+\]\]/g, '').replace(/\*\*/g, ''); }

  /* the panel of an analysis page: the grip, an optional title row, the tabs and their panes. Over the map it can be
     pulled up ("snap"), as the app does when you scroll in it: the map is then hidden. On the full map ("fixed") it
     stays down, with only its tabs showing. */
  function panelHTML(o) {
    var tall = !!o.crumb;
    return '<div class="panel' + (o.snap ? ' snap' : '') + '"><div class="phead' + (tall ? ' tall' : '') + (o.grip === false ? ' ng' : '') + '">' +
      (o.grip === false ? '' : '<div class="grip"' + (o.fixed ? '' : ' data-snap') + '></div>') +
      (tall ? '<div class="pcr">' + o.crumb + '<span class="sp"></span>' + o.right + '</div>' : '') +
      '<div class="tabs">' + o.tabs.map(function (t) {
        return '<div class="tab' + (o.fixed ? '' : ' k') + '" data-tab="' + t.id + '">' + t.name + (t.n ? '<small>' + t.n + '</small>' : '') + '</div>';
      }).join('') + '<i class="bar"></i></div>' + (tall ? '' : o.right) + '</div>' +
      '<div class="pbody">' + o.panes + (o.extra || '') + '</div></div>';
  }
  /* the Show selector: everyone, or the party or relation in focus with an × to leave it */
  function selHTML(f) {
    if (!f) return ic('crosshair', 15) + '<span>Show</span><b>Everyone</b>' + ic('chevron-down', 15);
    var kinds, name;
    if (f.t === 'n') { kinds = [CASE.nodes[f.id].kind]; name = CASE.nodes[f.id].name; }
    else { var e = find(CASE.edges, f.id); kinds = [CASE.nodes[e.from].kind, CASE.nodes[e.to].kind]; name = e.label; }
    return ic('crosshair', 15) + '<span class="cd">' + kinds.map(function (k) { return '<i class="dot" style="background:' + (COL[k] || COL.other) + '"></i>'; }).join('') + '</span>' +
      '<b>' + esc(name) + '</b><span class="cx k" data-unfocus>' + ic('x', 14) + '</span>' + ic('chevron-down', 15);
  }
  function factualPanel(snap, fixed) {
    return panelHTML({ snap: snap, fixed: fixed, tabs: CASE.tabs,
      panes: overviewHTML() + factsHTML() + actorsHTML() + relationsHTML() + procedureHTML() + positionsHTML() + openHTML(),
      right: '<div class="pright"><div class="sel" data-sel>' + selHTML(null) + '</div>' +
        '<span class="ib"' + (fixed ? '' : ' data-snap') + '>' + ic(snap ? 'waypoints' : 'chevrons-up', 16) + '</span><span class="ib">' + ic('ellipsis', 16) + '</span></div>' });
  }

  /* ---- the legal analysis ---- */
  function ltoolbar(placeholder) {
    return '<div class="tb r"><div class="find">' + ic('search', 16) + placeholder + '</div><div class="sq">' + ic('list-filter', 16) + '</div>' +
      '<div class="sp"></div><div class="sq">' + ic('copy', 15) + '</div></div>';
  }
  function navGroup(label, rows) {
    return '<div class="nvg"><div class="nvgh">' + label + '<em>' + rows.length + '</em><span class="sp"></span><span class="ib">' + ic('chevron-up', 14) + '</span></div>' + rows.join('') + '</div>';
  }
  function claimRows(sel) {
    function rows(by) {
      return LEGAL.claims.filter(function (c) { return c.by === by; }).map(function (c) {
        return '<div class="nvi k' + (c.id === sel ? ' on' : '') + '" data-claim="' + c.id + '"><i class="dot" style="background:' + (c.done ? COL.agreed : 'var(--am-todo)') + '"></i>' +
          '<div><b>' + esc(c.title) + '</b><span>' + esc(c.from) + ' → ' + esc(c.to) + '</span></div></div>';
      });
    }
    return navGroup('By the client', rows(true)) + navGroup('Against the client', rows(false));
  }
  function claimDetail(id) {
    var c = find(LEGAL.claims, id);
    function grp(title, paras) { return '<div class="grp"><h5>' + title + '</h5>' + paras.map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('') + '</div>'; }
    return '<div class="lgh"><span class="lgi">' + ic('scale', 20) + '</span><div class="lgt"><h4>' + esc(c.title) + '</h4><p>' + esc(c.from) + ' → ' + esc(c.to) + '</p>' +
      '<dl class="dl"><dt>Arises in</dt><dd>' + esc(LEGAL.arises) + '</dd><dt>Type</dt><dd>Asserted</dd></dl></div>' +
      '<span class="del">' + ic('trash-2', 14) + 'Delete</span></div>' +
      '<p class="lgp">' + esc(c.text) + '</p>' +
      '<div class="abox"><div class="abl">Claim assessment</div>' + grp('Assessment', c.assess) +
      '<div class="grp"><h5>Relevant legal findings</h5>' + c.findings.map(function (f) { return '<h6>' + esc(f[0]) + '</h6><p>' + rich(f[1]) + '</p>'; }).join('') + '</div>' +
      grp('What supports the claim and what limits it', c.supports) + grp('What could still change the assessment', c.change) + '</div>' +
      '<div class="qs"><h5 class="qsh">Underlying legal questions</h5><div class="qsl">' + c.qs.map(function (qid) {
        var q = find(LEGAL.questions, qid);
        return '<div class="ulq k" data-lq="' + qid + '">' + ic('circle-question-mark', 16) + '<i class="dot" style="background:' + COL.agreed + '"></i>' +
          '<div class="ulqt"><b>' + esc(q.title) + '</b><span>' + esc(plain(q.conclusion)) + '</span></div><span class="uqo">' + ic('arrow-up-right', 14) + '</span>' + ic('chevron-down', 16) + '</div>';
      }).join('') + '</div></div>';
  }
  function questionRows(sel) {
    return LEGAL.groups.map(function (g, gi) {
      var qs = LEGAL.questions.filter(function (q) { return q.group === gi; });
      return qs.length ? navGroup(g, qs.map(function (q) {
        return '<div class="nvi k' + (q.id === sel ? ' on' : '') + '" data-q="' + q.id + '"><i class="dot" style="background:' + COL.agreed + '"></i>' +
          '<div><b>' + esc(q.title) + '</b><span>' + esc(plain(q.conclusion)) + '</span></div></div>';
      })) : '';
    }).join('');
  }
  /* a criterion: its status (met, not met or open; some are an exception or a defence), and what the app shows
     when it is opened: the kind of criterion, the rule, how it applies to the facts, and what holds it up */
  var CRIT = { me: ['k', 'Met, established'], ml: ['k', 'Met, likely'], nl: ['n', 'Not met, likely'], op: ['', 'Open'], na: ['', 'Not applicable'] };
  function critHTML(c) {
    var st = CRIT[c[0]], lead = st[0] === 'k' ? ic('check', 16, 'crk') : st[0] === 'n' ? ic('x', 16, 'crn') : '<i class="crd"></i>';
    return '<div class="cr"><div class="crh k" data-crit><span class="crlead">' + lead + '</span><div class="crt"><b>' + rich(c[2]) + '</b>' +
      '<span>' + (c[1] ? c[1] + ' · ' : '') + st[1] + '</span></div>' + ic('chevron-down', 16, 'crc') + '</div>' +
      '<div class="crx"><div><em>' + c[3] + '</em><p>' + rich(c[4]) + '</p></div><div><p>' + rich(c[5]) + '</p>' + (c[6] ? '<em>' + c[6] + '</em>' : '') + '</div></div></div>';
  }
  function questionDetail(id) {
    var q = find(LEGAL.questions, id);
    return '<div class="lgh"><span class="lgi">' + ic('circle-question-mark', 20) + '</span><div class="lgt"><h4>' + esc(q.title) + '</h4>' +
      '<p class="qsub">The whole matter · ' + LEGAL.groups[q.group] + '</p></div><span class="del">' + ic('trash-2', 14) + 'Delete</span></div>' +
      '<div class="lgq"><div class="abox"><div class="abl">Conclusion</div><p>' + rich(q.conclusion) + '</p></div></div>' +
      (q.text ? '<p class="lgp" style="margin-bottom:0">' + rich(q.text) + '</p>' : '') +
      '<div class="qs"><h5 class="qsh">Legal framework</h5><div class="qsl">' + q.frame.map(function (f) {
        return '<div class="qf"><a>' + esc(f[0]) + '</a><p>' + esc(f[1]) + '</p><em class="k" data-why>' + ic('chevron-right', 12) + 'Why it matters</em><p class="why">' + esc(f[2]) + '</p></div>';
      }).join('') +
      '<div class="how k" data-how>' + ic('chevron-right', 14) + 'How Alice applies it<i>' + q.how.length + '</i></div><ul class="howl">' + q.how.map(function (h) {
        return '<li>' + rich(h[0]) + '<span>' + esc(h[1]) + '</span></li>';
      }).join('') + '</ul></div></div>' +
      '<div class="qs" data-crits><h5 class="qsh">Criteria</h5><div class="crl">' + q.crit.map(critHTML).join('') + '</div></div>' +
      '<div class="qs rs"><h5 class="qsh">Reasoning</h5><div class="qsl">' + q.reason.map(function (r) {
        return '<h6>' + esc(r[0]) + '</h6>' + r[1].map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('');
      }).join('') + '</div></div>';
  }
  function assessmentHTML() {
    return '<div class="abox full"><div class="abl">Assessment of this matter</div>' + LEGAL.assessment.map(function (s) {
      return '<div class="grp"><h5>' + esc(s[0]) + '</h5>' + s[1].map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('') +
        (s[2] ? s[2].map(function (f) { return '<h6>' + esc(f[0]) + '</h6><p>' + rich(f[1]) + '</p>'; }).join('') : '') + '</div>';
    }).join('') + '</div>';
  }
  function legalHTML() {
    return panelHTML({ snap: true, tabs: LEGAL.tabs,
      crumb: '<span class="pc1">' + ic('layout-grid', 14) + '<em>Case assessment</em></span><i>/</i><b>' + ic('scale', 15) + '<span>' + esc(LEGAL.matter) + '</span></b>',
      right: '<div class="pright"><div class="sel">' + ic('crosshair', 15) + '<span>Show</span><b>The whole matter</b>' + ic('chevron-down', 15) + '</div>' +
        '<span class="ib">' + ic('waypoints', 16) + '</span><span class="ib">' + ic('ellipsis', 16) + '</span></div>',
      panes: '<div class="pane" data-pane="assessment">' + assessmentHTML() + '</div>' +
        '<div class="pane" data-pane="claims">' + ltoolbar('Search claims') + '<div class="lgg"><div class="nv"><div class="nvh"><b>Claims</b>' + ic('panel-left-close', 15) + '</div>' +
        '<div data-claims>' + claimRows('delay') + '</div></div><div class="lgd" data-claim-detail>' + claimDetail('delay') + '</div></div></div>' +
        '<div class="pane" data-pane="questions">' + ltoolbar('Search questions') + '<div class="lgg"><div class="nv"><div class="nvh"><b>Legal questions</b>' + ic('panel-left-close', 15) + '</div>' +
        '<div data-qs>' + questionRows('terms') + '</div></div><div class="lgd" data-q-detail>' + questionDetail('terms') + '</div></div></div>' });
  }

  /* ---- Ask Alice ---- */
  function askRich(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\s*\[\[([^\]]+)\]\]/g, function (m, k) { return '<sup class="cite" data-c="' + k + '">[' + k + ']</sup>'; });
  }
  /* in the whole app on a wide screen the app shows the list of conversations next to the chat, and no header */
  function convHTML() {
    function item(t, on) { return '<div class="cvi' + (on ? ' on' : '') + '"><span' + (on ? ' data-ttl' : '') + '>' + esc(t) + '</span></div>'; }
    return '<div class="cvl"><div class="cvh">' + ic('panel-left-close', 16) + '<b>Conversations</b></div>' +
      '<div class="cvn">' + ic('square-pen', 16) + 'New chat</div><div class="cvt"><span class="on">Personal</span><span>Shared</span></div>' +
      '<div class="cvg">Today</div>' + item(ASK.title, true) + item('Container costs claimed by Harry Logistics') +
      '<div class="cvg">Older</div>' + item('Terms of the order confirmation') + item('Timeline of the October shipments') + '</div>';
  }
  function askHTML(whole) {
    return (whole ? '<div class="askd">' + convHTML() : '') + '<div class="chat"><div class="chh">' + ic('menu', 16) + '<span class="tt" data-ttl>' + esc(ASK.title) + '</span>' + ic('plus', 16) + '</div>' +
      '<div class="msgs scr" data-msgs><div class="emp" data-emp hidden><span class="lg">' + logo('e') + '</span>Ask Alice anything about this case.</div>' +
      '<div class="uq" data-uq><div class="ub">' + esc(ASK.q) + '</div><div class="uacts"><span>' + ic('bookmark', 14) + '</span><span>' + ic('copy', 14) + '</span></div></div>' +
      '<div class="thk" data-thk hidden>' + ic('loader-circle', 14) + '<span data-thkt>Alice is thinking…</span></div>' +
      '<div class="aw" data-aw><div class="ans" data-ans>' + ASK.answer.map(function (p) { return '<p>' + askRich(p) + '</p>'; }).join('') +
      '<div class="asrc">Sources:' + ASK.sources.map(function (d) {
        return '<span class="sch" data-doc="' + d + '">' + ic('file-text', 12) + '<span>' + esc(ASK.docs[d].name) + '</span></span>';
      }).join('') + '</div></div><div class="aacts"><span>' + ic('copy', 14) + '</span></div></div></div>' +
      '<div class="cmp"><div class="cbx"><div class="cta ph" data-cta>Ask a question…</div><div class="crow">' +
      '<span class="cc">' + ic('files', 16) + '<span>Documents</span><i>6</i></span><span class="cc">' + ic('library', 16) + '<span>Internal library</span></span>' +
      '<span class="cc">' + ic('landmark', 16) + '<span>External library</span></span><span class="cc">' + ic('sparkles', 16) + '<span>Agent Alice</span></span>' +
      '<span class="snd">' + ic('arrow-up', 16) + '</span></div></div></div></div>' + (whole ? '</div>' : '') +
      '<div class="cpop" data-cpop hidden></div>';
  }
  /* the document viewer: a sheet over the whole app, as in the app */
  function viewerHTML() {
    return '<div class="dvw" data-dvw><div class="dvo" data-close></div><div class="dv"><div class="dvh"><span>' + ic('maximize-2', 16) + '</span><b data-dvt></b>' +
      '<span>' + ic('download', 16) + '</span><span class="k" data-close>' + ic('x', 16) + '</span></div>' +
      '<div class="dvb scr" data-dvb></div><div class="dvz">' + ic('zoom-out', 16) + '<span>100%</span>' + ic('zoom-in', 16) + '</div></div></div>';
  }
  /* the passages behind a citation, as the app lists them when you point at it */
  function citeCard(key) {
    return (ASK.groups[key] || []).map(function (n) {
      var c = ASK.cites[n], d = ASK.docs[c[0]], line = d.lines.filter(function (l) { return l[0] === c[1]; })[0];
      return '<div class="cpi" data-n="' + n + '"><span class="cpn">' + n + '</span><span class="cpc"><span class="cpt">' + ic('file-text', 14) +
        '<span>' + esc(d.name) + '</span></span><span class="cpx">' + esc(line ? line[1] : '') + '</span></span></div>';
    }).join('');
  }
  /* a page of a document, as the viewer shows it; the passages a citation points to can be marked */
  function docPage(key) {
    return '<div class="pg">' + ASK.docs[key].lines.map(function (l) {
      if (l[0] === 's') return '<div class="gap"></div>';
      if (l[0] === 'k') return '<p><b>' + esc(l[1]) + '</b> ' + esc(l[2]) + '</p>';
      if (l[0] === 'b') return '<p><b>' + esc(l[1]) + '</b></p>';
      if (l[0] === 't') return '<p>' + esc(l[1]) + '</p>';
      return '<p><mark data-p="' + l[0] + '">' + esc(l[1]) + '</mark></p>';
    }).join('') + '</div>';
  }

  /* ---- Strategy ---- */
  function pathNo(i) { return 'Path 0' + (i + 1); }
  function argsHTML(i) {
    var p = STRAT.paths[i];
    function card(a, opp) {
      return '<div class="ac"><span class="aci' + (opp ? ' opp' : '') + '">' + ic('messages-square', 15) + '</span><p>' + esc(a[0]) +
        '<span class="chip">' + ic('file-text', 13, 'pdf') + esc(DOCS[a[1]]) + '</span></p></div>';
    }
    return '<div class="sah"><span>Arguments in this direction</span><span class="cnt">' + p.args.length + '</span></div>' +
      p.args.map(function (a) { return card(a); }).join('') +
      '<div class="sah" style="margin-top:16px"><span>How the other side may respond</span><span class="cnt">' + p.resp.length + '</span></div>' +
      p.resp.map(function (a) { return card(a, true); }).join('');
  }
  function pathsHTML() {
    var risk = { medium: COL.uncertain, low: COL.client };
    return '<div class="pane paths" data-pane="paths"><div class="stg"><div class="stp">' + STRAT.paths.map(function (p, i) {
      var n = p.args.length;
      return '<div class="pc k' + (i ? '' : ' on') + '" data-path="' + i + '"><div class="pch"><span class="pcn">' + pathNo(i) + '</span><b>' + esc(p.title) + '</b>' +
        '<span class="pct">' + p.tag + '</span></div><p>' + esc(p.text) + '</p><div class="pcm"><span><i class="dot" style="background:' + risk[p.risk] + '"></i>Risk: ' + p.risk +
        '</span><span>' + n + (n === 1 ? ' argument' : ' arguments') + '</span></div></div>';
    }).join('') + '</div><div data-args>' + argsHTML(0) + '</div></div></div>';
  }
  function strengthenHTML() {
    return '<div class="pane" data-pane="strengthen">' + toolbar('Search items', 'Add item') + '<div class="two" style="margin-top:0">' +
      filters(STRAT.strengthenFilters) + '<div>' + STRAT.strengthen.map(function (g) {
        return '<div class="mh">' + g[0] + '<em>' + g[3].length + '</em></div>' + g[3].map(function (r) {
          return '<div class="trow">' + ic(g[1], 16) + '<i class="dot" style="background:' + g[2] + '"></i><div><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div>' +
            ic('chevron-down', 16) + '</div>';
        }).join('');
      }).join('') + '</div></div></div>';
  }
  /* the two tracks over the weeks, drawn like the app's charts */
  function timelineHTML() {
    var cols = 8, axis = '';
    for (var w = 1; w <= cols; w++) axis += '<span>' + (w === 1 ? 'Week 1' : w) + '</span>';
    return '<div class="chart tl"><div class="chead"><b>Timeline</b>' + chips([['Negotiation', 3, COL.pre], ['Proceedings', 3, COL.proc]]) + '</div>' +
      STRAT.next.map(function (t, i) {
        var m = t.weeks.match(/(\d+)–(\d+)/), a = +m[1], b = +m[2];
        return '<div class="tlr"><span>' + (i ? 'Proceedings' : 'Negotiation') + '</span><div><b style="left:' + ((a - 1) / cols * 100) + '%;width:' + ((b - a + 1) / cols * 100) +
          '%;background:' + (i ? COL.proc : COL.pre) + '"></b>' + t.steps.map(function (s) {
            return '<i style="left:' + ((+s[0].replace(/\D/g, '') - 0.5) / cols * 100) + '%"></i>';
          }).join('') + '</div></div>';
      }).join('') + '<div class="tlr tla"><span></span><div>' + axis + '</div></div></div>';
  }
  function nextHTML() {
    return '<div class="pane" data-pane="next">' + toolbar('Search steps', 'Add step') + timelineHTML() + '<div class="tracks">' + STRAT.next.map(function (t, i) {
      return '<div class="trk"><div class="trkh"><span class="aq ' + (i ? 'b' : 'g') + '">' + ic(t.icon, 16) + '</span><b>' + esc(t.title) + '</b><span class="pct">' + t.weeks + '</span></div>' +
        t.steps.map(function (s) {
          return '<div class="tst"><time>' + s[0] + '</time><i class="dot" style="background:' + (i ? COL.proc : COL.pre) + '"></i><div><p>' + esc(s[1]) + '</p>' +
            (s[2] ? '<span class="chip">' + ic(s[2][0], 13) + esc(s[2][1]) + '</span>' : '') + '</div></div>';
        }).join('') + '</div>';
    }).join('') + '</div></div>';
  }
  function strategyHTML() {
    return panelHTML({ snap: true, grip: false, tabs: STRAT.tabs,
      crumb: '<span class="pc1">' + ic('route', 14) + '<em>Strategy</em></span><i>/</i><b>' + ic('target', 15) + '<span>' + esc(STRAT.objective) + '</span></b>',
      right: '<div class="pright"><div class="tg"><span>Objective view</span><span class="on">Client perspective</span></div><span class="ib">' + ic('ellipsis', 16) + '</span></div>',
      panes: pathsHTML() + strengthenHTML() + nextHTML(),
      extra: '<div class="stb" data-stb><div><span>Chosen direction</span><b data-chosen>' + pathNo(0) + ' · ' + esc(STRAT.paths[0].title) + '</b></div>' +
        '<span class="stgo">' + ic('wand-sparkles', 16) + 'Draft the arguments</span></div>' });
  }

  /* ---- an argument ---- */
  function cardHTML(o) {
    return '<div class="acd' + (o.shut ? ' shut' : '') + '"><div class="ahd' + (o.toggle ? ' k" data-toggle="1' : '') + '"><span class="aq ' + o.tint + '">' + ic(o.icon, 16) + '</span>' +
      '<h3>' + o.title + '</h3>' + o.btns.map(function (b) { return '<span class="ib' + (b === 'chevron-down' ? ' tw' : '') + '">' + ic(b, 15) + '</span>'; }).join('') + '</div>' +
      (o.body ? '<div class="acb">' + o.body + '</div>' : '') + '</div>';
  }
  function argumentHTML() {
    function cited(p) { return '<p>' + rich(p) + '</p>'; }
    var tools = ['refresh-cw', 'wand-sparkles', 'pencil', 'copy', 'chevron-down'];
    var main = cardHTML({ tint: 'g', icon: 'messages-square', title: 'Argument', btns: ['pencil', 'copy', 'chevron-down'], toggle: true, body: '<p>' + esc(ARG.claim) + '</p>' }) +
      cardHTML({ tint: 'b', icon: 'pen-line', title: 'Draft', btns: tools, toggle: true,
        body: '<p class="ttl">' + esc(ARG.draftTitle) + '</p>' + ARG.draft.map(cited).join('') +
          '<div class="srcs">Sources:<span class="chip">' + ARG.sources + ' sources' + ic('chevron-down', 13) + '</span></div>' }) +
      cardHTML({ tint: 'a', icon: 'lightbulb', title: 'Reasoning', btns: tools, toggle: true, shut: true,
        body: '<h4 class="big">' + esc(ARG.reasoningTitle) + '</h4>' + ARG.reasoning.map(function (s) { return '<h4>' + esc(s[0]) + '</h4>' + s[1].map(cited).join(''); }).join('') });
    var aside = cardHTML({ tint: 'm', icon: 'folder-open', title: 'Sources', btns: ['pencil', 'chevron-down'], shut: true }) +
      cardHTML({ tint: 'm', icon: 'git-branch', title: 'Related', btns: ['maximize-2', 'chevron-down'], toggle: true,
        body: '<div class="rt"><div class="rr on">' + ic('message-square', 16, 'ok') + '<span>' + esc(ARG.title) + '</span></div>' +
          '<div class="rk"><s></s><div class="rr">' + ic('message-square', 16, 'no') + '<span>' + esc(ARG.counter) + '</span></div></div>' +
          '<div class="rlg"><span><i class="dot" style="background:var(--am-ok)"></i>Own</span><span><i class="dot" style="background:var(--am-bad)"></i>Opposing</span></div></div>' });
    return '<div class="ap"><div class="aph"><span class="bk">' + ic('arrow-left', 16) + '</span><h1>' + esc(ARG.title) + '</h1><span class="own">Own</span>' +
      '<span class="ib">' + ic('ellipsis', 16) + '</span></div><div class="apc scr"><div class="apg"><div class="apm">' + main + '</div><div class="apa">' + aside + '</div></div></div></div>';
  }

  /* ---- the Document Generator, with the firm's templates ---- */
  function browseHTML(sel) {
    var all = TPL.folders.reduce(function (n, f) { return n + f.items.length; }, 0);
    function row(id, icon, tint, name, n) {
      return '<div class="bwr k' + (id === sel ? ' on' : '') + '" data-dg="' + id + '">' + ic(icon, 16, tint) + '<span>' + esc(name) + '</span><em>' + n + '</em>' + ic('check', 16, 'chk') + '</div>';
    }
    return '<div class="bwg t"><div class="bwl"><i class="dot" style="background:var(--am-teal)"></i>Drafted by Alice</div>' + row('alice', 'sparkles', 't', 'Alice documents', TPL.alice.length) + '</div>' +
      '<div class="bwg a"><div class="bwl"><i class="dot" style="background:#F59E0B"></i>Your templates</div>' + row('all', 'library', 'a', 'All templates', all) +
      TPL.folders.map(function (f) { return row(f.id, 'folder', 'a', f.name, f.items.length); }).join('') + '</div>';
  }
  function docListHTML(sel) {
    if (sel === 'alice') {
      return '<div class="dgh"><b>Alice documents</b><span>Alice writes these section by section from your case analysis.</span></div><div class="dgl scr" data-dgl>' +
        TPL.alice.map(function (d) { return '<div class="dgi"><span class="dq t">' + ic(d[0], 16) + '</span><span>' + esc(d[1]) + '</span></div>'; }).join('') + '</div>';
    }
    var fs = sel === 'all' ? TPL.folders : TPL.folders.filter(function (f) { return f.id === sel; }), items = [];
    fs.forEach(function (f) { f.items.forEach(function (t) { items.push([t, f.name]); }); });
    return '<div class="dgh"><b>' + esc(sel === 'all' ? 'All templates' : fs[0].name) + '</b><span>Your firm’s own Word templates. Alice fills them with the facts of this case.</span></div>' +
      '<div class="dgl scr" data-dgl>' + items.map(function (t) {
        return '<div class="dgi"><span class="dq a">' + ic('file-text', 16) + '</span><span>' + esc(t[0]) + '</span><em>' + (sel === 'all' ? esc(t[1]) : 'DOCX') + '</em></div>';
      }).join('') + '</div>';
  }
  function templatesHTML() {
    return '<div class="dg"><h2>Create a document</h2><p>Let Alice draft one from your case analysis, or fill one of your firm\'s templates.</p>' +
      '<div class="dgt"><div class="dgs">' + ic('search', 16) + '<span>Search documents and templates</span></div>' +
      '<div class="seg"><span>Drafted by Alice<em>8</em></span><span class="on">Create new</span></div></div>' +
      '<div class="dgb"><div class="bw"><div class="nvh"><b>Browse</b>' + ic('panel-left-close', 15) + '</div><div data-bw>' + browseHTML('demand') + '</div></div>' +
      '<div class="dgr" data-dgr>' + docListHTML('demand') + '</div></div>' +
      '<div class="dgf">Which document should we make next?<b>Suggest a document type' + ic('arrow-right', 14) + '</b></div></div>';
  }

  /* ---- the whole app, or one page of it ---- */
  var PAGES = { understand: 'Factual analysis', facts: 'Factual analysis', map: 'Factual analysis', legal: 'Legal analysis', ask: 'Ask alice',
    strategize: 'Strategy', strategy: 'Strategy', argument: ['Arguments', ARG.title], execute: ['Document Generator', LETTER.name],
    rewrite: ['Document Generator', LETTER.name], templates: 'Document Generator' };
  var ACTIVE = { understand: 'factual', facts: 'factual', map: 'factual', legal: 'legal', ask: 'ask', strategize: 'strategy', strategy: 'strategy',
    argument: 'args', execute: 'docgen', rewrite: 'docgen', templates: 'docgen' };
  function pageHTML(view, whole) {
    switch (view) {
      case 'facts': return factualPanel(true);
      case 'understand': return canvasHTML() + factualPanel(false);
      case 'map': return canvasHTML() + factualPanel(false, true);
      case 'legal': return legalHTML();
      case 'ask': return askHTML(whole);
      case 'strategize': case 'strategy': return strategyHTML();
      case 'argument': return argumentHTML();
      case 'execute': case 'rewrite': return rewriteHTML();
      default: return templatesHTML();
    }
  }
  /* whole: the rail and the case menu around the page, as on Home; otherwise only the top bar and the page */
  function appHTML(view, whole) {
    var up = view === 'strategize' || view === 'strategy';
    var inner = topHTML(['Cases', 'Harry Logistics'].concat(PAGES[view])) + (whole ? menuHTML(ACTIVE[view]) + stripHTML(ACTIVE[view]) : '') +
      '<div class="main">' + pageHTML(view, whole) + '<div class="fab' + (up ? ' up' : '') + '">' + logo('f') + '</div></div>' + (view === 'ask' ? viewerHTML() : '');
    return whole ? '<div class="app">' + railHTML() + inner + '</div>' : '<div class="app focus">' + inner + '</div>';
  }

  /* the dark drawing: the same parts in the colours of the app's dark mode */
  var DARK = ':host{color-scheme:dark;--am-fg:#FAFAFA;--am-mfg:#A1A1AA;--am-faint:#71717A;--am-t700:#D4D4D8;--am-t800:#FAFAFA;--am-t600:#A1A1AA;--am-badge:#A1A1AA;--am-pri:#FAFAFA;--am-pri-fg:#18181B;--am-tile:#FAFAFA;--am-tile-fg:#18181B;--am-on-fill:#09090B;--am-card:#09090B;--am-kbd:#27272A;--am-canvas:#141417;--am-canvas2:#141417;--am-map:#27272A;--am-panel:#141417;--am-muted:#27272A;--am-soft:#27272A;--am-row-on:#27272A;--am-row-hov:#1E1E21;--am-row-hov2:#1E1E21;--am-hov:#18181B;--am-rail-on:#27272A;--am-sel-row:rgba(59,130,246,.12);--am-search:rgba(9,9,11,.5);--am-half:rgba(9,9,11,.5);--am-accent:#101622;--am-accent2:#101622;--am-accent-line:rgba(59,130,246,.3);--am-chrome0:#0A0A0F;--am-chrome1:#0B0D15;--am-chrome2:#0C0F1A;--am-orb:#09090B;--am-orb-line:#3F3F46;--am-border:#3F3F46;--am-line:#3F3F46;--am-line-top:#3F3F46;--am-line-rail:#3F3F46;--am-line-sheet:#3F3F46;--am-line-grid:#3F3F46;--am-line-q:#3F3F46;--am-mark:#535359;--am-row:#232327;--am-dots:#4C4C50;--am-slot:#52525B;--am-todo:#52525B;--am-edge:rgba(161,161,170,.72);--am-mfg-a40:rgba(161,161,170,.4);--am-muted-a40:rgba(39,39,42,.4);--am-muted-a60:rgba(39,39,42,.6);--am-veil:rgba(0,0,0,.5);--am-fg-a05:rgba(250,250,250,.06);--am-fg-a04:rgba(250,250,250,.04);--am-dot-ring:rgba(250,250,250,.22);--am-sel:#3B82F6;--am-brand-bg:rgba(30,58,138,.25);--am-ok:#22C55E;--am-ok-text:#22C55E;--am-ok-bg:rgba(34,197,94,.1);--am-ok-bg2:rgba(34,197,94,.1);--am-ok-bg3:rgba(34,197,94,.1);--am-ok-line:rgba(34,197,94,.3);--am-ok-line2:rgba(34,197,94,.3);--am-bad:#FF8A80;--am-bad-text:#FF8A80;--am-pdf:#FF8A80;--am-bad-bg:rgba(255,138,128,.1);--am-bad-line:rgba(255,138,128,.3);--am-amber-bg:rgba(245,158,11,.1);--am-amber-bg2:rgba(245,158,11,.05);--am-teal:#8FD8DE;--am-teal-bg:rgba(143,216,222,.1);--am-teal-bg2:rgba(143,216,222,.05);--am-info:#60A5FA;--am-link:#3B82F6;--am-agreed:#5B8BD0;--am-uncertain:#BB8628;--am-disputed:#D43F5E;--am-ring-raised:#3F3F46;--am-ring-ctl:#3F3F46;--am-fab-ring:rgba(255,255,255,.14);--am-rel-other:rgba(138,143,79,.4);--am-pre:rgba(79,143,121,.4);--am-gi-blue:rgba(74,111,168,.12);--am-gi-olive:rgba(125,130,71,.12);--am-gi-green:rgba(79,143,121,.12);--am-gi-red:rgba(194,65,53,.12);--am-party-edge:#4168AC;--am-party-glow:rgba(65,104,172,.25);--am-client-edge:#418D58;--am-client-glow:rgba(34,197,94,.12);--am-opp-edge:#A84A49;--am-opp-glow:rgba(239,68,68,.12);--am-ok-a30:rgba(34,197,94,.3);--am-ok-a42:rgba(34,197,94,.42);--am-sel-a1:rgba(59,130,246,.1);--am-sel-a12:rgba(59,130,246,.12);--am-sel-a14:rgba(59,130,246,.14);--am-sel-a2:rgba(59,130,246,.2);--am-sel-a3:rgba(59,130,246,.3);--am-sel-a4:rgba(59,130,246,.4);--am-sel-a42:rgba(59,130,246,.42)}';

  /* ---------- light and dark ---------- */
  /* the drawing follows the page: dark while <html> has data-theme="dark", light otherwise;
     data-alice-theme="dark" or "light" on the element fixes it for that drawing */
  var SHADES = [];
  function wantsDark(host) {
    var t = (host.getAttribute('data-alice-theme') || '').toLowerCase();
    if (t === 'dark' || t === 'light') return t === 'dark';
    return (document.documentElement.getAttribute('data-theme') || '').toLowerCase() === 'dark';
  }
  if ('MutationObserver' in window) new MutationObserver(function () { SHADES.forEach(function (f) { f(); }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- behaviour ---------- */
  var LABELS = { understand: CASE.label, facts: CASE.label, map: CASE.label, strategize: STRAT.label, strategy: STRAT.label,
    execute: LETTER.label, rewrite: LETTER.label, legal: LEGAL.label, ask: ASK.label, argument: ARG.label, templates: TPL.label };
  var START = { understand: 'overview', facts: 'facts', map: 'overview', legal: 'claims', strategize: 'paths', strategy: 'paths' };

  function mount(host) {
    if (host.shadowRoot) return;
    var asked = (host.getAttribute('data-alice-mockup') || '').toLowerCase();
    var view = FULL[asked] || FOCUS[asked] ? asked : 'understand';
    var whole = !!FULL[view] || host.hasAttribute('data-alice-app'), focus = !whole;   /* data-alice-app: the whole app around one page */
    var full = view === 'map';                  /* the map on the whole page, the panel down to its tabs */
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style><style data-shade></style>' + appHTML(view, whole);
    var shadeEl = root.querySelector('style[data-shade]');
    function shade(first) {
      var css = wantsDark(host) ? DARK : '', app = root.querySelector('.app');
      if (shadeEl.textContent === css) return;
      if (!first && app) app.classList.add('still');
      shadeEl.textContent = css;
      if (!first && app) requestAnimationFrame(function () { requestAnimationFrame(function () { app.classList.remove('still'); }); });
    }
    shade(true);
    SHADES.push(function () { shade(); });
    if ('MutationObserver' in window) new MutationObserver(function () { shade(); })
      .observe(host, { attributes: true, attributeFilter: ['data-alice-theme'] });
    if (!host.hasAttribute('role')) host.setAttribute('role', 'img');
    if (!host.hasAttribute('aria-label')) host.setAttribute('aria-label', LABELS[view]);
    if (!host.hasAttribute('data-nosnippet')) host.setAttribute('data-nosnippet', '');

    var $ = function (s) { return root.querySelector(s); };
    var app = $('.app'), main = $('.main'), cv = $('.cv'), graph = $('.cv .graph'), zoomLabel = $('.zoom span'), panel = $('.panel'), bar = $('.bar');
    var rwc = $('.rwc'), tail = $('[data-tail]'), fab = $('.fab'), stb = $('[data-stb]');
    var pop = $('[data-cpop]'), dvw = $('[data-dvw]'), msgs = $('[data-msgs]');
    var current = null, scale = 1, popT = 0, cvH = 0, snapped = false, snapLock = 0;
    var foc = null, curActor = 'ada', curRel = 'rail', critHold = false;
    if (full) app.classList.add('fs');
    /* with data-alice-explore, the analysis page behaves like the app: scrolling down slides the panel up over the
       map, then scrolls in the panel; scrolling up from its top brings the map back. The grip and the expand button
       do the same. */
    var canSnap = !!(cv && panel && !full && host.hasAttribute('data-alice-explore'));

    /* fit the drawing to the element: the app keeps its width and takes the element's height. The whole app is
       drawn at the desktop width (the tablet width in a small element); one page at least at the app's tablet
       width, so that its text stays readable */
    function layout() {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      var strip = !focus && w < 560, narrow = focus && w < 560;
      var DW = focus ? (narrow ? FN : Math.min(Math.max(w, FW), FX)) : strip ? WS : W;
      var mw = focus ? DW : DW - RAIL - (strip ? STRIP : MENU);
      var s = w / DW, H = Math.ceil(h / s);
      scale = s;
      app.classList.toggle('strip', strip);
      app.classList.toggle('narrow', narrow);
      app.classList.toggle('m9', mw >= 896);     /* the app's own breakpoints for its pages */
      app.classList.toggle('m10', mw >= 1000);
      app.style.width = DW + 'px';
      app.style.height = H + 'px';
      app.style.transform = 'scale(' + s + ')';
      closePop();
      /* the Rewrite screen in the whole app: in the tablet layout the app stacks the options under the letter, so
         show where the letter ends and they begin (the app's own view, scrolled down) */
      if (rwc && whole) rwc.scrollTop = strip && tail ? Math.max(0, tail.offsetTop - 8) : 0;
      if (cv) {
        var mainH = H - TOP;
        cvH = full ? mainH - 64 : Math.round(Math.min(Math.max(mainH * (strip ? 0.55 : 0.472), 230), 440));
        cv.style.height = cvH + 'px';
        panel.style.top = (snapped ? 0 : cvH) + 'px';
        placeGraph(mw);
      }
      fitMini();
      moveBar(false);
      tabInView();
      if (critHold) toCriteria();
    }
    /* the map: on the full page it fits between the controls on top and the zoom control (the app's "fit view", at
       least 50%: lower down it is cut off). Above the panel the app shows it larger and the panel
       covers its lower part, so there the rows from the top down to the client stay in view above the zoom control. */
    function placeGraph(mw) {
      var z, gx, gy;
      if (full) {
        var roomH = cvH - 54 - 70;
        z = Math.max(0.5, Math.floor(Math.min(1, roomH / GH, (mw - 64) / GW) * 20) / 20);
        gx = Math.round((mw - GW * z) / 2);
        gy = Math.round(54 + Math.max(0, (roomH - GH * z) / 2));
      } else {
        var rows = CASE.nodes.ada.y + NH;
        z = Math.floor(Math.min(1, Math.max(0.5, (cvH - 86) / rows), (mw - 64) / GW) * 20) / 20;
        gx = Math.round((mw - GW * z) / 2);
        gy = Math.round(cvH - 74 - rows * z);
      }
      graph.style.transform = 'translate(' + gx + 'px,' + gy + 'px) scale(' + z + ')';
      zoomLabel.textContent = Math.round(z * 100) + '%';
    }
    /* the small map in a party's details: its lines and the parties they connect, fitted to the box */
    function fitMini() {
      [].forEach.call(root.querySelectorAll('.mini .graph'), function (g) {
        var b = g.getAttribute('data-bb').split(',').map(Number), box = g.parentNode, bw = box.clientWidth, bh = box.clientHeight;
        if (!bw || !bh) return;
        var w = b[2] - b[0], h = b[3] - b[1], z = Math.min(0.9, (bw - 48) / w, (bh - 40) / h);
        g.style.transform = 'translate(' + Math.round((bw - w * z) / 2 - b[0] * z) + 'px,' + Math.round((bh - h * z) / 2 - b[1] * z) + 'px) scale(' + z + ')';
      });
    }
    /* data-alice-tab="criteria": the legal questions, scrolled so the criteria of the chosen question are at the top */
    function toCriteria() {
      var pane = root.querySelector('[data-pane="questions"]'), h = pane && pane.querySelector('[data-crits]');
      if (!h || !scale) return;
      pane.scrollTop = 0;
      pane.scrollTop = Math.max(0, Math.round((h.getBoundingClientRect().top - pane.getBoundingClientRect().top) / scale - 16));
    }
    /* keep the chosen tab in view where the row of tabs is cut off */
    function tabInView() {
      var t = root.querySelector('.tab.on');
      if (!t) return;
      var row = t.parentNode, right = t.offsetLeft + t.offsetWidth;
      if (right + 8 <= row.clientWidth) row.scrollLeft = 0;
      else if (right > row.scrollLeft + row.clientWidth || t.offsetLeft < row.scrollLeft) row.scrollLeft = right - row.clientWidth + 16;
    }
    function moveBar(animate) {
      var t = root.querySelector('.tab.on');
      if (!t || !bar) return;
      if (!animate) bar.style.transition = 'none';
      bar.style.width = t.offsetWidth + 'px';
      bar.style.transform = 'translateX(' + t.offsetLeft + 'px)';
      if (!animate) { bar.offsetWidth; bar.style.transition = ''; }
    }
    function setTab(id, quiet) {
      var pane = root.querySelector('[data-pane="' + id + '"]');
      if (!pane || id === current) return;
      if (current) {
        root.querySelector('[data-pane="' + current + '"]').classList.remove('on', 'in');
        root.querySelector('[data-tab="' + current + '"]').classList.remove('on');
      }
      var t = root.querySelector('[data-tab="' + id + '"]');
      t.classList.add('on');
      pane.classList.add('on');
      if (!quiet) pane.classList.add('in');
      pane.scrollTop = 0;
      current = id;
      if (stb) { stb.hidden = id !== 'paths'; fab.classList.toggle('up', id === 'paths'); }
      tabInView();
      moveBar(!quiet);
    }
    /* what a party or relation in focus connects on the map */
    function related(f) {
      var nodes = {}, edges = {};
      if (f.t === 'n') {
        nodes[f.id] = 1;
        CASE.edges.forEach(function (e) { if (e.from === f.id || e.to === f.id) { edges[e.id] = 1; nodes[e.from] = nodes[e.to] = 1; } });
      } else { var e = find(CASE.edges, f.id); edges[e.id] = 1; nodes[e.from] = nodes[e.to] = 1; }
      return { nodes: nodes, edges: edges };
    }
    function setActor(id) {
      var rows = root.querySelector('[data-actors]');
      if (!rows) return;
      var card = rows.parentNode;
      curActor = id;
      rows.innerHTML = actorList(id, foc ? related(foc).nodes : null);
      root.querySelector('[data-actor-detail]').innerHTML = actorDetail(id, foc && foc.id);
      fitMini();
      /* keep the chosen row in view, as the app does */
      var row = rows.querySelector('.on'), pane = card.closest('.pane');
      var vis = pane.clientHeight - card.offsetTop;
      card.scrollTop = row ? Math.max(0, row.offsetTop + row.offsetHeight + 12 - vis) : 0;
    }
    function setRel(id) {
      var rows = root.querySelector('[data-rels]');
      if (!rows) return;
      curRel = id;
      rows.innerHTML = relList(id, foc ? related(foc).edges : null);
      root.querySelector('[data-rel-detail]').innerHTML = relDetail(id, foc && foc.id);
    }
    /* a party ('n') or a relation ('e') in focus, as the app does it: it stays with what it connects, the rest fades,
       the Show selector names it and the tabs count what belongs to it. On the analysis page the panel shows its
       details; on the full map the panel stays down. setFocus(null) shows everyone again. */
    function setFocus(t, id) {
      if (!graph) return;
      foc = t ? { t: t, id: id } : null;
      var r = foc ? related(foc) : null;
      graph.classList.toggle('fo', !!foc);
      [].forEach.call(graph.querySelectorAll('[data-node]'), function (n) {
        var k = n.getAttribute('data-node');
        n.classList.toggle('hi', !!r && !!r.nodes[k]);
        n.classList.toggle('pk', !!foc && foc.t === 'n' && foc.id === k);
      });
      [].forEach.call(graph.querySelectorAll('[data-edge]'), function (p) {
        var k = p.getAttribute('data-edge');
        p.classList.toggle('hi', !!r && !!r.edges[k]);
        p.classList.toggle('pk', !!foc && foc.t === 'e' && foc.id === k);
      });
      [].forEach.call(graph.querySelectorAll('[data-e]'), function (p) { p.classList.toggle('hi', !!r && !!r.edges[p.getAttribute('data-e')]); });
      var sel = root.querySelector('[data-sel]');
      sel.classList.toggle('on', !!foc);
      sel.innerHTML = selHTML(foc);
      var c = foc && CASE.focus[id], n = foc ? { facts: c[0], actors: Object.keys(r.nodes).length, relations: Object.keys(r.edges).length,
        procedure: c[1], positions: c[2], open: c[3] } : null;
      CASE.tabs.forEach(function (tb) {
        var sm = root.querySelector('[data-tab="' + tb.id + '"] small');
        if (sm) sm.textContent = n ? n[tb.id] : tb.n;
      });
      if (full) { if (foc) setTab(foc.t === 'n' ? 'actors' : 'relations', true); }
      else if (foc && foc.t === 'n') { setActor(id); setTab('actors'); }
      else if (foc) { setRel(id); setTab('relations'); }
      else { setActor(curActor); setRel(curRel); }
      moveBar(false);
      tabInView();
    }
    /* Strategy: choosing a path shows its arguments and makes it the chosen direction */
    function setPath(i) {
      [].forEach.call(root.querySelectorAll('[data-path]'), function (c, j) { c.classList.toggle('on', j === i); });
      root.querySelector('[data-args]').innerHTML = argsHTML(i);
      root.querySelector('[data-chosen]').textContent = pathNo(i) + ' · ' + STRAT.paths[i].title;
    }
    function setClaim(id) {
      root.querySelector('[data-claims]').innerHTML = claimRows(id);
      root.querySelector('[data-claim-detail]').innerHTML = claimDetail(id);
    }
    function setQuestion(id) {
      root.querySelector('[data-qs]').innerHTML = questionRows(id);
      root.querySelector('[data-q-detail]').innerHTML = questionDetail(id);
      root.querySelector('[data-pane="questions"]').scrollTop = 0;
    }
    function setFolder(id) {
      root.querySelector('[data-bw]').innerHTML = browseHTML(id);
      var r = root.querySelector('[data-dgr]');
      r.innerHTML = docListHTML(id);
      if (!REDUCED) r.querySelector('[data-dgl]').classList.add('in');
    }

    /* Ask Alice: pointing at a citation lists its passages; clicking one, or a source, opens the document */
    function closePop() { if (pop && !pop.hidden) pop.hidden = true; }
    function showPop(el) {
      var key = el.getAttribute('data-c');
      if (!pop.hidden && pop.getAttribute('data-for') === key) return;
      pop.innerHTML = citeCard(key);
      pop.setAttribute('data-for', key);
      pop.hidden = false;
      var m = main.getBoundingClientRect(), r = el.getBoundingClientRect();
      var mw = m.width / scale, mh = m.height / scale, ph = pop.offsetHeight;
      var x = (r.left + r.width / 2 - m.left) / scale, top = (r.bottom - m.top) / scale + 6;
      if (top + ph > mh - 8) top = Math.max(8, (r.top - m.top) / scale - 6 - ph);
      pop.style.left = Math.round(Math.min(Math.max(8, x - 144), mw - 296)) + 'px';
      pop.style.top = Math.round(top) + 'px';
      pop.scrollTop = 0;
    }
    function citeClick(el) {
      var key = el.getAttribute('data-c'), list = ASK.groups[key] || [];
      if (list.length === 1) { var c = ASK.cites[list[0]]; openDoc(c[0], c[1]); }
      else if (pop.hidden || pop.getAttribute('data-for') !== key) showPop(el);
      else closePop();
    }
    function openDoc(key, passage) {
      closePop();
      var body = root.querySelector('[data-dvb]'), cited = {};
      root.querySelector('[data-dvt]').textContent = ASK.docs[key].name;
      body.innerHTML = docPage(key);
      Object.keys(ASK.cites).forEach(function (n) { if (ASK.cites[n][0] === key) cited[ASK.cites[n][1]] = 1; });
      [].forEach.call(body.querySelectorAll('mark'), function (mk) {
        var id = mk.getAttribute('data-p');
        if (passage ? id === passage : cited[id]) mk.classList.add('on');
      });
      dvw.classList.add('on');
      var first = body.querySelector('mark.on');
      body.scrollTop = first ? Math.max(0, first.offsetTop - Math.round(body.clientHeight * 0.3)) : 0;
    }
    function closeDoc() { if (dvw) dvw.classList.remove('on'); }

    /* the answer, as the app gives it: the question goes out, Alice thinks and searches, the answer streams in,
       and the citations and sources follow */
    var askT = [], words = null, played = false, seen = null;
    function after(fn, ms) { askT.push(setTimeout(fn, ms)); }
    function setTitle(t) { [].forEach.call(root.querySelectorAll('[data-ttl]'), function (e) { e.textContent = t; }); }
    function wrapWords(ans) {
      if (words) return words;
      words = [];
      [].forEach.call(ans.querySelectorAll('p'), function (p) {
        var walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), nodes = [], n;
        while ((n = walk.nextNode())) if (!n.parentNode.closest('.cite')) nodes.push(n);
        nodes.forEach(function (t) {
          var frag = document.createDocumentFragment();
          t.nodeValue.split(/(\s+)/).forEach(function (x) {
            if (!x) return;
            if (/^\s+$/.test(x)) { frag.appendChild(document.createTextNode(x)); return; }
            var sp = document.createElement('span');
            sp.className = 'w';
            sp.textContent = x;
            frag.appendChild(sp);
            words.push(sp);
          });
          t.parentNode.replaceChild(frag, t);
        });
      });
      return words;
    }
    function askState(final) {
      askT.forEach(clearTimeout);
      askT = [];
      var emp = $('[data-emp]'), uq = $('[data-uq]'), aw = $('[data-aw]'), cta = $('[data-cta]');
      emp.hidden = final;
      emp.style.opacity = '';
      uq.hidden = !final;
      aw.hidden = !final;
      $('[data-thk]').hidden = true;
      uq.classList.remove('in');
      aw.classList.remove('in');
      $('[data-ans]').classList.remove('ld');
      if (words) words.forEach(function (w) { w.classList.remove('h'); });
      cta.className = 'cta ph';
      cta.textContent = 'Ask a question…';
      $('.snd').classList.remove('on');
      setTitle(final ? ASK.title : 'New conversation');
      msgs.scrollTop = 0;
    }
    function askPlay() {
      played = true;
      if (seen) { seen.disconnect(); seen = null; }
      closeDoc();
      closePop();
      if (REDUCED) { askState(true); return; }
      askState(false);
      var cta = $('[data-cta]'), snd = $('.snd'), emp = $('[data-emp]'), uq = $('[data-uq]'), thk = $('[data-thk]'), thkt = $('[data-thkt]');
      var aw = $('[data-aw]'), ans = $('[data-ans]'), q = ASK.q, i = 0;
      wrapWords(ans);
      after(function type() {
        if (!i) { cta.className = 'cta tp'; snd.classList.add('on'); }
        i = Math.min(q.length, i + 2);
        cta.textContent = q.slice(0, i);
        if (i < q.length) after(type, 28); else after(send, 350);
      }, 600);
      function send() {
        cta.className = 'cta ph';
        cta.textContent = 'Ask a question…';
        snd.classList.remove('on');
        emp.style.opacity = '0';
        after(function () { emp.hidden = true; uq.hidden = false; uq.classList.add('in'); }, 200);
        after(function () { thkt.textContent = 'Alice is thinking…'; thk.hidden = false; }, 550);
        after(function () { thkt.textContent = 'Searching documents…'; }, 1500);
        after(stream, 2400);
      }
      function stream() {
        thk.hidden = true;
        ans.classList.add('ld');
        words.forEach(function (w) { w.classList.add('h'); });
        aw.hidden = false;
        aw.classList.add('in');
        var k = 0;
        (function tick() {
          var n = Math.min(words.length, k + 4);
          for (; k < n; k++) words[k].classList.remove('h');
          if (k < words.length) after(tick, 40); else after(done, 700);
        })();
      }
      function done() { ans.classList.remove('ld'); setTitle(ASK.title); }
    }

    /* clicks: tabs, parties and lines on the map (focus), rows in the lists, cards, folders, the criteria and the other
       folds of a legal question, citations and sources */
    root.addEventListener('click', function (ev) {
      var el = ev.target.closest('[data-tab],[data-node],[data-edge],[data-unfocus],[data-fn],[data-fe],[data-actor],[data-rel],[data-path],[data-claim],[data-q],[data-lq],[data-crit],[data-how],[data-why],[data-toggle],[data-dg],[data-c],[data-n],[data-doc],[data-close],[data-snap]');
      critHold = false;
      if (!el || !el.hasAttribute('data-c')) { if (!(el && el.hasAttribute('data-n'))) closePop(); }
      if (!el) {
        if (foc && ev.target.closest('.cv') && !ev.target.closest('.ctl,.zoom,.loose')) setFocus(null);
        return;
      }
      var d = el.dataset;
      if (d.tab) { if (!full) setTab(d.tab); }
      else if (d.node) setFocus(foc && foc.t === 'n' && foc.id === d.node ? null : 'n', d.node);
      else if (d.edge) setFocus(foc && foc.t === 'e' && foc.id === d.edge ? null : 'e', d.edge);
      else if (el.hasAttribute('data-unfocus')) setFocus(null);
      else if (d.fn) setFocus('n', d.fn);
      else if (d.fe) setFocus('e', d.fe);
      else if (d.lq) { setTab('questions'); setQuestion(d.lq); }
      else if (el.hasAttribute('data-crit')) el.parentNode.classList.toggle('open');
      else if (el.hasAttribute('data-how')) el.classList.toggle('open');
      else if (el.hasAttribute('data-why')) el.parentNode.classList.toggle('open');
      else if (d.actor) setActor(d.actor);
      else if (d.rel) setRel(d.rel);
      else if (d.path) setPath(+d.path);
      else if (d.claim) setClaim(d.claim);
      else if (d.q) setQuestion(d.q);
      else if (d.toggle) el.parentNode.classList.toggle('shut');
      else if (d.dg) setFolder(d.dg);
      else if (d.c) citeClick(el);
      else if (d.n) { var c = ASK.cites[d.n]; openDoc(c[0], c[1]); }
      else if (d.doc) openDoc(d.doc);
      else if (el.hasAttribute('data-close')) closeDoc();
      else if (el.hasAttribute('data-snap')) setSnap(!snapped);
    });
    if (pop) {
      root.addEventListener('pointerover', function (ev) {
        if (ev.pointerType && ev.pointerType !== 'mouse') return;
        var c = ev.target.closest('[data-c]');
        if (c || ev.target.closest('[data-cpop]')) clearTimeout(popT);
        if (c && (ASK.groups[c.getAttribute('data-c')] || []).length) showPop(c);
      });
      root.addEventListener('pointerout', function (ev) {
        if (ev.pointerType && ev.pointerType !== 'mouse') return;
        var from = ev.target.closest('[data-c],[data-cpop]'), to = ev.relatedTarget && ev.relatedTarget.closest ? ev.relatedTarget.closest('[data-c],[data-cpop]') : null;
        if (from && !to) { clearTimeout(popT); popT = setTimeout(closePop, 250); }
      });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { closePop(); closeDoc(); } });
    }

    /* data-alice-explore: after a click the visitor can scroll inside the drawing, until the pointer leaves it or
       they tap elsewhere on the page */
    host.addEventListener('wheel', function () { critHold = false; }, { passive: true });
    host.addEventListener('touchstart', function () { critHold = false; }, { passive: true });
    if (host.hasAttribute('data-alice-explore')) {
      host.addEventListener('pointerdown', function () { app.classList.add('explore'); });
      host.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') app.classList.remove('explore'); });
      document.addEventListener('pointerdown', function (ev) {
        if ((ev.composedPath ? ev.composedPath() : []).indexOf(host) < 0) app.classList.remove('explore');
      }, true);
    }

    function setSnap(on) {
      if (!canSnap || on === snapped) return;
      snapped = on;
      snapLock = Date.now() + 480;       /* one gesture moves the panel once; the next one scrolls in it */
      panel.classList.add('mv');
      panel.classList.toggle('snap', on);
      panel.style.top = (on ? 0 : cvH) + 'px';
      panel.querySelector('.pright [data-snap]').innerHTML = ic(on ? 'waypoints' : 'chevrons-up', 16);
      if (!on) root.querySelector('.pane.on').scrollTop = 0;
      setTimeout(function () { panel.classList.remove('mv'); }, 450);
    }
    if (canSnap) {
      [].forEach.call(root.querySelectorAll('[data-snap]'), function (e) { e.classList.add('k'); });
      main.addEventListener('wheel', function (ev) {
        if (!app.classList.contains('explore')) return;     /* until the visitor clicks in, the page scrolls */
        if (Date.now() < snapLock) { ev.preventDefault(); return; }
        var pane = root.querySelector('.pane.on');
        if (ev.deltaY > 0 && !snapped) { ev.preventDefault(); setSnap(true); }
        else if (ev.deltaY < 0 && snapped && pane.scrollTop <= 0) { ev.preventDefault(); setSnap(false); }
      }, { passive: false });
      var ty = null;
      main.addEventListener('touchstart', function (ev) { ty = ev.touches[0].clientY; }, { passive: true });
      main.addEventListener('touchmove', function (ev) {
        if (ty === null || !app.classList.contains('explore')) return;
        var dy = ev.touches[0].clientY - ty, pane = root.querySelector('.pane.on');
        if (Date.now() < snapLock) { if (ev.cancelable) ev.preventDefault(); return; }
        if (dy < -2 && !snapped) { if (ev.cancelable) ev.preventDefault(); setSnap(true); ty = null; }
        else if (dy > 2 && snapped && pane.scrollTop <= 0) { if (ev.cancelable) ev.preventDefault(); setSnap(false); ty = null; }
      }, { passive: false });
    }

    /* data-alice-tab: the tab to start on, and to switch to when the page changes it */
    function wanted() {
      var t = (host.getAttribute('data-alice-tab') || '').toLowerCase();
      if (t === 'criteria' && view === 'legal') return t;
      return /^[a-z]+$/.test(t) && root.querySelector('[data-pane="' + t + '"]') ? t : null;
    }
    function goTab(t, quiet) {
      critHold = t === 'criteria';
      setTab(critHold ? 'questions' : t, quiet);
      if (critHold) toCriteria();
    }
    if (panel) {
      goTab(wanted() || START[view], true);
      if ('MutationObserver' in window) new MutationObserver(function () { var t = wanted(); if (t) goTab(t); })
        .observe(host, { attributes: true, attributeFilter: ['data-alice-tab'] });
    }

    /* Ask Alice plays once, when at least half of it is on screen (or on the event "alice-mockup:play") */
    if (msgs) {
      host.addEventListener('alice-mockup:play', askPlay);
      if (REDUCED || !('IntersectionObserver' in window)) askState(true);
      else {
        askState(false);
        seen = new IntersectionObserver(function (en) { if (en[0].isIntersecting && !played) askPlay(); }, { threshold: 0.5 });
        seen.observe(host);
      }
    }

    layout();
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(host);
    else window.addEventListener('resize', layout);
    if (document.fonts) {                       /* text measures change once the fonts are in */
      if (document.fonts.ready) document.fonts.ready.then(layout);
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', layout);
    }
  }

  /* each drawing is made when its element comes near the screen; until then the element shows its still */
  function start(h) { try { mount(h); } catch (e) { if (window.console) console.warn('Alice mockup:', e); } }
  if ('IntersectionObserver' in window) {
    var near = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { near.unobserve(en.target); start(en.target); } });
    }, { rootMargin: '600px 0px' });
    hosts.forEach(function (h) { near.observe(h); });
  } else hosts.forEach(start);
})();
