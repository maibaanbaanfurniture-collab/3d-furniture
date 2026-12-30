// Sides of a room without a wall: a railing in steel, glass or wood, or nothing at all. Drawn by the same hand as the furniture
// (Maker in craft.js), at their real size. Below: the part of the room form where every side is chosen.
const railInset=.045
let railGlass=null;const clearGlass=()=>railGlass??=(()=>{let m=new T.MeshStandardMaterial({color:'#d3e6ea',transparent:true,opacity:.13,roughness:.06,metalness:0,side:T.DoubleSide,depthWrite:false,...(shine()?{envMap:shine(),envMapIntensity:.55}:{})});m.userData.glass=true;return m})()
function railParts(kind,len,open0,open1){ // along x from 0 to len, on the floor, middle of the railing at z=0. open0/1: free end, a post stands there
 let m=new Maker('#9a6a42'),dark='#2b2a29',a=.03,b=len-.03,n=Math.max(1,Math.round((b-a)/(kind==='glass'?1.1:kind==='wood'?1.5:1.6))),posts=Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),H=railHigh
 if(kind==='rail'){for(let x of posts)m.bar('',[[x,H/2,0,.038,H,.038,.002]],'metal',dark);m.bar('',[[len/2,H-.012,0,len,.024,.055,.004],[len/2,.09,0,b-a,.02,.03,.002]],'metal',dark);let q=Math.max(1,Math.round((b-a)/.11));for(let i=1;i<q;i++)m.bar('',[[a+(b-a)*i/q,(.09+H-.02)/2,0,.012,H-.11,.012,.001]],'metal',dark)}
 if(kind==='glass'){m.bar('',[[len/2,.045,0,len,.09,.05,.003]],'metal',dark);m.bar('top',[[len/2,H-.018,0,len,.036,.058,.008]]);for(let i=0;i<n;i++)m.bar('',[[(posts[i]+posts[i+1])/2,(.09+H-.036)/2,0,posts[i+1]-posts[i]-.014,H-.126,.012,0]],'glass','#cfe0e2')}
 if(kind==='wood'){for(let x of posts)m.bar('top',[[x,H/2+.01,0,.075,H+.02,.075,.006]]);for(let i=0;i<n;i++){let l=posts[i]+.0375,r=posts[i+1]-.0375,c=(l+r)/2,w=r-l,q=Math.max(1,Math.round(w/.12));m.bar('top',[[c,H-.035,0,w,.05,.065,.006],[c,.11,0,w,.05,.045,.004]]);for(let j=1;j<q;j++)m.bar('top',[[l+w*j/q,(.13+H-.055)/2,0,.03,H-.19,.03,.003]])}}
 return m.done()
}
// what stands on a side without a wall, and the garden behind it for whoever is in the room
function sideRail(scene,v,q,own,real){
 let {w,kind}=q,out={},n=wallWay[w.k],flat=alongX(w.k),len=w.b-w.a
 if(kind!=='none'&&len>.12){
  let g=new T.Group();for(let {g:geo,col,tex} of railParts(kind,len)){own(geo);let m=new T.Mesh(geo,tex==='glass'?clearGlass():partMat(col,tex,0));m.castShadow=tex!=='glass';m.receiveShadow=true;m.userData.beam=true;g.add(m)}
  g.rotation.y=flat?0:-Math.PI/2;g.position.set(flat?w.a:w.p+n[0]*railInset,0,flat?w.p+n[1]*railInset:w.a);g.userData.beam=true;scene.add(g);out.group=g}
 return out
}
// what lies round a room somebody walks through: a garden and a balcony have it, and every room with an open side.
// at: where that room stands in the picture, for a room joined to the one on show
function aroundRoom(v,rooms=[]){
 let every=q=>{let s=roomShape(q);return [...s.walls,...s.open]},open=q=>openRoom(q)||every(q).some(w=>sideOf(q,w.key)!=='wall'),q=open(v)?{v}:rooms.find(r=>open(r.v));if(!q)return null
 let s=['B','L','R','F'].map(k=>every(q.v).some(w=>w.k===k&&sideOf(q.v,w.key)!=='wall')?1:0).join('');return {view:outView(q.v),W:q.v.w,D:q.v.d,open:s+(q.v.kind==='garden'?'g':''),at:q.at||null}
}
// ---- the room form: every side is a wall, a railing or open
const sideArt={wall:'<path class="f" d="M4 5h16v14H4z"/><path d="M4 5h16v14H4z"/>',rail:'<path d="M3 8h18M3 19h18M5 8v11M8.500 8v11M12 8v11M15.500 8v11M19 8v11"/>',glass:'<path class="f" d="M5 9h6v10H5zM13 9h6v10h-6z"/><path d="M3 7.500h18M5 9.500v9.500h6V9.500M13 9.500v9.500h6V9.500"/>',wood:'<path d="M3 8h18M3 17h18M4.500 6v14M19.500 6v14"/><path d="M9.500 8v9M14.500 8v9" stroke-width="2.600"/>',none:'<path d="M4 19h16" stroke-dasharray="2.500 2.500"/><path d="M4 8v2M20 8v2M4 13v2M20 13v2" opacity=".5"/>'}
let sideHot='',railPick='rail'
const sidePresets=[['ผนังครบ',()=>'wall'],['ระเบียงด้านหน้า',k=>k[0]==='F'?railPick:'wall'],['ราวรอบ ผนังหลัง',k=>k[0]==='B'?'wall':railPick],['ราวรอบทุกด้าน',()=>railPick]]
const allSides=v=>{let s=roomShape(v);return [...s.walls,...s.open].sort((a,b)=>'BRFL'.indexOf(a.k)-'BRFL'.indexOf(b.k)||a.key.localeCompare(b.key,'en',{numeric:true}))}
// only sides the room still has
const ownSides=v=>Object.fromEntries(allSides(v).map(w=>[w.key,sideOf(v,w.key)]).filter(([,k])=>k!=='wall'))
const sidesHTML=()=>'<fieldset class="sideBox"><legend>ผนังและราวระเบียง'+tipDot('side')+'</legend><div class="sidePresets" role="group" aria-label="แบบสำเร็จ">'+sidePresets.map(([n],i)=>'<button type="button" data-side-set="'+i+'">'+n+'</button>').join('')+'</div><div class="sideRows"></div><p class="sideNote" role="status" hidden></p></fieldset>'
function mountSides(){
 let box=document.querySelector('.sideBox');if(!box)return
 box.onclick=e=>{let a=e.target.closest('[data-side-set]'),b=e.target.closest('[data-kind]')
  if(a){let f=sidePresets[+a.dataset.sideSet][1];working.sides=Object.fromEntries(allSides(working).map(w=>[w.key,f(w.key)]).filter(([,k])=>k!=='wall'))}
  else if(b){let key=b.closest('[data-key]').dataset.key,k=b.dataset.kind;working.sides={...working.sides,[key]:k};if(k==='wall')delete working.sides[key];else if(k!=='none')railPick=k}
  else return;readPlan();redrawShape()}
 let hot=k=>{if(sideHot!==k){sideHot=k;redrawShape()}}
 box.onpointerover=box.onfocusin=e=>hot(e.target.closest('[data-key]')?.dataset.key||'');box.onpointerleave=box.onfocusout=()=>hot('')
 sideHot=''
}
function showSides(){
 let box=document.querySelector('.sideBox');if(!box)return;let v=working,list=allSides(v),rows=box.querySelector('.sideRows')
 let html=list.map(w=>{let now=sideOf(v,w.key);return '<div class="sideRow" data-key="'+w.key+'"><span><b>'+w.name+'</b><small>'+sideKinds.find(k=>k[0]===now)[1]+' · '+w.len.toLocaleString('th-TH',{maximumFractionDigits:2})+' ม.</small></span><div role="radiogroup" aria-label="'+w.name+'">'+sideKinds.map(([k,n])=>'<button type="button" role="radio" aria-checked="'+(k===now)+'" data-kind="'+k+'" aria-label="'+n+'" title="'+n+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+sideArt[k]+'</svg></button>').join('')+'</div></div>'}).join('')
 if(rows.last!==html){let f=document.activeElement?.closest?.('.sideRow')&&[document.activeElement.closest('.sideRow').dataset.key,document.activeElement.dataset.kind];rows.last=html;rows.innerHTML=html;if(f)rows.querySelector('[data-key="'+f[0]+'"] [data-kind="'+f[1]+'"]')?.focus({preventScroll:true})}
 box.querySelectorAll('[data-side-set]').forEach(b=>{let f=sidePresets[+b.dataset.sideSet][1],on=list.every(w=>{let a=sideOf(v,w.key),z=f(w.key);return a===z||a!=='wall'&&a!=='none'&&z!=='wall'});b.setAttribute('aria-pressed',on)})
 // what hangs on a side that has no wall now
 let plan=v.id&&plans.find(p=>p.id===v.id),off=plan?Object.values(readLayout(layoutKey({...plan,set:v.set}))).filter(r=>r?.added&&!r.removed&&r.v&&products[r.v.id]&&asleep(v,r)).length:0,note=box.querySelector('.sideNote')
 note.hidden=!off;note.textContent=off?'ประตู หน้าต่าง หรือของติดผนัง '+off+' ชิ้นบนด้านนี้จะถูกพักไว้ และกลับมาเมื่อเลือกเป็นผนังอีกครั้ง':''
}
// the sides on the small plan: a thick line is a wall, a beaded one a railing, a dotted one open
const sideMark=(v,w,d)=>{let k=sideOf(v,w.key);return '<path class="'+(k==='wall'?'wl':k==='none'?'wn':'wr')+(w.key===sideHot?' hot':'')+'" d="'+d+'"/>'}
