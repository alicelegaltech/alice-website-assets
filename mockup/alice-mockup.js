/*! Alice website: app mockups. github.com/alicelegaltech/alice-website-assets
    Draws a coded copy of the Alice app inside every element with data-alice-mockup, so it stays sharp at
    any size: "understand" is the factual analysis of a case (its tabs can be clicked), "strategize" is the
    strategic paths for the client, each with its risk and the arguments behind it (a path can be clicked;
    the app has no strategy screen yet, so its layout follows the website's earlier still), and "execute" is
    the Rewrite screen of a letter Alice drafted in the Document Generator: the letter with its sources, next
    to the options it was written with (the submission it answers, instructions, sources).
    In a small element it shows the app's own tablet layout, with the case menu as a strip of icons; there the
    app puts the options under the letter, so "execute" shows the place where the letter ends and they begin.
    The case is fictional (Harry Logistics) and the text is English.
    Anything inside the element (the still image) stays as the fallback until this file has run.
    The drawing is hidden from screen readers and search snippets: the element gets role="img" and one
    short label, and should carry data-nosnippet in the page. Icons: Lucide (ISC licence). */
(function () {
  'use strict';
  if (!window.ShadowRoot || !Element.prototype.attachShadow) return;
  var hosts = [].slice.call(document.querySelectorAll('[data-alice-mockup]'));
  if (!hosts.length) return;

  var W = 1440, WS = 1000; /* the app is drawn at this width (WS in a small element), then scaled to fit */
  var RAIL = 80, MENU = 256, STRIP = 64, TOP = 48, MAIN = W - RAIL - MENU;
  var NW = 224, NH = 58; /* a node on the case map at 100% */

  /* ---------- icons ---------- */
  var ICONS = {"arrow-left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","book-open-check":"<path d=\"M12 21V7\"/><path d=\"m16 12 2 2 4-4\"/><path d=\"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3\"/>","briefcase":"<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","calendar-clock":"<path d=\"M16 14v2.2l1.6 1\"/><path d=\"M16 2v3\"/><path d=\"M21 7.338V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h2.338\"/><path d=\"M3 9h5.859\"/><path d=\"M8 2v3\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/>","chart-network":"<path d=\"m13.11 7.664 1.78 2.672\"/><path d=\"m14.162 12.788-3.324 1.424\"/><path d=\"m20 4-6.06 1.515\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><circle cx=\"12\" cy=\"6\" r=\"2\"/><circle cx=\"16\" cy=\"12\" r=\"2\"/><circle cx=\"9\" cy=\"15\" r=\"2\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","chevron-down":"<path d=\"m6 9 6 6 6-6\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","chevron-up":"<path d=\"m18 15-6-6-6 6\"/>","chevrons-up":"<path d=\"m17 11-5-5-5 5\"/><path d=\"m17 18-5-5-5 5\"/>","chevrons-up-down":"<path d=\"m7 15 5 5 5-5\"/><path d=\"m7 9 5-5 5 5\"/>","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","crosshair":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M22 12h-4\"/><path d=\"M6 12H2\"/><path d=\"M12 6V2\"/><path d=\"M12 22v-4\"/>","ellipsis":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/>","file-plus-corner":"<path d=\"M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M14 19h6\"/><path d=\"M17 16v6\"/>","file-question-mark":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M12 17h.01\"/><path d=\"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3\"/>","file-text":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","flag":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>","gallery-horizontal-end":"<path d=\"M2 7v10\"/><path d=\"M6 5v14\"/><rect width=\"12\" height=\"18\" x=\"10\" y=\"3\" rx=\"2\"/>","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","landmark":"<path d=\"M10 18v-7\"/><path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/>","layout-template":"<rect width=\"18\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"9\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/><rect width=\"5\" height=\"7\" x=\"16\" y=\"14\" rx=\"1\"/>","library":"<path d=\"m16 6 4 14\"/><path d=\"M12 6v14\"/><path d=\"M8 8v12\"/><path d=\"M4 4v16\"/>","link-2":"<path d=\"M9 17H7A5 5 0 0 1 7 7h2\"/><path d=\"M15 7h2a5 5 0 1 1 0 10h-2\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","list-filter":"<path d=\"M3 6h18\"/><path d=\"M7 12h10\"/><path d=\"M10 18h4\"/>","lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>","maximize-2":"<path d=\"M15 3h6v6\"/><path d=\"m21 3-7 7\"/><path d=\"m3 21 7-7\"/><path d=\"M9 21H3v-6\"/>","message-square":"<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/>","messages-square":"<path d=\"M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z\"/><path d=\"M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1\"/>","panel-left-close":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m16 15-3-3 3-3\"/>","panel-left-open":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m14 9 3 3-3 3\"/>","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","radar":"<path d=\"M19.07 4.93A10 10 0 0 0 6.99 3.34\"/><path d=\"M4 6h.01\"/><path d=\"M2.29 9.62A10 10 0 1 0 21.31 8.35\"/><path d=\"M16.24 7.76A6 6 0 1 0 8.23 16.67\"/><path d=\"M12 18h.01\"/><path d=\"M17.99 11.66A6 6 0 0 1 15.77 16.67\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"m13.41 10.59 5.66-5.66\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","trash-2":"<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>","wand-sparkles":"<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\"/><path d=\"m14 7 3 3\"/><path d=\"M5 6v4\"/><path d=\"M19 14v4\"/><path d=\"M10 2v2\"/><path d=\"M7 8H3\"/><path d=\"M21 16h-4\"/><path d=\"M11 3H9\"/>","waypoints":"<path d=\"m10.586 5.414-5.172 5.172\"/><path d=\"m18.586 13.414-5.172 5.172\"/><path d=\"M6 12h12\"/><circle cx=\"12\" cy=\"20\" r=\"2\"/><circle cx=\"12\" cy=\"4\" r=\"2\"/><circle cx=\"20\" cy=\"12\" r=\"2\"/><circle cx=\"4\" cy=\"12\" r=\"2\"/>","zoom-in":"<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"11\" x2=\"11\" y1=\"8\" y2=\"14\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>","zoom-out":"<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>"};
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

  /* ---------- the case (fictional) ---------- */
  var ADA = 'ADA Concept & Support N.V.', HL = 'Harry Logistics Nederland B.V.', SUP = 'ADA’s Chinese supplier';
  var COL = { agreed: '#4A74B4', uncertain: '#E5A536', disputed: '#9E1C14', client: '#16A34A', opp: '#EF4444',
    other: '#71717A', contract: '#8A8F4F', otherRel: '#D0D2B9', pre: '#B9D2C9', proc: '#4F8F79',
    resolved: '#4A74B4', unavailable: '#D4D4D8' };

  var CASE = {
    label: 'The Alice app: the factual analysis of a case, with the parties and their relations on a map and tabs for the facts, actors, relations, procedure, positions and open items.',
    tabs: [
      { id: 'overview', name: 'Overview' }, { id: 'facts', name: 'Facts', n: 23 },
      { id: 'actors', name: 'Actors', n: 26 }, { id: 'relations', name: 'Relations', n: 10 },
      { id: 'procedure', name: 'Procedure', n: 6 }, { id: 'positions', name: 'Positions', n: 4 },
      { id: 'open', name: 'Open items', n: 17 }
    ],
    nodes: {
      sup: { x: 0, y: 0, name: SUP, role: 'supplier', kind: 'other' },
      harry: { x: 512, y: 0, name: HL, role: 'Opponent · freight forwarder', kind: 'opp' },
      ada: { x: 256, y: 194, name: ADA, role: 'Client · principal', kind: 'client' }
    },
    edges: [
      { id: 'report', from: 'sup', to: 'harry', dash: true, label: 'Report of blocking risk' },
      { id: 'warning', from: 'sup', to: 'ada', dash: true, label: 'Warning about transport risk' },
      { id: 'transport', from: 'harry', to: 'ada', dash: false, label: 'Transport assignment and mutual claims' }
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
      { name: 'Relevant facts', icon: 'calendar-clock', tint: 'blue', n: 23,
        parts: [['Agreed', 17, COL.agreed], ['Uncertain', 6, COL.uncertain], ['Disputed', 0, COL.disputed]] },
      { name: 'Actors', icon: 'users', tint: 'grey', n: 26,
        parts: [['Client side', 1, COL.client], ['Opposing side', 1, COL.opp], ['Other', 24, COL.other]] },
      { name: 'Relations', icon: 'waypoints', tint: 'olive', n: 10,
        parts: [['Contractual', 1, COL.contract], ['Other relation', 9, COL.otherRel]] },
      { name: 'Procedure', icon: 'landmark', tint: 'green', n: 6,
        parts: [['Pre-procedural', 6, COL.pre], ['Procedural', 0, COL.proc]] },
      { name: 'Positions', icon: 'flag', tint: 'blue', n: 4,
        parts: [['Agreed', 2, COL.agreed], ['Uncertain', 1, COL.uncertain], ['Disputed', 1, COL.disputed]] },
      { name: 'Open items', icon: 'file-question-mark', tint: 'red', n: 17,
        parts: [['Open', 17, COL.uncertain], ['Resolved', 0, COL.resolved], ['Unavailable', 0, COL.unavailable]] }
    ],
    /* facts per month, May 2023 to May 2025: [agreed, uncertain] */
    factMonths: { start: [2023, 4], count: 25, data: { 0: [2, 0], 17: [4, 4], 18: [1, 0], 19: [1, 0], 21: [2, 1], 22: [1, 0], 24: [1, 0] },
      ticks: { 2: 'Jul 2023', 8: 'Jan 2024', 14: 'Jul', 20: 'Jan 2025' } },
    facts: [
      ['May 2023', [
        ['29 May 2023', 'agreed', 'Harry Logistics issued a quotation for rail transport of a shipment to Kortrijk, for a total of €2,711.70 and with an indicative transit time of 20 days. According to the quotation, Harry Logistics accepted no responsibility for train delays.'],
        ['29 May 2023', 'agreed', 'According to the quotation, the work was subject to the Dutch Forwarding Conditions of FENEX, Dutch law and a choice of forum for the court in Amsterdam or Rotterdam. The quotation also stated a limitation of Harry Logistics’ liability for rail freight services and that transport insurance was not included.']
      ]],
      ['October 2024', [
        ['14 Oct 2024', 'agreed', 'ADA placed a new booking for super-express rail transport. According to Sofie Claes, the goods were ready at the manufacturer in Ningbo.'],
        ['14 Oct 2024', 'agreed', 'Bas Mulder confirmed the new order on behalf of Harry Logistics and wrote that Harry Logistics was relying on the previous quotation.'],
        ['15 Oct 2024', 'uncertain', 'According to Hanne Ada, the Russian authorities reported that certain goods, including the electric motors ADA had bought, could be blocked during rail transport to Belgium.']
      ]]
    ],
    factFilters: [['Status', [['Disputed', 0, COL.disputed], ['Uncertain', 6, COL.uncertain], ['Agreed', 17, COL.agreed], ['No date', 6, '#D4D4D8']]],
      ['Source document', [['FW Booking confirmation LCL rai…', 8], ['FW Eurasia rail - ADA shipments…', 7], ['FW_ Dossier_Ada_Harry_Logistic…', 6]]]],
    actors: {
      list: [
        ['ada', 'AC', ADA, 'principal', 'client'], ['harry', 'HL', HL, 'freight forwarder', 'opp'],
        [null, 'R', 'Russia', 'state'], [null, 'RC', 'Russian customs', 'customs authority'],
        ['sup', 'AS', SUP, 'supplier'], [null, 'LP', 'Lanxin Precision Motor Co., Ltd.', 'manufacturer'],
        [null, 'RA', 'Russian authorities', 'authorities']
      ],
      detail: {
        ada: { ini: 'AC', name: ADA, badge: ['Client', 'client'], edges: ['warning', 'transport'],
          sub: 'principal · also ADA, ADA Concept & Support NV, ADA concept & support NV, ADA Concept & Support',
          text: 'Principal of the shipments from China under discussion and customer of Harry Logistics; claims damage and costs because of the delayed shipments.' },
        harry: { ini: 'HL', name: HL, badge: ['Opponent', 'opp'], edges: ['report', 'transport'],
          sub: 'freight forwarder · also Harry Logistics, HARRY LOGISTICS',
          text: 'Logistics service provider that issued a transport quotation, handles ADA’s shipments and raises costs with ADA.' },
        sup: { ini: 'AS', name: SUP, badge: null, edges: ['report', 'warning'],
          sub: 'supplier · also Chinese supplier, ADA’s supplier in China',
          text: 'Unnamed supplier that warned about problems with rail transport through Russia and, according to the correspondence, contacted Harry Logistics in China about it.' }
      }
    },
    relations: {
      list: ['transport', 'warning', 'report'],
      detail: {
        transport: { a: 'ada', aRole: 'principal and party claiming damage', b: 'harry', bRole: 'logistics service provider and party claiming costs',
          label: 'Transport assignment and mutual claims', type: 'Contractual', cite: [1, 2, 3],
          src: ['FW_ Dossier_Ada_Harry_Logistic…', 'FW Booking confirmation LCL rai…', 'FW Eurasia rail - ADA shipments…'],
          text: 'ADA engaged Harry Logistics to transport motors from China to Belgium. The booking and the order confirmation referred to an earlier quotation. ADA disputes which contractual documents and terms apply and wants to recover the damage caused by the delayed shipments; Harry Logistics in turn raises costs relating to the containers.' },
        warning: { a: 'sup', aRole: 'supplier giving the warning', b: 'ada', bRole: 'recipient of the warning',
          label: 'Warning about transport risk', type: 'Other relation', cite: [1],
          src: ['FW_ Dossier_Ada_Harry_Logistic…'],
          text: 'The Chinese supplier warned ADA about possible problems with rail transport through Russia. That warning is relevant to the question of what information about the risk was available before the shipments left.' },
        report: { a: 'sup', aRole: 'supplier that, according to Hanne Ada, reported the risk', b: 'harry', bRole: 'logistics service provider that, according to Hanne Ada, responded',
          label: 'Report of blocking risk', type: 'Other relation', cite: [1, 2],
          src: ['FW Eurasia rail - ADA shipments…'],
          text: 'According to Hanne Ada, the supplier contacted Harry Logistics in China about the risk of the goods being blocked, and Harry Logistics replied that the Russian notice would have no effect on the goods. This alleged contact is relevant to what Harry Logistics knew and communicated before the transport.' }
      }
    },
    /* steps per month, October 2024 to May 2025 */
    stepMonths: { count: 8, data: { 0: 2, 3: 1, 4: 2, 7: 1 },
      ticks: { 0: 'Oct 2024', 1: 'Nov', 2: 'Dec', 3: 'Jan 2025', 4: 'Feb', 5: 'Mar', 6: 'Apr', 7: 'May' } },
    steps: [
      ['October 2024', [
        ['25 Oct 2024', 'On behalf of ADA, Sofie Claes asked Anouk Visser to check whether the report about additional Russian controls on rail shipments was correct, and pointed out that products of the manufacturer in Ningbo were on the watchlist.'],
        ['29 Oct 2024', 'After making enquiries in China, Anouk Visser replied that the measure had taken effect on 20 October. She explained the exceptions for, among others, dual-use goods and wrote that the customer had to decide on the risk of inspection or seizure.']
      ]]
    ],
    stepFilters: [['Stage', [['Pre-procedural', 6, COL.pre], ['Procedural', 0, COL.proc]]],
      ['Kind', [['Other step before proceedings', 6]]]],
    positions: [
      ['disputed', 'Contractual arrangements for the rail transport', 'Which quotation and terms applied to the new booking, including the indicative transit time, the exclusion of responsibility for train delays and the limitation of liability?'],
      ['uncertain', 'Costs and damage resulting from the transport problems', 'Which extra costs and damage do ADA and Harry Logistics say they suffered because of the delay and the situation with the containers, and which costs do they want to recover from each other?'],
      ['agreed', 'Warnings and communication about the risk of blocking', 'What did ADA and Harry Logistics know before departure about the risk of Russian controls or blocking, what did Harry Logistics communicate about it, and did its answer come before or after the train left?'],
      ['agreed', 'Inspection, blocking and delay of the containers', 'What happened to the containers during transport, how far were the problems linked to the nature or classification of the cargo, and how long were the containers held?']
    ],
    positionFilters: [['Status', [['Disputed', 1, COL.disputed], ['Uncertain', 1, COL.uncertain], ['Agreed', 2, COL.agreed]]],
      ['Importance', [['High', 4], ['Medium', 0], ['Low', 0]]]],
    open: [
      ['Russian notice and list of goods', 'The original Russian notice about the additional controls on goods in rail transit, with the accompanying list of goods and the date it took effect.'],
      ['Contact between the supplier and Harry Logistics', 'The messages or call record of the contact on 15 October 2024 between ADA’s Chinese supplier and Harry Logistics in China about the risk of blocking, including Harry Logistics’ reply.'],
      ['Booking and departure records', 'The booking, freight and departure records of the October shipments, linking the booking of 14 October 2024 to both shipments and their two containers.'],
      ['Inspection and customs documents', 'The inspection reports, customs findings and any formal decisions on the inspection, blocking or return of the cargo in both containers.'],
      ['Onward transport and delivery', 'The follow-up records of the return and onward transport of both containers, including proof of arrival, release, any reshipment and delivery of the goods.']
    ],
    openFilters: [['Status', [['Open', 17, COL.uncertain, true], ['Resolved', 0, COL.resolved], ['Unavailable', 0, COL.unavailable]]],
      ['Kind', [['Documents', 8], ['Questions', 9]]], ['Importance', []]]
  };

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

  /* the strategic paths for the client (Strategize). Each argument names the case document it comes from. */
  var DOCS = { russia: 'RE Russia decides to stop certa…', eurasia: 'FW Eurasia rail - ADA shipments…',
    dossier: 'FW_ Dossier_Ada_Harry_Logistic…', booking: 'FW Booking confirmation LCL rai…', offer: 'DBLI047225 - Import LCL _1-10-…' };
  var STRAT = {
    label: 'The Alice app: strategic paths for the client in a case, each with its risk and the arguments behind it.',
    kicker: 'Strategize · Client perspective', title: 'Strategic paths for ADA Concept & Support',
    paths: [
      { title: 'Hold Harry Logistics liable for the delay', tag: 'Strongest', risk: 'medium',
        text: 'Harry warned about the Russian controls too late. ADA claims the delay damage and the cost of the replacement air freight.',
        args: [['ADA asked Harry for clarity about the extra Russian controls before departure.', 'russia'],
          ['According to ADA, Harry’s answer only came after the train had left.', 'eurasia'],
          ['The delay forced ADA to send replacement motors by air freight.', 'dossier']] },
      { title: 'Contest the extra container costs', tag: 'Reinforcement', risk: 'medium',
        text: 'The quotation Harry relies on was overtaken by the order confirmation, so its limits may not apply.',
        args: [['ADA placed a new booking on 14 October 2024, confirmed with its own order confirmation.', 'booking'],
          ['The quotation dates from 29 May 2023, well before this booking.', 'offer']] },
      { title: 'Negotiated settlement', tag: 'Commercial', risk: 'low',
        text: 'Share the extra costs of the delay against a discharge, and avoid proceedings over Harry’s role.',
        args: [['Both sides claim costs from each other, and neither claim has been settled yet.', 'eurasia']] }
    ]
  };

  /* ---------- styles ---------- */
  var CSS = [
    ':host{display:block;position:relative;overflow:hidden;aspect-ratio:16/9;contain:content;-webkit-tap-highlight-color:transparent}',
    '.app{position:absolute;left:0;top:0;transform-origin:0 0;display:grid;grid-template-columns:' + RAIL + 'px ' + MENU + 'px 1fr;grid-template-rows:' + TOP + 'px 1fr;',
    'background:linear-gradient(165deg,#FBFBFD 0%,#F4F5F9 55%,#EEEFF4 100%);color:#09090B;',
    'font:400 14px/1.5 Inter,"Inter Variable",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;',
    '-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;letter-spacing:0;user-select:none;-webkit-user-select:none;cursor:default}',
    '.app *{box-sizing:border-box}',
    '.app.strip{grid-template-columns:' + RAIL + 'px ' + STRIP + 'px 1fr}.app.strip .menu{display:none}.app.strip .search{width:256px}',
    '.app.strip .tabs{right:344px;overflow:hidden}',
    '.smenu{grid-row:2;grid-column:2;background:#fff;border-right:1px solid #E4E4E7;display:none;flex-direction:column;align-items:center;padding-top:8px;color:#71717A}',
    '.app.strip .smenu{display:flex}',
    '.sx{width:32px;height:32px;display:flex;align-items:center;justify-content:center}',
    '.sh{width:36px;height:36px;margin:8px 0 12px;border-radius:8px;background:#141416;color:#fff;font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:center}',
    '.si{width:48px;height:40px;margin-bottom:4px;border-radius:8px;display:flex;align-items:center;justify-content:center}.si.on{background:#F4F4F5;color:#18181B}',
    '.ss{display:block;width:16px;height:1px;background:#E4E4E7;margin:16px 0 19px}',
    '.ic{display:block;flex:none}',
    '.k{cursor:pointer}',
    /* rail */
    '.rail{grid-row:1/3;grid-column:1;display:flex;flex-direction:column;align-items:center;border-right:1px solid #ECECEE;padding:14px 0 0}',
    '.logo{width:34px;height:26px;color:#09090B;margin:2px 0 20px}.logo svg{width:100%;height:100%}',
    '.ritem{width:64px;height:52px;margin-bottom:7px;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#52525B;font-size:11.5px;line-height:1}',
    '.ritem.on{background:#ECEDF1;color:#09090B}',
    '.rfoot{margin-top:auto;width:100%;display:flex;flex-direction:column;align-items:center}',
    '.orb{width:36px;height:36px;border-radius:50%;background:#fff;border:2px solid #DCDEE5;display:flex;align-items:center;justify-content:center;color:#25358C;margin-bottom:12px}',
    '.orb svg{width:16px;height:12px}',
    '.me{width:100%;border-top:1px solid #E4E4E7;padding:13px 0 14px;display:flex;justify-content:center}',
    '.av{position:relative;width:34px;height:34px;border-radius:50%;background:#F1F1F3;border:1px solid #E4E4E7;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:500;color:#27272A}',
    '.av i{position:absolute;right:-5px;bottom:-3px;width:17px;height:11px;border-radius:6px;background:#fff;border:1px solid #E4E4E7;font:700 8px/7px Inter,system-ui,sans-serif;text-align:center;color:#3F3F46;font-style:normal}',
    /* top bar */
    '.top{grid-row:1;grid-column:2/4;display:flex;align-items:center;justify-content:space-between;padding:0 24px;border-bottom:1px solid #E4E4E6}',
    '.crumbs{display:flex;align-items:center;gap:10px;color:#71717A;font-size:14px}.crumbs b{font-weight:400;color:#09090B}.crumbs .ic{color:#A1A1AA}',
    '.search{width:320px;height:34px;border-radius:999px;border:1px solid #E4E4E7;background:#FAFAFB;display:flex;align-items:center;gap:8px;padding:0 6px 0 12px;color:#71717A;font-size:12px}',
    '.search span{flex:1}.kbd{font-style:normal;font-size:10.5px;border:1px solid #E4E4E7;border-radius:5px;padding:1px 5px;background:#fff;color:#71717A}',
    /* case menu */
    '.menu{grid-row:2;grid-column:2;background:#fff;border-right:1px solid #E4E4E7;display:flex;flex-direction:column;padding:16px 0 0}',
    '.mtop{padding:0 24px;color:#71717A;height:16px;margin-bottom:16px}',
    '.case{margin:0 12px 12px;height:58px;border:1px solid #E4E4E7;border-radius:12px;display:flex;align-items:center;gap:10px;padding:0 10px}',
    '.case .h{width:36px;height:36px;border-radius:8px;background:#141416;color:#fff;font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:center}',
    '.case .t{flex:1;min-width:0;line-height:1.3}.case .t b{display:block;font-weight:600;font-size:14px;color:#09090B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.case .t span{font-size:12px;color:#71717A}',
    '.case>.ic{color:#71717A}',
    '.mi{margin:0 8px 5px;height:36px;border-radius:8px;display:flex;align-items:center;gap:10px;padding:0 16px;color:#71717A;font-size:14px;white-space:nowrap}',
    '.mi.on{background:#F4F4F5;color:#18181B;font-weight:500}',
    '.mi .n{margin-left:auto;min-width:20px;height:20px;border-radius:10px;background:#F4F4F5;color:#3F3F46;font-size:11px;font-weight:500;display:flex;align-items:center;justify-content:center}',
    '.mg{padding:0 24px;margin:7px 0 5px;height:24px;line-height:24px;font-size:12px;color:#71717A}',
    /* main area: canvas with the panel over it */
    '.main{grid-row:2;grid-column:3;position:relative;overflow:hidden;background:#F4F4F5}',
    '.dots{position:absolute;inset:0;background-image:radial-gradient(circle,#C8C9CE 0 1px,transparent 1.4px);background-size:22px 22px;background-position:3px 9px}',
    '.cv{position:absolute;left:0;right:0;top:0}',
    '.ctl{position:absolute;left:16px;top:16px;display:flex;gap:6px}',
    '.ctl i{width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.09),0 0 0 1px rgba(0,0,0,.02);display:flex;align-items:center;justify-content:center;color:#18181B}',
    '.zoom{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);height:42px;padding:0 14px;border-radius:999px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.07),0 0 0 1px rgba(0,0,0,.03);display:flex;align-items:center;gap:6px;color:#18181B}',
    '.zoom span{width:52px;text-align:center;font-size:12px;color:#71717A;font-variant-numeric:tabular-nums}',
    '.loose{position:absolute;right:16px;bottom:16px;height:30px;padding:0 12px;border-radius:999px;background:#fff;border:1px solid #E4E4E7;font-size:12px;color:#3F3F46;display:flex;align-items:center}',
    '.graph{position:absolute;left:0;top:0;width:' + (512 + NW) + 'px;height:' + (194 + NH) + 'px;transform-origin:0 0}',
    '.graph svg.e{position:absolute;left:0;top:0;overflow:visible}',
    '.edge{fill:none;stroke:rgba(113,113,122,.72);stroke-width:2}.edge.d{stroke-dasharray:8 6}',
    '.node{position:absolute;width:' + NW + 'px;height:' + NH + 'px;background:#fff;border:1px solid #D4D4D8;border-radius:12px;padding:8px 12px;transition:box-shadow .2s}',
    '.node b{display:block;font-size:12px;line-height:20px;font-weight:500;color:#09090B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.node span{display:flex;align-items:center;gap:7px;font-size:12px;line-height:20px;color:#71717A;white-space:nowrap;overflow:hidden}.node em{font-style:normal;overflow:hidden;text-overflow:ellipsis}',
    '.dot{width:8px;height:8px;border-radius:50%;flex:none;display:inline-block}',
    '.node.other{border-color:#8E94A8;box-shadow:0 0 0 3px rgba(142,148,168,.16)}',
    '.node.opp{border-color:#EDB5BA;box-shadow:0 0 0 3px rgba(239,68,68,.07)}',
    '.node.client{border-color:#9EC6A4;box-shadow:0 0 0 3px rgba(22,163,74,.08)}',
    '.node.k:hover{box-shadow:0 0 0 3px rgba(30,58,138,.12),0 4px 12px rgba(0,0,0,.08)}',
    '.pill{position:absolute;transform:translate(-50%,-50%);max-width:214px;height:28px;padding:0 12px;border-radius:999px;background:#fff;border:1px solid #E4E4E7;box-shadow:0 1px 2px rgba(0,0,0,.05);font-size:12px;line-height:26px;color:#18181B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:border-color .2s}',
    '.pill.k:hover{border-color:#A1A1AA}',
    '.fab{position:absolute;right:16px;bottom:16px;width:40px;height:40px;border-radius:50%;background:#1F2547;box-shadow:0 4px 12px rgba(20,30,70,.3),0 0 0 2px rgba(255,255,255,.9);display:flex;align-items:center;justify-content:center;color:#fff;z-index:3}',
    '.fab svg{width:18px;height:14px}',
    /* panel */
    '.panel{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:12px 12px 0 0;box-shadow:0 -1px 0 #E2E2E5,0 -6px 16px rgba(0,0,0,.05);z-index:2}',
    '.phead{position:relative;height:64px;background:#FAFAFA;border-radius:12px 12px 0 0;border-bottom:1px solid #E4E4E7}',
    '.grip{position:absolute;left:50%;top:10px;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:#D4D4D8}',
    '.tabs{position:absolute;left:24px;bottom:-1px;height:40px;display:flex;gap:4px}',
    '.tab{position:relative;flex:none;height:40px;padding:0 12px;display:flex;align-items:center;gap:7px;font-size:14px;color:#71717A;white-space:nowrap;transition:color .2s}',
    '.tab small{font-size:11.5px;color:#A1A1AA}.tab.on{color:#09090B}.tab.k:hover{color:#18181B}',
    '.bar{position:absolute;left:0;bottom:0;height:2px;background:#1E3A8A;border-radius:1px;transition:transform .35s cubic-bezier(.4,0,.2,1),width .35s cubic-bezier(.4,0,.2,1)}',
    '.pright{position:absolute;right:20px;bottom:5px;display:flex;align-items:center;gap:6px}',
    '.sel{width:252px;height:30px;border:1px solid #E4E4E7;border-radius:8px;background:#fff;display:flex;align-items:center;gap:7px;padding:0 8px 0 10px;color:#71717A;font-size:12px}',
    '.sel b{font-weight:400;font-size:14px;color:#09090B;flex:1}',
    '.ib{width:28px;height:28px;display:flex;align-items:center;justify-content:center;color:#3F3F46}',
    '.pbody{position:absolute;left:0;right:0;top:64px;bottom:0;overflow:hidden}',
    '.pane{position:absolute;inset:0;padding:16px 32px 0;visibility:hidden;opacity:0}',
    '.pane.on{visibility:visible;opacity:1}',
    '.pane.in{animation:pin .28s cubic-bezier(.2,0,0,1)}',
    '@keyframes pin{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}',
    /* overview */
    '.ov{padding-top:28px}',
    '.sum{background:#F4F5F9;border:1px solid rgba(30,58,138,.2);border-radius:12px;padding:24px}',
    '.lab{font-size:12px;font-weight:500;letter-spacing:.02em;text-transform:uppercase;color:#1E3A8A}',
    '.sum p{margin:12px 0 0;font-size:14px;line-height:21px;color:#09090B}',
    '.cite{color:#2563EB;font-size:10.5px;font-weight:500;vertical-align:super;line-height:0;margin-left:2px}',
    '.cols3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:32px;margin-top:24px;padding-top:22px;border-top:1px solid rgba(30,58,138,.14)}',
    '.cols3 p{margin-top:8px}',
    '.srcs{display:flex;align-items:center;gap:8px;margin-top:16px;font-size:12px;color:#71717A}',
    '.chip{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px 0 10px;border:1px solid #E4E4E7;border-radius:999px;background:#fff;font-size:12px;color:#18181B;white-space:nowrap}',
    '.hr{height:1px;background:#E4E4E7;margin:36px 0 40px}',
    '.h3{font-size:24px;line-height:32px;font-weight:500;letter-spacing:-.01em;margin:0 0 20px}',
    '.glance{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}',
    '.gc{border:1px solid #E4E4E7;border-radius:12px;padding:16px 16px 14px;background:#fff}',
    '.gh{display:flex;align-items:center;gap:12px}.gh b{flex:1;font-size:14px;font-weight:500}.gh em{font-style:normal;font-size:24px;line-height:28px;font-weight:500;font-variant-numeric:tabular-nums}',
    '.gi{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center}',
    '.gi.blue{background:#EEF2FB;color:#4A6FA8}.gi.grey{background:#F1F1F3;color:#71717A}.gi.olive{background:#F3F3EA;color:#7D8247}.gi.green{background:#EDF4F1;color:#4F8F79}.gi.red{background:#FBEEEE;color:#C24135}',
    '.gbar{display:flex;gap:2px;height:8px;margin-top:16px}.gbar i{border-radius:4px;min-width:8px}',
    '.leg{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:12px;color:#52525B}',
    '.leg span{display:flex;align-items:center;gap:6px}.leg i{width:8px;height:8px;border-radius:2px}.leg em{font-style:normal;color:#71717A}',
    /* toolbars, charts, lists */
    '.tb{display:flex;align-items:center;gap:8px;height:40px;margin-bottom:24px}',
    '.find{width:288px;height:36px;border:1px solid #E4E4E7;border-radius:8px;display:flex;align-items:center;gap:8px;padding:0 12px;color:#A1A1AA;font-size:14px;background:#fff}',
    '.find .ic{color:#71717A}',
    '.sq{width:34px;height:34px;border:1px solid #E4E4E7;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#3F3F46;background:#fff}',
    '.add{height:34px;border-radius:8px;background:#141416;color:#fff;display:flex;align-items:center;gap:6px;padding:0 12px 0 10px;font-size:13px;font-weight:500}',
    '.sp{flex:1}',
    '.chart{background:#F4F4F5;border-radius:12px;padding:14px 16px 10px}',
    '.chead{display:flex;align-items:center;justify-content:space-between;height:28px}.chead b{font-size:14px;font-weight:500}',
    '.chips{display:flex;gap:6px}.chips .chip{height:24px;padding:0 9px;gap:6px}.chips i{width:8px;height:8px;border-radius:2px}.chips em{font-style:normal;color:#71717A}',
    '.plot{position:relative;height:112px;margin-top:14px;display:flex;align-items:flex-end}',
    '.grid{position:absolute;left:0;right:0;border-top:1px dashed #DCDCE0}',
    '.slot{position:relative;flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px}',
    '.slot i{display:block;width:18px;border-radius:3px}',
    '.slot .o{width:5px;height:5px;border-radius:50%;border:1.5px solid #C4C4CA;margin-bottom:-2px}',
    '.axis{position:relative;height:26px;display:flex}.axis span{flex:1;position:relative}',
    '.axis em{position:absolute;left:50%;top:8px;transform:translateX(-50%);font-style:normal;font-size:12px;color:#71717A;white-space:nowrap}',
    '.two{display:grid;grid-template-columns:240px minmax(0,1fr);gap:32px;margin-top:24px}',
    '.two.wide{grid-template-columns:288px minmax(0,1fr);gap:24px;margin-top:0;height:calc(100% - 24px)}',
    '.two.wide>.card{position:relative;overflow:hidden;height:100%}',
    '.card{background:#FAFAFA;border:1px solid #E4E4E7;border-radius:12px;padding:12px}',
    '.ch{display:flex;align-items:center;gap:8px;height:28px;padding:0 4px;font-size:14px;font-weight:500;margin-bottom:8px}.ch b{font-weight:500;flex:1}.ch .ic{color:#71717A}',
    '.ch u{text-decoration:none;font-size:12px;font-weight:500;color:#3F3F46}',
    '.badge{min-width:18px;height:18px;border-radius:9px;background:#52525B;color:#fff;font-size:11px;font-weight:600;display:inline-flex;align-items:center;justify-content:center}',
    '.fl{font-size:11px;font-weight:500;letter-spacing:.03em;text-transform:uppercase;color:#71717A;padding:6px 4px 4px}',
    '.fr{display:flex;align-items:center;gap:8px;height:26px;padding:0 4px;font-size:13px;color:#27272A}',
    '.fr .cb{width:14px;height:14px;border:1px solid #D4D4D8;border-radius:4px;background:#fff;flex:none;display:flex;align-items:center;justify-content:center;color:#fff}',
    '.fr .cb.on{background:#1E3A8A;border-color:#1E3A8A}',
    '.fr i{width:8px;height:8px;border-radius:2px;flex:none}.fr span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fr em{font-style:normal;font-size:12px;color:#71717A}',
    '.mh{font-size:12px;font-weight:500;letter-spacing:.03em;text-transform:uppercase;color:#71717A;padding:6px 0 8px;border-bottom:1px solid #E4E4E7}',
    '.mh em{font-style:normal;margin-left:6px;color:#A1A1AA}',
    '.row{display:grid;grid-template-columns:96px 14px 1fr;align-items:start;gap:0;padding:12px 0;border-bottom:1px solid #F1F1F3}',
    '.row time{font-size:12px;line-height:20px;color:#71717A}',
    '.row .dot{margin-top:6px}',
    '.row p{margin:0;font-size:14px;line-height:20px;color:#09090B;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.row p b{font-weight:500;display:block}.row p span{display:block;font-size:12px;color:#71717A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.trow{display:flex;align-items:flex-start;gap:10px;padding:12px 4px;border-bottom:1px solid #F1F1F3}',
    '.trow>.ic{color:#71717A;margin-top:2px}.trow .dot{margin-top:6px}',
    '.trow div{flex:1;min-width:0}.trow b{display:block;font-size:14px;font-weight:500;line-height:20px}',
    '.trow span{display:block;font-size:12px;line-height:18px;color:#71717A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    /* actors and relations */
    '.lrow{display:flex;align-items:center;gap:10px;height:52px;padding:0 8px;border-radius:8px;margin-bottom:6px}',
    '.lrow.on{background:#EFEFF1}.lrow.k:hover{background:#F2F2F4}.lrow.on.k:hover{background:#EFEFF1}',
    '.ini{width:28px;height:28px;border-radius:50%;background:#fff;border:1px solid #E4E4E7;font-size:10px;font-weight:500;color:#52525B;display:flex;align-items:center;justify-content:center;flex:none}',
    '.lt{flex:1;min-width:0;line-height:16px}.lt b{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:500;color:#09090B;white-space:nowrap;overflow:hidden}.lt b span{overflow:hidden;text-overflow:ellipsis}',
    '.lt>span{display:block;font-size:11px;color:#71717A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.gl{display:flex;align-items:center;justify-content:space-between;padding:6px 4px 8px;font-size:11px;font-weight:500;letter-spacing:.03em;text-transform:uppercase;color:#71717A}',
    '.gl em{font-style:normal;color:#A1A1AA;margin-left:4px}',
    '.pair{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:500;white-space:nowrap}',
    '.pair span{max-width:92px;overflow:hidden;text-overflow:ellipsis}',
    '.pair s{width:18px;border-top:1.5px solid #A1A1AA;flex:none}.pair s.d{border-top-style:dashed}',
    '.det{min-width:0}',
    '.dh{display:flex;align-items:flex-start;gap:12px}',
    '.dav{width:40px;height:40px;border-radius:50%;border:1px solid #E4E4E7;background:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:500;color:#52525B;flex:none}',
    '.dt{flex:1;min-width:0}.dt h4{margin:0;display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.01em}',
    '.dt p{margin:2px 0 0;font-size:12px;line-height:18px;color:#71717A}',
    '.tag{font-size:12px;font-weight:500;line-height:20px;padding:0 8px;border-radius:999px;letter-spacing:0}',
    '.tag.client{background:#E9F6EC;color:#15803D;border:1px solid #BFE3C8}.tag.opp{background:#FDECEC;color:#B91C1C;border:1px solid #F5C2C2}',
    '.acts{display:flex;gap:6px;flex:none}',
    '.btn{height:30px;border:1px solid #E4E4E7;border-radius:8px;background:#fff;display:flex;align-items:center;gap:6px;padding:0 10px;font-size:12px;font-weight:500;color:#18181B}',
    '.mini{position:relative;margin-top:20px;height:300px;border-radius:12px;background:#F4F4F5;overflow:hidden}',
    '.mini .graph .edge{stroke:#1E3A8A;stroke-width:2;opacity:.85}',
    '.mini .node{box-shadow:none}',
    '.rmini{position:relative;margin-top:20px;height:92px;border-radius:12px;background:#F4F4F5;display:flex;align-items:center;padding:0 16px}',
    '.rmini .node{position:relative;width:184px;height:52px;padding:6px 10px;box-shadow:none}',
    '.rmini .node b,.rmini .node span{line-height:18px;font-size:11.5px}',
    '.rline{flex:1;position:relative;height:2px;border-top:2px solid #A1A1AA;margin:0 -1px}.rline.d{border-top:2px dotted #A1A1AA}',
    '.rline em{position:absolute;left:50%;top:-14px;transform:translateX(-50%);height:26px;padding:0 10px;border:1px solid #E4E4E7;border-radius:999px;background:#fff;font-style:normal;font-size:11.5px;line-height:24px;white-space:nowrap}',
    '.dtext{margin:16px 0 0;font-size:14px;line-height:21px}',
    '.srcs .chip .pdf{color:#DC2626}',
    /* Document Generator: the Rewrite screen of a drafted letter */
    '.rw{position:absolute;inset:0;background:#FAFAFA;overflow:hidden}',
    '.rwh{height:61px;display:flex;align-items:center;gap:12px;padding:0 24px;background:#fff;border-bottom:1px solid #D4D4D8}',
    '.bk{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#09090B;flex:none}',
    '.rwt{font-size:18px;line-height:23px;font-weight:700;white-space:nowrap}',
    '.tg{margin-left:auto;height:36px;padding:4px;border-radius:999px;background:#F4F4F5;display:flex;gap:4px}',
    '.tg span{height:28px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:500;line-height:28px;letter-spacing:-.18px;color:#71717A}',
    '.tg .on{background:#1E3A8A;color:#fff}',
    '.rwc{position:absolute;left:0;right:0;top:61px;bottom:0;overflow:hidden;padding:24px 32px}',
    '.rwg{display:grid;grid-template-columns:minmax(0,1fr) 416px;gap:16px;align-items:stretch}',
    '.app.strip .rwc{padding:24px}.app.strip .rwg{grid-template-columns:minmax(0,1fr)}',
    '.rwl,.rwo{background:#fff;border:1px solid #D4D4D8;border-radius:12px;padding:16px;min-width:0}',
    '.rwl{font-size:14px;line-height:21px;color:#09090B}',
    '.rwl p{margin:0 0 8px}',
    '.rc{vertical-align:baseline;position:relative;top:-.5em;margin:0}',
    '.rwl .srcs{margin-top:8px}.rwl .chip{border-color:#D4D4D8;padding:0 8px}',
    '.rwf{display:flex;flex-direction:column;gap:24px}',
    '.og{display:flex;flex-direction:column;gap:8px}',
    '.ol{font-size:14px;font-weight:500;line-height:14px;letter-spacing:-.21px}',
    '.mut{color:#71717A}',
    '.osel{height:39px;border:1px solid #D4D4D8;border-radius:12px;display:flex;align-items:center;gap:8px;padding:0 16px 0 12px;font-size:14px}',
    '.osel span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ota{height:96px;border:1px solid #D4D4D8;border-radius:12px;padding:8px 12px;font-size:14px;line-height:21px;letter-spacing:-.21px;overflow:hidden}',
    '.orow{height:36px;border:1px solid #D4D4D8;border-radius:999px;display:flex;align-items:center;gap:6px;padding:0 16px 0 22px;font-size:14px;font-weight:500;letter-spacing:-.21px}',
    '.orow b{font-weight:500;flex:none;white-space:nowrap}',
    '.orow em{flex:1;min-width:0;text-align:right;font-size:12px;font-style:italic;font-weight:400;letter-spacing:0;color:#71717A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ofoot{border-top:1px solid #D4D4D8;padding-top:20px;display:flex;justify-content:flex-end}',
    '.ogo{height:40px;padding:0 16px;border-radius:999px;background:#18181B;color:#FAFAFA;font-size:14px;font-weight:500;letter-spacing:-.21px;display:flex;align-items:center;gap:8px}',
    /* Strategize: the strategic paths (the app's page frame, cards, tags, source chips and buttons) */
    '.st{position:absolute;inset:0;background:#FAFAFA;overflow:hidden}',
    '.stc{position:absolute;left:0;right:0;top:0;bottom:73px;overflow:hidden;padding:24px 32px}',
    '.sth{display:flex;align-items:flex-end;justify-content:space-between;gap:24px}',
    '.stl{font-size:12px;font-weight:500;letter-spacing:.02em;text-transform:uppercase;color:#1E3A8A;margin-bottom:6px}',
    '.stt{display:block;font-size:18px;line-height:23px;font-weight:700;letter-spacing:-.18px}',
    '.stg{display:grid;grid-template-columns:minmax(0,1fr) 384px;gap:32px;margin-top:24px;align-items:start}',
    '.stp{display:flex;flex-direction:column;gap:12px}',
    '.pc{background:#fff;border:1px solid #E4E4E7;border-radius:12px;padding:16px 20px 14px;transition:border-color .2s,box-shadow .2s}',
    '.pc.on{border-color:#1E3A8A;box-shadow:0 0 0 3px rgba(30,58,138,.12)}.pc.k:hover{border-color:#A1A1AA}.pc.on.k:hover{border-color:#1E3A8A}',
    '.pch{display:flex;align-items:center;gap:10px}',
    '.pcn{font-size:12px;color:#71717A;white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.pch b{flex:1;min-width:0;font-size:15px;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pct{height:26px;padding:0 12px;border-radius:999px;background:#F4F4F5;color:#18181B;font-size:12px;font-weight:500;letter-spacing:-.18px;line-height:26px;white-space:nowrap}',
    '.pc p{margin:8px 0 0;font-size:14px;line-height:21px;color:#3F3F46}',
    '.pcm{display:flex;gap:16px;margin-top:10px;font-size:12px;color:#71717A}.pcm span{display:flex;align-items:center;gap:6px}.pcm .dot{width:6px;height:6px}',
    '.sah{display:flex;align-items:center;justify-content:space-between;height:28px;margin-bottom:8px;font-size:14px;font-weight:500;letter-spacing:-.21px}',
    '.cnt{min-width:20px;height:20px;border-radius:10px;background:#F4F4F5;color:#3F3F46;font-size:11px;font-weight:500;display:flex;align-items:center;justify-content:center;letter-spacing:0}',
    '.ac{display:flex;gap:12px;background:#fff;border:1px solid #E4E4E7;border-radius:12px;padding:12px 14px;margin-bottom:8px}',
    '.aci{width:28px;height:28px;border-radius:8px;background:#EAF6EE;color:#16A34A;display:flex;align-items:center;justify-content:center;flex:none}',
    '.ac p{margin:3px 0 0;font-size:14px;line-height:22px;color:#09090B}',
    '.ac .chip{vertical-align:middle;margin-left:4px;position:relative;top:-1px}',
    '.stb{position:absolute;left:0;right:0;bottom:0;height:73px;border-top:1px solid #E4E4E7;background:#fff;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:0 32px}',
    '.stb div{min-width:0}.stb div span{display:block;font-size:12px;line-height:18px;color:#71717A}.stb b{display:block;font-size:14px;line-height:21px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.stgo{height:36px;padding:0 16px;border-radius:999px;background:#18181B;color:#FAFAFA;font-size:14px;font-weight:500;letter-spacing:-.21px;display:flex;align-items:center;gap:8px;flex:none}',
    '.app.strip .stc{padding:24px}.app.strip .stg{grid-template-columns:minmax(0,1fr);gap:24px}.app.strip .stb{padding:0 24px}',
    '.fab.up{bottom:89px}',   /* Strategize: the Alice button floats above the bar */
    '@media (prefers-reduced-motion:reduce){.pane.in{animation:none}.bar,.tab,.node,.pill,.pc{transition:none}}'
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
      mi('info', 'Information') + mi('file-text', 'Documents', '<span class="n">6</span>') + mi('message-square', 'Ask alice') +
      mi('chart-network', 'Analysis') + '<div class="mg">Intelligence</div>' + mi('radar', 'Factual analysis', '', active === 'factual') +
      mi('book-open-check', 'Legal analysis') + '<div class="mg">Work</div>' +
      mi('gallery-horizontal-end', 'Arguments', '', active === 'args') + mi('file-plus-corner', 'Document Generator', '', active === 'docgen') + '</div>';
  }

  /* where an edge runs between two nodes (graph units at 100%) */
  function geo(e) {
    var a = CASE.nodes[e.from], b = CASE.nodes[e.to];
    if (a.y === b.y) {
      var l = a.x < b.x ? a : b, r = a.x < b.x ? b : a, y = l.y + NH / 2;
      return { d: 'M' + (l.x + NW) + ' ' + y + 'L' + r.x + ' ' + y, x: (l.x + NW + r.x) / 2, y: y };
    }
    var u = a.y < b.y ? a : b, w = a.y < b.y ? b : a;
    var sx = u.x + NW / 2, sy = u.y + NH, tx = w.x + NW / 2, ty = w.y, my = (sy + ty) / 2;
    return { d: 'M' + sx + ' ' + sy + 'C' + sx + ' ' + my + ' ' + tx + ' ' + my + ' ' + tx + ' ' + ty, x: (sx + tx) / 2, y: my };
  }
  function nodeHTML(id, n, click) {
    var dot = n.kind === 'client' ? COL.client : n.kind === 'opp' ? COL.opp : '';
    return '<div class="node ' + n.kind + (click ? ' k" data-node="' + id : '') + '" style="left:' + n.x + 'px;top:' + n.y + 'px">' +
      '<b>' + esc(n.name) + '</b><span>' + (dot ? '<i class="dot" style="background:' + dot + '"></i>' : '') + '<em>' + esc(n.role) + '</em></span></div>';
  }
  function graphHTML(edgeIds, click) {
    var edges = CASE.edges.filter(function (e) { return !edgeIds || edgeIds.indexOf(e.id) > -1; });
    var svg = '<svg class="e" width="' + (512 + NW) + '" height="' + (194 + NH) + '" aria-hidden="true">' + edges.map(function (e) {
      return '<path class="edge' + (e.dash ? ' d' : '') + '" d="' + geo(e).d + '"/>';
    }).join('') + '</svg>';
    var pills = edges.map(function (e) {
      var g = geo(e);
      return '<div class="pill' + (click ? ' k" data-edge="' + e.id : '') + '" style="left:' + g.x + 'px;top:' + g.y + 'px">' + esc(e.label) + '</div>';
    }).join('');
    var nodes = Object.keys(CASE.nodes).map(function (id) { return nodeHTML(id, CASE.nodes[id], click); }).join('');
    return svg + pills + nodes;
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
    return '<div class="pane ov on" data-pane="overview"><div>' +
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
  function plot(m, unit, colors) {
    var grid = '<div class="grid" style="top:0"></div><div class="grid" style="top:33.3%"></div><div class="grid" style="top:66.6%"></div><div class="grid" style="bottom:0;border-top-style:solid;border-color:#E4E4E7"></div>';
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
      '<div class="chart"><div class="chead"><b>Facts over time</b>' + chips([['Agreed', 12, COL.agreed], ['Uncertain', 5, COL.uncertain], ['Disputed', 0, COL.disputed]]) + '</div>' +
      plot(CASE.factMonths, 13, [COL.agreed, COL.uncertain]) + '</div>' +
      '<div class="two">' + filters(CASE.factFilters) + '<div>' + CASE.facts.map(function (g) {
        return '<div class="mh">' + g[0] + '</div>' + g[1].map(function (f) {
          return '<div class="row"><time>' + f[0] + '</time><i class="dot" style="background:' + COL[f[1]] + '"></i><p>' + esc(f[2]) + '</p></div>';
        }).join('');
      }).join('') + '</div></div></div>';
  }
  function actorRows(sel) {
    return CASE.actors.list.map(function (a) {
      var dot = a[4] ? '<i class="dot" style="background:' + COL[a[4]] + '"></i>' : '';
      return '<div class="lrow' + (a[0] === sel ? ' on' : '') + (a[0] ? ' k" data-actor="' + a[0] : '') + '"><span class="ini">' + a[1] + '</span>' +
        '<div class="lt"><b>' + dot + '<span>' + esc(a[2]) + '</span></b><span>' + esc(a[3]) + '</span></div></div>';
    }).join('');
  }
  function buttons() {
    return '<div class="acts"><span class="btn">' + ic('crosshair', 14) + 'Focus</span><span class="btn">' + ic('pencil', 13) + 'Edit</span><span class="btn">' + ic('trash-2', 13) + 'Delete</span></div>';
  }
  function actorDetail(id) {
    var d = CASE.actors.detail[id];
    return '<div class="dh"><span class="dav">' + d.ini + '</span><div class="dt"><h4>' + esc(d.name) +
      (d.badge ? '<span class="tag ' + d.badge[1] + '">' + d.badge[0] + '</span>' : '') + '</h4><p>' + esc(d.sub) + '</p></div>' + buttons() + '</div>' +
      '<div class="mini"><div class="graph" style="transform:translate(46px,28px) scale(.86)">' + graphHTML(d.edges, false) + '</div></div>' +
      '<p class="dtext">' + esc(d.text) + '<span class="cite">[1]</span></p>';
  }
  function actorsHTML() {
    return '<div class="pane" data-pane="actors">' + toolbar('Search name, alias or role', 'Add actor', true) +
      '<div class="two wide"><div class="card"><div class="ch"><b>Actors</b>' + ic('panel-left-close', 15) + '</div>' +
      '<div class="gl"><span>Factual parties<em>7</em></span>' + ic('chevron-up', 14) + '</div><div data-actors>' + actorRows('ada') + '</div>' +
      '<div class="gl"><span>Other<em>19</em></span>' + ic('chevron-down', 14) + '</div></div>' +
      '<div class="det" data-actor-detail>' + actorDetail('ada') + '</div></div></div>';
  }
  function relRows(sel) {
    return CASE.relations.list.map(function (id) {
      var r = CASE.relations.detail[id], a = CASE.nodes[r.a], b = CASE.nodes[r.b];
      function side(n) {
        var c = n.kind === 'client' ? COL.client : n.kind === 'opp' ? COL.opp : '';
        return (c ? '<i class="dot" style="background:' + c + '"></i>' : '') + '<span>' + esc(n.name) + '</span>';
      }
      return '<div class="lrow' + (id === sel ? ' on' : '') + ' k" data-rel="' + id + '" style="height:auto;padding:9px 8px;display:block">' +
        '<div class="pair">' + side(a) + '<s' + (r.type === 'Contractual' ? '' : ' class="d"') + '></s>' + side(b) + '</div>' +
        '<div class="lt"><span style="margin-top:3px">' + esc(r.label) + '</span></div></div>';
    }).join('');
  }
  function relDetail(id) {
    var r = CASE.relations.detail[id], a = CASE.nodes[r.a], b = CASE.nodes[r.b];
    function n(x, role) {
      var dot = x.kind === 'client' ? COL.client : x.kind === 'opp' ? COL.opp : '';
      return '<div class="node ' + x.kind + '"><b>' + esc(x.name) + '</b><span>' + (dot ? '<i class="dot" style="background:' + dot + '"></i>' : '') + '<em>' + esc(role) + '</em></span></div>';
    }
    return '<div class="dh"><span class="dav">' + ic('link-2', 16) + '</span><div class="dt"><h4>' + esc(a.name + ' – ' + b.name) + '</h4><p>' + esc(r.label) + '</p></div>' + buttons() + '</div>' +
      '<div class="rmini">' + n(a, r.aRole) + '<div class="rline' + (r.type === 'Contractual' ? '' : ' d') + '"><em>' + r.type + '</em></div>' + n(b, r.bRole) + '</div>' +
      '<p class="dtext">' + esc(r.text) + r.cite.map(function (c) { return '<span class="cite">[' + c + ']</span>'; }).join('') + '</p>' +
      '<div class="srcs">Sources:' + r.src.map(function (s) { return '<span class="chip">' + ic('file-text', 13, 'pdf') + esc(s) + '</span>'; }).join('') + '</div>';
  }
  function relationsHTML() {
    return '<div class="pane" data-pane="relations">' + toolbar('Search relations', 'Add relation', true) +
      '<div class="two wide"><div class="card"><div class="ch"><b>Relations</b>' + ic('panel-left-close', 15) + '</div>' +
      '<div class="gl"><span>Between factual parties<em>3</em></span>' + ic('chevron-up', 14) + '</div><div data-rels>' + relRows('transport') + '</div>' +
      '<div class="gl"><span>With third parties<em>7</em></span>' + ic('chevron-down', 14) + '</div></div>' +
      '<div class="det" data-rel-detail>' + relDetail('transport') + '</div></div></div>';
  }
  function procedureHTML() {
    return '<div class="pane" data-pane="procedure">' + toolbar('Search steps', 'Add step') +
      '<div class="chart"><div class="chead"><b>Steps over time</b>' + chips([['Pre-procedural', 6, COL.pre], ['Procedural', 0, COL.proc]]) + '</div>' +
      plot(CASE.stepMonths, 52, [COL.pre]) + '</div>' +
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
      '<div class="two" style="margin-top:0">' + filters(CASE.openFilters, head) + '<div><div class="mh">High importance<em>17</em></div>' +
      topicRows(CASE.open, 'file-question-mark', COL.uncertain) + '</div></div></div>';
  }
  function panelHTML() {
    return '<div class="panel"><div class="phead"><div class="grip"></div><div class="tabs">' + CASE.tabs.map(function (t, i) {
      return '<div class="tab k' + (i ? '' : ' on') + '" data-tab="' + t.id + '">' + t.name + (t.n ? '<small>' + t.n + '</small>' : '') + '</div>';
    }).join('') + '<i class="bar"></i></div><div class="pright"><div class="sel">' + ic('crosshair', 15) + 'Show<b>Everyone</b>' + ic('chevron-down', 15) + '</div>' +
      '<span class="ib">' + ic('chevrons-up', 16) + '</span><span class="ib">' + ic('ellipsis', 16) + '</span></div></div>' +
      '<div class="pbody">' + overviewHTML() + factsHTML() + actorsHTML() + relationsHTML() + procedureHTML() + positionsHTML() + openHTML() + '</div></div>';
  }
  /* the case menu as the app shows it below 1024 pixels: icons only */
  function stripHTML(active) {
    function si(icon, on) { return '<div class="si' + (on ? ' on' : '') + '">' + ic(icon, 16) + '</div>'; }
    return '<div class="smenu"><div class="sx">' + ic('panel-left-open', 16) + '</div><div class="sh">H</div>' +
      si('info') + si('file-text') + si('message-square') + si('chart-network') + '<i class="ss"></i>' +
      si('radar', active === 'factual') + si('book-open-check') + '<i class="ss"></i>' + si('gallery-horizontal-end', active === 'args') + si('file-plus-corner', active === 'docgen') + '</div>';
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
      '<div class="rwc"><div class="rwg"><div class="rwl">' +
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
  /* the strategic paths: path cards on the left, the arguments behind the chosen path on the right, and the
     chosen direction with its next step in a bar at the bottom */
  function pathNo(i) { return 'Path 0' + (i + 1); }
  function argsHTML(i) {
    var args = STRAT.paths[i].args;
    return '<div class="sah"><span>Arguments in this direction</span><span class="cnt">' + args.length + '</span></div>' + args.map(function (a) {
      return '<div class="ac"><span class="aci">' + ic('messages-square', 15) + '</span><p>' + esc(a[0]) +
        '<span class="chip">' + ic('file-text', 13, 'pdf') + esc(DOCS[a[1]]) + '</span></p></div>';
    }).join('');
  }
  function strategyHTML() {
    var risk = { medium: COL.uncertain, low: COL.client };
    return '<div class="st"><div class="stc"><div class="sth"><div><div class="stl">' + esc(STRAT.kicker) + '</div><b class="stt">' + esc(STRAT.title) + '</b></div>' +
      '<div class="tg"><span>Objective view</span><span class="on">Client perspective</span></div></div>' +
      '<div class="stg"><div class="stp">' + STRAT.paths.map(function (p, i) {
        var n = p.args.length;
        return '<div class="pc k' + (i ? '' : ' on') + '" data-path="' + i + '"><div class="pch"><span class="pcn">' + pathNo(i) + '</span><b>' + esc(p.title) + '</b>' +
          '<span class="pct">' + p.tag + '</span></div><p>' + esc(p.text) + '</p><div class="pcm"><span><i class="dot" style="background:' + risk[p.risk] + '"></i>Risk: ' + p.risk +
          '</span><span>' + n + (n === 1 ? ' argument' : ' arguments') + '</span></div></div>';
      }).join('') + '</div><div data-args>' + argsHTML(0) + '</div></div></div>' +
      '<div class="stb"><div><span>Chosen direction</span><b data-chosen>' + pathNo(0) + ' · ' + esc(STRAT.paths[0].title) + '</b></div>' +
      '<span class="stgo">' + ic('wand-sparkles', 16) + 'Draft the arguments</span></div></div>';
  }
  function appHTML(view) {
    var exec = view === 'execute', strat = view === 'strategize', active = exec ? 'docgen' : strat ? 'args' : 'factual';
    return '<div class="app">' + railHTML() +
      topHTML(exec ? ['Cases', 'Harry Logistics', 'Document Generator', LETTER.name] : strat ? ['Cases', 'Harry Logistics', 'Arguments'] : ['Cases', 'Harry Logistics', 'Factual analysis']) +
      menuHTML(active) + stripHTML(active) + '<div class="main">' +
      (exec ? rewriteHTML() : strat ? strategyHTML() : canvasHTML() + panelHTML()) + '<div class="fab' + (strat ? ' up' : '') + '">' + logo('f') + '</div></div></div>';
  }

  /* ---------- behaviour ---------- */
  function mount(host) {
    if (host.shadowRoot) return;
    var asked = (host.getAttribute('data-alice-mockup') || '').toLowerCase();
    var view = asked === 'execute' || asked === 'strategize' ? asked : 'understand';
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style>' + appHTML(view);
    if (!host.hasAttribute('role')) host.setAttribute('role', 'img');
    if (!host.hasAttribute('aria-label')) host.setAttribute('aria-label', view === 'execute' ? LETTER.label : view === 'strategize' ? STRAT.label : CASE.label);
    if (!host.hasAttribute('data-nosnippet')) host.setAttribute('data-nosnippet', '');

    var $ = function (s) { return root.querySelector(s); };
    var app = $('.app'), cv = $('.cv'), graph = $('.cv .graph'), zoomLabel = $('.zoom span'), panel = $('.panel'), bar = $('.bar');
    var rwc = $('.rwc'), tail = $('[data-tail]');
    var current = 'overview';

    /* fit the drawing to the element: the app keeps its width and takes the element's height */
    function layout() {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      var strip = w < 560, DW = strip ? WS : W, mw = DW - RAIL - (strip ? STRIP : MENU);
      var s = w / DW, H = Math.round(h / s);
      app.classList.toggle('strip', strip);
      app.style.width = DW + 'px';
      app.style.height = H + 'px';
      app.style.transform = 'scale(' + s + ')';
      /* the Rewrite screen: in the tablet layout the app stacks the options under the letter, so show where
         the letter ends and they begin (the app's own view, scrolled down) */
      if (rwc) { rwc.scrollTop = strip && tail ? Math.max(0, tail.offsetTop - 8) : 0; return; }
      if (!cv) return;                          /* the rest is for the case map */
      var mainH = H - TOP, cvH = Math.round(Math.min(Math.max(mainH * (strip ? 0.55 : 0.472), 230), 440));
      cv.style.height = cvH + 'px';
      panel.style.top = cvH + 'px';
      /* the map fits between the top and the zoom control, like the app's "fit view" */
      var gw = 512 + NW, gh = 194 + NH, room = cvH - 16 - 42 - 16 - 24;
      var z = Math.floor(Math.min(1, room / gh, (mw - 96) / gw) * 20) / 20;
      var gx = Math.round((mw - gw * z) / 2), gy = Math.max(20, Math.round(cvH - 16 - 42 - 16 - gh * z));
      graph.style.transform = 'translate(' + gx + 'px,' + gy + 'px) scale(' + z + ')';
      zoomLabel.textContent = Math.round(z * 100) + '%';
      moveBar(false);
    }
    function moveBar(animate) {
      var t = root.querySelector('.tab.on');
      if (!t) return;
      if (!animate) bar.style.transition = 'none';
      bar.style.width = t.offsetWidth + 'px';
      bar.style.transform = 'translateX(' + t.offsetLeft + 'px)';
      if (!animate) { bar.offsetWidth; bar.style.transition = ''; }
    }
    function setTab(id) {
      if (current === id) return;
      root.querySelector('[data-pane="' + current + '"]').classList.remove('on', 'in');
      root.querySelector('.tab.on').classList.remove('on');
      root.querySelector('[data-tab="' + id + '"]').classList.add('on');
      root.querySelector('[data-pane="' + id + '"]').classList.add('on', 'in');
      current = id;
      moveBar(true);
    }
    function setActor(id) {
      var rows = root.querySelector('[data-actors]'), card = rows.parentNode;
      rows.innerHTML = actorRows(id);
      root.querySelector('[data-actor-detail]').innerHTML = actorDetail(id);
      /* keep the chosen row in view, as the app does */
      var row = rows.querySelector('.on'), pane = card.closest('.pane');
      var vis = pane.clientHeight - card.offsetTop;
      card.scrollTop = row ? Math.max(0, row.offsetTop + row.offsetHeight + 12 - vis) : 0;
    }
    function setRel(id) {
      root.querySelector('[data-rels]').innerHTML = relRows(id);
      root.querySelector('[data-rel-detail]').innerHTML = relDetail(id);
    }
    /* Strategize: choosing a path shows its arguments and makes it the chosen direction */
    function setPath(i) {
      [].forEach.call(root.querySelectorAll('[data-path]'), function (c, j) { c.classList.toggle('on', j === i); });
      root.querySelector('[data-args]').innerHTML = argsHTML(i);
      root.querySelector('[data-chosen]').textContent = pathNo(i) + ' · ' + STRAT.paths[i].title;
    }

    /* clicks: tabs, parties and lines on the map, rows in the lists */
    root.addEventListener('click', function (ev) {
      var el = ev.target.closest('[data-tab],[data-node],[data-edge],[data-actor],[data-rel],[data-path]');
      if (!el) return;
      if (el.dataset.tab) setTab(el.dataset.tab);
      else if (el.dataset.node) { setActor(el.dataset.node); setTab('actors'); }
      else if (el.dataset.edge) { setRel(el.dataset.edge); setTab('relations'); }
      else if (el.dataset.actor) setActor(el.dataset.actor);
      else if (el.dataset.rel) setRel(el.dataset.rel);
      else if (el.dataset.path) setPath(+el.dataset.path);
    });

    layout();
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(host);
    else window.addEventListener('resize', layout);
    if (document.fonts) {                       /* text measures change once the fonts are in */
      if (document.fonts.ready) document.fonts.ready.then(layout);
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', layout);
    }
  }

  hosts.forEach(function (h) { try { mount(h); } catch (e) { if (window.console) console.warn('Alice mockup:', e); } });
})();
