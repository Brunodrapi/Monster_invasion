/* Pioche virtuelle : identifiants uniques, mélange sans remise, état sérialisable. */
(function(host){
  "use strict";
  function expand(config){
    const deck=[];
    for(const g of config.groups){
      if(g.kind==="activation"){
        for(let i=0;i<g.copies;i++)deck.push({id:g.id+"-"+i,monster:g.monster,kind:g.kind,active:g.active,group:g.group});
      }else{
        g.variants.forEach((counts,i)=>deck.push({id:g.id+"-"+i,monster:g.monster,kind:g.kind,counts}));
      }
    }
    return deck;
  }
  function shuffled(ids,random=Math.random){
    const a=ids.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  function isValidPile(pile,ids){
    return Array.isArray(pile)&&pile.length<=ids.length&&new Set(pile).size===pile.length&&pile.every(id=>ids.includes(id));
  }
  function take(pile,ids,random=Math.random){
    if(!isValidPile(pile,ids)||pile.length===0)pile=shuffled(ids,random);
    const remaining=pile.slice();
    return {id:remaining.pop(),remaining};
  }
  function resolve(entry,level){
    if(entry.kind==="activation")return entry.active[level]?{type:"activation",key:entry.monster,level,group:entry.group}:{type:"empty",level};
    const count=entry.counts[level];
    return count>0?{type:"spawn",key:entry.monster,count,level,rush:entry.kind==="rush"}:{type:"empty",level};
  }
  const engine={expand,shuffled,isValidPile,take,resolve};
  if(typeof module!=="undefined"&&module.exports)module.exports=engine;else host.QUEST_DRAW=engine;
})(typeof window!=="undefined"?window:globalThis);
