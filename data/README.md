# Boundary provenance

`districts.topo.json` is the NYC Health Environment & Health Data Portal’s Community District TopoJSON, downloaded on November 22, 2026.

- Source: https://github.com/nychealth/EHDP-data/blob/production/geography/CD.topo.json
- Download URL: https://raw.githubusercontent.com/nychealth/EHDP-data/production/geography/CD.topo.json
- Git blob SHA at download: `3524a110c1b53c22eb15245940651f4b5583e9d8`
- Stored without modification.
- Object: `collection`, containing 59 district geometries.
- Join: geometry property `GEOCODE` ↔ CSV `GeoID`, restricted to `GeoTypePretty = CD`.
- Adjacency: TopoJSON Client’s `neighbors` over shared arcs, excluding point-only contacts.

The snapshot is used for every displayed year. Its source does not encode a separate historical boundary version per measurement year. The CSV files were supplied in the project; their download dates and population metadata should be confirmed from the portal before the final report.
