(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const P=window.Peal;
const main=$('#main');
const METHODS={
 pbmin:{name:'Plain Bob Minimus',n:4,pn:'x14x14,12',bob:'14',single:'1234'},
 pbd:{name:'Plain Bob Doubles',n:5,pn:'5.1.5.1.5,125',bob:'145',single:'1235'},
 lbm:{name:'Little Bob Minor',n:6,pn:'x16x14,12',bob:'14',single:'1234'},
 sob:{name:'Single Oxford Bob Minor',n:6,pn:'x16x16.34,12',bob:'14',single:'1234'},
 pbm:{name:'Plain Bob Minor',n:6,pn:'x16x16x16,12',bob:'14',single:'1234'},
 cam:{name:'Cambridge Surprise Minor',n:6,pn:'x36x14x12x36x14x56,12',bob:'14',single:'1234'},
 stc:{name:"St Clement's College Bob Minor",n:6,pn:'36x14x12x36x14x56,12',bob:'14',single:'1234'},
 pbt:{name:'Plain Bob Triples',n:7,pn:'7.1.7.1.7.1.7,127',bob:'147',single:'1237'},
 pbmj:{name:'Plain Bob Major',n:8,pn:'x18x18x18x18,12',bob:'14',single:'1234'},
 ph5:{name:'Plain Hunt Doubles',n:5,pn:'5.1.5.1.5.1.5.1.5.1'},
 dn:{name:'Double Norwich Court Bob Major',n:8,pn:'x14x36x58x14x58x36x14x58,18',bob:'14',single:'1234'},
 camj:{name:'Cambridge Surprise Major',n:8,pn:'x38x14x1258x36x14x58x16x78,12',bob:'14',single:'1234'},
 yor:{name:'Yorkshire Surprise Major',n:8,pn:'x38x14x58x16x12x38x14x78,12',bob:'14',single:'1234'},
 bri:{name:'Bristol Surprise Major',n:8,pn:'x58x14.58x58.36.14x14.58x14x18,18',bob:'14',single:'1234'},
};
const mcache={};
function getM(k){return mcache[k]||(mcache[k]=P.makeMethod(METHODS[k]));}
const ORD=['','treble','2nd','3rd','4th','5th','6th','7th','8th','9th','10th'];

// ---------- audio ----------
let ac=null,master=null,muted=false;
function audio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();master=ac.createGain();master.gain.value=.5;const c=ac.createDynamicsCompressor();master.connect(c);c.connect(ac.destination);}
  if(ac.state==='suspended')ac.resume();return ac;}
const SEMI=[0,2,4,5,7,9,11,12,14,16,17];
function freqOf(n,b){return 174.6*Math.pow(2,SEMI[n-b]/12);}   // tenor F3, treble at top of scale
const PART=[[.5,.5,3.2],[1,1,2.4],[1.2,.45,1.6],[1.5,.25,1.2],[2,.4,.9],[2.6,.18,.6]];
function strike(n,b,when,vol){
  const a=audio();if(!a||muted)return;const t=when!=null?when:a.currentTime;const f=freqOf(n,b);
  for(const [r,g,d] of PART){const o=a.createOscillator(),e=a.createGain();o.type='sine';o.frequency.value=f*r;
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g*(vol||.3)*.5,t+.004);e.gain.exponentialRampToValueAtTime(.0008,t+d*(0.6+f/700*-0.2+.3));
    o.connect(e);e.connect(master);o.start(t);o.stop(t+d+.1);}
}
function clash(){const a=audio();if(!a||muted)return;const t=a.currentTime;const o=a.createOscillator(),e=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(55,t+.4);e.gain.setValueAtTime(.15,t);e.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(e);e.connect(master);o.start(t);o.stop(t+.5);}

// ---------- row player ----------
let player=null;
function stopPlayer(){if(player){player.stop();player=null;}}
// rows: list of rows to ring (each row rung place by place). gap=seconds per bell
function playRows(rows,n,gap,onRow,onDone,startAt){
  stopPlayer();const a=audio();let cancelled=false;let timers=[];
  const t0=(a?a.currentTime:0)+.15;let t=t0;
  const sched=[];
  for(let i=startAt||0;i<rows.length;i++){
    const row=rows[i];const rt=t;
    sched.push([rt,i]);
    if(a)for(let p=0;p<n;p++)strike(n,row[p],t+p*gap,.34);
    t+=n*gap;if(i%2===1)t+=gap;  // handstroke gap after each backstroke (rows 2,4,...)
  }
  function tick(){
    if(cancelled)return;const now=a?a.currentTime:0;
    while(sched.length&&sched[0][0]<=now+.02){const [,i]=sched.shift();onRow&&onRow(i);}
    if(!sched.length){timers.push(setTimeout(()=>{if(!cancelled){player=null;onDone&&onDone();}},(t-now)*1000+50));return;}
    timers.push(setTimeout(tick,30));
  }
  tick();
  player={stop(){cancelled=true;timers.forEach(clearTimeout);}};
}

