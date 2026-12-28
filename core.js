// Peal core: change ringing as permutations. Rows are arrays of bell numbers (1..n), index = place (0 = lead).
(function(root){
const P={};
const FACT=[1,1,2,6,24,120,720,5040,40320];
P.FACT=FACT;
const CH='1234567890ETABCD';
P.bellChar=b=>CH[b-1]||String(b);
// Parse place notation for stage n into {changes:[[places]...], leadEndIdx, symmetric}
// places are 1-based numbers; 'x'/'-' = cross = []
function tokens(s){
  const out=[];s=s.replace(/\s+/g,'');
  let cur='';
  for(const ch of s){
    if(ch==='x'||ch==='X'||ch==='-'){ if(cur){out.push(cur);cur='';} out.push('x'); }
    else if(ch==='.'){ if(cur){out.push(cur);cur='';} }
    else cur+=ch;
  }
  if(cur)out.push(cur);
  return out;
}
function tokPlaces(t){ if(t==='x')return []; return [...t].map(c=>CH.indexOf(c)+1); }
// "a,b" => palindromic expansion of each part. A single part with no comma is taken as is.
P.parsePN=function(s){
  const parts=s.split(',').map(p=>tokens(p));
  let toks=[];
  if(parts.length===1)toks=parts[0];
  else for(const p of parts){ if(!p.length)continue; const f=p.slice(); const r=p.slice(0,-1).reverse(); toks=toks.concat(f,r); }
  return toks.map(tokPlaces);
};
// apply change (list of places) to row
P.applyChange=function(row,pl,n){
  const out=row.slice();const set=new Set(pl);
  let i=0;
  while(i<n){
    if(set.has(i+1)){i++;continue;}
    if(i+1<n&&!set.has(i+2)){const t=out[i];out[i]=out[i+1];out[i+1]=t;i+=2;}
    else i++;
  }
  return out;
};
P.validChange=function(pl,n){
  // places must leave an even-length gaps between: every maximal run of non-place positions has even length
  const set=new Set(pl);let run=0;
  for(let i=1;i<=n;i++){ if(set.has(i)){ if(run%2)return false; run=0;} else run++; }
  if(run%2)return false;
  for(const p of pl)if(p<1||p>n)return false;
  return true;
};
P.rounds=n=>Array.from({length:n},(_,i)=>i+1);
P.key=row=>row.join(',');
P.rowStr=row=>row.map(P.bellChar).join('');
P.parseRow=s=>[...s].map(c=>CH.indexOf(c)+1);
// A method = {name,n,pn (string), lead: array of changes (leadEnd is last), bob:[places], single:[places]}
P.makeMethod=function(def){
  const lead=P.parsePN(def.pn);
  const m=Object.assign({},def,{lead});
  m.leadLen=lead.length;
  m.plainEnd=lead[lead.length-1];
  m.bobEnd=def.bob?tokPlaces(def.bob):null;
  m.singleEnd=def.single?tokPlaces(def.single):null;
  m.valid=lead.every(c=>P.validChange(c,def.n));
  return m;
};
// ring a composition: calls = array of 'p'|'b'|'s' per lead. returns {rows (starting from rounds, incl.), ...}
P.ring=function(m,calls){
  const n=m.n;let row=P.rounds(n);const rows=[row];const leadOf=[0];
  for(let l=0;l<calls.length;l++){
    for(let c=0;c<m.lead.length;c++){
      let ch=m.lead[c];
      if(c===m.lead.length-1){ if(calls[l]==='b'&&m.bobEnd)ch=m.bobEnd; else if(calls[l]==='s'&&m.singleEnd)ch=m.singleEnd; }
      row=P.applyChange(row,ch,n);rows.push(row);leadOf.push(l);
    }
  }
  return {rows,leadOf};
};
// truth analysis: rows[0]=rounds is the start; the final row may equal rounds (coming round). Rows that repeat (excluding start==end) are false.
P.truth=function(rows){
  const seen=new Map();const falseIdx=[];let cameRound=false;
  const n=rows.length;
  for(let i=0;i<n;i++){
    const k=P.key(rows[i]);
    if(i===n-1&&n>1&&k===P.key(rows[0])){cameRound=true;continue;}
    if(seen.has(k)){falseIdx.push(i);}else seen.set(k,i);
  }
  return {falseIdx,distinct:seen.size,cameRound,isTrue:falseIdx.length===0};
};
// the "lead heads": rows at ends of leads
P.leadHeads=function(m,calls){const r=P.ring(m,calls);const out=[];for(let l=1;l<=calls.length;l++)out.push(r.rows[l*m.leadLen]);return out;};
// blue line: place of bell b through rows
P.line=function(rows,b){return rows.map(r=>r.indexOf(b));};
// plain course: ring plain leads until first return to rounds (max 4*n! safety)
P.plainCourse=function(m){
  const calls=[];let row=P.rounds(m.n);let k=P.key(row);const leadsMax=Math.ceil(FACT[m.n]/2);
  for(let l=0;l<leadsMax;l++){
    calls.push('p');
    for(const ch of m.lead)row=P.applyChange(row,ch,m.n);
    if(P.key(row)===P.key(P.rounds(m.n)))break;
  }
  const r=P.ring(m,calls);r.calls=calls;return r;
};
// bell types: hunt (place path hits both ends), plain-hunt, working. Compute on lead.
P.leadInfo=function(m){
  const r=P.ring(m,['p']);const out=[];
  for(let b=1;b<=m.n;b++){
    const ln=P.line(r.rows,b);let min=Math.min(...ln),max=Math.max(...ln);
    const end=ln[ln.length-1];
    out.push({bell:b,hunt:(min===0&&max===m.n-1&&end===b-1),end});
  }
  return out;
};
// Group by "course" of lead heads for solver: lead-head permutation per call
P.leadPerm=function(m,call){
  const n=m.n;let row=P.rounds(n);
  for(let c=0;c<m.lead.length;c++){
    let ch=m.lead[c];
    if(c===m.lead.length-1){ if(call==='b'&&m.bobEnd)ch=m.bobEnd; else if(call==='s'&&m.singleEnd)ch=m.singleEnd; }
    row=P.applyChange(row,ch,n);
  }
  return row;
};
// compose permutations: row' = row[perm] (apply place-based permutation). perm = result of applying lead to rounds: perm[i]=place index from which bell comes
P.compose=function(row,perm){return perm.map(p=>row[p-1]);};
// Rows of one lead starting at lead head 'head' (a row), with call
P.leadRows=function(m,head,call){
  const out=[];let row=head;
  for(let c=0;c<m.lead.length;c++){
    let ch=m.lead[c];
    if(c===m.lead.length-1){ if(call==='b'&&m.bobEnd)ch=m.bobEnd; else if(call==='s'&&m.singleEnd)ch=m.singleEnd; }
    row=P.applyChange(row,ch,m.n);out.push(row);
  }
  return out;
};
// Exact search for true extents/touches. Rows after each lead; the covered rows must stay distinct.
// opts: {allow:'pbs', maxLeads, target extent?, maxCalls, timeMs, bobsOnly}
P.search=function(m,opts){
  opts=opts||{};const n=m.n;const allow=(opts.allow||'pbs').split('');
  const total=FACT[n];const leadLen=m.lead.length;
  const target=opts.rows||total;const maxLeads=Math.ceil(target/leadLen);
  const start=P.rounds(n);const rk=P.key(start);
  const seen=new Set([rk]);
  const calls=[];let found=null;const t0=Date.now();let nodes=0;
  const limit=opts.timeMs||5000;
  const maxCalls=opts.maxCalls==null?999:opts.maxCalls;
  function dfs(head,leadsDone,ncalls){
    if(found)return;
    if(++nodes%20000===0&&Date.now()-t0>limit){found='timeout';return;}
    if(leadsDone===maxLeads)return;
    for(const c of allow){
      if(c!=='p'&&ncalls>=maxCalls)continue;
      const rows=P.leadRows(m,head,c);
      // check rows distinct (last one may be rounds if finishing)
      const added=[];let ok=true;
      for(let i=0;i<rows.length;i++){
        const k=P.key(rows[i]);
        const last=i===rows.length-1;
        if(k===rk){ if(last&&(leadsDone+1)*leadLen===target){ continue;} ok=false;break;}
        if(seen.has(k)){ok=false;break;}
        seen.add(k);added.push(k);
      }
      if(ok){
        calls.push(c);
        const lastKey=P.key(rows[rows.length-1]);
        if((leadsDone+1)*leadLen===target&&lastKey===rk){found=calls.slice();return;}
        dfs(rows[rows.length-1],leadsDone+1,ncalls+(c!=='p'?1:0));
        calls.pop();
        if(found){for(const k of added)seen.delete(k);return;}
      }
      for(const k of added)seen.delete(k);
    }
  }
  if(opts.prefix&&opts.prefix.length){
    let head=start;for(let j=0;j<opts.prefix.length;j++){const c=opts.prefix[j];const rows=P.leadRows(m,head,c);
      for(let i=0;i<rows.length;i++){const k=P.key(rows[i]);const last=i===rows.length-1;
        if(k===rk){ if(last&&(j+1)*leadLen===target)continue; return {calls:null,nodes:0,badprefix:true};}
        if(seen.has(k))return {calls:null,nodes:0,badprefix:true};seen.add(k);}
      calls.push(c);head=rows[rows.length-1];}
    if(opts.prefix.length*leadLen===target){ return {calls:P.key(head)===rk?calls.slice():null,nodes:0}; }
    dfs(head,opts.prefix.length,opts.prefix.filter(c=>c!=='p').length);
  } else dfs(start,0,0);
  return {calls:found==='timeout'?null:found,timeout:found==='timeout',nodes};
};
if(typeof module!=='undefined')module.exports=P;else root.Peal=P;
})(typeof window!=='undefined'?window:globalThis);
