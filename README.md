# Marketplace Local Only

A small extension for Brave, Chrome and Firefox that hides Facebook Marketplace listings outside the radius you set. Not affiliated with Facebook or Meta.

## Install

**Brave or Chrome**
1. Go to the [latest release](https://github.com/nesrex/marketplace-local-only/releases/latest) and download the `.zip` file under **Assets**.
2. Double-click the ZIP to open it, then move the folder somewhere permanent, such as Documents. Your browser reads it from there, so don't delete or move it later.
3. Type `brave://extensions` (Brave) or `chrome://extensions` (Chrome) in the address bar and press Return.
4. Turn on **Developer mode** (top right).
5. Click **Load unpacked** (top left).
6. Choose the folder you moved, the one containing `manifest.json`, and click **Select**.
7. Click the puzzle-piece icon near the address bar, then the pin next to **Marketplace Local Only**.

**Firefox (version 127 or newer)**
1. Go to the [latest release](https://github.com/nesrex/marketplace-local-only/releases/latest). Under **Assets**, right-click the `.xpi` file and choose **Save Link As**.
2. Type `about:addons` in the address bar and press Return.
3. Click the gear, then **Install Add-on From File**.
4. Choose the `.xpi` file, then click **Add**.

The Firefox file is signed by Mozilla, so it stays installed when you quit.

If nothing is hidden in Firefox, click the puzzle-piece icon, then the gear next to the extension, and allow it on `www.facebook.com`.

### Choose your location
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
