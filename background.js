// Looks up town coordinates from the files bundled with the extension. Nothing leaves the computer.
// Chromium runs this as a service worker; Firefox loads filter.js from the manifest instead.
if (typeof importScripts === 'function') importScripts('filter.js');
const states = {};
function loadState(code) {
  if (!/^[A-Z]{2}$/.test(code)) return Promise.resolve({});
  states[code] ||= fetch(chrome.runtime.getURL(`data/places/${code}.json`))
    .then(r => r.json()).catch(() => { delete states[code]; return {}; });
  return states[code];
}
// First run: ask how to get the location before anything is hidden.
chrome.runtime.onInstalled.addListener(async () => {
  const { setupDone } = await chrome.storage.local.get({ setupDone: false });
  if (!setupDone) chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') });
});
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg?.type !== 'lookup') return;
  Promise.all(msg.places.map(async p => {
    const table = await loadState(p.state);
    const key = MLO.normName(p.city);
    return Object.hasOwn(table, key) ? table[key] : null;
  })).then(reply);
  return true;
});