// ---------- row text rendering ----------
function rowHTML(row,selBells){
  let s='';for(const b of row){const c=P.bellChar(b);if(b===1)s+='<i>'+c+'</i>';else if(selBells&&selBells.includes(b))s+='<u>'+c+'</u>';else s+=c;}return s;
}
function renderRows(el,rows,n,leadLen,falseSet,sel,calls,m){
  // rows[0]=rounds. Show leads in blocks: header rows[0] included in first block
  let html='';const nl=Math.ceil((rows.length-1)/leadLen);
  for(let l=0;l<nl;l++){
    html+='<div class="ld">';
    if(l===0)html+='<div data-i="0" class="'+'">'+rowHTML(rows[0],sel)+'</div>';
    else html+='<div class="lh">lead '+(l+1)+'</div>';
    for(let c=1;c<=leadLen;c++){const i=l*leadLen+c;if(i>=rows.length)break;
      html+='<div data-i="'+i+'" class="'+(falseSet&&falseSet.has(i)?'f ':'')+((i%2===0)?'hs':'')+'">'+rowHTML(rows[i],sel)+'</div>';}
    html+='</div>';
  }
  el.innerHTML=html;
}
function markNow(el,i){const old=$('.now',el);if(old)old.classList.remove('now');const d=$('[data-i="'+i+'"]',el);if(d){d.classList.add('now');
  const r=el.getBoundingClientRect(),q=d.getBoundingClientRect();if(q.top<r.top||q.bottom>r.bottom||q.left<r.left||q.right>r.right)d.scrollIntoView({block:'nearest',inline:'nearest'});}}

// ---------- blue line svg ----------
function lineSVG(rows,n,bells,opt){
  opt=opt||{};const cw=opt.cw||24,rh=opt.rh||20,pad=14;const H=rows.length*rh+pad*2,W=n*cw+pad*2;
  let s='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">';
  const cols={};const palette=['#c0392b','#2f6fb5','#2e8b57','#c76e00','#7a3fa0','#555'];
  bells.forEach((b,i)=>cols[b]=palette[i%palette.length]);
  for(let r=0;r<rows.length;r++){
    for(let p=0;p<n;p++){const b=rows[r][p];const y=pad+r*rh+rh*.72;
      s+='<text x="'+(pad+p*cw+cw/2)+'" y="'+y+'" text-anchor="middle" font-size="13" fill="'+(cols[b]?'#0000':'#8a8070')+'">'+P.bellChar(b)+'</text>';}
    if(opt.lead&&r>0&&r%opt.lead===0)s+='<line x1="'+pad+'" x2="'+(W-pad)+'" y1="'+(pad+r*rh)+'" y2="'+(pad+r*rh)+'" stroke="#cbbf9f" stroke-dasharray="3 3"/>';
  }
  for(const b of bells){
    let d='';for(let r=0;r<rows.length;r++){const p=rows[r].indexOf(b);d+=(r?'L':'M')+(pad+p*cw+cw/2)+' '+(pad+r*rh+rh*.5);}
    s+='<path d="'+d+'" fill="none" stroke="'+cols[b]+'" stroke-width="2.4" stroke-linejoin="round" opacity=".85"/>';
    for(let r=0;r<rows.length;r++){const p=rows[r].indexOf(b);const y=pad+r*rh+rh*.72;
      s+='<text x="'+(pad+p*cw+cw/2)+'" y="'+y+'" text-anchor="middle" font-size="13" font-weight="700" fill="'+cols[b]+'" stroke="#fffefa" stroke-width="3" paint-order="stroke">'+P.bellChar(b)+'</text>';}
  }
  return s+'</svg>';
}

// ---------- shell ----------
let tab='conduct';
$$('#tabs button').forEach(b=>b.onclick=()=>{go(b.dataset.t);});
function go(t){stopPlayer();stopRing();tab=t;$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));({conduct:viewConduct,ring:viewRing,methods:viewMethods,learn:viewLearn})[t]();}

// ---------- levels ----------
const LEVELS=window.PEAL_LEVELS||[];
const SAVE='peal.v1';let save={};try{save=JSON.parse(localStorage.getItem(SAVE)||'{}');}catch(e){}
const persist=()=>{try{localStorage.setItem(SAVE,JSON.stringify(save));}catch(e){}};
let lvIdx=+(save.cur||0),comp=[],selBell=2,rungIdx=-1;

