# Terra Nostra

An interactive world map web app, installable on a phone home screen: https://burkemorin-sys.github.io/worldmap/

Tap a continent to zoom in, then tap a country to see its flag, name and capital. Country names are hidden until a country is tapped. Use the World button to go back.

## Data sources and licences

- **Borders:** Natural Earth 1:10m Admin 0 countries, version 5.1.1, public domain. A lighter set is used for the whole globe; a higher-detail set (detail.txt) loads after startup and is used when zoomed in.
- **Detailed outlines for small countries and islands:** [geoBoundaries](https://www.geoboundaries.org) gbOpen ADM0 (Runfola et al. 2020), simplified. Outlines marked ODbL contain information from OpenStreetMap, © OpenStreetMap contributors, made available under the Open Database License (ODbL).
  - Holy See: geoBoundaries, Wikimedia Commons (Public Domain)
  - San Marino: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Nauru: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Tuvalu: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Marshall Islands: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Maldives: Sentinel-2 10-Meter Land Use/LandCover (Creative Commons Attribution 4.0 (CC BY 4.0))
  - Kiribati: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Micronesia (Fed. States of): OCHA ROP, Federated States of Micronesia Division of Statistics, 2010 Census of Population and Housing and Secretariat of the Pacific Community, Statistics for Development Division (Creative Commons Attribution 3.0 Intergovernmental Organisations (CC BY 3.0 IGO))
  - Tonga: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Samoa: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Saint Lucia: geoBoundaries, Wikimedia Commons (Public Domain)
  - Grenada: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Saint Vincent and the Grenadines: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Antigua and Barbuda: geoBoundaries, Wikimedia (Public Domain)
  - Saint Kitts and Nevis: geoBoundaries, Wikimedia Commons (Creative Commons Attribution 2.5 Generic)
  - Barbados: geoBoundaries, Wikimedia (Creative Commons Attribution 2.5 Generic)
  - Dominica: geoBoundaries, Wikimedia Commons (Creative Commons Attribution 2.5 Generic)
  - Malta: geoBoundaries, Wikimedia Commons (Public Domain)
  - Seychelles: Simple Maps (Creative Commons Attribution 4.0 (CC BY 4.0))
  - Mauritius: OpenStreetMap, Wambachers (Open Data Commons Open Database License 1.0)
  - Comoros: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Sao Tome and Principe: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Bahrain: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Singapore: Urban Redevelopment Authority, derived from ADM 3 (Open Data Commons Open Database License 1.0)
  - Cabo Verde: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Trinidad and Tobago: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Andorra: geoBoundaries, Wikimedia Commons (Public Domain)
  - Liechtenstein: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
  - Luxembourg: INSPIRE Geoportal (CC0 1.0 Universal (CC0 1.0) Public Domain Dedication)
  - Monaco: OpenStreetMap, Wambacher (Open Data Commons Open Database License 1.0)
- **Disputed areas:** Natural Earth's default *de facto* boundaries. Crimea is drawn with Russia; Kashmir follows the lines of control (Indian-administered part with India, Pakistani-administered part with Pakistan, Aksai Chin with China, and the Siachen Glacier shown separately); Western Sahara and Somaliland are drawn as separate areas; Northern Cyprus is separate.
- **Capitals and places:** Natural Earth 1:10m populated places, updated where capitals have changed (for example Astana, Naypyidaw, Gitega, Dodoma and Ciudad de la Paz).
- **Flags:** [flag-icons](https://github.com/lipis/flag-icons) v7.8.0 by Panayiotis Lipiridis, MIT licence. The flags of Somaliland and Northern Cyprus come from Wikimedia Commons (public domain). Flags are stored in flags/ and loaded when a country is tapped.

## Build

src/map.tsx is bundled with esbuild into app.js. The service worker (sw.js) precaches the app shell for offline use, and caches each flag after it is first loaded. Its cache name changes on every build.
