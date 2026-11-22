/* RQ1: a local, build-free dashboard. React, a backend, and hosting are not required. */
(async function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const state = { pollutant: 'pm25', year: 2023, district: '101' };
  const tooltip = $('tooltip');
  function hideTooltip() { tooltip.hidden = true; }
  function showTooltip(event, text) {
    tooltip.textContent = text;
    tooltip.hidden = false;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Number.isFinite(event.clientX) ? event.clientX : rect.right;
    const y = Number.isFinite(event.clientY) ? event.clientY : rect.top;
    tooltip.style.left = `${Math.max(8, Math.min(x + 16, window.innerWidth - tooltip.offsetWidth - 12))}px`;
    tooltip.style.top = `${Math.max(8, Math.min(y + 16, window.innerHeight - tooltip.offsetHeight - 12))}px`;
  }
  try {
    if (!window.d3 || !window.topojson || !window.RQ1Data) throw new Error('A local JavaScript library could not be loaded. Check the vendor folder.');
    const M = window.RQ1Data;
    const [pmRows, noRows, topology] = await Promise.all([
      d3.csv(M.pollutants.pm25.file), d3.csv(M.pollutants.no2.file), d3.json('data/districts.topo.json')
    ]);
    const datasets = { pm25: M.records(pmRows, 'pm25'), no2: M.records(noRows, 'no2') };
    const indexes = { pm25: M.index(datasets.pm25), no2: M.index(datasets.no2) };
    const geometry = topology.objects.collection;
    if (!geometry || geometry.geometries.length !== 59) throw new Error('Expected boundaries for 59 Community Districts.');
    const features = topojson.feature(topology, geometry).features;
    const neighbors = M.adjacency(geometry.geometries, topojson);
    const districts = datasets.pm25.filter(r => r.type === 'CD' && r.year === 2023)
      .sort((a, b) => a.borough.localeCompare(b.borough) || a.id.localeCompare(b.id));
    const years = [...new Set(datasets.pm25.map(r => r.year))].sort(d3.ascending);
    // Validate complete joins before drawing instead of silently omitting districts.
    for (const pollutant of Object.keys(datasets)) {
      for (const year of years) {
        if (!indexes[pollutant].has(`Citywide:1:${year}`)) throw new Error(`Missing NYC benchmark for ${year}.`);
        for (const feature of features) {
          if (!indexes[pollutant].has(`CD:${feature.properties.GEOCODE}:${year}`)) throw new Error(`Missing district data for ${year}.`);
        }
      }
    }
    const domains = Object.fromEntries(Object.entries(datasets).map(([key, rows]) => [key, d3.extent(rows.filter(r => r.type === 'CD' && r.value != null), r => r.value)]));
    const get = (id, year = state.year, type = 'CD') => indexes[state.pollutant].get(`${type}:${id}:${year}`);
    const city = (year = state.year) => get('1', year, 'Citywide');
    const config = () => M.pollutants[state.pollutant];
    const valueText = value => value == null ? 'No data' : d3.format('.1f')(value);
    const label = r => `${r.id} · ${r.borough} — ${r.name}`;
    const shortName = r => `${r.borough} CD ${Number(r.id.slice(1))}`;

    for (const year of [...years].reverse()) $('year').add(new Option(String(year), String(year)));
    let currentBorough;
    let group;
    for (const district of districts) {
      if (district.borough !== currentBorough) {
        currentBorough = district.borough;
        group = document.createElement('optgroup');
        group.label = currentBorough;
        $('district').append(group);
      }
      group.append(new Option(`${district.id} · ${district.name}`, district.id));
      $('district-options').append(new Option(label(district)));
    }
    $('year').value = String(state.year);
    $('district').value = state.district;

    const map = d3.select('#map');
    const projection = d3.geoMercator().fitExtent([[20, 20], [580, 480]], { type: 'FeatureCollection', features });
    const path = d3.geoPath(projection);
    map.append('title').text('Annual air pollution in NYC’s 59 Community Districts');
    const mapPaths = map.append('g').selectAll('path').data(features).join('path')
      .attr('class', 'district-shape').attr('d', path).attr('tabindex', 0).attr('role', 'button')
      .attr('data-district', d => String(d.properties.GEOCODE))
      .on('click', (_event, d) => selectDistrict(String(d.properties.GEOCODE)))
      .on('keydown', (event, d) => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectDistrict(String(d.properties.GEOCODE)); }
      })
      .on('pointermove focus', (event, d) => {
        const r = get(String(d.properties.GEOCODE));
        showTooltip(event, `${r.name}\n${r.borough} · ${state.year}\n${config().label}: ${valueText(r.value)} ${config().unit}`);
      })
      .on('pointerleave blur', hideTooltip);
    const boroughLabels = [
      ['MANHATTAN', -74.025, 40.805], ['BRONX', -73.875, 40.917],
      ['QUEENS', -73.763, 40.757], ['BROOKLYN', -73.952, 40.626], ['STATEN ISLAND', -74.16, 40.534]
    ];
    map.append('g').attr('aria-hidden', 'true').selectAll('text').data(boroughLabels).join('text')
      .attr('class', 'map-label').attr('text-anchor', 'middle')
      .attr('transform', d => `translate(${projection([d[1], d[2]])})`).text(d => d[0]);

    function selectDistrict(id) {
      if (!get(id)) return;
      state.district = id;
      $('district').value = id;
      $('search').value = '';
      $('search-message').textContent = '';
      render();
    }
    function applySearch(exactOnly = false) {
      const query = $('search').value.trim().toLocaleLowerCase();
      if (!query) { $('search-message').textContent = ''; return; }
      let matches = districts.filter(r => r.id === query || label(r).toLocaleLowerCase() === query);
      if (!matches.length && !exactOnly) matches = districts.filter(r => label(r).toLocaleLowerCase().includes(query));
      if (matches.length === 1) selectDistrict(matches[0].id);
      else if (!exactOnly) $('search-message').textContent = matches.length ? 'Several districts match. Choose a suggestion or enter the 3-digit district ID.' : 'No matching district. Try a neighborhood name, borough, or 3-digit district ID.';
    }
    $('search').addEventListener('input', () => applySearch(true));
    $('search').addEventListener('change', () => applySearch());
    $('search').addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); applySearch(); } });
    $('district').addEventListener('change', event => selectDistrict(event.target.value));
    $('pollutant').addEventListener('change', event => { state.pollutant = event.target.value; render(); });
    $('year').addEventListener('change', event => { state.year = Number(event.target.value); render(); });
    $('reset').addEventListener('click', () => {
      Object.assign(state, { pollutant: 'pm25', year: 2023, district: '101' });
      $('pollutant').value = state.pollutant;
      $('year').value = String(state.year);
      selectDistrict(state.district);
    });

    function renderMap() {
      const c = config();
      const domain = domains[state.pollutant];
      const color = d3.scaleSequential(d3.interpolateYlGnBu).domain(domain);
      const nearby = new Set(neighbors.get(state.district));
      mapPaths.attr('fill', d => {
        const value = get(String(d.properties.GEOCODE)).value;
        return value == null ? '#d7dee2' : color(value);
      }).classed('selected', d => String(d.properties.GEOCODE) === state.district)
        .classed('neighbor', d => nearby.has(String(d.properties.GEOCODE)))
        .attr('aria-pressed', d => String(d.properties.GEOCODE) === state.district ? 'true' : 'false')
        .attr('aria-label', d => {
          const r = get(String(d.properties.GEOCODE));
          return `${r.borough}, ${r.name}: ${valueText(r.value)} ${c.unit}, ${state.year}`;
        });
      mapPaths.filter(d => nearby.has(String(d.properties.GEOCODE))).raise();
      mapPaths.filter(d => String(d.properties.GEOCODE) === state.district).raise();
      $('map-heading').textContent = `Annual ${c.label} concentration`;
      $('map-year').textContent = state.year;
      const legend = d3.select('#map-legend');
      legend.selectAll('*').remove();
      legend.append('p').attr('class', 'legend-title').text(`Annual mean · ${c.unit}`);
      legend.append('div').attr('class', 'legend-gradient')
        .style('background', `linear-gradient(to right, ${d3.range(11).map(i => color(domain[0] + i / 10 * (domain[1] - domain[0]))).join(',')})`);
      const ticks = legend.append('div').attr('class', 'legend-ticks');
      ticks.append('span').text(valueText(domain[0]));
      ticks.append('span').text('Lower → Higher');
      ticks.append('span').text(valueText(domain[1]));
    }
    function renderSummary() {
      const r = get(state.district), nyc = city(), c = config();
      $('district-meta').textContent = `${r.borough} · Community District ${Number(r.id.slice(1))} · ${state.year}`;
      $('district-heading').textContent = r.name.replace(/\s*\(CD\d+\)$/, '');
      $('measure-label').textContent = `${c.name} (${c.label}) · annual mean`;
      $('district-value').textContent = valueText(r.value);
      $('city-value').textContent = valueText(nyc.value);
      document.querySelectorAll('.unit').forEach(el => { el.textContent = c.unit; });
      const diff = M.difference(r.value, nyc.value);
      const equal = diff != null && Math.abs(diff) < 0.05;
      $('difference').className = `difference${diff == null || equal ? '' : diff > 0 ? ' above' : ' below'}`;
      $('difference').textContent = diff == null ? 'Comparison unavailable for this district and year.' : equal ? 'The same annual concentration as NYC.' : `${valueText(Math.abs(diff))}% ${diff > 0 ? 'above' : 'below'} the NYC annual concentration.`;
      $('selection-status').textContent = `${r.borough}, ${r.name}, ${state.year}. ${c.label}: ${valueText(r.value)} ${c.unit}. ${$('difference').textContent}`;
    }
    function renderComparison() {
      const selected = get(state.district), nyc = city(), c = config();
      const nearby = neighbors.get(state.district).map(id => get(id)).sort((a, b) => d3.descending(a.value, b.value));
      const rows = [{ ...selected, kind: 'selected' }, { ...nyc, kind: 'city' }, ...nearby.map(r => ({ ...r, kind: 'neighbor' }))];
      $('neighbor-count').textContent = nearby.length ? `${nearby.length} district${nearby.length === 1 ? '' : 's'} share a boundary with ${shortName(selected)}.` : 'No districts share a boundary segment with this district in the source geometry.';
      const container = d3.select('#comparison');
      container.selectAll('*').remove();
      container.append('p').attr('class', 'bar-unit').text(`Annual mean · ${c.unit}`);
      const scale = d3.scaleLinear().domain([0, (d3.max(rows, r => r.value) || 1) * 1.08]).range([0, 100]);
      rows.forEach(r => {
        const row = container.append('div').attr('class', `bar-row ${r.kind}`).attr('role', 'listitem').attr('data-district', r.kind === 'city' ? 'city' : r.id);
        const header = row.append('div').attr('class', 'bar-row-label');
        if (r.kind === 'city') header.append('span').text('New York City');
        else header.append('button').attr('type', 'button').attr('title', r.name)
          .attr('aria-label', `Select ${r.borough}, ${r.name}`)
          .text(`${shortName(r)}${r.kind === 'selected' ? ' · selected' : ''}`)
          .on('click', () => selectDistrict(r.id));
        header.append('span').text(`${valueText(r.value)} ${c.unit}`);
        row.append('div').attr('class', 'bar-track').attr('aria-hidden', 'true').append('div').attr('class', 'bar-fill').style('width', `${r.value == null ? 0 : scale(r.value)}%`);
      });
    }
    function renderTrend() {
      const c = config(), r = get(state.district);
      const points = years.map(year => ({ year, district: get(state.district, year).value, city: city(year).value }));
      const svg = d3.select('#trend');
      const width = Math.max(320, $('trend').clientWidth || 1050), height = 285;
      const margin = { top: 26, right: 22, bottom: 42, left: 50 };
      svg.attr('viewBox', `0 0 ${width} ${height}`).selectAll('*').remove();
      svg.append('title').text(`${c.label} annual mean, ${r.name} and New York City, 2009 to 2025`);
      const desc = svg.append('desc');
      desc.text(points.map(p => `${p.year}: district ${valueText(p.district)}, NYC ${valueText(p.city)} ${c.unit}`).join('; '));
      const x = d3.scaleLinear().domain(d3.extent(years)).range([margin.left, width - margin.right]);
      const y = d3.scaleLinear().domain([0, (d3.max(points, p => Math.max(p.district ?? 0, p.city ?? 0)) || 1) * 1.12]).nice().range([height - margin.bottom, margin.top]);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(width - margin.left - margin.right)).tickFormat(''));
      const tickYears = width < 520 ? [2009, 2013, 2017, 2021, 2025] : years.filter(year => year % 2 === 1);
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - margin.bottom})`).call(d3.axisBottom(x).tickValues(tickYears).tickFormat(d3.format('d')).tickSizeOuter(0));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y).ticks(4).tickSizeOuter(0));
      svg.append('text').attr('x', margin.left).attr('y', 15).attr('fill', '#5b6c72').attr('font-size', 13).text(c.unit);
      for (const [key, color, dashed] of [['city', '#4778ac', true], ['district', '#087e78', false]]) {
        const line = d3.line().defined(p => p[key] != null).x(p => x(p.year)).y(p => y(p[key]));
        svg.append('path').datum(points).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 2.5).attr('stroke-dasharray', dashed ? '6 4' : null).attr('d', line);
        svg.append('g').selectAll('circle').data(points.filter(p => p[key] != null)).join('circle')
          .attr('cx', p => x(p.year)).attr('cy', p => y(p[key])).attr('r', p => p.year === state.year ? 5 : 2.5)
          .attr('fill', color).attr('stroke', '#fff').attr('stroke-width', 1.5);
      }
      svg.append('line').attr('x1', x(state.year)).attr('x2', x(state.year)).attr('y1', margin.top).attr('y2', height - margin.bottom).attr('stroke', '#607d86').attr('stroke-dasharray', '3 4');
      const step = (x(years[1]) - x(years[0])) / 2;
      svg.append('g').selectAll('rect').data(points).join('rect').attr('class', 'trend-hit')
        .attr('x', p => Math.max(margin.left, x(p.year) - step)).attr('y', margin.top)
        .attr('width', p => Math.min(width - margin.right, x(p.year) + step) - Math.max(margin.left, x(p.year) - step))
        .attr('height', height - margin.top - margin.bottom)
        .on('pointermove', (event, p) => showTooltip(event, `${p.year} · ${c.label}\n${shortName(r)}: ${valueText(p.district)} ${c.unit}\nNYC: ${valueText(p.city)} ${c.unit}\nClick to select this year`))
        .on('pointerleave', hideTooltip)
        .on('click', (_event, p) => { state.year = p.year; $('year').value = String(p.year); render(); });
      $('trend-subtitle').textContent = `${r.name} vs. NYC · annual ${c.label} · 2009–2025`;
    }
    function render() {
      hideTooltip();
      renderMap();
      renderSummary();
      renderComparison();
      renderTrend();
    }
    $('loading').hidden = true;
    $('dashboard').hidden = false;
    render();
    new ResizeObserver(() => renderTrend()).observe($('trend').parentElement);
  } catch (error) {
    console.error(error);
    $('loading').hidden = true;
    $('dashboard').hidden = true;
    $('error').hidden = false;
    $('error').textContent = `Could not load the dashboard. ${error.message} Run “python3 -m http.server 8000” from this project folder and open http://localhost:8000. Opening index.html directly cannot load the CSV files.`;
  }
})();
