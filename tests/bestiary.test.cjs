const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = {};
require('../game-data.js');
const { monsterOrder, monsters, abominations } = window.QUEST_DATA;
const families = monsterOrder.map(key => monsters[key]);
assert.equal(families.length, 10);
assert.equal(families.reduce((n, m) => n + m.stock, 0), 49);
const images = families.flatMap(m => m.arts);
assert.equal(new Set(images).size, 12);
for (const image of images) {
  const data = fs.readFileSync(path.join(__dirname, '..', image));
  assert.equal(data.toString('ascii', 8, 12), 'WEBP', image);
}

for (const key of abominations) {
  assert.equal(monsters[key].pv, 1, key);
  assert.equal(monsters[key].treasure, 1, key);
  assert.equal(monsters[key].defense, 3, key);
}
assert.deepEqual(Object.fromEntries(monsterOrder.map(key => [key, monsters[key].xp])), {
  squelette: 1, momie: 2, zombie: 1, gobelin: 1, orc: 3, fimir: 3, chevalier: 3, troll: 5, dragon: 5, gargouille: 5
});
assert.equal(monsters.fimir.actions, 2);
assert.equal(monsters.chevalier.variants[1].stock, 2);
for (const { variants, arts, stock } of families.filter(m => m.variants)) {
  assert.equal(variants.length, arts.length);
  assert.equal(variants.reduce((n, v) => n + v.stock, 0), stock);
}
assert.deepEqual(monsterOrder.filter(key => monsters[key].defense === 3).sort(), [...abominations].sort());
