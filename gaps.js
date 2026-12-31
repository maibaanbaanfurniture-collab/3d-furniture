// While a piece is being moved: how far it is, on each side, from the thing nearest to it. Six lines, drawn over the picture.
// Lengths are metres of the room. A piece is measured by its solid columns (solid.js), so a chair under a desk is measured to the
// legs of the desk and not to the box around it.
// it, others: {k:columns, at:{x,y,z,deg}, name}; room: {walls:[{k,p,a,b,name}], blocks:[[x0,x1,z0,z1,name]], H}
const gapShort=n=>n.replace(/(ประตู|หน้าต่าง).*/,'$1').split(' ')[0].slice(0,16)
const gapBoxes=new WeakMap(),gapNames={L:'ซ้าย',R:'ขวา',F:'หน้า',B:'หลัง',U:'บน',D:'ล่าง'}
// the outside of a piece as it stands: [x0,x1,y0,y1,z0,z1]
function gapBox({k,at}){
 let q=((Math.round(at.deg)%360)+360)%360,old=gapBoxes.get(k);if(old?.q!==q){let b=k.box,a=q*Math.PI/180,c=Math.cos(a),n=Math.sin(a),o=[1e9,-1e9,1e9,-1e9],add=(x,z,m)=>{let X=x*c+z*n,Z=z*c-x*n;o[0]=Math.min(o[0],X-m);o[1]=Math.max(o[1],X+m);o[2]=Math.min(o[2],Z-m);o[3]=Math.max(o[3],Z+m)}
  if(q%90===0)for(let x of [b.min.x,b.max.x])for(let z of [b.min.z,b.max.z])add(x,z,0);else for(let e of k.cells)add(e.x,e.z,cellSize/2);gapBoxes.set(k,old={q,o})}
 let o=old.o;return [o[0]+at.x,o[1]+at.x,k.box.min.y+at.y,k.box.max.y+at.y,o[2]+at.z,o[3]+at.z]
}
// the way each side faces in the room, for a piece that is turned by deg; and one whole centimetre that way (or what is left of it)
const gapWays=deg=>{let q=(((Math.round(deg/90)%4)+4)%4)*Math.PI/2,x=Math.round(Math.sin(q)),z=Math.round(Math.cos(q));return {L:[-z,0,x],R:[z,0,-x],F:[x,0,z],B:[-x,0,-z],U:[0,1,0],D:[0,-1,0]}}
const gapStep=d=>d==null?.01:Math.min(d,(d*100-Math.ceil(d*100-.05)+1)/100)
const onPhone=()=>matchMedia('(max-width:760px)').matches
const gapOver=(a,b,i)=>Math.min(a[i*2+1],b[i*2+1])-Math.max(a[i*2],b[i*2])
// every solid column where it stands in the room
function gapCells({k,at},go){let a=at.deg*Math.PI/180,c=Math.cos(a),n=Math.sin(a);for(let e of k.cells)go(at.x+e.x*c+e.z*n,at.z-e.x*n+e.z*c,e.s,at.y)}
// the outline of a piece as seen from one side: for every strip of 2.5 cm and every step of height, how far it reaches
function gapFace(it,i,s,box){
 let j=i?0:2,from=box[j*2],rows=Math.ceil((box[j*2+1]-from)/cellSize)+2,y0=box[2],highs=Math.ceil((box[3]-y0)/cellSize)+2,far=new Float32Array(rows*highs).fill(-1e9)
 gapCells(it,(x,z,spans,y)=>{let along=(i?z:x)*s+cellSize/2,r=Math.floor(((i?x:z)-from)/cellSize+.5);if(r<0||r>=rows)return;for(let [l,h] of spans)for(let t=Math.floor((l+y-y0+.006)/cellSize);t<=Math.floor((h+y-y0-.006)/cellSize);t++)if(t>=0&&t<highs&&along>far[r*highs+t])far[r*highs+t]=along});return {rows,highs,from,y0,far}
}
function gapsOf(it,others,room){
 let A=gapBox(it),out=[],q=((Math.round(it.at.deg/90)%4)+4)%4,mid=i=>(A[i*2]+A[i*2+1])/2,list=others.map(t=>({t,b:gapBox(t)}))
 // four ways over the floor: i 0 along x, 1 along z; s towards more or towards less
 for(let [i,s] of [[0,-1],[0,1],[1,-1],[1,1]]){
  let e=i?4:0,l=i?0:4,face=s>0?A[e+1]:A[e],best=null,put=(d,name,b,at)=>{if(!best||d<best.d-.0005)best={d:Math.max(0,d),name,b,at}}
  for(let w of room.walls){if((w.k==='B'||w.k==='F')!==!!i||(s<0)!==(w.k==='B'||w.k==='L'))continue;let d=(w.p-face)*s;if(d<-.06||Math.min(w.b,A[l+1])-Math.max(w.a,A[l])<.02)continue;put(d,w.name,[w.a,w.b,0,room.H])}
  for(let [x0,x1,z0,z1,name] of room.blocks){let b=[x0,x1,0,room.H,z0,z1],d=((s>0?b[e]:b[e+1])-face)*s;if(d<-.03||gapOver(A,b,i?0:2)<.01)continue;put(d,name,[b[l],b[l+1],0,room.H])}
  let edge=null
  for(let {t,b,low} of list.map(q=>({...q,low:Math.max(0,((s>0?q.b[e]:q.b[e+1])-face)*s)})).sort((p,q)=>p.low-q.low)){
   if(best&&low>=best.d)break;if((((s>0?b[e+1]:b[e])-(s>0?A[e]:A[e+1]))*s)<0||gapOver(A,b,i?0:2)<.01||gapOver(A,b,1)<.01)continue
   edge??=gapFace(it,i,s,A);let near=1e9,at=null
   gapCells(t,(x,z,spans,y)=>{let along=(i?z:x)*s-cellSize/2,r=Math.floor(((i?x:z)-edge.from)/cellSize+.5);if(r<0||r>=edge.rows)return;for(let [lo,hi] of spans)for(let h=Math.max(0,Math.floor((lo+y-edge.y0+.006)/cellSize)),H=Math.min(edge.highs-1,Math.floor((hi+y-edge.y0-.006)/cellSize));h<=H;h++){let f=edge.far[r*edge.highs+h];if(f<-1e8)continue;let d=along-f;if(d>-.03&&d<near){near=d;at=[i?x:z,edge.y0+(h+.5)*cellSize,f*s]}}})
   if(near>1e8)continue;let flat=((s>0?b[e]:b[e+1])-face)*s,exact=flat>-.005&&Math.abs(near-flat)<.045;put(exact?flat:near,t.name,[b[l],b[l+1],b[2],b[3]],exact?null:at)}
  if(!best)continue
  // the line runs where the two face each other, low down when it can
  let y=Math.max(A[2],best.b[2])+Math.min(.04,Math.max(0,Math.min(A[3],best.b[3])-Math.max(A[2],best.b[2]))/2),a=face,m=(Math.max(A[l],best.b[0])+Math.min(A[l+1],best.b[1]))/2;if(it.hung)y=Math.max(y,Math.min(mid(1),Math.min(A[3],best.b[3])));if(best.at){m=best.at[0];y=best.at[1];a=best.at[2]}
  let p=v=>i?[m,y,v]:[v,y,m],n=[Math.sin(q*Math.PI/2),Math.cos(q*Math.PI/2)],f=Math.round((i?n[1]:n[0])*s),g=Math.round((i?-n[0]:n[1])*s);out.push({dir:f>0?'F':f<0?'B':g>0?'R':'L',d:best.d,name:best.name,a:p(a),b:p(a+best.d*s)})
 }
 // straight up and straight down
 for(let s of [1,-1]){
  let best={d:s>0?room.H-A[3]:A[2],name:s>0?'เพดาน':'พื้น',a:[mid(0),s>0?A[3]:A[2],mid(2)]}
  for(let {t,b} of list){if(gapOver(A,b,0)<.02||gapOver(A,b,2)<.02||(s>0?b[3]<A[2]:b[2]>A[3]))continue
   let sum=[0,0,0],near=1e9,y=0;gapCells(t,(x,z,spans,up)=>{let own=solidAt(it.k,it.at,x,z);if(!own)return;let mine=(s>0?own.at(-1)[1]:own[0][0])+it.at.y;for(let [l,h] of spans){let d=s>0?l+up-mine:mine-h-up;if(d<-.02)continue;if(d<near-.004){near=d;y=mine;sum=[0,0,0]}if(d<near+.004){sum[0]+=x;sum[1]+=z;sum[2]++}}})
   if(near<best.d)best={d:Math.max(0,near),name:t.name,a:[sum[0]/sum[2],y,sum[1]/sum[2]]}}
  if(best.d<.01)continue;out.push({dir:s>0?'U':'D',d:best.d,name:best.name,a:best.a,b:[best.a[0],best.a[1]+best.d*s,best.a[2]]})}
 return out
}
// draws them over the picture. px: a point of the room -> its place on the screen; free: [x0,y0,x1,y1] where a number may stand;
// shut: rectangles that must stay clear (the buttons); bare: lines only, the numbers stand in the panel below (phones)
function drawGaps(layer,list,px,free,shut,bare){
 let small=innerWidth<760,lines='',key=(bare?'-':'')+list.map(g=>g.dir).join()
 if(layer.key!==key){layer.key=key;layer.innerHTML='<svg aria-hidden="true"></svg>'+(bare?[]:list).map(g=>'<b class="gap'+g.dir+'"></b>').join('');layer.seat={}}
 let tags=[...layer.children].slice(1),f=n=>n.toFixed(1),taken=[...shut],P=list.map(g=>[px(g.a),px(g.b)])
 if(!bare)list.forEach((g,i)=>{let cm=Math.round(g.d*100),near=g.d<.005,html='<i>'+gapNames[g.dir]+'</i> '+(near?'ชิด'+(small?'':esc(gapShort(g.name))):cm<1?(g.d*100).toFixed(1)+(small?'':' ซม.'):cm+(small?'':' ซม.'))+(near||small?'':'<em>'+esc(gapShort(g.name))+'</em>');if(tags[i].last!==html){tags[i].last=html;tags[i].innerHTML=html;tags[i].size=null}tags[i].classList.toggle('touch',near);tags[i].size??=[tags[i].offsetWidth,tags[i].offsetHeight]})
 // the short ones first: they have the least room to give way
 let order=list.map((g,i)=>i).sort((p,q)=>Math.hypot(P[p][0][0]-P[p][1][0],P[p][0][1]-P[p][1][1])-Math.hypot(P[q][0][0]-P[q][1][0],P[q][0][1]-P[q][1][1]))
 for(let i of order){
  let [[x0,y0],[x1,y1]]=P[i],L=Math.hypot(x1-x0,y1-y0),ux=L>1?(x1-x0)/L:0,uy=L>1?(y1-y0)/L:1,[w,h]=bare?[0,0]:tags[i].size,past=(Math.abs(ux)*w+Math.abs(uy)*h)/2+8,side=(Math.abs(uy)*w+Math.abs(ux)*h)/2+5,best=null
  if(list[i].d>=.005){let t=5,d='M'+f(x0)+' '+f(y0)+'L'+f(x1)+' '+f(y1)+[[x0,y0],[x1,y1]].map(([x,y])=>'M'+f(x-uy*t)+' '+f(y+ux*t)+'L'+f(x+uy*t)+' '+f(y-ux*t)).join('');lines+='<path class="halo" d="'+d+'"/><path d="'+d+'"/>'}
  if(bare)continue
  ;[[.5,0],[.36,0],[.64,0],[.8,0],[.5,1],[.5,-1],[1,2],[.8,1],[.8,-1],[.2,1],[.2,-1],[1,1],[1,-1],[1,3],[.5,1.9],[.5,-1.9],[1,1.9],[1,-1.9]].forEach(([t,o],n)=>{let x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;if(o>=2){x+=ux*past*(o===2?1:1.9);y+=uy*past*(o===2?1:1.9)}else{x-=uy*side*o;y+=ux*side*o}x=Math.max(free[0]+w/2,Math.min(free[2]-w/2,x));y=Math.max(free[1]+h/2,Math.min(free[3]-h/2,y))
   let r=[x-w/2,y-h/2,x+w/2,y+h/2],over=taken.reduce((a,q,m)=>a+(m<shut.length?4:1)*Math.max(0,Math.min(r[2],q[2])-Math.max(r[0],q[0])+3)*Math.max(0,Math.min(r[3],q[3])-Math.max(r[1],q[1])+3),0),cost=over*.2+n*2.2+(o===0&&L<past*2+10?16:0)-(layer.seat[list[i].dir]===n?6:0);if(!best||cost<best.cost)best={cost,x,y,r,n}})
  layer.seat[list[i].dir]=best.n;taken.push(best.r);tags[i].style.transform='translate('+f(best.x-w/2)+'px,'+f(best.y-h/2)+'px)'}
 layer.firstChild.innerHTML=lines
}
// ---- phones: the numbers, the arrows and the two buttons stand together in a panel at the foot of the screen, so that nothing covers
// the piece. An arrow points where its side lies on the screen; a press moves the piece a centimetre that way, holding goes on
const padHint='ลากในห้อง หรือกดลูกศรทีละ 1 ซม.',padOrder=['L','R','F','B','U','D'],padArrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
function movePad(name,push){
 let html='<div class="mvHead"><button type="button" class="mvNo" aria-label="ยกเลิก">'+glyph('M6 6l12 12M18 6 6 18')+'</button><div><b>ย้าย'+esc(name)+'</b><small>'+padHint+'</small></div><button type="button" class="mvOk" aria-label="ยืนยัน">'+glyph('M5 12.500l4.500 4.500L19 7.500')+'<span>วาง</span></button></div><div class="mvWays">'+padOrder.map(k=>'<button type="button" data-dir="'+k+'">'+padArrow+'<span>'+gapNames[k]+'</span><b></b></button>').join('')+'</div>'
 return {html,wire(box){box.querySelectorAll('[data-dir]').forEach(b=>{let hold,quit=()=>{clearTimeout(hold);removeEventListener('pointerup',quit);removeEventListener('pointercancel',quit)},again=()=>{if(push(b.dataset.dir)!==false)hold=setTimeout(again,75)}
  b.onpointerdown=e=>{if(e.button||b.disabled)return;b.held=Date.now();addEventListener('pointerup',quit);addEventListener('pointercancel',quit);if(push(b.dataset.dir)!==false)hold=setTimeout(again,400)}
  b.onclick=()=>{if(Date.now()-(b.held||0)>900&&!hold)push(b.dataset.dir);hold=0};b.oncontextmenu=e=>e.preventDefault()})}}
}
// can: the sides it may be pushed to; turn(dir): the angle of that side on the screen
function fillPad(box,list,can,turn){
 let show=padOrder.filter(k=>k!=='D'||list.some(g=>g.dir==='D')||can.includes('D'));box.style.setProperty('--n',show.length)
 for(let b of box.children){let k=b.dataset.dir,g=list.find(g=>g.dir===k),cm=g&&Math.round(g.d*100),near=g?g.d<.005:!!can.length&&(k==='D'||k==='B'&&!can.includes(k));b.hidden=!show.includes(k);if(b.hidden)continue
  let t=near?'ชิด':!g?'–':cm<1?(g.d*100).toFixed(1):String(cm);if(b.lastChild.textContent!==t)b.lastChild.textContent=t;b.classList.toggle('touch',near);b.disabled=!can.includes(k);b.setAttribute('aria-label',gapNames[k]+' '+(near?'ชิด'+(g?esc(gapShort(g.name)):''):g?t+' เซนติเมตร ถึง'+esc(gapShort(g.name)):'')+(b.disabled?'':' กดเพื่อขยับ 1 เซนติเมตร'))
  b.firstChild.style.rotate=turn(k).toFixed(0)+'deg'}
}
