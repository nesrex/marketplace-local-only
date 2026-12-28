const $ = id => document.getElementById(id);
const DEFAULTS = { setupDone: false, enabled: true, showUnknown: true, manual: false, manualPlace: '', manualMiles: '' };
let settings;

const MESSAGES = {
  setup: 'Choose your location first.',
  off: 'Turned off. Every listing is showing.',
  starting: 'Checking the page…',
  notbrowse: 'This Marketplace page is not filtered. Open Browse or a search.',
  notfound: 'Could not read your Facebook location. Tick "Set location myself" below.',
  manual: 'Enter your city, state and miles below, then click Save location.',
  error: 'Something went wrong. Refresh the Marketplace page.',
  none: 'Open Facebook Marketplace. If it is already open, refresh the page.',
};

// First run shows the two choices; after that, the normal controls.
function showView(typing = false) {
  $('setup').hidden = settings.setupDone;
  $('main').hidden = !settings.setupDone;
  $('manualBox').hidden = !(settings.setupDone ? settings.manual : typing);
}

async function refresh() {
  let s;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    s = await chrome.tabs.sendMessage(tab.id, { type: 'status' });
  } catch { /* no Marketplace page in this tab */ }
  const on = s?.state === 'on';
  $('counts').hidden = !on;
  if (!on) { $('area').textContent = MESSAGES[s?.state] || MESSAGES.none; $('unknown').textContent = 0; return; }
  const c = s.counts, unk = settings.showUnknown ? 0 : c.unknown;
  $('area').textContent = `Within ${Math.round(s.area.miles)} miles of ${s.area.name || 'your Facebook location'}` +
    (s.area.source === 'manual' ? ' (set by you here)' : ' (from Facebook)');
  $('total').textContent = c.outside + c.shipped + unk;
  $('outside').textContent = c.outside; $('shipped').textContent = c.shipped;
  $('unkHidden').textContent = unk; $('unkHiddenRow').hidden = !unk;
  $('inside').textContent = c.inside; $('unknown').textContent = c.unknown;
}

(async () => {
  settings = await chrome.storage.local.get(DEFAULTS);
  for (const k of ['enabled', 'showUnknown', 'manual']) {
    $(k).checked = settings[k];
    $(k).onchange = async () => {
      settings[k] = $(k).checked;
      showView();
      await chrome.storage.local.set({ [k]: settings[k] });
      setTimeout(refresh, 250);
    };
  }
  showView();
  $('useFacebook').onclick = async () => {
    Object.assign(settings, { setupDone: true, manual: false });
    await chrome.storage.local.set({ setupDone: true, manual: false });
    showView();
    setTimeout(refresh, 250);
  };
  $('useManual').onclick = () => { showView(true); $('manualPlace').focus(); };
  $('manualPlace').value = settings.manualPlace;
  $('manualMiles').value = settings.manualMiles;
  $('manualBox').onsubmit = async e => {
    e.preventDefault();
    const place = MLO.parsePlace($('manualPlace').value), miles = Number($('manualMiles').value);
    if (!place) { $('msg').textContent = 'Type a city and state, like Denver, CO'; return; }
    if (!(miles > 0)) { $('msg').textContent = 'Enter a number of miles.'; return; }
    const [pts] = await chrome.runtime.sendMessage({ type: 'lookup', places: [place] });
    if (!pts) { $('msg').textContent = 'Town not found. Check the spelling or use a nearby one.'; return; }
    settings.manualPlace = $('manualPlace').value.trim(); settings.manualMiles = miles;
    settings.setupDone = settings.manual = $('manual').checked = true;
    await chrome.storage.local.set({ setupDone: true, manual: true, manualPlace: settings.manualPlace, manualMiles: miles });
    showView();
    $('msg').textContent = 'Saved.';
    setTimeout(refresh, 250);
  };
  await refresh();
  setInterval(refresh, 1000);
})();
