/* Pure data functions shared by the dashboard and Node's built-in test runner. */
(function (root) {
  'use strict';
  const pollutants = {
    pm25: { label: 'PM2.5', name: 'Fine particles', column: 'Annual mean mcg/m3', unit: 'µg/m³', file: 'data/pm25.csv' },
    no2: { label: 'NO₂', name: 'Nitrogen dioxide', column: 'Annual mean ppb', unit: 'ppb', file: 'data/no2.csv' }
  };
  function numeric(value) {
    if (value == null || String(value).trim() === '') return null;
    const parsed = Number(String(value).replaceAll(',', ''));
    return Number.isFinite(parsed) ? parsed : null;
  }
  function records(rows, pollutant) {
    const seen = new Set();
    return rows.filter(r => ['CD', 'Citywide'].includes(r.GeoTypePretty)).map(r => {
      const item = { id: String(r.GeoID), type: r.GeoTypePretty, year: Number(r.TimePeriod), name: r.Geography, borough: r.Borough, value: numeric(r[pollutants[pollutant].column]) };
      const key = `${item.type}:${item.id}:${item.year}`;
      if (seen.has(key)) throw new Error(`Duplicate measurement: ${key}`);
      seen.add(key);
      return item;
    });
  }
  function index(rows) { return new Map(rows.map(r => [`${r.type}:${r.id}:${r.year}`, r])); }
  function difference(value, city) { return value == null || city == null || city === 0 ? null : 100 * (value - city) / city; }
  function adjacency(geometries, topo) {
    const neighbors = topo.neighbors(geometries);
    return new Map(geometries.map((g, i) => [String(g.properties.GEOCODE), neighbors[i].map(j => String(geometries[j].properties.GEOCODE))]));
  }
  const api = { pollutants, numeric, records, index, difference, adjacency };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RQ1Data = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
