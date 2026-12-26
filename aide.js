const data = window.QUEST_DATA;
let players = 4;
try {
  const saved = JSON.parse(localStorage.getItem('compagnon-quete-v1'));
  if (Number.isInteger(saved?.players) && saved.players >= 1 && saved.players <= 6) players = saved.players;
} catch {}
document.querySelector('#party').textContent = players + (players === 1 ? ' joueur' : ' joueurs');
function addRow(id, values) {
  const row = document.getElementById(id).insertRow();
  for (const value of values) row.insertCell().textContent = value;
  return row.cells[0];
}
const skills = ['Compétence bleue', '+1 action par tour', '1 choix sur 2', '1 choix sur 3'];
data.levels.forEach(({name,threshold,color},i)=>{
  const label = addRow('levels',[name,threshold*players,skills[i]]);
  label.style.borderLeft = '5px solid '+color;
});
function addMonsterRow(name, monster, art, stock) {
  const label = addRow('list', [name, monster.pv, monster.defense, monster.actions, monster.xp + (monster.treasure ? '\u00a0◆' : ''), stock]);
  const image = new Image();
  image.src = art;
  image.alt = '';
  label.prepend(image);
}
for (const key of data.monsterOrder) {
  const monster = data.monsters[key];
  monster.arts.forEach((art, i) => {
    const variant = monster.variants?.[i] ?? monster;
    addMonsterRow(variant.name, monster, art, variant.stock);
  });
}
