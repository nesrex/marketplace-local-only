# Marketplace Local Only

A small extension for Brave, Chrome and Firefox that hides Facebook Marketplace listings outside the radius you set. Not affiliated with Facebook or Meta.

## Install

### Step 1: download it (all browsers)
1. On GitHub, click **Code**, then **Download ZIP**.
2. Double-click the ZIP to open it.
3. Move the folder somewhere permanent, such as Documents. Your browser reads it from there, so don't delete or move it later.

### Step 2: add it to your browser

**Brave or Chrome**
1. Type `brave://extensions` (Brave) or `chrome://extensions` (Chrome) in the address bar and press Return.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** (top left).
4. Choose the folder you moved, the one containing `manifest.json`, and click **Select**.
5. Click the puzzle-piece icon near the address bar, then the pin next to **Marketplace Local Only**.

**Firefox (version 127 or newer)**
1. Type `about:debugging#/runtime/this-firefox` in the address bar and press Return.
2. Click **Load Temporary Add-on**.
3. Open the folder you moved, choose `manifest.json`, and click **Open**.
4. Click the puzzle-piece icon near the address bar to find **Marketplace Local Only**.

Firefox removes it each time you quit, so repeat these steps next time. Firefox only keeps extensions that Mozilla has signed, and this one isn't signed yet.

If nothing is hidden in Firefox, click the puzzle-piece icon, then the gear next to the extension, and allow it on `www.facebook.com`.

### Step 3: choose your location
The extension opens a page asking where "local" should be. Pick one:
- **Use my Facebook location** reads the town and miles already set on your Marketplace page.
- **Enter my location** lets you type a city, state and miles.

Nothing is hidden until you choose. If you closed that page, click the extension's icon to see it again.

Then open https://www.facebook.com/marketplace/, or refresh it if it was already open.

## Use it
Click the extension's icon to see how many listings were hidden and why.
- **Show local only**: the on/off switch.
- **Show listings with unknown location**: on to start with, so nothing disappears without you knowing. The number is how many there are.
- **Set location myself**: on uses the city and miles you type, then **Save location**. Off uses your Facebook location.

With your Facebook location, it follows the town and miles set there. To change them, use the location link on the Marketplace page.

## How accurate is it?
Facebook shows only a town, so distance is a straight line from your chosen location to the middle of that town.
- Usually right to within a few miles; a large city can be off by 10 miles or more.
- Driving distance is longer than the straight line.
- A town right at the edge of your radius is shown or hidden as a whole, wherever the seller lives in it.
- If several towns in a state share a name and only some are nearby, the listing counts as "unknown".

## Good to know
- If you reach Marketplace by clicking from your Facebook home page, refresh once so the extension starts.
- When almost everything is hidden, later cards may look faded until you scroll. That stops Facebook from loading more and more by itself.
- Ads are not filtered. It works for US towns with Facebook in English.
- If Facebook redesigns the page, the extension may need an update.

## Privacy
It runs only on Facebook Marketplace pages. Its only permission is `storage`, to remember your settings. It sends nothing anywhere and makes no extra requests to Facebook.

## Town data
From the US Census Bureau 2025 Gazetteer and the USGS Geographic Names Information System (GNIS). Both are US government data and free to reuse. Thanks to the U.S. Geological Survey.

## Tests
`node --test tests/` checks the filtering rules.

## License
[MIT](LICENSE)
