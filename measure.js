// Lines with the size round the model on the design page: the whole piece and every part of it, in centimetres. A number can
// be tapped and changed: only that part (the others keep their size and the piece grows with it), or everything in proportion.
// Where a piece is drawn from a description its columns, rows and base are changed there (mk, cad); every other piece keeps its
// own shape and is stretched part by part (sg: the share of every part of the height and the width).
const segMemo=new Map(),segFit=(l,n)=>Array.isArray(l)&&l.length===n&&l.every(x=>x>0)
const segKind=v=>isProp(v)||isWindow(v)||isDecor(v)||isBed(v)||products[v.id].make?.f==='crate'?'':isCad(v)?'cad':/^(cabinet|slope)$/.test(products[v.id].make?.f)?products[v.id].make.f:'sg'
// where one part of a piece ends and the next begins, read from its flat faces; as shares of the height and the width
function segLevels(v){
 let base=products[v.id],p=base.make?builtOf(v):base,key=base.make?sizeKey(p):base.id,old=segMemo.get(key);if(old)return old
 let list=(base.make?craftBuild(p):meshes[base.name]).filter(m=>!/^(deco:|soft:cover|stuff)/.test(m.part||'')),W=p.w/100,H=p.h/100,D=p.d/100,bins=[{},{},{},{}],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let {g} of list){let q=g.attributes.position,I=g.index?.array,n=I?I.length:q.count;for(let i=0;i<n;i+=3){let k=j=>I?I[i+j]:i+j;a.fromBufferAttribute(q,k(0));b.fromBufferAttribute(q,k(1)).sub(a);c.fromBufferAttribute(q,k(2)).sub(a);b.cross(c);let l=b.length();if(l<1e-9)continue;let ny=b.y/l,nx=b.x/l,at=ny>.93?0:ny<-.93?1:nx>.93?2:nx<-.93?3:-1;if(at<0)continue;let u=Math.round((at<2?a.y:a.x+W/2)*250);bins[at][u]=(bins[at][u]||0)+l/2}}
 // neighbouring readings belong to one face
 let peaks=(o,least)=>{let out=[];for(let [k,n] of Object.entries(o).map(([k,n])=>[k/250,n]).sort((x,y)=>x[0]-y[0])){let q=out.at(-1);if(q&&k-q.hi<.0085){q.p=(q.p*q.n+k*n)/(q.n+n);q.n+=n;q.hi=k}else out.push({p:k,n,hi:k})}return out.filter(q=>q.n>least)}
 let make=(up,down,L,slab)=>{let cuts=[];for(let q of up){if(q.p<.02||q.p>L-.014)continue;let t=down.filter(e=>e.p<q.p-.004&&q.p-e.p<.05).at(-1);cuts.push({n:q.n,at:t&&t.p>.012?[t.p,q.p]:[q.p]})}
  if(slab){let t=down.filter(e=>e.p>L-.09&&e.p<L-.011).at(-1);if(t)cuts.push({n:1e9,at:[t.p]})}
  let keep=[];for(let q of cuts.sort((x,y)=>y.n-x.n))if(keep.length<(/^(sofa|pouf)$/.test(base.type)?3:6)&&keep.every(k=>Math.min(...q.at.flatMap(x=>k.at.map(y=>Math.abs(x-y))))>.02&&!(q.at[0]<k.at[0]&&q.at.at(-1)>k.at[0])))keep.push(q)
  let at=keep.flatMap(k=>k.at).sort((x,y)=>x-y),thin=[];for(let i=0;i<=at.length;i++)thin.push(keep.some(k=>k.at.length>1&&k.at[0]===at[i-1]&&k.at[1]===at[i])||slab&&i===at.length&&at.length>0&&L-at[i-1]<.09);return {at:at.map(x=>x/L),thin}}
 let [U,N,R,L]=bins,sx=.10*H*D,sy=.05*W*D,rs=peaks(R,sx),ls=peaks(L,sx),y=make(peaks(U,sy),peaks(N,sy),H,true)
 // upright panels, and the inside of an arm: the faces of the left half that look right and those of the right half that look left
 let out=make([...rs.filter(q=>ls.some(e=>e.p<q.p-.004&&q.p-e.p<.05)||q.p<W*.4),...ls.filter(q=>q.p>W*.6&&!rs.some(e=>e.p>q.p&&e.p-q.p<.05))].sort((x,y)=>x.p-y.p).filter(q=>q.p>.05&&q.p<W-.05),ls,W,false)
 let r={x:out,y};segMemo.set(key,r);if(segMemo.size>200)segMemo.delete(segMemo.keys().next().value);return r
}
const segBase=l=>[...l.at,1].map((p,i)=>p-(i?l.at[i-1]:0))
// place in the piece as it was drawn -> place in the piece with its own parts, both as shares
function warpOf(v){
 if(!v.sg||segKind(v)!=='sg')return null;let L=segLevels(v),out={};for(let k of ['x','y']){let l=L[k],n=v.sg[k];if(!l.at.length||!segFit(n,l.at.length+1))continue;let sum=n.reduce((a,b)=>a+b,0),from=[0,...l.at,1],to=[0];for(let q of n)to.push(to.at(-1)+q/sum);out[k]=p=>{let i=0;while(i<n.length-1&&p>from[i+1])i++;return to[i]+(p-from[i])*(to[i+1]-to[i])/(from[i+1]-from[i])}}
 return out.x||out.y?out:null
}
const warpBooks=new Map()
function warped(v,list){
 let w=warpOf(v);if(!w)return list;let base=products[v.id],p=base.make?builtOf(v):base,key=(base.make?sizeKey(p):base.id)+JSON.stringify(v.sg),old=warpBooks.get(key);if(old){warpBooks.delete(key);warpBooks.set(key,old);return old}
 let W=p.w/100,H=p.h/100,e=.002,out=list.map(m=>{let g=m.g.clone(),P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){let x=P.getX(i)/W+.5,y=P.getY(i)/H,a=N.getX(i),b=N.getY(i),c=N.getZ(i);if(w.x){a/=(w.x(x+e)-w.x(x-e))/(2*e);P.setX(i,(w.x(x)-.5)*W)}if(w.y){b/=(w.y(y+e)-w.y(y-e))/(2*e);P.setY(i,w.y(y)*H)}let l=Math.hypot(a,b,c)||1;N.setXYZ(i,a/l,b/l,c/l)}g.computeBoundingBox();g.computeBoundingSphere();return {...m,g}})
 warpBooks.set(key,out);if(warpBooks.size>40){let [k,l]=warpBooks.entries().next().value;warpBooks.delete(k);l.forEach(m=>m.g.dispose())}return out
}
// a height of the design as it was drawn, in metres of this piece
const levelIn=(v,y)=>{let h=products[v.id].h/100,w=warpOf(v);return (w?.y?w.y(y/h):y/h)*v.h/100}
// ---- the parts with their places in metres. x: [{a,b}], y: [{at: where its line stands, col, list:[{a,b}] from the floor up}]
const cabParts={t:.02,topT:.024,over:0,bh:.13}
function partRows(v){
 let k=segKind(v),W=v.w/100,H=v.h/100;if(!k)return {x:[],y:[]}
 if(k==='sg'){
  let L=segLevels(v),run=(l,n,T)=>{if(!l.at.length)return [];let s=segFit(n,l.at.length+1)?n:segBase(l),sum=s.reduce((a,b)=>a+b,0),at=0,out=[],head=null;s.forEach((q,i)=>{let a=at;at+=q/sum*T;let last=i===s.length-1;if(l.thin[i]&&!last){if(out.length)out.at(-1).b=at;else head??=a;return}out.push({a:head??a,b:at,i,big:q/sum*T});head=null});return out}
  let x=run(L.x,v.sg?.x,W).map(q=>({...q,a:q.a-W/2,b:q.b-W/2})),y=run(L.y,v.sg?.y,H);return {x:x.length>1?x:[],y:y.length>1?[{col:0,list:y}]:[]}}
 if(k==='cad'){
  let s=cadSpec(v),V=s.V,T=V.T/1000||s.params.T/1000,g=TFW.readGrid(s.build.g),sum=g.reduce((a,c)=>a+c.w,0),x=[],at=-W/2,n=g.length;g.forEach((c,i)=>{let w=V.IW/1000*c.w/sum+T+(i===0?T/2:0)+(i===n-1?T/2:0);x.push({a:at,b:at+=w,i})})
  let top=V.FT/1000,low=top-V.FH/1000,foot=s.build.b!=='none';return {x:n>1?x:[],y:g.map((c,col)=>{let hs=c.cells.reduce((a,q)=>a+q.h,0),Y=top,list=c.cells.map((q,i)=>{let b=i?Y:H;Y-=V.FH/1000*q.h/hs;return {a:i===c.cells.length-1&&!foot?0:Y,b,i}}).reverse();if(foot)list.unshift({a:0,b:low,i:'base'});return {col,at:[x[col].a,x[col].b],list}})}}
 let p=builtOf(v),m={...cabParts,...(k==='slope'?{bh:.06}:{}),...makeOf(v)},sx=W/(p.w/100),sy=H/(p.h/100),w=p.w/100,h=p.h/100
 if(k==='slope'){let q=slopeOf(v),c=slopeCols(m.cols),sum=c.reduce((a,c)=>a+c.w,0),st=slopeStart(q,w,h,m.bh,m.t),iw=w/2-m.t/2-(st+m.t/2),at=st+m.t/2,x=c.map((c,i)=>{let a=i?at:-w/2;at+=iw*c.w/sum;return {a:a*sx,b:at*sx,i}});x.at(-1).b=W/2;if(q.s)x=x.map(r=>({...r,a:-r.b,b:-r.a})).reverse();return {x:c.length>1?x:[],y:[{col:0,list:[{a:0,b:m.bh*sy,i:'base'}]}]}}
 let y0=m.base==='none'?0:m.bh,top=h-(m.bowl?.245:0)-(m.backsplash||0),y1=top-m.topT,g=TFW.readGrid(m.grid),sum=g.reduce((a,c)=>a+c.w,0),iw=w-2*m.over-m.t,at=-w/2+m.over+m.t/2,n=g.length,x=g.map((c,i)=>{let a=i?at:-w/2;at+=iw*c.w/sum;return {a:a*sx,b:(i===n-1?w/2:at)*sx,i}}),F=y1-y0-m.t/2
 return {x:n>1?x:[],y:g.map((c,col)=>{let hs=c.cells.reduce((a,q)=>a+q.h,0),Y=y1,list=c.cells.map((q,i)=>{let b=i?Y:top;Y-=F*q.h/hs;return {a:(i===c.cells.length-1?y0:Y)*sy,b:b*sy,i}}).reverse();if(y0)list.unshift({a:0,b:y0*sy,i:'base'});return {col,at:[x[col].a,x[col].b],list}})}
}
const slopeCols=c=>c.split('|').map(c=>{let [a,b]=c.includes(':')?c.split(':'):[1,c];return {w:+a,k:b}})
// shares for a grid: two decimals, the largest below ten
const shares=l=>{let big=Math.max(...l);return l.map(x=>Math.max(.05,Math.round(x/big*900)/100))}
// a new size for one part, in cm. Gives back what has to change on the piece, or a reason why not
// keep: the piece stays as large as it is and the part beside it gives way
function partTo(v,axis,col,i,cm,keep=false){
 let k=segKind(v),R=partRows(v),D=axis==='x'?'w':'h',row=axis==='x'?R.x:R.y.find(q=>q.col===col)?.list,me=row?.find(q=>q.i===i);if(!me)return 'ปรับส่วนนี้ไม่ได้'
 let old=me.b-me.a,add=cm/100-old,total=v[D]/100+(keep?0:add),beside=(n,j=i)=>j+1<n?j+1:j-1,round=n=>+(Math.round(n*1000)/10).toFixed(1);if(cm<1)return 'เล็กที่สุด 1 ซม.'
 let fit=n=>n<least(v)/100?'ทั้งชิ้นต้องไม่ต่ำกว่า '+least(v)+' ซม.':n>5?'ทั้งชิ้นยาวได้ไม่เกิน 500 ซม.':'';
 if(k==='sg'){let L=segLevels(v)[axis],s=[...(segFit(v.sg?.[axis],L.at.length+1)?v.sg[axis]:segBase(L))],sum=s.reduce((a,b)=>a+b,0),T=v[D]/100;s=s.map(q=>q/sum*T);if(s[i]+add<.008)return 'เล็กเกินไปสำหรับส่วนนี้';s[i]+=add;if(keep){let t=L.thin,j=s.findIndex((_,n)=>n>i&&!t[n]);if(j<0)j=s.findLastIndex((_,n)=>n<i&&!t[n]);if(j<0||s[j]-add<.008)return 'ส่วนข้าง ๆ เหลือที่ไม่พอ';s[j]-=add}let bad=fit(total);return bad||{...(keep?{}:{[D]:Math.round(total*1000)/10}),sg:{...v.sg,[axis]:s.map(q=>Math.round(q/total*1e5)/1e5)}}}
 let cad=k==='cad',m=cad?null:{...cabParts,...(k==='slope'?{bh:.06}:{}),...makeOf(v)},spec=cad&&cadSpec(v),mk=x=>({...v.mk,...x})
 if(i==='base'){let bad=fit(total);if(bad)return bad
  if(cad){let bh=(v.cad?.bh||TFW.defaults(products[v.id].make).bh)+add*1000;return bh<40||bh>250?'ฐานสูงได้ 4–25 ซม.':{...(keep?{}:{h:round(total)}),cad:{...v.cad,bh:Math.round(bh)}}}
  let bh=m.bh+add/(v.h/builtOf(v).h);return bh<.02||bh>.6?'ฐานสูงได้ 2–60 ซม.':{...(keep?{}:{h:round(total)}),mk:mk({bh:Math.round(bh*1000)/1000})}}
 if(axis==='x'){ // the other columns keep their width
  let bad=fit(total);if(bad)return bad;let size=[...R.x].sort((a,b)=>a.i-b.i).map(q=>q.b-q.a+(q.i===i?add:0)),n=size.length;if(keep){let row=k==='slope'&&slopeOf(v).s?R.x.map(q=>q.i).reverse():R.x.map(q=>q.i),at=row.indexOf(i),j=row[beside(n,at)];if(n<2)return 'มีช่องเดียว';if(size[j]-add<.1)return 'ช่องข้าง ๆ เหลือที่ไม่พอ';size[j]-=add}
  if(cad){let T=spec.V.T/1000||spec.params.T/1000,g=TFW.readGrid(spec.build.g),s=size.map((q,j)=>q-T-(j===0?T/2:0)-(j===n-1?T/2:0));if(Math.min(...s)<.08)return 'ช่องกว้างอย่างน้อย 10 ซม.';shares(s).forEach((q,j)=>g[j].w=q);return {...(keep?{}:{w:round(total)}),cad:{...v.cad,g:TFW.writeGrid(g)}}}
  let sx=v.w/builtOf(v).w;size=size.map(q=>q/sx)
  if(k==='slope'){let q=slopeOf(v),w=total/sx,h=builtOf(v).h/100,st=slopeStart(q,w,h,m.bh,m.t);size[0]-=st+m.t/2+w/2;size[n-1]-=m.t/2;if(Math.min(...size)<.08)return 'ช่องกว้างอย่างน้อย 10 ซม.';let c=slopeCols(m.cols);return {...(keep?{}:{w:round(total)}),mk:mk({g:shares(size).map((q,j)=>q+':'+c[j].k).join('|')})}}
  size[0]-=m.over+m.t/2;size[n-1]-=m.over+m.t/2;if(Math.min(...size)<.08)return 'ช่องกว้างอย่างน้อย 10 ซม.';let g=TFW.readGrid(m.grid);shares(size).forEach((q,j)=>g[j].w=q);return {...(keep?{}:{w:round(total)}),mk:mk({g:TFW.writeGrid(g)})}}
 // rows: columns that are divided alike follow; when another one is divided differently the height stays and the next row gives way
 let g=TFW.readGrid(cad?spec.build.g:m.grid),sig=c=>{let s=c.cells.reduce((a,q)=>a+q.h,0);return c.cells.map(q=>(q.h/s).toFixed(3)).join()},same=g.map(c=>sig(c)===sig(g[col])),grow=!keep&&g.every((c,j)=>same[j]||c.cells.length===1),sy=cad?1:v.h/builtOf(v).h,ends=j=>{let a=0;if(cad){if(j===0)a+=v.h/100-spec.V.FT/1000;if(j===g[col].cells.length-1&&spec.build.b==='none')a+=(spec.V.FT-spec.V.FH)/1000}else{if(j===0)a+=m.topT;if(j===g[col].cells.length-1)a+=m.t/2}return a}
 let h=[...R.y.find(q=>q.col===col).list].filter(q=>q.i!=='base').sort((a,b)=>a.i-b.i).map(q=>(q.b-q.a)/sy-ends(q.i));h[i]+=add/sy
 if(grow){let bad=fit(total);if(bad)return bad}else{let j=i+1<h.length?i+1:i-1;if(j<0)return 'แถวนี้สูงเท่าทั้งตู้ ปรับที่ความสูงรวมได้';h[j]-=add/sy}
 if(Math.min(...h)<.07)return 'ช่องสูงอย่างน้อย 8 ซม.';let s=shares(h);g.forEach((c,j)=>{if(grow?same[j]:j===col)c.cells.forEach((q,n)=>q.h=s[n])});let G=TFW.writeGrid(g);return {...(grow?{h:round(total)}:{}),...(cad?{cad:{...v.cad,g:G}}:{mk:mk({g:G})})}
}
// one line for the order when single parts were changed
function partWords(v){
 if(!v.mk?.g&&!v.mk?.bh&&!v.sg&&!v.lf&&!v.cad?.g&&!v.cad?.bh)return '';let R=nameParts(v,partRows(v)),L=v.lf?leavesOf(v).filter(q=>v.lf[q.key]&&!isCopy(q.key)).map(q=>{let s=leafSize(v,q);return q.label+' กว้าง '+cmTag(s.w/100)+' สูง '+cmTag(s.h/100)+' ห่างซ้าย '+cmTag(s.l/100)+' ห่างขวา '+cmTag(s.r/100)+' ห่างพื้น '+cmTag(s.b/100)+(v.lf[q.key][4]||v.lf[q.key][5]?' มือจับห่างขอบซ้าย '+cmTag(s.hx/100)+' สูงจากพื้น '+cmTag(s.hy/100):'')}):[],n=x=>+((x.b-x.a)*100).toFixed(1),out=[];if(R.x.length)out.push('แนวกว้าง '+R.x.map(q=>q.name+' '+n(q)).join(' + '));let seen=new Set();for(let q of R.y){let t=[...q.list].reverse().map(e=>e.name+' '+n(e)).join(' + ');if(q.list.length>1&&!seen.has(t)){seen.add(t);out.push('แนวสูงบนลงล่าง '+t)}}
 out.push(...L);return out.length?'ขนาดแต่ละส่วน (ซม.) '+out.join(' · '):''
}
// ---- on the screen. 0 hidden, 1 the three sizes of the piece and a small number on every door and drawer, 2 every line at once.
// One part at a time is chosen in the size card (sizes.js); then only that part and the one distance being changed is drawn
let lineMode=(()=>{let n;try{n=localStorage.getItem('tfw.size')}catch(e){}return n==null?1:+n})(),lineEdit=null
const lineOn=()=>lineMode&&!roomEdit?.preview&&!manBusy(),hasParts=v=>{if(isProp(v)||isWindow(v)||isDecor(v))return false;let r=partRows(v);return loose(leafList(v)).length>1||leavesOf(v).length>0||r.x.length>1||r.y.some(q=>q.list.length>1)||r.y.some(q=>q.list[0]?.i==='base')}
function setLines(n){lineMode=n;if(!n)closeSize();try{localStorage.setItem('tfw.size',n)}catch(e){}lineButtons();stage?.refresh();stage?.redraw?.()}
let lineLast=1;function toggleLines(){if(lineMode)lineLast=lineMode;setLines(lineMode?0:lineLast)}
function lineButtons(){let b=$('lineBtn'),q=$('sizeOpen');if(b){b.setAttribute('aria-pressed',!!lineMode);b.title=lineMode?'ซ่อนเส้นขนาด':'แสดงเส้นขนาด'}if(q)q.hidden=!lineOn()||!hasParts(o)||!!siz;sizeSync()}
const lineHTML=()=>'<div class="dimLayer" id="dimLayer"><svg aria-hidden="true"></svg></div><button type="button" class="sizeOpen" id="sizeOpen" onclick="openSize()" hidden>'+svg('M3 8h18v8H3zM7 8v4M11 8v3M15 8v4M19 8v3')+'ปรับ ย้าย คัดลอก ลบ</button><form class="dimEdit" id="dimEdit" aria-label="ปรับขนาดทีละส่วน" hidden></form><div class="fixLayer" id="fixLayer"><svg aria-hidden="true"></svg><div class="fixPins"></div></div><section class="fixCard" id="fixCard" role="alertdialog" aria-live="polite" hidden></section>'
const cmTag=n=>{let x=Math.round(n*1000)/10;return Math.abs(x-Math.round(x))<.06?String(Math.round(x)):x.toFixed(1)}
// everything that gets a line, for the point of view of the camera
function lineList(v,yaw,px){
 let W=v.w/100,H=v.h/100,D=v.d/100,sx=Math.sin(yaw)>=0?1:-1,fz=Math.cos(yaw)>=0?1:-1,hx=isUnder(v)&&slopeOf(v).f!=='box'?slopeOf(v).s?-1:1:-sx,parts=lineMode===2?nameParts(v,partRows(v)):{x:[],y:[]},side=[...parts.y].sort((a,b)=>sx*(a.col-b.col))[0],rows=side&&(side.list.length>1||side.list[0]?.i==='base')?side:null,far=k=>px*(k?78:26),out=[]
 if(siz&&siz.tab!=='all')return sizeLines(v,out)
 let add=(id,A,B,o,name,big,at)=>out.push({id,A,B,o,name,big,...at}),names={w:'กว้าง',d:onWall(v)?'หนา':isBed(v)?'ยาว':'ลึก',h:'สูง'}
 let x2=far(parts.x.length>1),y2=far(!!rows);add('w',[-W/2,0,fz*(D/2+x2)],[W/2,0,fz*(D/2+x2)],[0,0,-fz*x2],names.w,1);add('d',[sx*(W/2+far(0)),0,-D/2],[sx*(W/2+far(0)),0,D/2],[-sx*far(0),0,0],names.d,1);add('h',[hx*(W/2+y2),0,fz*D/2],[hx*(W/2+y2),H,fz*D/2],[-hx*y2,0,0],names.h,1)
 if(parts.x.length>1)parts.x.forEach((q,n)=>add('x'+q.i,[q.a,0,fz*(D/2+far(0))],[q.b,0,fz*(D/2+far(0))],[0,0,-fz*far(0)],q.name+' กว้าง',0,{axis:'x',i:q.i,chain:'x'}))
 let row=(q,X,Z,off,inner)=>q.list.forEach((r,n)=>{if(inner&&r.i==='base')return;add('y'+q.col+'_'+r.i,[X,r.a,Z],[X,r.b,Z],off,r.name+r.word,0,{axis:'y',col:q.col,i:r.i,chain:'y'+q.col,inner})})
 if(rows)row(rows,hx*(W/2+far(0)),fz*D/2,[-hx*far(0),0,0])
 // on the front: a number on every door and drawer; with all lines on also its name and size
 if(fz>0)for(let q of leavesOf(v)){if(q.off)continue;let c=[(q.x0+q.x1)/2,(q.y0+q.y1)/2,q.z+.02];out.push({id:'leaf|'+q.key,A:c,B:c,o:[0,0,0],name:q.label,big:0,inner:true,chip:q,dot:lineMode===1})}
 return out
}
function drawLines(cam,yaw,lift,W,H,px){
 let layer=$('dimLayer');if(!layer)return;let on=lineOn();layer.hidden=!on;if(!on){return}
 let svg_=layer.firstChild,list=lineList(o,yaw,px),V=new T.Vector3(),at=p=>{V.set(p[0],p[1]+(lift||0),p[2]).project(cam);return [(V.x+1)/2*W,(1-V.y)/2*H]},path='',thin='',box='',tags=new Map([...layer.querySelectorAll('button')].map(b=>[b.dataset.line,b])),place=[]
 let mid=at([0,o.h/200,0]);if(list.cube)box='<path class="lbox" d="'+[[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]].map(e=>'M'+e.map(i=>at([list.cube[i&1],list.cube[2+(i>>1&1)],list.cube[4+(i>>2)]]).map(x=>x.toFixed(1))).join('L')).join('')+'"/>';if(list.frame)box='<path class="lbox" d="M'+list.frame.map(p=>at(p).map(x=>x.toFixed(1))).join('L')+'Z"/>';for(let q of list){if(q.chip){place.push({q,m:at(q.A),n:[0,0],l:0,u:[0,1]});continue}let a=at(q.A),b=at(q.B),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l,dx/l];let m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if((m[0]-mid[0])*n[0]+(m[1]-mid[1])*n[1]<0)n=[-n[0],-n[1]]
  let s='M'+a.map(x=>x.toFixed(1))+'L'+b.map(x=>x.toFixed(1));for(let e of [a,b])s+='M'+(e[0]-n[0]*5).toFixed(1)+' '+(e[1]-n[1]*5).toFixed(1)+'L'+(e[0]+n[0]*5).toFixed(1)+' '+(e[1]+n[1]*5).toFixed(1);path+=s
  if(q.big)for(let [e,p] of [[a,q.A],[b,q.B]]){let c=at(p.map((x,i)=>x+q.o[i]));thin+='M'+e.map(x=>x.toFixed(1))+'L'+c.map(x=>x.toFixed(1))}
  place.push({q,m,n,l,u:[dx/l,dy/l]})}
 let html=box+'<path class="ext" d="'+thin+'"/><path class="halo" d="'+path+'"/><path class="ink" d="'+path+'"/>';if(svg_.last!==html){svg_.last=html;svg_.innerHTML=html}
 let boxes=[];for(let {q,m,n,l,u} of place.sort((a,b)=>b.q.big-a.q.big||!!a.q.chip-!!b.q.chip||b.l-a.l)){let len=Math.hypot(...q.B.map((x,i)=>x-q.A[i])),text=q.dot?q.name.match(/\d+/)?.[0]||'1':q.chip?W<560?q.name:q.name+'\n'+cmTag(q.chip.x1-q.chip.x0)+' × '+cmTag(q.chip.y1-q.chip.y0):q.name+' '+cmTag(len),b=tags.get(q.id);tags.delete(q.id);if(!b){b=document.createElement('button');b.type='button';b.dataset.line=q.id;layer.append(b)}
  if(b.textContent!==text)b.textContent=text;b.className=q.big?'big':q.dot?'dot '+q.chip.type:q.chip?'chip':q.now?'now':q.inner?'in':'';b.classList.toggle('on',siz?.tab==='all'&&siz.id===q.id);b.setAttribute('aria-label',q.name+(q.chip?'':' '+cmTag(len)+' เซนติเมตร')+' แตะเพื่อปรับขนาด');b.line=q;let w=b.offsetWidth||60,h=b.offsetHeight||22,near=q.dot?.72:1,off=q.inner?0:Math.abs(n[0])*w/2+Math.abs(n[1])*h/2+5,x=m[0]+n[0]*off,y=m[1]+n[1]*off
  // numbers never lie on each other: they slide along their line, then away from it
  let hit=(x,y)=>boxes.some(e=>Math.abs(e[0]-x)<(e[2]+w)/2*near+2&&Math.abs(e[1]-y)<(e[3]+h)/2*near+1),best=[x,y];if(hit(x,y))search:for(let r=0;r<4;r++)for(let t of q.dot?[0,-.5,.5,-1,1]:[0,1,-1,2,-2,3,-3]){let X=x+u[0]*t*12+n[0]*r*(Math.abs(n[0])*w+Math.abs(n[1])*h+3),Y=y+u[1]*t*12+n[1]*r*(Math.abs(n[0])*w+Math.abs(n[1])*h+3);if(!hit(X,Y)){best=[X,Y];break search}}
  x=Math.max(w/2+4,Math.min(W-w/2-4,best[0]));y=Math.max(h/2+4,Math.min(H-h/2-4,best[1]));boxes.push([x,y,w,h]);b.at=[x,y];b.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'}
 for(let b of tags.values())b.remove();sizeSync()
}
const lineSize=()=>{let q=lineEdit?.q;if(!q)return 0;if(q.big)return o[q.id];let R=partRows(o),r=q.axis==='x'?R.x.find(p=>p.i===q.i):R.y.find(p=>p.col===q.col)?.list.find(p=>p.i===q.i);return r?+cmTag(r.b-r.a):0}
function applyLine(cm){
 let q=lineEdit?.q,bad=$('dimEdit')?.querySelector('.deBad'),say=t=>{if(bad){bad.hidden=!t;bad.textContent=t||''}$('deNum')?.toggleAttribute('aria-invalid',!!t);return !t};if(!q)return false;if(!cm||!isFinite(cm))return say('ใส่ตัวเลขเป็นเซนติเมตร')
 let was=lineSize();if(Math.abs(cm-was)<.04)return say('')
 let k=q.big?q.id:q.axis==='x'?'w':'h',ratio=q.big||lineEdit.scope==='all',next
 if(ratio){let n=q.big?cm:o[k]*cm/was;n=Math.round(n/cadStep(o))*cadStep(o);if(n<least(o)||n>500)return say('ทั้งชิ้นปรับได้ '+least(o)+'–500 ซม.');if(k==='h'&&isBed(o)&&o.head===9)return say('เตียงแบบไม่มีหัวเตียงปรับความสูงไม่ได้');next={[k]:+n.toFixed(1)}}
 else{next=partTo(o,q.axis,q.col,q.i,cm,lineEdit.scope==='keep');if(typeof next==='string')return say(next)}
 // sizes are whole centimetres unless the piece is made to the millimetre
 for(let d of ['w','h'])if(next[d]!=null&&cadStep({...o,...next})===1)next[d]=Math.round(next[d]);if(next.cad){let t=cadSpec({...o,...next});if(!t.ok)return say(t.errors[0])}
 Object.assign(o,next);if(isUnder(o)&&k==='h'&&slopeOf(o).f==='tri')o.sl={...slopeOf(o)};fitZones();settings();return say('')
}
