# Marketplace Local Only

A small extension for Brave (and other Chromium browsers) that hides Facebook Marketplace listings outside the radius you set. Not affiliated with Facebook or Meta.

## Install in Brave
1. On GitHub, click **Code**, then **Download ZIP**, and double-click the ZIP to open it. Put the folder somewhere permanent, such as Documents. Brave reads it from there every time, so don't delete or move it later.
2. In Brave, type `brave://extensions` in the address bar and press Return.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** (top left).
5. Choose the folder (the one containing `manifest.json`) and click **Select**.
6. The extension opens a page asking where "local" should be. Pick one:
   - **Use my Facebook location** reads the town and miles already set on your Marketplace page.
   - **Enter my location** lets you type a city, state and miles.
7. Click the puzzle-piece icon near the address bar, then the pin next to **Marketplace Local Only**.
8. Open https://www.facebook.com/marketplace/ and refresh the page if it was already open.

Nothing is hidden until you choose. If you closed that page, click the extension's icon to see it again.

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
