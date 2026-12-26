const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = {};
require('../scenarios-data.js');
const { TILES, SCENARIOS } = window;
const root = path.join(__dirname, '..');
assert.equal(SCENARIOS.length, 26);
assert.equal(new Set(SCENARIOS.map(s => s.title)).size, 26);
const turn = grid => [0, 1, 2].map(r => [0, 1, 2].map(c => grid[2 - c][r]));

for (const s of SCENARIOS) {
  const ids = s.tiles.flat().map(tile => tile.split(':')[0]);
  assert.equal(new Set(ids.map(id => id[0])).size, ids.length, s.title + ' : dalle utilisée deux fois');
  const zones = [], tileOf = [];
  s.tiles.forEach((row, i) => row.forEach((tile, j) => {
    const [id, turns] = tile.split(':');
    assert(fs.existsSync(path.join(root, 'assets/dalles', id + '.webp')), id);
    let grid = TILES[id].zones.map(line => [...line]);
    for (let k = 0; k < Number(turns); k++) grid = turn(grid);
    grid.forEach((line, r) => line.forEach((zone, c) => {
      (zones[3 * i + r] ||= [])[3 * j + c] = zone === 'S' ? `S ${3 * i + r} ${3 * j + c}` : `${zone} ${id}`;
      (tileOf[3 * i + r] ||= [])[3 * j + c] = id;
    }));
  }));
  const street = z => z.startsWith('S ');
  const doors = new Map(s.doors.map(([r, c, side, type]) => [`${r},${c},${side}`, type]));
  assert.equal(doors.size, s.doors.length);
  const links = new Map(), link = (a, b) => { for (const [x, y] of [[a, b], [b, a]]) links.set(x, [...(links.get(x) || []), y]); };
  let mismatches = 0;
  zones.forEach((line, r) => line.forEach((a, c) => {
    for (const [side, dr, dc] of [[1, 0, 1], [2, 1, 0]]) {
      const b = zones[r + dr]?.[c + dc], door = doors.get(`${r},${c},${side}`);
      if (!b) { assert(!door); continue; }
      const same = tileOf[r][c] === tileOf[r + dr][c + dc];
      if (door) { assert.notEqual(street(a), street(b), s.title + ' : porte mal placée'); link(a, b); }
      else if (street(a) && street(b)) link(a, b);
      else if (!street(a) && !street(b)) { if (!same || TILES[tileOf[r][c]].open.some(p => p.includes(a[0]) && p.includes(b[0]))) link(a, b); }
      else if (!same) mismatches++;
    }
  }));
  assert(mismatches <= 2, s.title);
  const zoneOf = ([, r, c]) => zones[r][c];
  const start = s.marks.find(([k]) => k === 'start' || k === 'd3');
  const seen = new Set([zoneOf(start)]);
  for (const z of seen) for (const next of links.get(z) || []) seen.add(next);
  for (const mark of s.marks) assert(seen.has(zoneOf(mark)), `${s.title} : ${mark} inaccessible`);
  const reds = s.marks.filter(([k]) => k === 'obj');
  assert.equal(new Set(reds.map(zoneOf)).size, reds.length, s.title);
  for (const mark of s.marks.filter(([k]) => ['obj', 'crate', 'dark', 'blue', 'green'].includes(k))) assert(!street(zoneOf(mark)), s.title);
  assert(s.marks.filter(([k]) => k === 'crate' || k === 'ch1' || k === 'ch3').length <= 6, s.title);
  assert(s.marks.filter(([k]) => /^s\d$/.test(k)).length >= 2);
  assert(s.doors.filter(d => d[3] === 'red').length <= 12, s.title);
}
for (const [, id] of fs.readFileSync(path.join(root, 'heros.js'), 'utf8').matchAll(/\['(\w+)', '/g))
  assert(fs.existsSync(path.join(root, 'assets/heros', id + '.webp')), id);
