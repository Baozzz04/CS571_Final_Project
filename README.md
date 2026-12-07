# NYC Air Quality & Asthma Dashboard

An interactive dashboard comparing neighborhood air pollution with asthma emergency department (ED) visits across New York City's 42 United Hospital Fund (UHF) neighborhoods, 2009–2023.

CS 571 Semester Project, Final Dashboard (UMass Amherst, Fall 2026).

**Live dashboard:** `https://<username>.github.io/CS571_Final_Project/` *(fill in once GitHub Pages is on; see below)*

## Who it is for and what it answers

| User | Questions the dashboard answers |
|---|---|
| **NYC residents**, especially families affected by asthma | How does my neighborhood's air compare with the city average and nearby neighborhoods? How common are asthma ED visits here? Where is the air cleanest or worst? |
| **Public health officials and planners** | Which neighborhoods have the most pollution, and do they cluster? Does more pollution go with more asthma ED visits? Which neighborhoods carry a double burden of both? |

## Running it

`index.html` is self-contained: D3 and all the data are embedded in it.

- **Hosted:** open the GitHub Pages link above.
- **Locally, no setup:** double-click `index.html`, or run `python3 run.py`, which serves the folder and opens the dashboard.

### Publishing on GitHub Pages

In the GitHub repo go to **Settings → Pages**, set **Source** to *Deploy from a branch*, then choose `main` and `/ (root)`. After a minute or two the site is live at `https://<username>.github.io/CS571_Final_Project/`.

## How to use it

Four linked views share one selection: picking a neighborhood in any view highlights it in all of them.

1. **Map:** the 42 neighborhoods coloured by pollution or asthma rate, either as quintiles (*Level*) or as the % difference from the city average.
2. **Ranking:** all 42 sorted high to low, with the city average marked.
3. **Scatterplot:** pollution (or poverty) against asthma ED rate, one dot per neighborhood, with r for the selected year. With *Double burden* on, red lines mark the top-20% thresholds and the shaded corner holds the double-burden neighborhoods. Drag a rectangle to select a group; everything else fades in the other views.
4. **Neighborhood detail:** values against the city, the bordering neighborhoods and the rank, badges, and 2009–2023 trend lines.

The control bar switches the pollutant (PM2.5 / NO₂), the age group (children 5–17 / adults) and the year. The map panel switches what the map and ranking show, the colour mode, and the **Double burden** and **Hotspots** overlays. *Find a neighborhood* jumps to one by name. *Copy link to this view* stores the full state in the URL, and *Reset* restores the defaults. The **About the data** section at the bottom of the page explains every attribute and its limits.

## Data

All indicators come from the **[NYC Environment & Health Data Portal](https://a816-dohbesp.nyc.gov/IndicatorPublic/)** (NYC Department of Health and Mental Hygiene) at UHF42 neighborhood level, downloaded from the portal's public data repository, [nychealth/EHDP-data](https://github.com/nychealth/EHDP-data).

| Field | Portal indicator (ID) | Unit | Years | Original source |
|---|---|---|---|---|
| `pm25` | Fine particles (PM2.5), annual mean (2023) | µg/m³ | 2009–2025 | NYC Community Air Survey (NYCCAS) |
| `no2` | Nitrogen dioxide, annual mean (2025) | ppb | 2009–2025 | NYCCAS |
| `ed_child` | Asthma ED visits, age 5–17, estimated annual rate (2379) | per 10,000 | 2005–2023 | NYS SPARCS hospital discharge data |
| `ed_adult` | Asthma ED visits, adults, age-adjusted rate (2380) | per 10,000 | 2005–2023 | NYS SPARCS |
| `poverty` | Neighborhood poverty, % below the federal poverty level (103) | % | 2011–2023 | ACS 5-year estimates, shown at the window's end year |

Neighborhood boundaries: `UHF42.geo.json` from [nycehs/NYC_geography](https://github.com/nycehs/NYC_geography).

**Limitations.** Pollution values are modelled neighborhood averages and ED rates are annual, so the dashboard compares neighborhoods and years, not individual exposure. ED visits dropped in 2020–21 because of COVID-19. Correlation across neighborhoods is not evidence of cause: asthma ED rates track poverty (r ≈ 0.8) far more closely than PM2.5 (r ≈ 0.05–0.2).

### Derived attributes (computed in the browser)

- **Difference from city average** = (neighborhood − citywide) ÷ citywide, using the portal's official citywide value for the same year.
- **Rank** = position among the 42 neighborhoods (1 = highest).
- **Neighbors average** = mean of the neighborhoods that share a boundary.
- **Double burden** = at or above the 80th percentile of the 42 neighborhoods (top 20%, ties included) for **both** the chosen pollutant and the chosen asthma ED rate in the same year, applied separately to PM2.5 and NO₂. This follows the instructor's feedback on Deliverable 2. It is a relative priority within NYC, not a health-based limit.
- **Hotspot** = top 20% on the mapped variable, and its bordering neighborhoods also average in the top 20%. A visual concentration, not a statistical cluster test.
- **r** = Pearson correlation across the 42 neighborhoods for the selected year.

### Rebuilding the data

```bash
python3 scripts/build_data.py --embed index.html
```

This downloads the five portal indicators and the boundary file into `raw/`, joins them by neighborhood and year, adds citywide values, computes adjacency, writes `data/uhf42.json`, and replaces the data embedded in `index.html`. Python 3.9+, standard library only. Rerunning it on the December 2026 portal data reproduces the current `index.html` exactly.

## Changes since Deliverable 2

- "High" for double burden and hotspots is now the **top 20%** (80th percentile), not the top quarter, per instructor feedback.
- The scatterplot draws the two top-20% thresholds and shades the double-burden region when the overlay is on.
- Restyled layout with section navigation, a reset button and keyboard selection on the map.

## Project structure

```
index.html              main dashboard: HTML, CSS, JavaScript, D3 and data in one file
run.py                  local launcher (python3 run.py)
scripts/build_data.py   reproducible data pipeline for index.html
docs/                   Deliverable 1, task requirements, instructor feedback, design plan
rq1.html, app.js, model.js, style.css, data/*.csv, data/districts.topo.json
                        earlier RQ1-only prototype at Community District level (kept for reference)
tests/                  data and browser checks for the RQ1 prototype
vendor/                 D3 7.9.0 and TopoJSON Client 3.1.0, with licenses
NYC_Air_Asthma_Dashboard_Prototype.html   Deliverable 2 prototype (standalone)
```

The RQ1 prototype's tests still run: `node --test tests/data.test.cjs`, and `/tests/browser.html` with `python3 run.py` running.

## Built with

[D3.js](https://d3js.org/) v7.9.0, plain HTML/CSS/JavaScript, and Python (standard library).

## Team

- Bao
- Parthav Elangovan
- Hoang (Justin) Ly

<!-- Complete full names, and add a note on AI tools used if the course requires it. -->