function starsFor(L,calls){ if(calls<=L.par)return 3; if(calls<=Math.ceil(L.par*1.5)+0)return 2; return 1;}
function viewConduct(){
  main.innerHTML='<div class="grid"><div class="lvls" id="lv"></div><div id="cv"></div></div>';
  const lv=$('#lv');
  LEVELS.forEach((L,i)=>{const b=document.createElement('button');b.className='lvl'+(i===lvIdx?' on':'');
    const st=save.stars&&save.stars[i];b.innerHTML='<div><b>'+(i+1)+'. '+L.title+'</b><small>'+METHODS[L.m].name+' · '+L.rows+' rows</small></div><span class="st">'+(st?'★'.repeat(st)+'☆'.repeat(3-st):'')+'</span>';
    b.onclick=()=>{lvIdx=i;save.cur=i;persist();viewConduct();};lv.appendChild(b);});
  loadLevel();
}
function loadLevel(){
  stopPlayer();const L=LEVELS[lvIdx];const m=getM(L.m);const nl=L.rows/m.leadLen;
  comp=Array(nl).fill('p');rungIdx=-1;
  const box=$('#cv');
  box.innerHTML='<div class="card"><h2>'+L.title+'</h2><div class="msg" style="color:var(--ink)">'+L.text+'</div>'+
   '<div class="row" style="gap:14px;font-size:13px;color:var(--soft)"><span><b>'+METHODS[L.m].name+'</b> · '+m.n+' bells · place notation <span class="mono">'+METHODS[L.m].pn+'</span></span>'+
   '<span>lead = '+m.leadLen+' changes · '+nl+' leads to ring</span>'+
   '<span>plain lead end <span class="mono">'+m.plainEnd.join('')+'</span>'+(L.allow.includes('b')?' · bob <span class="mono">'+m.bobEnd.join('')+'</span>':'')+(L.allow.includes('s')?' · single <span class="mono">'+m.singleEnd.join('')+'</span>':'')+'</span></div>'+
   '<h3>Calls at the end of each lead <span style="font-weight:400;color:var(--soft);font-size:12px">(click a lead to change it: plain → bob → single)</span></h3><div class="leads" id="tiles"></div>'+
   '<div class="status" id="stat"></div><div class="msg" id="msg"></div>'+
   '<div class="row"><button class="b alt" id="ring">▶ Ring it</button><button class="b ghost" id="hint">Hint</button><button class="b ghost" id="clear">Clear calls</button><button class="b ghost" id="reveal">Show a solution</button>'+
   '<span style="margin-left:auto" class="row"><span class="lab">follow bell</span><select id="sel"></select><span class="lab">speed</span><input type="range" id="spd" min="60" max="400" value="'+(save.gap||200)+'"></span></div></div>'+
   '<div class="card"><div class="rows" id="rows"></div><div class="msg">Treble in <i style="color:var(--red)">red</i>, the bell you follow in <u style="color:var(--blue)">blue</u>. Pink rows have been rung before.</div></div>';
  const sel=$('#sel');for(let b=2;b<=m.n;b++){const o=document.createElement('option');o.value=b;o.textContent=b+' ('+ORD[b]+')';sel.appendChild(o);}
  selBell=Math.min(selBell,m.n);if(selBell<2)selBell=2;sel.value=selBell;sel.onchange=()=>{selBell=+sel.value;refresh();};
  $('#spd').oninput=e=>{save.gap=+e.target.value;persist();};
  $('#ring').onclick=ringIt;$('#clear').onclick=()=>{comp.fill('p');refresh();};$('#hint').onclick=hint;
  $('#reveal').onclick=()=>{if(!L.sol)return;comp=L.sol.split('');revealed=true;refresh();};
  revealed=false;refresh();
}
let revealed=false;
function evalComp(){
  const L=LEVELS[lvIdx];const m=getM(L.m);const r=P.ring(m,comp);const t=P.truth(r.rows);
  return {r,t,calls:comp.filter(c=>c!=='p').length,m,L};
}
function refresh(){
  const L=LEVELS[lvIdx];const {r,t,calls,m}=evalComp();const falseSet=new Set(t.falseIdx);
  const tiles=$('#tiles');tiles.innerHTML='';
  const badLeads=new Set(t.falseIdx.map(i=>r.leadOf[i]));
  comp.forEach((c,i)=>{const d=document.createElement('div');d.className='tile '+c+(badLeads.has(i)?' bad':'')+(i===curLead?' cur':'');
    d.innerHTML=(c==='p'?'–':c==='b'?'B':'S')+'<small>'+(i+1)+'</small>';
    d.onclick=()=>{const al=['p'].concat(L.allow.includes('b')?['b']:[],L.allow.includes('s')?['s']:[]);
      comp[i]=al[(al.indexOf(c)+1)%al.length];revealed=false;refresh();};
    d.oncontextmenu=e=>{e.preventDefault();const al=['p'].concat(L.allow.includes('b')?['b']:[],L.allow.includes('s')?['s']:[]);comp[i]=al[(al.indexOf(c)+al.length-1)%al.length];revealed=false;refresh();};
    tiles.appendChild(d);});
  const done=t.isTrue&&t.cameRound;
  $('#stat').innerHTML='<div><div class="big '+(t.falseIdx.length?'bad':'good')+'">'+t.distinct+'<span style="font-size:16px;color:var(--soft)"> / '+L.rows+'</span></div><div class="lab">distinct rows</div></div>'+
   '<div><div class="big '+(t.falseIdx.length?'bad':'')+'">'+t.falseIdx.length+'</div><div class="lab">false rows</div></div>'+
   '<div><div class="big '+(t.cameRound?'good':'bad')+'">'+(t.cameRound?'yes':'no')+'</div><div class="lab">comes round</div></div>'+
   '<div><div class="big">'+calls+'</div><div class="lab">calls (par '+L.par+')</div></div>'+
   (done?'<div><div class="big stars">'+(revealed?'—':'★'.repeat(starsFor(L,calls))+'☆'.repeat(3-starsFor(L,calls)))+'</div><div class="lab">'+(revealed?'solution shown':'rating')+'</div></div>':'');
  let msg;
  if(done){msg='<b class="ok">A true '+(L.rows===P.FACT[m.n]?'extent':'touch of '+L.rows)+'.</b> '+L.rows+' different rows, and the bells come back to rounds.';
    if(!revealed){const s=starsFor(L,calls);if(!save.stars)save.stars={};if((save.stars[lvIdx]||0)<s){save.stars[lvIdx]=s;persist();const b=$$('#lv .lvl')[lvIdx];if(b)$('.st',b).textContent='★'.repeat(s)+'☆'.repeat(3-s);}
      if(calls>L.par)msg+=' Fewer calls would score higher.';else msg+=' That matches the best known.';}}
  else if(t.falseIdx.length){const f=t.falseIdx[0];const first=r.rows[f];const prev=t.falseIdx.length;
    const j=r.rows.findIndex(x=>P.key(x)===P.key(first));
    msg='<b class="no">False.</b> Row '+f+' ('+P.rowStr(first)+') in lead '+(r.leadOf[f]+1)+' was already rung '+(j===0?'at the start (rounds)':'as row '+j+' in lead '+(r.leadOf[j]+1))+'. Change a call at or before lead '+(r.leadOf[f]+1)+'.';}
  else if(!t.cameRound)msg='All rows so far are different, but the touch doesn\'t end in rounds ('+P.rowStr(r.rows[r.rows.length-1])+'). Try calling bobs earlier.';
  else msg='';
  $('#msg').innerHTML=msg;
  renderRows($('#rows'),r.rows,m.n,m.leadLen,falseSet,[selBell],comp,m);
}
let curLead=-1;
function ringIt(){
  const btn=$('#ring');if(player){stopPlayer();btn.textContent='▶ Ring it';return;}
  const {r,m}=evalComp();btn.textContent='■ Stop';const gap=(+$('#spd').value)/1000;
  playRows(r.rows,m.n,gap,i=>{markNow($('#rows'),i);const l=i?r.leadOf[i]:-1;if(l!==curLead){curLead=l;$$('.tile').forEach((t,k)=>t.classList.toggle('cur',k===l));}},()=>{btn.textContent='▶ Ring it';curLead=-1;$$('.tile').forEach(t=>t.classList.remove('cur'));});
}
function hint(){
  const L=LEVELS[lvIdx];const m=getM(L.m);const {t,r}=evalComp();
  $('#msg').innerHTML='Thinking…';
  setTimeout(()=>{
    let k=t.falseIdx.length?r.leadOf[t.falseIdx[0]]:comp.length;  // first bad lead index
    // find longest prefix (leads <=k-1 fixed) that still extends to a solution
    for(let len=k;len>=0;len--){
      const res=P.search(m,{allow:L.allow,rows:L.rows,prefix:comp.slice(0,len),timeMs:2500});
      if(res.calls){
        if(len===comp.length&&t.isTrue){ $('#msg').innerHTML='Already done!';return;}
        const idx=len;const nxt=res.calls[idx];
        const diffAt=res.calls.findIndex((c,i)=>i>=len&&c!=='p');
        if(len<k||!t.falseIdx.length&&len<comp.length){
          $('#msg').innerHTML='Hint: your first '+len+' leads can still lead to a true '+(L.rows===P.FACT[m.n]?'extent':'touch')+', but not with what comes next. Lead '+(len+1)+' should be '+(nxt==='p'?'a plain lead':nxt==='b'?'a bob':'a single')+'.';
        }
        if(len===k)$('#msg').innerHTML='Hint: your calls up to lead '+k+' are on a road that works. Lead '+(k+1)+' should be '+(nxt==='p'?'a plain lead':nxt==='b'?'a bob':'a single')+'.';
        const tile=$$('.tile')[len];if(tile)tile.classList.add('cur');
        return;
      }
      if(res.timeout){ $('#msg').innerHTML='The search timed out; try the "Show a solution" button.';return;}
    }
    $('#msg').innerHTML='No hint available; try the "Show a solution" button.';
  },30);
}

