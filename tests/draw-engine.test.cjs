const assert=require('node:assert/strict');
const engine=require('../draw-engine.js');
const config=require('../apparitions.json');
const loot=require('../equipements.json');
global.window={};require('../game-data.js');const D=window.QUEST_DATA;
const entries=config.cards,ids=entries.map(e=>e.id);
assert.equal(ids.length,48);assert.equal(new Set(ids).size,48);
const categories={};
for(const e of entries)categories[e.kind]=(categories[e.kind]||0)+1;
assert.deepEqual(categories,{spawn:36,activation:4,double:8});
let pile=[],seen=new Set();
for(let i=0;i<48;i++){const draw=engine.take(pile,ids);assert(!seen.has(draw.id));seen.add(draw.id);pile=draw.remaining;}
assert.equal(pile.length,0);assert.equal(engine.take(pile,ids).remaining.length,47);
const averages=[];
for(let level=0;level<4;level++){
  let sum=0;
  for(const entry of entries){
    for(const random of [0,.3,.6,.999]){
      const r=engine.resolve(entry,level,D,()=>random);
      if(entry.kind==='activation')assert.equal(r.type,level===0?'empty':'activation');
      if(entry.kind==='double')assert.equal(r.type,'double');
      if(r.type==='spawn'&&r.key!=='abomination')assert(r.count>0&&r.count<=D.monsters[r.key].stock,entry.id);
      if(random===0&&r.type==='spawn')sum+=r.count;
    }
  }
  averages.push(sum/48);
  const abominations=entries.filter(e=>e.levels?.[level]?.[0]==='abomination');
  assert.equal(abominations.length,2);assert(abominations.every(e=>e.levels[level][1]===1));
}
assert(averages.every((v,i)=>!i||v>averages[i-1]));
// Les cartes 25 à 36 répètent les cartes 13 à 24.
for(let i=12;i<24;i++)assert.deepEqual(entries[i].levels,entries[i+12].levels);
const ordinary=level=>entries.filter(e=>e.levels?.[level]?.[0]==='ordinary').map(e=>e.levels[level][1]);
assert.equal(Math.min(...ordinary(2)),3);assert.equal(Math.min(...ordinary(3)),5);
const bossIds=D.abominations.flatMap(key=>Array.from({length:D.monsters[key].stock},(_,i)=>key+'-'+i));
assert.equal(bossIds.length,5);assert.equal(new Set(bossIds).size,5);
let bp=[],usedBoss=new Set();
for(let i=0;i<5;i++){const draw=engine.take(bp,bossIds);assert(!usedBoss.has(draw.id));usedBoss.add(draw.id);bp=draw.remaining;}
assert.equal(usedBoss.size,5);
let lootIds=loot.items.flatMap(item=>Array.from({length:item.copies||1},()=>item)).map((_,i)=>i), remaining=[],found=new Set();
for(let i=0;i<lootIds.length;i++){let d=engine.take(remaining,lootIds);assert(!found.has(d.id));found.add(d.id);remaining=d.remaining;}
assert.equal(found.size,lootIds.length);
assert.equal(lootIds.length,49);assert.equal(loot.starting.length,4);assert.equal(loot.vault.length,6);
assert(loot.items.filter(x=>x.type==='Sort de combat').every(x=>x.detail.includes('Usage unique')));
assert(loot.items.filter(x=>x.damage===3).every(x=>x.detail.includes('utilisation')));
console.log({totals:categories,averageMonstersPerDraw:averages,lootItems:lootIds.length,tests:'OK'});
