"use strict";
const NS = 'http://www.w3.org/2000/svg';
const CELL = 100;
// Élément du plan : [libellé de la légende, symbole, couleur de fond, couleur du texte]
const MARKS = {
  start: ['Départ des héros', '★', '#1769b5', '#fff'],
  exit: ['Sortie', 'EXIT', '#f4c41c', '#111'],
  s: ['Invasion (dans l’ordre des numéros)', '', '#b3202c', '#fff'],
  sb: ['Invasion bleue, inactive', '☠', '#1f6fd0', '#fff'],
  sg: ['Invasion verte, inactive', '☠', '#25803c', '#fff'],
  obj: ['Objectif (5 XP)', '✕', '#1b1b1b', '#ff5a4a'],
  blue: ['Objectif bleu (5 XP)', '✕', '#1b1b1b', '#5aa9ff'],
  green: ['Objectif vert (5 XP)', '✕', '#1b1b1b', '#58d070'],
  crate: ['Coffre', '◆', '#7b4a12', '#ffd873'],
  dark: ['Ombre', '☾', '#2c2350', '#d9ceff'],
  ch1: ['Chariot avec coffre', 'C◆', '#7b4a12', '#fff'],
  ch2: ['Chariot d’armurier', 'C⚔', '#4a4f57', '#fff'],
  ab: ['Abomination', '☢', '#5a1470', '#fff'],
  inj: ['Blessés', '✚', '#fff', '#b3202c'],
  ned: ['Maître Aldebert', '⚗', '#0f6e6a', '#fff'],
  'mon:fimir': ['Fimir', 'F', '#fff', '#8a1020'],
  'mon:gobelin': ['Gobelin', 'G', '#fff', '#8a1020'],
  'mon:orc': ['Orc', 'O', '#fff', '#8a1020']
};
const DOORS = {
  red: ['Porte fermée', '#e02f2f'], open: ['Porte ouverte', '#ffffff'], locked: ['Porte verrouillée', '#a35be0'],
  green: ['Porte verte', '#2fae4e'], blue: ['Porte bleue', '#2b86ee'], broken: ['Porte brisée', '#ff9a1f']
};
function markType(key) {
  if (/^s\d$/.test(key)) return 's';
  if (/^d\d$/.test(key)) return 'start';
  return { ch3: 'ch1', ch4: 'ch2' }[key] || key;
}
function svg(tag, attrs, text) {
  const node = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  if (text !== undefined) node.textContent = text;
  return node;
}
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function badge(key, x, y) {
  const type = markType(key), [label, symbol, fill, color] = MARKS[type];
  const text = type === 's' ? key[1] : symbol, wide = type === 'exit' || type.startsWith('ch') ? 23 : 17;
  const group = svg('g', {});
  group.append(svg('title', {}, type === 's' ? 'Invasion ' + text : label),
    svg('rect', { x: x - wide, y: y - 17, width: wide * 2, height: 34, rx: type === 'start' || type.startsWith('mon') ? 17 : 6, fill, stroke: '#fff', 'stroke-width': 2.5 }),
    svg('text', { x, y: y + 1, fill: color, 'font-size': type === 'exit' ? 16 : 23, 'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'system-ui,sans-serif' }, text));
  return group;
}
function drawMap(scenario) {
  const rows = scenario.tiles.length, cols = scenario.tiles[0].length;
  const map = svg('svg', { viewBox: `0 0 ${cols * 300} ${rows * 300}`, class: 'map', role: 'img', 'aria-label': 'Plan du scénario ' + scenario.title });
  scenario.tiles.forEach((row, r) => row.forEach((tile, c) => {
    const [id, turns] = tile.split(':');
    map.append(svg('image', { href: `assets/dalles/${id}.webp`, x: c * 300, y: r * 300, width: 300, height: 300, transform: `rotate(${turns * 90} ${c * 300 + 150} ${r * 300 + 150})` }));
  }));
  for (const [r, c] of scenario.highlight)
    map.append(svg('rect', { x: c * CELL + 4, y: r * CELL + 4, width: 92, height: 92, fill: '#ffd400', 'fill-opacity': .22, stroke: '#ffd400', 'stroke-width': 5, 'stroke-dasharray': '14 7' }));
  scenario.tiles.forEach((row, r) => row.forEach((tile, c) => {
    map.append(svg('rect', { x: c * 300, y: r * 300, width: 300, height: 300, fill: 'none', stroke: '#111', 'stroke-width': 3 }));
  }));
  for (const [r, c, side, type] of scenario.doors) {
    const x = side === 1 ? (c + 1) * CELL : c * CELL + 50, y = side === 1 ? r * CELL + 50 : (r + 1) * CELL;
    const w = side === 1 ? 14 : 44, h = side === 1 ? 44 : 14;
    const door = svg('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 3, fill: DOORS[type][1], stroke: '#111', 'stroke-width': 3 });
    door.append(svg('title', {}, DOORS[type][0]));
    map.append(door);
  }
  const cells = new Map();
  for (const [key, r, c] of scenario.marks) {
    const id = r + ',' + c;
    if (!cells.has(id)) cells.set(id, []);
    cells.get(id).push(key);
  }
  const slots = { 1: [[50, 50]], 2: [[29, 50], [71, 50]], 3: [[29, 30], [71, 30], [50, 70]], 4: [[29, 30], [71, 30], [29, 70], [71, 70]] };
  for (const [id, keys] of cells) {
    const [r, c] = id.split(',').map(Number);
    keys.forEach((key, i) => { const [x, y] = slots[keys.length][i]; map.append(badge(key, c * CELL + x, r * CELL + y)); });
  }
  return map;
}
function legend(scenario) {
  const box = el('ul', 'legend');
  const count = {};
  for (const [key] of scenario.marks) count[markType(key)] = (count[markType(key)] || 0) + 1;
  for (const type of Object.keys(MARKS)) if (count[type]) {
    const item = el('li'), icon = svg('svg', { viewBox: '0 0 50 40', 'aria-hidden': 'true' });
    icon.append(badge(type === 's' ? 's1' : type, 25, 20));
    item.append(icon, el('span', '', MARKS[type][0] + (count[type] > 1 ? ' × ' + count[type] : '')));
    box.append(item);
  }
  const doors = {};
  for (const [, , , type] of scenario.doors) doors[type] = (doors[type] || 0) + 1;
  for (const type of Object.keys(DOORS)) if (doors[type]) {
    const item = el('li'), icon = svg('svg', { viewBox: '0 0 50 40', 'aria-hidden': 'true' });
    icon.append(svg('rect', { x: 4, y: 13, width: 42, height: 14, rx: 3, fill: DOORS[type][1], stroke: '#111', 'stroke-width': 3 }));
    item.append(icon, el('span', '', DOORS[type][0] + (doors[type] > 1 ? ' × ' + doors[type] : '')));
    box.append(item);
  }
  return box;
}
function list(tag, items) {
  const box = el(tag);
  box.append(...items.map(item => el('li', '', item)));
  return box;
}
function renderDetail(index) {
  const s = SCENARIOS[index], section = el('section');
  const back = el('a', '', '‹ Tous les scénarios');
  back.href = '#';
  section.append(el('h1', '', index + '. ' + s.title), el('p', 'meta', `${s.level} · ${s.minutes} minutes · ${s.tiles.flat().length} dalles`), el('p', 'story', s.story), el('h2', '', 'Objectifs'));
  section.append(list(s.goals.length > 1 ? 'ol' : 'ul', s.goals));
  if (s.rules.length) section.append(el('h2', '', 'Règles spéciales'), list('ul', s.rules));
  section.append(el('h2', '', 'Plan'), drawMap(s));
  const grid = el('div', 'tile-grid');
  grid.style.gridTemplateColumns = `repeat(${s.tiles[0].length},1fr)`;
  grid.append(...s.tiles.flat().map(tile => el('span', '', tile.split(':')[0])));
  section.append(el('h3', '', 'Dalles à poser'), grid, legend(s));
  const rules = el('p'), link = el('a', 'section-link', 'Règles communes : coffres, chariots, compagnons, feu…');
  link.href = '#communes';
  rules.append(link);
  section.append(rules);
  const pager = el('div', 'pager');
  for (const [step, label] of [[-1, '‹ Précédent'], [1, 'Suivant ›']]) {
    const link = el('a', '', label);
    if (SCENARIOS[index + step]) link.href = '#m' + (index + step); else link.hidden = true;
    pager.append(link);
  }
  document.getElementById('detail').replaceChildren(back, section, pager);
}
function route() {
  const match = /^#m(\d+)$/.exec(location.hash), open = Boolean(match && SCENARIOS[match[1]]);
  document.getElementById('list').hidden = open;
  document.getElementById('detail').hidden = !open;
  if (open) renderDetail(Number(match[1]));
  document.title = (open ? SCENARIOS[match[1]].title : 'Scénarios') + ' · Monster Invasion';
  if (location.hash === '#communes') document.getElementById('communes').scrollIntoView();
  else scrollTo(0, 0);
}
document.getElementById('missions').append(...SCENARIOS.map((s, i) => {
  const link = el('a', 'mission ' + { Facile: 'easy', Moyen: 'medium', Difficile: 'hard' }[s.level]);
  link.href = '#m' + i;
  link.append(el('b', '', i + '. ' + s.title), el('span', '', `${s.level} · ${s.minutes} min · ${s.tiles.flat().length} dalles`));
  return link;
}));
addEventListener('hashchange', route);
route();
