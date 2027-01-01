// What a piece costs, worked out from the boards it is really made of. Three things meet here:
//  - the take-off (takeOff): boards by thickness, sticks, surfaces, edges, fittings, measured on the 3D model itself. It knows no price
//    and no material, so one take-off serves every wood and every colour of the same shape
//  - the price book: every rate and every norm, kept in the database and edited by the shop (#prices, books.js). None of its numbers are here
//  - the sum (costLines): lines as in the shop's own formula. The browser of a customer only gets rates with the margin in them
// ---- the take-off
const takeSkip=m=>!m.isMesh||m.userData.beam||m.isSkinnedMesh||!m.geometry?.attributes.position
const takeTex=t=>/^(metal)$/.test(t)?'metal':t==='ceramic'?'basin':/^(fabric|knit|leather)$/.test(t)?'cloth':t==='stone'?'stone':t==='cane'?'cane':t==='mirror'?'mirror':/^glass/.test(t)?'glass':'board'
// volume, surface and outer size of some triangles, in metres
function takeSolid(g,I,M){
 let P=g.attributes.position,n=I?I.length:P.count,e=M.elements,b=[1e9,-1e9,1e9,-1e9,1e9,-1e9],V=0,S=0,p=new Float64Array(9),A=[0,0,0]
 for(let i=0;i<n;i+=3){for(let k=0;k<3;k++){let j=I?I[i+k]:i+k,x=P.getX(j),y=P.getY(j),z=P.getZ(j),X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];p[k*3]=X;p[k*3+1]=Y;p[k*3+2]=Z;if(X<b[0])b[0]=X;if(X>b[1])b[1]=X;if(Y<b[2])b[2]=Y;if(Y>b[3])b[3]=Y;if(Z<b[4])b[4]=Z;if(Z>b[5])b[5]=Z}
  let ax=p[3]-p[0],ay=p[4]-p[1],az=p[5]-p[2],bx=p[6]-p[0],by=p[7]-p[1],bz=p[8]-p[2],cx=ay*bz-az*by,cy=az*bx-ax*bz,cz=ax*by-ay*bx;S+=Math.hypot(cx,cy,cz)/2;A[0]+=cx/2;A[1]+=cy/2;A[2]+=cz/2;V+=(p[0]*cx+p[1]*cy+p[2]*cz)/6}
 return {V:Math.abs(V),S,open:Math.hypot(...A)>S*.02,b,s:[b[1]-b[0],b[3]-b[2],b[5]-b[4]]}
}
// the true size of a part that stands at an angle: measured along its largest face, the largest face square to that one, and across both
function takeTilt(g,I,M){
 let P=g.attributes.position,n=I?I.length:P.count,e=M.elements,pts=new Float64Array(n*3),bins=new Map(),v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
 for(let i=0;i<n;i++){let j=I?I[i]:i;v.fromBufferAttribute(P,j).applyMatrix4(M);pts[i*3]=v.x;pts[i*3+1]=v.y;pts[i*3+2]=v.z}
 for(let i=0;i<n*3;i+=9){a.set(pts[i+3]-pts[i],pts[i+4]-pts[i+1],pts[i+5]-pts[i+2]);b.set(pts[i+6]-pts[i],pts[i+7]-pts[i+1],pts[i+8]-pts[i+2]);a.cross(b);let l=a.length();if(l<1e-10)continue;a.divideScalar(l);if(a.x<-.01||Math.abs(a.x)<=.01&&(a.y<-.01||Math.abs(a.y)<=.01&&a.z<0))a.negate();let k=Math.round(a.x*12)+','+Math.round(a.y*12)+','+Math.round(a.z*12),q=bins.get(k);if(q){q[0]+=l;q[1].addScaledVector(a,l)}else bins.set(k,[l,a.clone().multiplyScalar(l)])}
 let list=[...bins.values()].sort((p,q)=>q[0]-p[0]);if(!list.length)return null;let x=list[0][1].normalize(),y=null;for(let q of list.slice(1)){let d=q[1].clone().normalize();if(Math.abs(d.dot(x))<.12){y=d.addScaledVector(x,-d.dot(x)).normalize();break}}if(!y)return null
 let z=x.clone().cross(y),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n*3;i+=3){v.set(pts[i],pts[i+1],pts[i+2]);[x,y,z].forEach((d,k)=>{let q=v.dot(d);if(q<lo[k])lo[k]=q;if(q>hi[k])hi[k]=q})}
 return hi.map((q,k)=>q-lo[k])
}
// one wooden part: how thick, how long and wide it is cut, and whether it is a board or a stick. What is drawn as a thick block is in
// truth a frame of boards around nothing: a plinth
function takeCut(q,tilt){
 let [t,w,l]=[...q.s].sort((a,b)=>a-b),full=q.V/Math.max(1e-9,t*w*l),bent=false,slim=false
 if(full<.9&&q.V>1e-7&&q.S>0){
  let s=tilt();if(s){s.sort((a,b)=>a-b);let f=q.V/Math.max(1e-9,s[0]*s[1]*s[2]);if(f>full*1.04&&f<1.05){[t,w,l]=s;full=f;bent=true}}
  // turned or curved: its size comes from volume and surface instead of from the box around it
  if(full<.55||full<.82&&2*q.V/q.S<t*.7){let L=Math.hypot(...q.s),A=q.V/L,P=q.S/L;bent=true;if(12.566*A/(P*P)>.6&&L*L>A*9){l=L;t=w=Math.min(w,Math.sqrt(A)*1.12);slim=true}else{t=Math.min(t,2*q.V/q.S*1.06);let F=q.V/t/.92;l=Math.min(l,Math.max(Math.hypot(q.s[0],q.s[1]),Math.hypot(q.s[1],q.s[2]),Math.hypot(q.s[0],q.s[2])));w=F/l}}}
 let hollow=t>.058&&w>.19;return {t,w,l,stick:!hollow&&(slim||t>.026&&w<.115&&l>w*2.2||t>.058&&w<.19),hollow,bent}
}
// hours at the router for fronts with a cut pattern: about three square metres in an hour. Only the large range is made that way
const takeCarved=/^(bead|arch|pill|disc|step|diamond|sun|check|wave|ripple|border|cut|slots|cross|panel2|panel3|half|weave|chevron|diag|flute|groove|raised|rib|scale|brick|shore|quilt|band|dune)$/
function takeCarve(v,doors){
 let p=products[v.id],k=p.make?.front||p.st?.face;if(p.id<newFrom||!takeCarved.test(k||''))return 0
 let S=p.st?.face?v.w*v.h/1e4*(isDecor(v)?1:2):[...doors].reduce((s,[n,d])=>s+(n.startsWith('door')||!drawerFace2[k]?Math.max(0,d[1]-d[0])*Math.max(0,d[3]-d[2]):0),0);return S*.35
}
function takeOff(v,cuts){
 flushOff=true;let body;try{body=furniture(isWindow(v)?{...v,open:0}:showcase(v),true)}finally{flushOff=false}let rows=new Map(),Q={r:[],x:{},n:{part:0,door:[],drawer:0,hand:0,leaf:0,lamp:0},b:[v.w,v.d,v.h]};body.updateMatrixWorld(true)
 let shown=m=>{for(;m;m=m.parent)if(!m.visible)return false;return true},fx=m=>{for(;m;m=m.parent)if(typeof m.userData.fx==='number')return true;return false},head=m=>{for(;m;m=m.parent)if(m.userData.head)return true;return false},add=(k,n)=>Q.x[k]=(Q.x[k]||0)+n,doors=new Map()
 body.traverse(m=>{
  if(takeSkip(m)||!shown(m)||fx(m))return;let u=m.userData,part=u.part||'',g=m.geometry;if(exampleOnly(part)||part==='soft:mattress')return
  if(u.view){if(!u.scenery)add('glass',takeSolid(g,g.index?.array,m.matrixWorld).S);return}
  let tex=u.tex||'wood',kind=u.tex==='glow'?'glow':takeTex(tex),look=u.look||(head(m)?'head':'frame'),leaf=leafKeyOf(part),l=g.index?asmLoose.get(g):null;if(!l&&g.index)asmLoose.set(g,l=loose([{g,part:'',tex:'wood'}]))
  let rowsOf=null;if(l?.length>1){rowsOf=new Map(l.map(e=>[e.root,[]]));let of=l[0].of,I=g.index.array;for(let i=0;i<I.length;i+=3)rowsOf.get(of[I[i]])?.push(I[i],I[i+1],I[i+2])}
  for(let I of rowsOf?rowsOf.values():[g.index?.array||null]){
   let q=takeSolid(g,I,m.matrixWorld),big=Math.max(...q.s);if(!(big>0))continue
   if(kind==='glow'){Q.n.lamp++;continue}
   if(/^pull/.test(part)||look==='handle'){continue}
   if(kind==='metal'){if(big>.12)add(q.s.slice().sort((a,b)=>a-b)[1]<.017?'rod':'metal',big);else add('bit',1);continue}
   if(kind==='basin'){if(products[v.id].room!==11)add(big>.25?'basin':'bit',1);continue} // no taps on toys: those are balls
   if(kind==='cloth'){if(big>.10)q.open?add('sheet',q.S):2*q.V/q.S<.007?add('sheet',q.S/2):add('cloth',q.S);continue} // a hanging cloth, or a cushion
   if(kind!=='board'){add(kind,Math.max(q.S/2*.96,q.s.slice().sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a*b)*.8));continue}
   if(big<.045||tex==='plain'&&look==='frame'&&/^(กระบะต้นไม้|เครื่องเล่น)$/.test(products[v.id].kind))continue // soil, sand
   let c=takeCut(q,()=>takeTilt(g,I,m.matrixWorld));if(c.t<.0026){if(c.w*c.l>.004)add(/กระจก/.test(products[v.id].kind)?'mirror':'print',c.w*c.l);continue}
   if(/^กรอบรูป/.test(products[v.id].kind)&&!c.bent&&c.w>c.t*6&&c.w*c.l>.02)c.t=.006,look='inner' // behind the picture is a thin back, however thick it is drawn
   if(c.hollow)c={...c,t:.018,w:c.t,l:2*(c.w+c.l)};let t=Math.max(1,Math.round(c.t*1000)),key=look+'|'+(c.stick?'s':'b')+'|'+t,o=rows.get(key);if(!o)rows.set(key,o=[look,c.stick?1:0,t,0,0,0,0,0]);o[3]+=c.w*c.l;o[4]+=c.t*c.w*c.l;o[5]+=2*(c.w+c.l);o[6]+=q.S;o[7]++;Q.n.part++
   if(leaf){let d=doors.get(leaf)||doors.set(leaf,[1e9,-1e9,1e9,-1e9]).get(leaf);d[0]=Math.min(d[0],q.b[2]);d[1]=Math.max(d[1],q.b[3]);d[2]=Math.min(d[2],q.b[0]);d[3]=Math.max(d[3],q.b[1])}
   if(cuts)cuts.push({name:woodName?.(v,q.b)||'ชิ้นไม้',look,leaf,tex,...c,box:q.b,S:q.S})}
 })
 for(let m of nameMovers(body.userData.movers||[])){if(m.fx!=null)continue;if(m.type==='drawer')Q.n.drawer++;else if(m.type==='door'){let d=doors.get(m.key);Q.n.door.push(d?Math.round((d[1]-d[0])*100):60)}}
 let hands=new Set();body.traverse(m=>{let k=/^pull:(\d+)$/.exec(m.userData.part||'')?.[1];if(k!=null&&shown(m)&&!fx(m))hands.add(k)});Q.n.hand=hands.size
 {let h=takeCarve(v,doors);if(h)Q.x.carve=h}
 // leaves that open, not the blades of a blind
 if(isWindow(v)){let b=new T.Box3();Q.n.leaf=Math.max(1,hubsOf(body).filter(g=>g.userData.fx==null&&(b.setFromObject(g),b.max.y-b.min.y>v.h/100*.45&&b.max.x-b.min.x>.12)).length)}
 let r=(n,k)=>+n.toFixed(k);Q.r=[...rows.values()].map(o=>[o[0],o[1],o[2],r(o[3],4),r(o[4]*1000,3),r(o[5],2),r(o[6],3),o[7]]);for(let k in Q.x)Q.x[k]=r(Q.x[k],3);return Q
}
// ---- which take-off belongs to an item: what does not change the boards (wood, colours, functions, patterns of the fronts) is left out
const takeFields=['w','d','h','opt','sl','mk','sg','lf','sw','pc','cp','head','box','cad'],takeMem=new Map(),takeCome=new Set(),takeOwn='tfw.takes.1'
let takes=null,takeKept=null
function takeKey(v){
 let p=products[v.id],k={};for(let f of takeFields)if(v[f]!=null&&JSON.stringify(v[f])!==JSON.stringify(p[f]??(f==='opt'?0:undefined)))k[f]=v[f];return v.id+(Object.keys(k).length?JSON.stringify(k):'')
}
// from the file for designs as they are, from the model itself for everything that was changed. Until the model is here the closest one
// is stretched to size, and the price is told again when it has come
function takeOf(v){
 let k=takeKey(v),q=takeMem.get(k);if(q)return q
 if(k===String(v.id)&&takes?.[k])q=takes[k]
 else{
  if(!takeKept)try{takeKept=JSON.parse(localStorage.getItem(takeOwn))||{};if(takeKept.v!==modelsV)takeKept={v:modelsV}}catch{takeKept={v:modelsV}}
  if(takeKept[k])q=takeKept[k]
  else if(renderer&&here(v)){
   try{q=takeOff({...v,fr:undefined,add:[],qty:1})}catch(e){console.warn('take-off',v.id,e)}
   if(q&&k!==String(v.id)){takeKept[k]=q;clearTimeout(takeOf.save);takeOf.save=setTimeout(()=>{let l=Object.keys(takeKept).filter(x=>x!=='v');for(let x of l.slice(0,Math.max(0,l.length-90)))delete takeKept[x];try{localStorage.setItem(takeOwn,JSON.stringify(takeKept))}catch{}},900)}
  }
 }
 if(q){if(takeMem.size>7000)takeMem.delete(takeMem.keys().next().value);takeMem.set(k,q);return q}
 if(renderer&&!takeCome.has(k)){takeCome.add(k);bring(v).then(()=>repriced(),()=>takeCome.delete(k))}
 return takeGuess(v)
}
const takeSure=v=>!takeOf(v).guess
function takeGuess(v){
 let p=products[v.id],q=takes?.[v.id];if(!q)return null;let S=((v.w*v.h*v.d)/(p.w*p.h*p.d))**(2/3),x={};for(let k in q.x)x[k]=q.x[k]*(/^(basin|bit)$/.test(k)?1:k==='metal'||k==='rod'?Math.sqrt(S):S)
 return {...q,guess:true,b:[v.w,v.d,v.h],x,r:q.r.map(([l,s,t,a,V,e,f,n])=>[l,s,t,a*S,V*S,e*Math.sqrt(S),f*S,n])}
}
// ---- the price book. rows: {k key, v value}. The page for the shop (books.js) shows the names, units and sources that come with it
let priceBook=null
const ratesOf=b=>({id:b.id??b.v??0,at:b.at,full:b.rows.some(r=>r.n),raw:b,rows:new Map(b.rows.map(r=>[r.k,r.v])),sets:{},cheap:new Map()})
function setBook(b,keep=true){
 if(!b?.rows?.length)return false;priceBook=ratesOf(b);priceIn.clear();costMem.clear()
 if(keep&&!priceBook.full)try{localStorage.setItem('tfw.rates',JSON.stringify(b))}catch{}return true
}
const rate=k=>{let v=priceBook?.rows.get(k);return typeof v==='number'?v:NaN},rateHas=k=>typeof priceBook?.rows.get(k)==='number'
// both are asked for once at the start; the page does not wait longer than a moment for them
async function loadPrices(){
 let get=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null)
 try{setBook(JSON.parse(localStorage.getItem('tfw.rates')),false)}catch{}
 let [t,b]=await Promise.all([takes?null:get('takes.json'+takesV),get('book.json')]);if(t){takes=t;takesMore()}if(b)setBook(typeof bookMine==='function'&&bookDemo()?bookMine(b):b);repriced()
}
const takesV='?v=130'
// the large range (range2.js) comes in a file of its own, after everything the first page needs
function takesMore(){let go=()=>fetch('takes2.json'+takesV,{priority:'low'}).then(r=>r.ok?r.json():null).then(t=>{if(t){Object.assign(takes,t);repriced()}}).catch(()=>{takesMore.asked=0});if(takesMore.asked)return;takesMore.asked=1;page==='home'||!page?setTimeout(go,1500):go()}
// what is on the screen learns the new price
function repriced(){
 clearTimeout(repriced.wait);repriced.wait=setTimeout(()=>{priceIn.clear();try{if(page==='design'&&$('price')&&o)refreshPrices();else if(page==='design'&&$('grid')&&market.list)filter(Math.max(24,market.n));if(page==='order'){orderItems();orderBill()}if($('decorDock'))studio?.redraw?.();if(page==='home')retitle()}catch(e){console.warn('reprice',e)}},60)
}
// ---- the boards the shop can buy
const timberKeys=['oak','rubber','pine','rubber','hmr','pine','teak'],sheetArea=k=>k==='wood.teak'?rate('sheet.teak.w')*rate('sheet.teak.h')/1e4:rate('sheet.w')*rate('sheet.h')/1e4
const sheetSize=k=>k==='wood.teak'?[rate('sheet.teak.w'),rate('sheet.teak.h')]:[rate('sheet.w'),rate('sheet.h')]
const boardsOf=k=>priceBook.sets[k]??=[...priceBook.rows].filter(([q,v])=>q.startsWith(k+'.')&&typeof v==='number').map(([q,v])=>[+q.slice(k.length+1),v]).filter(q=>q[0]>0).sort((a,b)=>a[0]-b[0])
// the board a part is cut from: the cheapest that is thick enough, glued up from several when nothing is. A millimetre is lost in sanding
function boardFor(k,t){
 let id=k+t,b=priceBook.cheap.get(id);if(b)return b;for(let [T,p] of boardsOf(k)){let n=t>T+1?Math.ceil((t-1)/T):1;if(!b||p*n<b.p*b.n)b={T,p,n}}priceBook.cheap.set(id,b??={T:NaN,p:NaN,n:1});return b
}
// legs and rails are ripped from the thickest usual board: price for a cubic metre of it
function stickFor(k){let id=k+'~',b=priceBook.cheap.get(id);if(b)return b;for(let [T,p] of boardsOf(k))if(T>=15&&(!b||p/T<b.p/b.T))b={T,p};priceBook.cheap.set(id,b??={T:NaN,p:NaN});return b}
const rawSkin={surface:0,finish:0,color:'#ffffff'}
// how the surface of a part is made: which rate, or which covering
function skinOf(v,look){
 let l=lookFor(v,look)||(upholstered(v)?rawSkin:v),f=l.finish||0
 if(l.surface===5)return {none:true};if(l.surface===2||l.surface===3)return {film:l.surface===3?'mel':/^ลาย/.test(ppFor(l)?.category||'')?'hpl.wood':'hpl.plain'}
 // clear on timber in its own colour; any other tone of the catalogue is a stain
 return {fin:l.surface===0?f===2?'fin.lacquer':realWood(l)===undefined&&!(upholstered(v)&&!v.tint?.[look])?'fin.stain':'fin.clear':l.surface===4?'fin.stain':isStain(l)?'fin.lacquer':f===2?'fin.gloss':'fin.solid'}
}
const finShare=(look,t)=>look==='inner'?t<=10?rate('n.back'):rate('n.inner'):/^tray/.test(look)?rate('n.tray'):1
// has the drawing been changed so that the machine needs a new file? A new size alone does not
const ownDrawing=v=>['mk','sg','lf','sw','pc','cp','cad','sl'].some(f=>v[f]!=null&&JSON.stringify(v[f])!==JSON.stringify(products[v.id][f]))
// ---- the sum, line by line. sheets: {key:number} real boards from the cutting plan, instead of the share for waste (never both). The time
// at the machine and the bench stays that of the work itself, however many boards had to be opened
function priceLines(v,{sheets=null,cad=true,take=takeOf(v)}={}){
 if(!priceBook||!take)return null;let waste=rate('n.waste'),wood=new Map(),fins=new Map(),film=new Map(),edge=0,side=0,glued=0,cut=0,sticks=0,out=[],put=(m,k,n)=>m.set(k,(m.get(k)||0)+n),tk=timberKeys[v.mat||0]
 let line=(g,k,q,r=rate(k),note='')=>{if(q>1e-9)out.push({g,k,q,r,v:q*r,note})}
 for(let [look,stick,t,a,V,e,s] of take.r){
  let S=skinOf(v,look),share=finShare(look,t),set=S.film==='mel'?'mel.hmr':'wood.'+tk,A=sheetArea(set)
  if(stick){if(tk==='teak'&&!S.film)sticks+=V/1000*(1+waste);else{let b=stickFor(set);put(wood,set+'.'+b.T,V/1000/(b.T/1000));glued+=V/b.T}}
  else{let b=boardFor(set,t);put(wood,set+'.'+b.T,a*b.n);glued+=a*b.n}
  if(S.fin)put(fins,S.fin,s*share);else if(S.film==='mel')edge+=stick?s/2/(t/1000):e;else if(S.film){let m=stick?s:a*(share<1?1:2);put(film,S.film,m);side+=m;if(!stick)edge+=e}
 }
 let N=0,used={};for(let [k,a] of wood){let set=k.slice(0,k.lastIndexOf('.')),e=a*(1+waste)/sheetArea(set),n=sheets?.[k]??e;used[k]=n;N+=e;line('wood',k,n)}
 if(sticks){line('wood','stick.teak',sticks/.0283168);N+=sticks/.02/2.94}
 for(let [k,a] of film)line('skin',k,a*(1+waste)/sheetArea('hpl'));line('skin','hpl.work',side);line('skin','edge.band',edge);line('skin','edge.work',edge)
 let paint=0;for(let [k,a] of fins){paint+=a;line('fin',k,a)}
 let n=take.n,leaves=n.door.length+n.drawer,one=Math.min(1,N),more=Math.max(0,N-1),parts=Math.min(n.part,rate('n.hand.partmax'))
 if(n.part){line('make','cnc.cut',one*rate('n.cnc.first')+more*rate('n.cnc.next'))}
 if(take.x.carve)line('make','cnc.carve',take.x.carve)
 if(cad&&ownDrawing(v))line('make','cnc.cad',1/Math.max(1,v.qty||1))
 line('make','work.hand',rate('n.hand.base')+one*rate('n.hand.first')+more*rate('n.hand.next')+parts*rate('n.hand.part')+leaves*rate('n.hand.leaf'))
 line('bits','glue.pva',glued*rate('n.glue'));line('bits','glue.hpl',side*rate('n.hplglue'));line('bits','bit.screw',parts*rate('n.screw'));line('bits','bit.dowel',parts*rate('n.dowel'));line('bits','bit.sand',paint*rate('n.sand'))
 line('bits','bit.hinge',n.door.reduce((s,h)=>s+(h<=rate('n.hinge.2')?2:h<=rate('n.hinge.3')?3:4),0));line('bits','bit.slide',n.drawer);line('bits','bit.handle',n.hand)
 for(let k of ['cloth','sheet','glass','mirror','cane','stone','metal','rod','basin','bit','print'])line('etc','etc.'+k,take.x[k]||0);line('etc','etc.lamp',n.lamp);line('etc','etc.leaf',n.leaf)
 let m3=take.b[0]*take.b[1]*take.b[2]/1e6;line('make',m3<=rate('n.pack.s')?'pack.s':m3<=rate('n.pack.m')?'pack.m':'pack.l',1)
 line('sys','sys.over',1);let sub=out.reduce((s,q)=>s+q.v,0),pct=rate('sys.overpct');if(pct)out.push({g:'sys',k:'sys.overpct',q:pct,r:sub/100,v:sub*pct/100,note:''})
 let cost=sub*(1+pct/100),step=rate('sys.round')||1,raw=cost*rate('sys.profit'),adds=(v.fr?frontCost(v):0)+(v.add||[]).reduce((s,a)=>s+fxPrice(a),0)
 return {lines:out,cost,raw,body:Math.max(step,Math.round(raw/step+1e-7)*step),adds,sheets:used,count:N,guess:!!take.guess}
}
// the price of one, as customers see it; not a number while the rates or a rate that is needed are missing
const costMem=new Map()
function cost(v){
 if(!priceBook)return NaN;let k=priceBook.id+'|'+takeKey(v)+'|'+[v.mat||0,v.finish||0,v.surface,v.color,v.panel||'',v.qty>1&&ownDrawing(v)?v.qty:1].join()+(v.tint?JSON.stringify(v.tint):''),n=costMem.get(k)
 if(n==null){let q=priceLines({...v,fr:undefined,add:undefined});n=q?q.body:NaN;if(q&&!q.guess){if(costMem.size>1500)costMem.clear();costMem.set(k,n)}}
 return n+(v.fr?frontCost(v):0)+(v.add||[]).reduce((s,a)=>s+fxPrice(a),0)
}
