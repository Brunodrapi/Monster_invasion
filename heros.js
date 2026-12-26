"use strict";
const HEROES = [
  ['kael', 'Kaël', 'Elfe épéiste'], ['mira', 'Mira', 'Sorcière'], ['orin', 'Orin', 'Mage bleu'], ['ragnar', 'Ragnar', 'Barbare'],
  ['astrid', 'Astrid', 'Guerrière à la hache'], ['diana', 'Diana', 'Elfe guerrière'], ['merek', 'Merek', 'Mage'],
  ['gaena', 'Gaëna', 'Magicienne elfe'], ['brann', 'Brann', 'Nain protecteur'], ['durgan', 'Durgan', 'Nain slayer']
];
const selected = new Set();
const $ = id => document.getElementById(id);
const boxes = HEROES.map(([id, name, role]) => {
  const label = document.createElement('label'), box = document.createElement('input'), image = new Image(), text = document.createElement('span');
  label.className = 'hero';
  box.type = 'checkbox';
  box.addEventListener('change', () => { box.checked ? selected.add(id) : selected.delete(id); update(); });
  image.src = `assets/heros/${id}.webp`;
  image.alt = `Fiche de ${name}`;
  text.textContent = `${name} · ${role}`;
  label.append(image, box, text);
  $('heroes').append(label);
  return box;
});
function update() {
  const count = selected.size;
  $('print').disabled = !count;
  $('print').textContent = count ? `Imprimer ${count} fiche${count > 1 ? 's' : ''}` : 'Imprimer';
  $('all').textContent = count === HEROES.length ? 'Tout désélectionner' : 'Tout sélectionner';
  $('sheets').replaceChildren(...HEROES.filter(([id]) => selected.has(id)).map(([id]) => {
    const image = new Image();
    image.src = `assets/heros/${id}.webp`;
    image.alt = '';
    return image;
  }));
}
$('all').addEventListener('click', () => {
  const on = selected.size < HEROES.length;
  HEROES.forEach(([id], i) => { boxes[i].checked = on; on ? selected.add(id) : selected.delete(id); });
  update();
});
$('print').addEventListener('click', async () => {
  await Promise.all([...$('sheets').children].map(image => image.decode().catch(() => {})));
  print();
});
// Le navigateur peut restaurer les cases cochées au retour sur la page.
addEventListener('pageshow', () => { HEROES.forEach(([id], i) => boxes[i].checked && selected.add(id)); update(); });
