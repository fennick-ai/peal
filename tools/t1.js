const P=require('../core.js');
const defs={
 pbmin:{n:4,pn:'x14x14,12',bob:'14',single:'1234'},
 pbd:{n:5,pn:'5.1.5.1.5,125',bob:'145',single:'1235'},
 grd:{n:5,pn:'3,1.5.1.5.1',bob:'145',single:'123'},
 pbminor:{n:6,pn:'x16x16x16,12',bob:'14',single:'1234'},
 camb:{n:6,pn:'x36x14x12x36x14x56,12',bob:'14',single:'1234'},
};
for(const [k,d] of Object.entries(defs)){
  const m=P.makeMethod(d);const pc=P.plainCourse(m);const t=P.truth(pc.rows);
  console.log(k,'valid',m.valid,'lead',m.leadLen,'plain course rows',pc.rows.length-1,'true',t.isTrue,'round',t.cameRound);
  const r=P.search(m,{timeMs:20000});console.log('  extent',r.calls&&r.calls.join(''),r.timeout,r.nodes);
}