// ---------- ring a bell ----------
let rg=null;
function stopRing(){if(rg){rg.stop&&rg.stop();rg=null;}document.removeEventListener('keydown',ringKey);}
function ringKey(e){if(!rg||tab!=='ring')return;const k=e.key;if(k==='ArrowUp'||k==='w')rg.press(-1);else if(k==='ArrowDown'||k==='s')rg.press(1);else if(k==='ArrowLeft'||k==='ArrowRight'||k===' '||k==='a'||k==='d'){rg.press(0);}else return;e.preventDefault();}
function viewRing(){
  const keys=['pbmin','ph5','pbd','pbm','cam','pbt'];
  main.innerHTML='<div class="card"><h2>Ring a bell</h2><div class="msg" style="color:var(--ink)">Every bell obeys its own rule: each change it moves one place later, one place earlier, or makes its place. You are one bell. The method rings along, and at each change you tell your bell where to go. Watch the other bells and don\'t clash.</div>'+
   '<div class="row"><span class="lab">method</span><select id="rm">'+keys.map(k=>'<option value="'+k+'">'+METHODS[k].name+'</option>').join('')+'</select><span class="lab">your bell</span><select id="rb"></select>'+
   '<span class="lab">mode</span><span class="seg" id="rmode"><button data-v="wait" class="on">wait for me</button><button data-v="time">keep time</button></span>'+
   '<label class="row" style="gap:4px"><input type="checkbox" id="rline"> show my line</label><button class="b alt" id="rgo">Start</button></div>'+
   '<div class="status" id="rstat"></div><div class="msg" id="rmsg"></div>'+
   '<div class="row"><canvas id="rc" width="760" height="420" style="border:1px solid var(--line);border-radius:8px;background:#fffefa;touch-action:manipulation"></canvas></div>'+
   '<div class="keys"><button id="kup">▲ lead<br><small>up a place · ↑</small></button><button id="kst">● make place<br><small>stay · →/space</small></button><button id="kdn">▼ lie<br><small>down a place · ↓</small></button></div>'+
   '<div class="msg">Up = towards the front (lower place number, nearer the treble); down = towards the back. In "keep time" the bells ring at a steady pace and you must press before the next row — an unpressed change counts as making your place.</div></div>';
  const rm=$('#rm'),rb=$('#rb');
  function fillBells(){const m=getM(rm.value);rb.innerHTML='';for(let b=1;b<=m.n;b++){const o=document.createElement('option');o.value=b;o.textContent=b+' ('+ORD[b]+')';rb.appendChild(o);}rb.value=Math.min(m.n,Math.max(2,+(save.rbell||3)));}
  rm.value=save.rm||'pbd';fillBells();rm.onchange=()=>{fillBells();};
  let mode='wait';$$('#rmode button').forEach(b=>b.onclick=()=>{mode=b.dataset.v;$$('#rmode button').forEach(x=>x.classList.toggle('on',x===b));});
  $('#rgo').onclick=()=>startRing(rm.value,+rb.value,mode,$('#rline').checked);
  $('#kup').onclick=()=>rg&&rg.press(-1);$('#kdn').onclick=()=>rg&&rg.press(1);$('#kst').onclick=()=>rg&&rg.press(0);
  document.addEventListener('keydown',ringKey);
  drawIdle();
}
function drawIdle(){const c=$('#rc');if(!c)return;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle='#7a7061';g.font='16px Georgia';g.textAlign='center';g.fillText('Choose a method and a bell, then Start.',c.width/2,c.height/2);}
function startRing(mk,bell,mode,showLine){
  stopRing();document.addEventListener('keydown',ringKey);audio();
  save.rm=mk;save.rbell=bell;persist();
  const m=getM(mk);const n=m.n;
  // generate plain course rows (two courses worth max 3 leads)
  const calls=['p','p','p'];const full=P.ring(m,P.plainCourse(m).calls.slice(0,Math.min(6,P.plainCourse(m).calls.length)));
  const rows=full.rows;
  const total=Math.min(rows.length-1,mk==='pbmin'?24:Math.max(m.leadLen*3,40));
  let i=0;// current row index (rows[i] already rung); we must pick position in rows[i+1]
  let errs=0,ok=0,over=false,deadline=0,timer=null,flash=0,msg='';
  const c=$('#rc'),g=c.getContext('2d');
  const gap=.22;
  function fin(done){over=true;if(timer)clearTimeout(timer);
    $('#rmsg').innerHTML=done?'<b class="ok">You rang '+ok+' changes without a mistake'+(errs?' ('+errs+' wrong)':'')+'.</b>':msg;
    $('#rgo').textContent='Start again';draw();}
  function stat(){$('#rstat').innerHTML='<div><div class="big">'+i+'<span style="font-size:16px;color:var(--soft)"> / '+total+'</span></div><div class="lab">changes</div></div><div><div class="big '+(errs?'bad':'good')+'">'+errs+'</div><div class="lab">mistakes</div></div><div><div class="big">'+(rows[i].indexOf(bell)+1)+'</div><div class="lab">your place now</div></div>';}
  function ringRow(idx){const a=audio();if(!a)return;const t=a.currentTime+.02;for(let p=0;p<n;p++)strike(n,rows[idx][p],t+p*gap*.5,.3);}
  function advance(act){
    if(over)return;
    if(timer){clearTimeout(timer);timer=null;}
    const cur=rows[i].indexOf(bell);const want=rows[i+1].indexOf(bell);const have=cur+act;
    if(have<0||have>=n){errs++;msg='<b class="no">You can\'t go there — there is no place '+(have<0?'before the lead':'after the back')+'.</b> ';clash();flash=1;fin(false);return;}
    if(want!==have){errs++;ok=ok;// clash
      const other=rows[i].indexOf(bell)+act;
      msg='<b class="no">Clash!</b> You went to place '+(have+1)+', but the method puts '+(want===cur?'your bell making its place at '+(cur+1):'your bell in place '+(want+1))+' for change '+(i+1)+'. ';
      clash();flash=1;fin(false);return;}
    i++;ok++;ringRow(i);stat();
    if(i>=total){fin(true);return;}
    draw();
    if(mode==='time'){armTimer();}
  }
  function armTimer(){const ms=(n*gap*.5+(i%2?gap:0)+.55)*1000+(save.slow||0);deadline=performance.now()+ms;draw();timer=setTimeout(()=>advance(0),ms);}
  function draw(){
    g.clearRect(0,0,c.width,c.height);const W=c.width,H=c.height;
    const vis=Math.min(i,10);// rows shown above
    const rh=34;const x0=60,cw=Math.min(64,(W-120)/n);const y0=H-50;
    g.textAlign='center';g.textBaseline='middle';
    const first=i-vis;
    // your path
    if(showLine){g.strokeStyle='#2f6fb533';g.lineWidth=14;g.lineCap='round';g.beginPath();
      for(let r=first;r<=Math.min(total,i+0);r++){const px=x0+rows[r].indexOf(bell)*cw+cw/2,py=y0-(i-r)*rh;if(r===first)g.moveTo(px,py);else g.lineTo(px,py);}g.stroke();}
    // your own line
    g.strokeStyle='#2f6fb5';g.lineWidth=3;g.beginPath();
    for(let r=first;r<=i;r++){const px=x0+rows[r].indexOf(bell)*cw+cw/2,py=y0-(i-r)*rh;if(r===first)g.moveTo(px,py);else g.lineTo(px,py);}g.stroke();
    for(let r=first;r<=i;r++){const y=y0-(i-r)*rh;g.globalAlpha=r===i?1:.35+.65*(1-(i-r)/11);
      for(let p=0;p<n;p++){const b=rows[r][p];const x=x0+p*cw+cw/2;
        if(b===bell){g.fillStyle='#2f6fb5';g.beginPath();g.arc(x,y,13,0,7);g.fill();g.fillStyle='#fff';}
        else{g.fillStyle=b===1?'#c0392b':'#4a4235';}
        g.font=(r===i||b===bell?'bold ':'')+'17px ui-monospace,monospace';g.fillText(P.bellChar(b),x,y+1);}}
    g.globalAlpha=1;
    // next row placeholder
    const yn=y0+rh*.0-0;g.strokeStyle='#cbbf9f';g.setLineDash([4,4]);g.lineWidth=1;
    g.strokeRect(x0-8,y0-6-(0),n*cw+16,0.01);g.setLineDash([]);
    // place numbers
    g.fillStyle='#9a8f7a';g.font='11px system-ui';for(let p=0;p<n;p++)g.fillText(String(p+1),x0+p*cw+cw/2,H-14);
    // bar for time
    if(mode==='time'&&!over&&deadline){const left=Math.max(0,deadline-performance.now());const ms=(n*gap*.5+(i%2?gap:0)+.55)*1000+(save.slow||0);g.fillStyle='#e9e2d2';g.fillRect(20,H-6,W-40,4);g.fillStyle='#d9a52e';g.fillRect(20,H-6,(W-40)*left/ms,4);if(left>0)requestAnimationFrame(()=>{if(rg&&!over)draw();});}
    if(over&&flash){g.fillStyle='#c0392b22';g.fillRect(0,0,W,H);}
  }
  rg={stop(){over=true;if(timer)clearTimeout(timer);},press:advance};
  window.__ring=rg;rg.rows=rows;rg.bell=bell;rg.state=()=>({i,errs,over});
  $('#rgo').textContent='Restart';$('#rmsg').innerHTML=mode==='wait'?'Take your time — press a key for each change.':'Keep time with the bells!';
  ringRow(0);stat();draw();if(mode==='time')armTimer();
}

