const P=require('../core.js');
const M=require('./methods.js');
const jobs=[['pbmin',24,'pbs'],['pbd',60,'pbs'],['pbd',100,'pbs'],['pbd',120,'pbs'],['cam',240,'pb'],['pbm',240,'pbs'],['cam',720,'pb'],['pbm',720,'pbs'],['lbm',360,'pb'],['sob',240,'pb']];
const out={};
for(const [k,rows,allow] of jobs){
  const m=P.makeMethod(M[k]);let best=null;
  const r0=P.search(m,{allow,rows,timeMs:15000});
  if(r0.calls){best=r0.calls.join('');
    for(;;){const c=best.replace(/p/g,'').length;if(c===0)break;const r=P.search(m,{allow,rows,maxCalls:c-1,timeMs:15000});if(r.calls)best=r.calls.join('');else{console.error(k,rows,'opt?',r.timeout?'timeout':'proved min');break;}}
  }
  out[k+rows+allow]=best;console.log(k,rows,allow,best,best&&best.replace(/p/g,'').length);
}
