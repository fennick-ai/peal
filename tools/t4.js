const P=require('../core.js');
const M={
 pbd:{n:5,pn:'5.1.5.1.5,125',bob:'145',single:'1235'},
 lbm:{n:6,pn:'x16x14,12',bob:'14',single:'1234'},
 sob:{n:6,pn:'x16x16.34,12',bob:'14',single:'1234'},
 pbm:{n:6,pn:'x16x16x16,12',bob:'14',single:'1234'},
 cam:{n:6,pn:'x36x14x12x36x14x56,12',bob:'14',single:'1234'},
 stc:{n:6,pn:'36x14x12x36x14x56,12',bob:'14',single:'1234'},
};
const T=process.argv.slice(2);
for(const [k,n,rows,allow] of [['pbd',5,60,'pb'],['pbd',5,80,'pb'],['pbd',5,100,'pb'],['pbd',5,120,'pb'],['lbm',6,720,'pb'],['lbm',6,720,'pbs'],['sob',6,720,'pb'],['sob',6,720,'pbs'],['pbm',6,720,'pb'],['pbm',6,720,'pbs'],['cam',6,720,'pb'],['stc',6,720,'pb'],['cam',6,240,'pb'],['pbm',6,240,'pb'],['pbm',6,360,'pb']]){
 const m=P.makeMethod(M[k]);
 let best=null;
 for(let mc=0;mc<=30;mc++){const r=P.search(m,{allow,rows,maxCalls:mc,timeMs:4000});if(r.calls){best=[mc,r.calls.join('')];break;} if(r.timeout){best=['timeout@'+mc];break;}}
 console.log(k,rows,allow,JSON.stringify(best));
}