// ---------- methods ----------
let mv={key:'pbm',pn:'',n:6,bob:'',single:'',bells:[1,2]};
function viewMethods(){
  const keys=Object.keys(METHODS);
  main.innerHTML='<div class="grid" style="grid-template-columns:320px 1fr"><div class="card">'+
   '<h2>Method workshop</h2><div class="msg">Type any place notation. <span class="mono">x</span> = every pair swaps, digits = those places stay. <span class="mono">a,b</span> = palindrome.</div>'+
   '<div class="lab">preset</div><select id="mp" style="width:100%">'+keys.map(k=>'<option value="'+k+'">'+METHODS[k].name+'</option>').join('')+'<option value="">(custom)</option></select>'+
   '<div class="lab" style="margin-top:8px">bells</div><select id="mn">'+[4,5,6,7,8].map(n=>'<option>'+n+'</option>').join('')+'</select>'+
   '<div class="lab" style="margin-top:8px">place notation</div><input type="text" id="mpn" style="width:100%">'+
   '<div class="row" style="margin-top:8px"><div><div class="lab">bob</div><input type="text" id="mbob" style="width:90px"></div><div><div class="lab">single</div><input type="text" id="msing" style="width:90px"></div></div>'+
   '<div class="row" style="margin-top:10px"><button class="b alt" id="mring">▶ Ring plain course</button></div>'+
   '<h3>Follow bells</h3><div id="mbells" class="row"></div>'+
   '<div style="margin-top:10px"><button class="b ghost" id="msearch">Search for a true extent</button></div><div class="msg" id="msres"></div></div>'+
   '<div><div class="card" id="minfo"></div><div class="card"><div class="row"><div class="wrap" id="mline" style="max-height:620px;max-width:100%"></div><div id="mrows" class="rows" style="flex:1;min-width:200px;max-height:620px"></div></div></div></div></div>';
  const mp=$('#mp');mp.value=mv.key;
  function load(k){const d=METHODS[k];mv.key=k;mv.pn=d.pn;mv.n=d.n;mv.bob=d.bob||'';mv.single=d.single||'';mv.bells=[1,Math.min(2,d.n)];setFields();upd();}
  function setFields(){$('#mn').value=mv.n;$('#mpn').value=mv.pn;$('#mbob').value=mv.bob;$('#msing').value=mv.single;
    const bs=$('#mbells');bs.innerHTML='';for(let b=1;b<=mv.n;b++){const x=document.createElement('button');x.className='b ghost'+(mv.bells.includes(b)?' on':'');x.textContent=b;x.style.padding='4px 10px';x.onclick=()=>{const i=mv.bells.indexOf(b);if(i>=0)mv.bells.splice(i,1);else mv.bells.push(b);x.classList.toggle('on');upd(true);};bs.appendChild(x);}}
  mp.onchange=()=>{if(mp.value)load(mp.value);};
  function readFields(){mv.n=+$('#mn').value;mv.pn=$('#mpn').value;mv.bob=$('#mbob').value;mv.single=$('#msing').value;}
  ['mn','mpn','mbob','msing'].forEach(id=>$('#'+id).oninput=()=>{readFields();mp.value='';if(id==='mn'){mv.bells=mv.bells.filter(b=>b<=mv.n);if(!mv.bells.length)mv.bells=[1];setFields();}upd();});
  let cur=null;
  function upd(noinfo){
    const info=$('#minfo');let m;
    try{m=P.makeMethod({n:mv.n,pn:mv.pn,bob:mv.bob||null,single:mv.single||null});}catch(e){info.innerHTML='<span class="no">Can\'t read that place notation.</span>';return;}
    cur=m;
    if(!m.lead.length){info.innerHTML='<span class="no">Empty notation.</span>';return;}
    const bad=m.lead.findIndex(c=>!P.validChange(c,mv.n));
    if(bad>=0){info.innerHTML='<h2>Not a legal change</h2><div class="msg no">Change '+(bad+1)+' (<span class="mono">'+(m.lead[bad].join('')||'x')+'</span>) would leave a bell with no partner to swap with: between the places made, an even number of bells must remain.</div>';$('#mline').innerHTML='';$('#mrows').innerHTML='';return;}
    const pc=P.plainCourse(m);const t=P.truth(pc.rows);const lh=P.leadHeads(m,pc.calls.map(()=>'p'));
    const li=P.leadInfo(m);const hunts=li.filter(x=>x.hunt).map(x=>x.bell);
    const cyc=cycleType(m);
    info.innerHTML='<h2>'+(mp.value?METHODS[mp.value].name:'Custom method')+'</h2><div class="status">'+
     '<div><div class="big">'+m.leadLen+'</div><div class="lab">changes per lead</div></div>'+
     '<div><div class="big">'+pc.calls.length+'</div><div class="lab">leads in plain course</div></div>'+
     '<div><div class="big">'+(pc.rows.length-1)+'</div><div class="lab">changes in plain course</div></div>'+
     '<div><div class="big '+(t.isTrue&&t.cameRound?'good':'bad')+'">'+(t.cameRound?(t.isTrue?'true':'false ('+t.falseIdx.length+' repeats)'):'doesn\'t come round')+'</div><div class="lab">plain course</div></div>'+
     '<div><div class="big">'+(hunts.length?hunts.join(','):'none')+'</div><div class="lab">hunt bells</div></div></div>'+
     '<div class="msg">Lead heads: <span class="mono">'+lh.slice(0,12).map(P.rowStr).join(' ')+(lh.length>12?' …':'')+'</span>. The lead-head permutation has order '+pc.calls.length+' (that many plain leads before rounds returns). A full extent of '+P.FACT[mv.n]+' rows needs '+(P.FACT[mv.n]/m.leadLen).toFixed(P.FACT[mv.n]%m.leadLen?2:0)+' leads'+(P.FACT[mv.n]%m.leadLen?' (not a whole number: this method can\'t ring a plain extent)':'')+'.</div>';
    // line svg: one lead (+ first row of next)
    const leadRows=P.ring(m,['p']).rows;
    $('#mline').innerHTML=lineSVG(leadRows,mv.n,mv.bells,{lead:m.leadLen});
    // rows: plain course up to 3 leads?
    const show=P.ring(m,pc.calls.slice(0,Math.min(pc.calls.length,12)));
    renderRows($('#mrows'),show.rows,mv.n,m.leadLen,new Set(P.truth(show.rows).falseIdx),mv.bells.filter(b=>b>1),null,m);
    $('#mring').onclick=()=>{const b=$('#mring');if(player){stopPlayer();b.textContent='▶ Ring plain course';return;}b.textContent='■ Stop';playRows(show.rows,mv.n,.2,i=>markNow($('#mrows'),i),()=>b.textContent='▶ Ring plain course');};
    $('#msearch').onclick=()=>{
      const out=$('#msres');out.textContent='Searching (up to 6 s)…';
      setTimeout(()=>{const allow='p'+(m.bobEnd?'b':'')+(m.singleEnd?'s':'');
        if(P.FACT[m.n]%m.leadLen){out.textContent='The lead length '+m.leadLen+' doesn\'t divide '+P.FACT[m.n]+'; no whole-lead extent exists.';return;}
        const r=P.search(m,{allow,timeMs:6000});
        out.innerHTML=r.calls?'<b class="ok">Found a true extent:</b> <span class="mono" style="word-break:break-all">'+r.calls.map(c=>c==='p'?'-':c==='b'?'B':'S').join('')+'</span> ('+r.calls.filter(c=>c!=='p').length+' calls). Calls: B/S at lead ends, - = plain.':(r.timeout?'Gave up after 6 s — not proof it\'s impossible.':'No true extent exists with these calls (search complete after '+r.nodes+' nodes).');},30);};
  }
  function cycleType(m){return null;}
  if(!mv.pn)load('pbm');else{setFields();upd();}
}

