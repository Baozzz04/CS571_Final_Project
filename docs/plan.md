# Plan for RQ1, RQ2, and RQ3

Use Community Districts (CD) consistently across the dashboard. Provide a pollutant selector (PM2.5 / NO₂), a year selector, and a district search. Default to 2023, while allowing users to explore the available years.

## RQ1: How does a neighborhood’s air quality compare with the city average and nearby areas?

### Data needed

- `data/pm25.csv`: `Annual mean mcg/m3` (µg/m³).
- `data/no2.csv`: `Annual mean ppb`.
- Retain CD and Citywide records for 2009–2025.
- A matching CD boundary file for the map and identifying bordering districts.

### How to answer it

1. Show a choropleth map colored by the selected pollutant’s annual concentration.
2. Let the user search for or click their district.
3. Display the district’s concentration, the official NYC value for the same year, and the percentage difference:

   `100 × (district value − NYC value) / NYC value`

4. Show a comparison bar chart containing the selected district, its bordering districts, and NYC.
5. Show a small annual trend chart comparing the selected district with NYC.

Define “nearby” as districts sharing a boundary segment. Use the supplied Citywide records rather than an average of district values.

### Example workflow

A resident selects their district, chooses NO₂ and 2023, compares its concentration with NYC and bordering districts, then checks whether the gap has changed over time.

## RQ2: Which neighborhoods have the worst air quality, and are polluted areas clustered?

### Data needed

- `data/pm25.csv` and `data/no2.csv`: annual mean concentrations.
- Retain CD records for 2009–2025.
- The same CD boundary file and bordering-district relationships used in RQ1.

### How to answer it

1. Use the choropleth map to show the geographic distribution of pollution.
2. Show a descending horizontal bar chart ranking all 59 districts by the selected pollutant.
3. Add a “Highlight top 20%” control using the selected year’s pollution distribution.
4. Link the map and ranking chart: selecting a district in either view highlights it in both.
5. Let users change the year and pollutant to examine whether high-pollution areas remain concentrated in similar locations.

Use the 80th-percentile pollution threshold, including ties, to define the top-20% highlight. Describe adjacent high-value districts as a visual concentration of pollution; a claim of statistically significant clustering would require additional spatial analysis.

### Example workflow

An official selects PM2.5, highlights the top 20%, locates those districts on the map, checks whether they border one another, and compares the pattern with another year.

## RQ3: Do neighborhoods with higher pollution also have more asthma emergency visits?

### Data needed

- `data/pm25.csv`: annual mean PM2.5 concentration.
- `data/no2.csv`: annual mean NO₂ concentration.
- `data/asthma.csv`: `Age-adjusted rate per 10,000`.
- Retain CD records for 2019–2023, when all three datasets overlap.
- Join records using geography type + GeoID + year.

Confirm the asthma indicator’s population/age definition from the portal metadata before labeling the dashboard. Treat missing markers such as `†` as missing values, not zero.

### How to answer it

1. Show a scatterplot with annual pollution concentration on the x-axis and age-adjusted asthma ED visit rate per 10,000 on the y-axis.
2. Show one point per district in the selected year: up to 59 points with valid paired values.
3. Let users switch between PM2.5 and NO₂.
4. Provide tooltips with district name, year, pollution concentration, and asthma rate.
5. Link point selection to the map, ranking chart, and district details.
6. Add a “Highlight double-burden districts” control following the feedback in `comment.md`:
   - A district must be in the top 20% for both pollution and asthma rate in the same year.
   - Apply the rule separately for PM2.5 and NO₂.
   - Calculate each measure’s 80th percentile across valid CD values for the selected year using linear interpolation; include values equal to the threshold. Ties can result in more than 20% being highlighted.
   - Keep thresholds based on all districts, independent of the current district selection. Require both values to flag a district.
7. Draw the two threshold lines on the scatterplot and highlight the high–high districts across linked views.
8. Let users change the year to compare relationships and priority districts over time.

These thresholds identify relative priorities within NYC, not health-based safety limits. Interpret the scatterplot as association, not causation. Keep years separate rather than pooling repeated district observations into one simple correlation.

### Example workflow

An official chooses 2023 and PM2.5, examines the relationship and outliers, highlights double-burden districts, locates them on the map, and switches to NO₂ to see whether the priority districts change.

## How the three RQs work together

- The map and ranking chart support RQ1 and RQ2; selecting a district also updates its comparisons and trend.
- The scatterplot adds asthma outcomes for RQ3 and shares district selection with the other views.
- Allow 2009–2025 for pollution exploration and 2019–2023 for asthma comparisons.
- When a pollution year outside 2019–2023 is selected, explain that CD asthma data are unavailable for that year. Do not substitute another year’s asthma values.
- Start with 2023 so all three RQs can be explored using the same reporting year.
