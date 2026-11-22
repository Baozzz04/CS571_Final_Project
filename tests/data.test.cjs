const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const d3 = require('../vendor/d3.v7.min.js');
const topojson = require('../vendor/topojson-client.min.js');
const M = require('../model.js');
const topology = JSON.parse(fs.readFileSync('data/districts.topo.json', 'utf8'));
const geometries = topology.objects.collection.geometries;
const ids = new Set(geometries.map(g => String(g.properties.GEOCODE)));

for (const pollutant of ['pm25', 'no2']) {
  test(`${pollutant}: complete, unique CD and official city records for 2009–2025`, () => {
    const rows = M.records(d3.csvParse(fs.readFileSync(M.pollutants[pollutant].file, 'utf8')), pollutant);
    const idx = M.index(rows);
    assert.equal(ids.size, 59);
    assert.equal(rows.length, 17 * 60);
    for (let year = 2009; year <= 2025; year++) {
      for (const id of ids) assert.ok(Number.isFinite(idx.get(`CD:${id}:${year}`).value));
      assert.ok(Number.isFinite(idx.get(`Citywide:1:${year}`).value));
    }
    assert.equal(idx.get('CD:101:2023').value, pollutant === 'pm25' ? 7.4 : 21.9);
    assert.equal(idx.get('Citywide:1:2023').value, pollutant === 'pm25' ? 6.7 : 15.5);
  });
}

test('NYC percentage comparison uses the official value and handles missing data', () => {
  assert.ok(Math.abs(M.difference(7.4, 6.7) - 10.447761194) < 1e-8);
  assert.equal(M.difference(5, 10), -50);
  assert.equal(M.difference(10, 10), 0);
  assert.equal(M.difference(null, 10), null);
  assert.equal(M.difference(10, 0), null);
  assert.equal(M.numeric('†'), null);
  assert.equal(M.numeric(''), null);
});

test('neighbors share topology arcs, are symmetric, and handle isolated districts', () => {
  const neighbors = M.adjacency(geometries, topojson);
  assert.deepEqual(neighbors.get('101'), ['102', '103']);
  assert.deepEqual(neighbors.get('414'), []);
  for (const [id, others] of neighbors) {
    assert.ok(!others.includes(id));
    for (const other of others) {
      assert.ok(ids.has(other));
      assert.ok(neighbors.get(other).includes(id));
    }
  }
});

test('duplicate geography/year records fail instead of silently overriding values', () => {
  const row = { GeoTypePretty: 'CD', GeoID: '101', TimePeriod: '2023', 'Annual mean ppb': '21.9' };
  assert.throws(() => M.records([row, row], 'no2'), /Duplicate measurement/);
});