// ---------- learn ----------
function viewLearn(){
  main.innerHTML='<div class="card learn"><h2>What is change ringing?</h2>'+
  '<p>A tower holds a ring of bells, each tuned to a note of a major scale and each swung by a rope. A bell can be rung only once per swing, and its swing can be sped up or slowed a little but not stopped, so a ringer can move their bell by <b>at most one place per row</b>. The ringers can\'t play a tune. Instead they ring every possible order of the bells — permutations — without repeating one.</p>'+
  '<p>They start in <b>rounds</b> (1 2 3 4 5 6, treble to tenor), and each new <b>row</b> is the previous one with some swaps of neighbouring bells. With <i>n</i> bells there are <i>n</i>! possible rows: 120 on five bells, 720 on six, 5040 on seven. A performance that rings all of them exactly once and then returns to rounds is an <b>extent</b> (on seven or more bells a "peal" is at least 5000 changes). Ringing a row twice is <b>false</b>.</p>'+
  '<h2 style="margin-top:20px">Place notation</h2>'+
  '<p>A change is written as the places that <i>stay put</i>; everyone else swaps with a neighbour. On six bells <code>x</code> means all three pairs swap (21 43 65), <code>16</code> means places 1 and 6 stay and 2↔3, 4↔5 swap, <code>14</code> means 1 and 4 stay, then 2↔3 and 5↔6. A method is a sequence of changes. Commas mean "play this forwards, then backwards" since a mirror image tends to be a good one: <code>x16x16x16,12</code> is Plain Bob Minor.</p>'+
  '<h2 style="margin-top:20px">Hunting, the blue line, and leads</h2>'+
  '<p>The simplest pattern is <b>plain hunting</b>: swap all, swap all-but-the-ends, repeat. Every bell zig-zags from the front to the back and back again, and after 2<i>n</i> changes you\'re back at rounds. Plain hunting uses only <i>2n</i> rows, a tiny sliver of <i>n</i>!. To get all the rest the method keeps the treble hunting, and makes the other bells <b>dodge</b> or <b>make places</b> at the lead ends. A bell\'s path through the rows, drawn as a line, is called its <b>blue line</b>. A ringer learns just that line, and the method follows because everybody else learns theirs.</p>'+
  '<h2 style="margin-top:20px">Bobs and singles</h2>'+
  '<p>Ring only plain leads and you go round a small cycle of lead heads — 24 rows on four bells with Plain Bob, 60 on six, then back to rounds having rung only a fraction of what exists. The group of lead heads is too small. To escape the conductor <b>calls</b> a <b>bob</b> or a <b>single</b>: the last change of the lead is replaced by a different one, which shifts the lead head into a different cycle. A bob changes <code>12</code> to <code>14</code> (the bell in 2nd place makes 4th place instead, and the bells behind it shift); a single changes it to <code>1234</code>. A bob is a 3-cycle of working bells; a single is a transposition. Bobs alone give only even permutations, so the whole of S<sub>n</sub> needs singles for some methods — that\'s why Plain Bob Minor needs them but Plain Bob Doubles doesn\'t (a 3-cycle in A<sub>4</sub> on the working bells is enough there, as all you need is generate the group in the bells that are not the treble — the arithmetic is a classic exercise).</p>'+
  '<p>A <b>touch</b> is any true piece shorter than an extent that comes back to rounds. Finding a true extent is a search problem: each lead has two or three choices, and the extent has to avoid rows already rung. <b>Conduct</b> asks you to find them. Bells, bobs and stars: fewer calls is better.</p>'+
  '<h2 style="margin-top:20px">In this page</h2>'+
  '<p><b>Conduct</b> — fill in the calls and see falseness appear live. <b>Ring a bell</b> — you are one bell: use ↑ ↓ → to follow the method. <b>Methods</b> — type any place notation, see its blue lines and whether the plain course is true, or search for an extent.</p>'+
  '<p style="color:var(--soft);font-size:13px">Sound: each bell has a strike note plus a hum, tierce, quint and nominal; the handstroke gap is the extra beat after every second row that keeps the rhythm of a real tower.</p></div>';
}
window.__peal={P,METHODS,getM,go,get comp(){return comp},set comp(v){comp=v;refresh();},LEVELS};
go('conduct');
})();
