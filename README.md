# Terra Nostra

An interactive world map web app, installable on a phone home screen: https://burkemorin-sys.github.io/worldmap/

Tap a continent to zoom in, then tap a country to see its flag, name and capital. Country names are hidden until a country is tapped. Use the World button to go back.

## Data sources and licences

- **Borders:** Natural Earth 1:10m Admin 0 countries, version 5.1.1 (the current release), public domain. The app uses the full-resolution data, with coordinates stored at quarter-unit precision on a 2000-unit-wide map.
- **Disputed areas:** Natural Earth's default *de facto* boundaries. Crimea is drawn with Russia; Kashmir follows the lines of control (Indian-administered part with India, Pakistani-administered part with Pakistan, Aksai Chin with China, and the Siachen Glacier shown separately); Western Sahara and Somaliland are drawn as separate areas; Northern Cyprus is separate.
- **Capitals and places:** Natural Earth 1:10m populated places, updated where capitals have changed (for example Astana, Naypyidaw, Gitega, Dodoma and Ciudad de la Paz).
- **Flags:** [flag-icons](https://github.com/lipis/flag-icons) v7.8.0 by Panayiotis Lipiridis, MIT licence. The flags of Somaliland and Northern Cyprus come from Wikimedia Commons (public domain). Flags are stored in flags/ and loaded when a country is tapped.

## Build

src/map.tsx is bundled with esbuild into app.js. The service worker (sw.js) precaches the app shell for offline use, and caches each flag after it is first loaded. Its cache name changes on every build.
