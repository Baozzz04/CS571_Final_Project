# NYC Air & Neighborhoods

> **Main dashboard:** `python run.py` opens `index.html`, the combined air-pollution and asthma dashboard (42 UHF neighborhoods: map, ranking, scatterplot, neighborhood detail). The earlier RQ1-only Community District dashboard is kept at `/rq1.html`.

A local dashboard implementing **RQ1: How does a neighborhood’s air quality compare with the city average and nearby areas?**

## Run locally

Requires Python 3 and a modern browser. No package installation or build step is needed.

From this project folder:

```bash
python3 run.py
```

The launcher opens the dashboard in your browser automatically and prints its URL. It uses port 8000 when available, or selects a free port if 8000 is occupied. You can run the script from any directory by providing its path. Opening `index.html` directly will not work because browsers restrict local CSV requests.

D3, TopoJSON, district boundaries, and the measurement files are included locally, so the dashboard works without internet after setup. The external source links are optional. Stop the server with Ctrl+C.

## RQ1 workflow

1. Select PM2.5 or NO₂ and a year from 2009–2025. The default is PM2.5 in 2023.
2. Select a Community District on the map or in the dropdown. Search by name, borough, or three-digit district ID; choose a suggestion or press Enter for a unique match.
3. Compare its annual concentration with the official NYC value and percentage difference.
4. Compare the district with its bordering districts in the bar chart. Click a district label to select it.
5. Inspect the 2009–2025 trend alongside NYC. Hover for values or click a year to update the other views.

Map districts also support keyboard selection with Tab and Enter/Space. The Year and Community District menus provide keyboard alternatives to chart interactions. Reset restores the initial filters.

## Data and definitions

- `data/pm25.csv`: `Annual mean mcg/m3`, displayed as µg/m³.
- `data/no2.csv`: `Annual mean ppb`.
- Both files contain 59 CD records and an official Citywide record for every year from 2009 through 2025. Other geography types and seasonal columns are retained in the source files but not used by RQ1.
- Measurements are joined by geography type, GeoID, and year. NYC values come from Citywide rows rather than averages of district values.
- Percentage difference: `100 * (district - NYC) / NYC`.
- Nearby districts share at least one boundary arc in the NYC Health TopoJSON geometry. Point-only contacts do not count. Rockaway and Broad Channel (Queens CD14) has no neighbors under this definition; the dashboard explicitly shows that state.
- The pollution color domain covers all CD values across 2009–2025 for each pollutant, so a given concentration retains its color across years. Gray indicates missing values.
- These historical annual means are not real-time AQI or individual exposure estimates. Above/below NYC describes relative concentration rather than a safe/unsafe classification.
- The same geometry snapshot is used across all years; no historical boundary reconstruction is performed.

Pollution source: [NYC Environment & Health Data Portal](https://a816-dohbesp.nyc.gov/IndicatorPublic/data-explorer/air-quality/). Boundary provenance is recorded in [data/README.md](data/README.md).

## Files

- `docs/`: Deliverable 1, task requirements, instructor feedback, and the RQ1–RQ3 plan.

- `index.html`: the combined dashboard (self-contained, data embedded).
- `rq1.html`, `style.css`: the RQ1 Community District dashboard layout, controls, and responsive styling.
- `app.js`: D3/SVG map, comparison bars, trend, and linked interactions.
- `model.js`: data parsing, measurement indexing, percentage comparison, and adjacency.
- `vendor/`: D3 7.9.0 and TopoJSON Client 3.1.0, with their licenses.
- `tests/`: data validation and real-browser interaction checks.

RQ2 and RQ3 remain planned in [docs/plan.md](docs/plan.md); this implementation is limited to RQ1.

## Verification

Run the data checks with Node.js (no npm installation required):

```bash
node --test tests/data.test.cjs
```

With the local server running, open `/tests/browser.html` at the printed server URL to run interaction checks. The page reports PASS or FAIL and checks map coverage, CSV values, city comparison, adjacency, pollutant/year changes, linked selection, keyboard selection, search, empty states, trend selection, reset, stable color domains, and mobile layout.
