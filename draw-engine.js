/* Pioche virtuelle : identifiants uniques, mélange sans remise, état sérialisable. */
(function(host){
  "use strict";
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
  // Le groupe « abomination » reste tel quel : sa pioche séparée est gérée par l’application.
  function resolve(card,level,data,random=Math.random){
    if(card.kind==="double")return {type:"double",level};
    if(card.kind==="activation")return card.active[level]?{type:"activation",key:card.monster,level,group:card.group}:{type:"empty",level};
    const line=card.levels[level];
    if(!line)return {type:"empty",level};
    const [group,count]=line;
    if(group==="abomination")return {type:"spawn",key:group,count,level};
    const choices=data.spawnGroups[group].filter(key=>data.monsters[key].stock>=count);
    return {type:"spawn",key:choices[Math.floor(random()*choices.length)],count,level};
  }
  const engine={shuffled,isValidPile,take,resolve};
  if(typeof module!=="undefined"&&module.exports)module.exports=engine;else host.QUEST_DRAW=engine;
})(typeof window!=="undefined"?window:globalThis);
