# NYC Air & Asthma

An interactive dashboard for exploring where air pollution and asthma emergency department (ED) visits overlap across New York City's 42 United Hospital Fund (UHF) neighborhoods, 2009–2023.

**Live dashboard: https://baozzz04.github.io/CS571_Final_Project/**

CS 571 semester project, UMass Amherst, by Bao Nguyen, Hoang (Justin) Quoc Ly, and Parthav Elangovan.

## Run it

Use the live link above, or run it locally with Python 3 and a modern browser. There is nothing to install or build.

```bash
git clone https://github.com/Baozzz04/CS571_Final_Project.git
cd CS571_Final_Project
python run.py        # or python3 run.py
```

This opens the dashboard in your browser, at http://127.0.0.1:8000 unless that port is taken. Press Ctrl+C to stop. `index.html` contains its own data and D3, so you can also open the file directly, even offline.

## Problem and users

Pollution and asthma figures are public, but they come as separate tables, which makes it hard to see how a neighborhood compares or where problems overlap. The dashboard serves two groups:

- **Residents**, especially people with asthma, who want to know how their neighborhood compares with the city and the areas around it.
- **Public health officials and planners**, who need to find hotspots, examine the link between pollution and asthma, and decide where to direct resources.

It addresses three questions:

1. **RQ1:** How does a neighborhood's air quality compare with the city average and nearby areas?
2. **RQ2:** Which neighborhoods have the worst air quality, and are polluted areas clustered?
3. **RQ3:** Do neighborhoods with higher pollution also have more asthma emergency visits?

The full user and task analysis is in [docs/deliverable1.md](docs/deliverable1.md).

## The dashboard

| View | What it shows | Questions |
|---|---|---|
| Map | Pollution or asthma by neighborhood, colored by quintile or by difference from the city average | RQ1, RQ2 |
| Ranking | All 42 neighborhoods sorted high to low, with a city average line | RQ2 |
| Neighborhood detail | Values, difference from the city, neighbors' average, rank, and 2009–2023 trends | RQ1, RQ3 |
| Scatterplot | Pollution or poverty against asthma ED visits, with the correlation (r). With **Double burden** on, red lines mark the top-20% cutoffs for pollution and asthma | RQ3 |

The views are linked:

- **Filter** by pollutant (PM2.5 or NO₂), asthma group (ages 5–17 or adults), and year.
- **Select** a neighborhood by clicking it in any view or by searching its name. It is highlighted everywhere. On the map and ranking, Tab and Enter also work.
- **Drag on the scatterplot** to select a group and dim everything else on the map and ranking.
- **Hover** over a neighborhood for its exact values.
- **Turn on overlays** for double-burden neighborhoods and hotspots (defined below).
- **Copy link to this view** to share the current filters and selected neighborhood. Scatterplot group selections are not saved in the link.

### Try it

These start from the default view (PM2.5, ages 5–17, 2019). Click **Reset** to return to it.

1. **Resident:** Search for "Hunts Point - Mott Haven". Its PM2.5 is 7.5 µg/m³, against 6.6 citywide, and ranks 9th of 42. The child asthma ED rate is 355 per 10,000, against 153 citywide.
2. **Official, finding hotspots:** Turn on **Hotspots**. The highest PM2.5 levels are in Manhattan, led by Chelsea - Clinton. The red dot marks the one double-burden neighborhood, Hunts Point - Mott Haven.
3. **Official, testing the link:** On the scatterplot, PM2.5 and child asthma ED visits show almost no correlation (r = 0.05). Switch the x-axis to **Poverty** and it rises to r = 0.80.

## Data

All measures come from the [NYC Environment & Health Data Portal](https://a816-dohbesp.nyc.gov/IndicatorPublic/), published by the NYC Department of Health and Mental Hygiene. They are neighborhood-level figures, not individual records.

| Measure (portal indicator ID) | Unit | Years in the dashboard | Original source |
|---|---|---|---|
| PM2.5, annual mean (2023) | µg/m³ | 2009–2023 | NYC Community Air Survey |
| NO₂, annual mean (2025) | ppb | 2009–2023 | NYC Community Air Survey |
| Asthma ED visits, ages 5–17 (2379) | per 10,000 residents | 2009–2023 | NYS SPARCS hospital data |
| Asthma ED visits, adults, age-adjusted (2380) | per 10,000 residents | 2009–2023, except 2015 | NYS SPARCS hospital data |
| Poverty (103) | % of residents | 2011–2023 | American Community Survey, 5-year estimates |

Neighborhood boundaries come from the Health Department's [NYC_geography](https://github.com/nycehs/NYC_geography) repository.

**Derived measures**, calculated for the selected year:

- **Difference from city average:** (neighborhood − citywide) ÷ citywide, using the portal's citywide value.
- **Neighbors' average:** the mean of the neighborhoods that share a boundary with the selected one.
- **Double burden:** in the top 20% (at or above the 80th percentile, ties included) for both the selected pollutant and the selected asthma rate. This cutoff follows instructor feedback.
- **Hotspot:** in the top 20% for the mapped measure, with bordering neighborhoods that also average in the top 20%. This is a descriptive rule, not a statistical clustering test.

**Limitations**

- Correlation is not causation, and neighborhood averages do not describe individuals.
- "High" means high relative to the rest of NYC, not above a health safety limit.
- Adult asthma rates are missing for 2015, and poverty is missing before 2011. Views using those measures show a "No data" message for those years.
- ED visits fell sharply in 2020–21 during COVID-19, so compare those years with care.
- Quintile colors are recalculated each year. Use the trend lines, not map colors, to judge change over time.

### Rebuild the data (optional)

```bash
python scripts/build_data.py --embed index.html
```

This downloads the source files, joins them by neighborhood and year, and replaces the data inside `index.html`. It needs internet access and Python 3.9+, with no extra packages.

## Changes since the prototype

- "High" now means the top 20% instead of the top 25%, for both double burden and hotspots.
- The scatterplot shows the top-20% cutoffs and shades the double-burden area.
- The layout has section links, a reset button, and keyboard selection.
- Views explain when a measure has no data for the selected year.

## Project files

| Path | Contents |
|---|---|
| `index.html` | The final dashboard: layout, code, data, and D3 in one file |
| `run.py` | Local server |
| `scripts/build_data.py` | Downloads and prepares the data for `index.html` |
| `rq1.html`, `app.js`, `model.js`, `style.css` | Earlier RQ1-only dashboard covering 59 Community Districts, 2009–2025 |
| `NYC_Air_Asthma_Dashboard_Prototype.html` | Earlier prototype of the final dashboard |
| `data/` | Portal CSVs and district boundaries used by the RQ1 dashboard and tests ([boundary source](data/README.md)) |
| `docs/` | Deliverable 1, the original plan, the task checklist, and instructor feedback |
| `tests/` | Checks for the RQ1 dashboard |
| `vendor/` | D3 7.9.0 and TopoJSON Client 3.1.0, with licenses |

`index.html` does not read from `data/`, so editing the CSVs will not change the final dashboard. The RQ1 dashboard does load them, so it needs the local server or the [hosted version](https://baozzz04.github.io/CS571_Final_Project/rq1.html).

## Tests

The automated tests cover the earlier RQ1 dashboard and its data, not `index.html`.

```bash
node --test tests/data.test.cjs
```

For the browser checks, start `run.py` and open `/tests/browser.html`. The page reports PASS or FAIL.
