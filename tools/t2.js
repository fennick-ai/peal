const P=require('../core.js');
const cands=[];for(let m=0;m<32;m++){const pl=[];for(let i=0;i<5;i++)if(m>>i&1)pl.push(i+1);if(P.validChange(pl,5))cands.push(pl.join(''));}
console.log(cands);
const base=P.makeMethod({n:5,pn:'1.5.1.5.1.5.1.5.1.3'});
const m0=P.plainCourse(base);console.log(P.leadHeads(base,['p','p','p']).map(P.rowStr));
for(const b of cands){const m=P.makeMethod({n:5,pn:'1.5.1.5.1.5.1.5.1.3',bob:b});const r=P.search(m,{allow:'pb',timeMs:5000});if(r.calls)console.log('bob',b,r.calls.join(''));}
