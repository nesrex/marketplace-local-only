(() => {
  'use strict';
  const M = globalThis.MLO;
  const ITEM = 'a[href*="/marketplace/item/"]';
  const HIDE_LIMIT = 60; // most cards removed between two scrolls; later ones are only dimmed
  const DEFAULTS = { setupDone: false, enabled: true, showUnknown: true, manual: false, manualPlace: '', manualMiles: '' };
  let settings = { ...DEFAULTS };
  let status = { state: 'starting' };
  const coords = new Map(); // "denver|CO" -> points or null
  let hiddenSinceScroll = 0;
  // Facebook empties cards that are off screen, so remember what each one was.
  const cellKind = new WeakMap(); // grid cell -> kind
  let seen = new Map(), seenFor = '', lastArea = ''; // listing id -> kind, for the current page and area
  let timer = 0, running = false, again = false;

  const keyOf = p => M.normName(p.city) + '|' + p.state;

  async function lookup(places) {
    const need = [...new Map(places.filter(p => !coords.has(keyOf(p))).map(p => [keyOf(p), p])).values()];
    if (!need.length) return;
    const found = await chrome.runtime.sendMessage({ type: 'lookup', places: need });
    need.forEach((p, i) => coords.set(keyOf(p), found[i]));
  }

  function textLines(el) {
    const out = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) out.push(walk.currentNode.data);
    return out;
  }

  // The visible "Denver, Colorado Within 40 mi" button. It follows changes you make on the page.
  function visibleArea() {
    for (const el of document.querySelectorAll('[role="button"], [aria-label^="Location:"]')) {
      const label = el.getAttribute('aria-label');
      if (label && /within/i.test(label)) { const a = M.parseLocationLabel(label); if (a) return a; }
      if (el.textContent.length < 120 && /within/i.test(el.textContent)) {
        const a = M.parseLocationLabel(textLines(el).join(' ')); if (a) return a;
      }
    }
    return null;
  }

  function pageData() {
    for (const s of document.scripts) {
      if (s.textContent.includes('"location":{"radius"')) {
        const d = M.parsePageData(s.textContent); if (d) return d;
      }
    }
    return null;
  }

  async function findArea() {
    if (settings.manual) {
      const place = M.parsePlace(settings.manualPlace);
      if (!place || !(settings.manualMiles > 0)) return { error: 'manual' };
      await lookup([place]);
      const pts = coords.get(keyOf(place));
      if (!pts) return { error: 'manual' };
      return { lat: pts[0], lon: pts[1], miles: settings.manualMiles, name: `${place.city}, ${place.state}`, source: 'manual' };
    }
    const label = visibleArea(), data = pageData();
    if (label) {
      await lookup([label.place]);
      const pts = coords.get(keyOf(label.place));
      const name = `${label.place.city}, ${label.place.state}`;
      // Page data has the exact point, but goes stale if you change location without a reload.
      if (data && (!pts || M.milesBetween(data.lat, data.lon, pts[0], pts[1]) < 25))
        return { lat: data.lat, lon: data.lon, miles: label.miles, name, source: 'page' };
      if (pts) return { lat: pts[0], lon: pts[1], miles: label.miles, name, source: 'page' };
    }
    if (data) return { ...data, name: '', source: 'page' };
    return { error: 'notfound' };
  }

  // Climb from the link to the whole grid cell, stopping before anything shared with other cards.
  function cellOf(link) {
    let el = link;
    for (let i = 0; i < 12; i++) {
      const up = el.parentElement;
      if (!up || up === document.body || up.matches('[role="main"], [role="dialog"], main')) break;
      if (up.children.length > 1) break;
      el = up;
    }
    return el;
  }

  function mark(el, value) {
    if (value) { if (el.dataset.mlo !== value) el.dataset.mlo = value; }
    else if (el.dataset.mlo) delete el.dataset.mlo;
  }
  function clearAll() { document.querySelectorAll('[data-mlo]').forEach(el => mark(el, null)); }

  async function run() {
    if (running) { again = true; return; }
    running = true;
    try {
      if (!settings.setupDone) { clearAll(); status = { state: 'setup' }; return; }
      if (!settings.enabled) { clearAll(); status = { state: 'off' }; return; }
      if (!M.isBrowsePath(location.pathname)) { clearAll(); status = { state: 'notbrowse' }; return; }
      const area = await findArea();
      if (area.error) { clearAll(); status = { state: area.error }; return; }
      const cards = [...document.querySelectorAll(ITEM)].map(link => ({ link, info: M.readCard(textLines(link)) }));
      await lookup(cards.map(c => c.info.place).filter(Boolean));
      const where = [location.pathname, location.search, area.lat, area.lon, area.miles].join();
      if (where !== seenFor) { seenFor = where; seen = new Map(); }
      const areaKey = [area.lat, area.lon, area.miles].join();
      if (areaKey !== lastArea) { lastArea = areaKey; clearAll(); hiddenSinceScroll = 0; }
      const hides = kind => kind === 'outside' || kind === 'shipped' || (kind === 'unknown' && !settings.showUnknown);
      const live = new Set();
      for (const { link, info } of cards) {
        if (!link.isConnected) continue;
        const kind = M.classify(info, info.place && coords.get(keyOf(info.place)), area);
        seen.set(/\/item\/(\d+)/.exec(link.href)?.[1] || link.href, kind);
        const cell = cellOf(link);
        live.add(cell);
        cellKind.set(cell, kind);
        if (!hides(kind)) mark(cell, null);
        else if (cell.dataset.mlo !== 'hide') {
          if (hiddenSinceScroll < HIDE_LIMIT) { hiddenSinceScroll++; mark(cell, 'hide'); }
          else mark(cell, 'dim');
        }
      }
      // A hidden card that Facebook has emptied stays hidden; otherwise it would flicker.
      document.querySelectorAll('[data-mlo]').forEach(el => {
        if (!live.has(el) && (el.querySelector(ITEM) || !hides(cellKind.get(el)))) mark(el, null);
      });
      const n = { inside: 0, outside: 0, shipped: 0, unknown: 0 };
      for (const kind of seen.values()) n[kind]++;
      status = { state: 'on', area: { name: area.name, miles: area.miles, source: area.source }, counts: n };
    } catch (e) {
      // Happens after the extension is updated while this tab stays open; a page refresh fixes it.
      clearAll();
      status = { state: 'error' };
      if (!chrome.runtime?.id) { observer.disconnect(); }
      else console.warn('Marketplace Local Only:', e);
    } finally {
      running = false;
      if (again) { again = false; schedule(); }
    }
  }
  function schedule() { if (!timer) timer = setTimeout(() => { timer = 0; run(); }, 150); }

  const observer = new MutationObserver(schedule);
  function onScroll() { if (hiddenSinceScroll) { hiddenSinceScroll = 0; if (document.querySelector('[data-mlo="dim"]')) schedule(); } }
  for (const ev of ['wheel', 'touchmove', 'keydown', 'mousedown']) addEventListener(ev, onScroll, { passive: true, capture: true });

  chrome.storage.onChanged.addListener(changes => {
    for (const k in changes) if (k in DEFAULTS) settings[k] = changes[k].newValue ?? DEFAULTS[k];
    hiddenSinceScroll = 0;
    run();
  });
  chrome.runtime.onMessage.addListener((msg, s, reply) => { if (msg?.type === 'status') reply(status); });
  chrome.storage.local.get(DEFAULTS).then(s => {
    settings = s;
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'href'] });
    run();
  });
})();
