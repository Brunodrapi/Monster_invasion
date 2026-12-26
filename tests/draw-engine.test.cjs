const assert=require('node:assert/strict');
const engine=require('../dist/draw-engine.js');
const config=require('../dist/apparitions.json');
const loot=require('../dist/equipements.json');
const entries=engine.expand(config),ids=entries.map(e=>e.id);
assert.equal(ids.length,40);assert.equal(new Set(ids).size,40);
const categories={};
for(const e of entries){categories[e.kind]=(categories[e.kind]||0)+1;}
assert.deepEqual(categories,{spawn:24,rush:12,activation:4});
for(let n=0;n<5;n++){
  let pile=[],seen=new Set();
  for(let i=0;i<40;i++){
    const draw=engine.take(pile,ids);assert(!seen.has(draw.id));seen.add(draw.id);pile=draw.remaining;
  }
  assert.equal(pile.length,0);assert.equal(seen.size,40);
  assert.equal(engine.take(pile,ids).remaining.length,39);
}
const averages=[];
for(let level=0;level<4;level++){
  let sum=0;
  for(const entry of entries){
    const r=engine.resolve(entry,level);
    if(r.type==='spawn'){assert(r.count>0);sum+=r.count;if(entry.kind==='rush')assert(r.rush);}
    if(entry.kind==='activation')assert.equal(r.type,level===0?'empty':'activation');
  }
  averages.push(sum/40);
}
assert(averages.every((v,i)=>!i||v>averages[i-1]));
assert.equal(entries.filter(e=>e.monster==='squelette'&&e.kind!=='activation').length,2);
assert(entries.filter(e=>e.monster==='squelette'&&e.kind!=='activation').every(e=>Math.max(...e.counts)<=2));
assert(entries.some(e=>e.monster==='momie'));assert(entries.some(e=>e.monster==='zombie'));assert(entries.some(e=>e.monster==='abomination'));
assert(entries.some(e=>e.monster==='fimir'));
assert(entries.some(e=>e.monster==='chevalier'));
global.window={};require('../dist/game-data.js');const D=window.QUEST_DATA;
assert.equal(Object.values(D.monsters).reduce((sum,m)=>sum+m.stock,0),49);
for(const e of entries.filter(e=>e.counts&&e.monster!=='abomination'))assert(Math.max(...e.counts)<=D.monsters[e.monster].stock);
const bossIds=D.abominations.flatMap(key=>Array.from({length:D.monsters[key].stock},(_,i)=>key+'-'+i));
assert.equal(bossIds.length,5);assert.equal(new Set(bossIds).size,5);
let bp=[],usedBoss=new Set();
for(let i=0;i<5;i++){const draw=engine.take(bp,bossIds);assert(!usedBoss.has(draw.id));usedBoss.add(draw.id);bp=draw.remaining;}
assert.equal(usedBoss.size,5);
assert.equal(engine.resolve(entries.find(e=>e.kind==='rush'&&e.counts[0]===0),0).type,'empty');
let lootIds=loot.items.flatMap(item=>Array.from({length:item.copies||1},()=>item)).map((_,i)=>i), remaining=[],found=new Set();
for(let i=0;i<lootIds.length;i++){let d=engine.take(remaining,lootIds);assert(!found.has(d.id));found.add(d.id);remaining=d.remaining;}
assert.equal(found.size,lootIds.length);
assert.equal(lootIds.length,49);assert.equal(loot.starting.length,4);assert.equal(loot.vault.length,6);
assert(loot.items.filter(x=>x.type==='Sort de combat').every(x=>x.detail.includes('Usage unique')));
assert(loot.items.filter(x=>x.damage===3).every(x=>x.detail.includes('utilisation')));
console.log({totals:categories,averageMonstersPerDraw:averages,lootItems:lootIds.length,tests:'OK'});
