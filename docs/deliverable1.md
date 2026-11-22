# Q1. Dataset Description

Our project uses the [dataset](https://a816-dohbesp.nyc.gov/IndicatorPublic/) from the NYC Environment & Health Data Portal that was created by the New York City Department of Health and Mental Hygiene. It contains government-collected neighborhood measurements of air pollution (PM2.5 and NO2) and asthma-related emergency department (ED) visit rates, grouped by geographic area rather than individual patient records. These data let us compare pollution with asthma outcomes to uncover trends, geographic disparities, and possible relationships between pollution exposure and asthma ED visits. The dataset is publicly accessible and used for public health and environmental research.

The dataset we investigate matters because analyzing air pollution alongside asthma emergency visits helps officials identify neighborhoods with the greatest environmental and health disparities. This research often shows that lower-income areas face the highest pollution levels and have the highest asthma statistics. Ultimately, this research helps governments direct resources, such as better public health outreach or advanced medical support, to the highest-risk regions. The data set includes indicators such as PM2.5, NO2, and asthma emergency department visit rates across neighborhoods in NYC’s five boroughs over multiple years. By combining these indicators smartly, we can draw scatterplots and derive meaningful conclusions and analysis to uncover hidden relationships between air quality and asthma. Our project focuses on three questions:

- **RQ1.** How does a neighborhood’s air quality compare with the city average and nearby areas?
- **RQ2.** Which neighborhoods have the worst air quality, and are polluted areas clustered?
- **RQ3.** Do neighborhoods with higher pollution also have more asthma emergency visits?

---

# Q2. User Identification

**Local residents** in NYC, especially those with asthma or other respiratory diseases, are concerned about air quality and respiratory health and have varying levels of environmental awareness and data literacy. They want to understand local air quality, identify potential health risks, and compare their neighborhood with other parts of the city. Using interactive maps and charts, they can check pollution levels, compare their neighborhood with city averages, and examine asthma-related emergency visit rates. They may use the visualization at home, on mobile devices, or at community meetings to make informed decisions and advocate for environmental improvements. However, many are unfamiliar with pollution measurements and health statistics, so the visualization needs intuitive encodings and clear explanations.

**Local public health officials,** including NYC health department staff, environmental health leaders, and regional health planners, have deep knowledge of public health statistics and geographic analysis. Their goals are to find environmental health disparities, examine links between air pollution and asthma emergencies, plan interventions, and allocate resources to specific regions. To do this, they need to locate pollution hotspots, find clusters of asthma emergency visits, and relate environmental conditions to respiratory health outcomes. They would use the visualizations during public health assessments and policy or funding meetings to persuade decision makers to fund the neighborhoods most affected. However, differences in geographic boundaries, reporting periods, and data availability, along with the difficulty of distinguishing correlation from causation, may complicate their analyses.

---

# Q3. Task Identification

Tasks are in each user’s own words, tied to their goals (Q2) and research questions (RQ1–RQ3).

## Local residents (including people with asthma)

- **R1. Look up my neighborhood’s air quality.** Find out how much PM2.5 and NO2 is in the air where they live, in a way that is easy to understand. (Goal: understand personal health risk; RQ1)
- **R2. Compare my neighborhood to the city average and nearby neighborhoods.** Figure out whether the area is better, worse, or about the same as NYC overall and the places around it. (Goal: judge how concerned to be; RQ1)
- **R3. See how bad asthma ER visits are in my area.** Check whether asthma-related emergency visits are high or low locally and compare to other neighborhoods. (Goal: connect air quality to real health outcomes; RQ3)
- **R4. Spot the cleanest and most polluted parts of the city,** e.g., when deciding where to move or take a kid to play. (Goal: everyday decisions; RQ2)
- **R5. Point at one view and say “my neighborhood is worse than average” at a community meeting.** (Goal: advocate for improvements; RQ1, RQ2)

## Public health officials and planners

- **O1. Identify the neighborhoods with the highest pollution.** Rank areas by PM2.5 and NO2 to find where environmental burden is worst. (Goal: find disparities; RQ2)
- **O2. Check whether high-pollution neighborhoods cluster into hotspot regions or are scattered.** (Goal: target interventions regionally; RQ2)
- **O3. Test whether higher pollution goes with more asthma ER visits, and spot outliers that break the pattern.** (Goal: examine the link; RQ3)
- **O4. Flag double-burden neighborhoods with both high pollution and high asthma visits as funding priorities.** (Goal: allocate resources; RQ2, RQ3)
- **O5. Compare fairly across reporting periods and geographic units, without reading correlation as causation.** (Goal: build a defensible case; RQ3)

---

# Q4. Data and Task Abstraction

**Data abstraction**. Our dataset is a single table in long format. Each row is one measurement: an indicator (PM2.5, NO2, or asthma ED visits) for one geographic area in one time period (Table 1). Items are NYC areas in each period. Each area’s geography ID gives it a spatial position (a neighborhood boundary on the map). From those positions we derive a network of adjacency (which neighborhoods border each other), and the geography levels form a tree (neighborhood ⊂ borough ⊂ city). We derive these attributes: pivoted per-indicator columns, difference from city average (quantitative, diverging around 0), rank/quintile (ordinal), neighbor average, hotspot class (categorical), and a double-burden flag (categorical). One constraint: indicators can be reported at different geography levels and over different time windows, so rows must be aligned before they’re compared.

**Task abstraction**. Using Brehmer & Munzner’s typology, we mapped each domain task to an {action, target} pair (Table 2). Resident tasks start from a known item, their own neighborhood (lookup), then move to identify and compare, ending with present. Official tasks start from unknown locations (locate, explore) and look across all items for extremes, spatial distribution, correlation, and outliers. Both groups share these targets, so the design points to a few linked views: a choropleth map (spatial distribution and clusters), a sorted bar chart (ranks), a scatterplot (pollution vs. asthma), and a diverging color scale for difference from the city average.

### Table 1. Data abstraction: attributes and types

| **Attribute** | **Type** |
| --- | --- |
| Indicator name; measure/units | Categorical |
| Geography ID / place name | Categorical (key); links each item to a spatial position |
| Geography type | Ordinal (neighborhood < borough < citywide) |
| Time period | Ordinal (temporal); season is cyclic |
| Value (PM2.5 µg/m³, NO2 ppb, asthma ED rate) | Quantitative, sequential; comparable only within an indicator |
| Derived: difference from city average | Quantitative, diverging (0 = city average) |
| Derived: rank / quintile | Ordinal |
| Derived: neighbor average | Quantitative, sequential (from adjacency links) |
| Derived: hotspot class; double-burden flag | Categorical |

*Table 1. Data abstraction: attributes and types*

### Table 2. Task abstraction: domain tasks mapped to {action, target} pairs

| **Task** | **Domain task** | **Abstract task {action, target}** |
| --- | --- | --- |
| R1 | Look up my air quality | Lookup → Identify values |
| R2 | Compare to city and neighbors | Lookup → Compare values; Derive difference from average |
| R3 | Asthma visits in my area | Lookup → Identify value; Compare to distribution |
| R4 | Cleanest / most polluted areas | Explore → Summarize distribution; Locate extremes |
| R5 | Share a takeaway | Present derived value; Record view |
| O1 | Rank by pollution | Derive rank → Locate → Identify extremes |
| O2 | Do polluted areas cluster? | Discover spatial features; Summarize distribution |
| O3 | Pollution vs. asthma visits | Discover correlation; Identify outliers |
| O4 | Double-burden areas | Derive flag → Locate → Present |
| O5 | Fair comparison | Derive aligned subset; Compare trends (correlation ≠ causation) |

*Table 2. Task abstraction: domain tasks mapped to {action, target} pairs*
