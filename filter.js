// All the decision-making lives here, with no page access, so it can be tested on its own.
(function (root) {
  'use strict';
  const STATES = {alabama:'AL',alaska:'AK',arizona:'AZ',arkansas:'AR',california:'CA',colorado:'CO',connecticut:'CT',delaware:'DE','district of columbia':'DC',florida:'FL',georgia:'GA',hawaii:'HI',idaho:'ID',illinois:'IL',indiana:'IN',iowa:'IA',kansas:'KS',kentucky:'KY',louisiana:'LA',maine:'ME',maryland:'MD',massachusetts:'MA',michigan:'MI',minnesota:'MN',mississippi:'MS',missouri:'MO',montana:'MT',nebraska:'NE',nevada:'NV','new hampshire':'NH','new jersey':'NJ','new mexico':'NM','new york':'NY','north carolina':'NC','north dakota':'ND',ohio:'OH',oklahoma:'OK',oregon:'OR',pennsylvania:'PA','rhode island':'RI','south carolina':'SC','south dakota':'SD',tennessee:'TN',texas:'TX',utah:'UT',vermont:'VT',virginia:'VA',washington:'WA','west virginia':'WV',wisconsin:'WI',wyoming:'WY','puerto rico':'PR'};
  const CODES = new Set(Object.values(STATES));
  const KM_PER_MILE = 1.609344;

  // Must match norm() in tools/build_places.py
  function normName(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[.'\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
      .replace(/^st /, 'saint ').replace(/^ste /, 'sainte ')
      .replace(/^mt /, 'mount ').replace(/^ft /, 'fort ');
  }

  // "Denver, CO" or "Denver, Colorado" -> { city, state }
  function parsePlace(text) {
    const m = /^\s*([^,]{2,60}),\s*([A-Za-z .]{2,25}?)\s*$/.exec(text || '');
    if (!m) return null;
    const raw = m[2].trim();
    const state = CODES.has(raw) ? raw : STATES[raw.toLowerCase()];
    return state ? { city: m[1].trim(), state } : null;
  }

  const SHIP = /^(ships? to you|ships? (from|for)\b.*|shipping available|free shipping|shipped to you|shipping only)$/i;
  const PRICE = /^(free|(?:[A-Z]{2,3})?[$£€]\s?[\d,.]+.*)$/i;

  // Card text comes as lines: badge, price, old price, title, location, extras.
  function readCard(lines) {
    lines = lines.map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
    // The first run of price lines is the price; the line after it is the title.
    let start = 0, partner = false;
    const first = lines.findIndex(l => PRICE.test(l));
    if (first >= 0) {
      let p = first;
      while (p + 1 < lines.length && PRICE.test(lines[p + 1])) p++;
      start = p + 2;
      // Badge above the price on listings from online sellers such as eBay.
      partner = lines.slice(0, first).some(l => /^partner listing$/i.test(l));
    }
    const rest = lines.slice(start);
    let place = null;
    for (let i = rest.length - 1; i >= 0 && !place; i--) place = parsePlace(rest[i]);
    return { place, ships: partner || rest.some(l => SHIP.test(l)) };
  }

  // "Location: Denver, Colorado, Within 40 mi" / "Denver, Colorado · Within 65 km" -> { place, miles }
  function parseLocationLabel(text) {
    const m = /^(?:Location:\s*)?(.+?)[\s,·]*Within\s+([\d.,]+)\s*(mi|miles?|km|kilomet(?:er|re)s?)\b/i.exec((text || '').replace(/\s+/g, ' ').trim());
    if (!m) return null;
    const place = parsePlace(m[1]);
    const n = parseFloat(m[2].replace(/,/g, ''));
    if (!place || !(n > 0)) return null;
    return { place, miles: /^k/i.test(m[3]) ? n / KM_PER_MILE : n };
  }

  // Search centre inside the data Facebook ships with the page. Radius there is in km.
  function parsePageData(text) {
    const m = /"location":\{"radius":([\d.]+),"latitude":(-?[\d.]+),"longitude":(-?[\d.]+)/.exec(text || '');
    return m ? { miles: m[1] / KM_PER_MILE, lat: +m[2], lon: +m[3] } : null;
  }

  function milesBetween(lat1, lon1, lat2, lon2) {
    const r = Math.PI / 180;
    const a = Math.sin((lat2 - lat1) * r / 2) ** 2 +
      Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lon2 - lon1) * r / 2) ** 2;
    return 3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  // points: flat [lat, lon, lat, lon...] of every place with that name, or null if not known.
  // Returns 'inside' | 'outside' | 'shipped' | 'unknown'
  function classify(card, points, area) {
    if (!card.place) return card.ships ? 'shipped' : 'unknown';
    if (!points || !points.length) return 'unknown';
    let inside = 0, total = 0;
    for (let i = 0; i < points.length; i += 2) {
      total++;
      if (milesBetween(area.lat, area.lon, points[i], points[i + 1]) <= area.miles) inside++;
    }
    // Several towns share the name and they disagree: do not guess.
    return inside === total ? 'inside' : inside === 0 ? 'outside' : 'unknown';
  }

  // Pages where filtering makes sense (not your own listings, inbox, etc.)
  function isBrowsePath(path) {
    return /^\/marketplace(\/|$)/.test(path) &&
      !/^\/marketplace\/(you|inbox|create|edit|profile|notifications|selling|buying|saved|help)(\/|$)/.test(path);
  }

  const api = { normName, parsePlace, readCard, parseLocationLabel, parsePageData, milesBetween, classify, isBrowsePath, STATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MLO = api;
})(globalThis);
