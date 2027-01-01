// Can it be made, and will it work? Looked at whenever a door, a drawer or a board has been moved, copied, resized or taken away.
// The question is always asked twice, of the piece as it is now and of the piece as it was designed; only what has become worse
// is an issue, so the special joints of a design never raise a false alarm.
//  doors    the hinge edge needs an upright board behind it, high and low; nothing of the body may stand where the leaf closes
//  drawers  a runner on both sides, a free opening, and room behind the front
//  boards   the ends that were held must still be held, nothing goes through another board, legs reach the floor
// All lengths are metres of the piece, x from the middle, y from the floor, z towards the front.
const fixCell=.005,fixRow=.01,fixMaps=new WeakMap()
// how far forward the body reaches at every place of the front, doors and drawers left out
function fixMap(v){
 let list=trimmed(v,leafList(v)),S=sizeOf(v),sig=[...S,v.w,v.h].join(),old=fixMaps.get(list);if(old?.sig===sig)return old
 let W=v.w/100,H=v.h/100,nx=Math.ceil((W+.1)/fixCell),ny=Math.ceil(H/fixRow)+1,z=new Float32Array(nx*ny).fill(-9),X0=-W/2-.05,p=[0,0,0].map(()=>new T.Vector3())
 for(let m of list){if(/^(door|drawer|pull|deco|stuff|soft|head)\b/.test(m.part||'')||/^(glow|none)$/.test(m.tex))continue;let P=m.g.attributes.position,I=m.g.index?.array,n=I?I.length:P.count
  for(let t=0;t<n;t+=3){for(let k=0;k<3;k++){let i=I?I[t+k]:t+k;p[k].set((P.getX(i)*S[0]-X0)/fixCell-.5,P.getY(i)*S[1]/fixRow-.5,P.getZ(i)*S[2])}
   let [a,b,c]=p,d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(Math.abs(d)<1e-4)continue
   let x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)-.02)),x1=Math.min(nx-1,Math.floor(Math.max(a.x,b.x,c.x)+.02)),y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)-.02)),y1=Math.min(ny-1,Math.floor(Math.max(a.y,b.y,c.y)+.02))
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let u=((x-a.x)*(c.y-a.y)-(c.x-a.x)*(y-a.y))/d,w=((b.x-a.x)*(y-a.y)-(x-a.x)*(b.y-a.y))/d;if(u<-.01||w<-.01||u+w>1.01)continue;let q=a.z+u*(b.z-a.z)+w*(c.z-a.z),i=y*nx+x;if(q>z[i])z[i]=q}}}
 let out={sig,nx,ny,z,X0,at:new Map(),col:x=>Math.max(0,Math.min(nx-1,Math.round((x-X0)/fixCell-.5))),row:y=>Math.max(0,Math.min(ny,Math.round(y/fixRow)))};fixMaps.set(list,out);return out
}
// the same map read for a leaf whose back stands at zb. B: upright timber within reach of an edge, summed up each column;
// F: what stands in front of the back of the leaf, N: what lies close behind it, both summed over the area
function fixPlane(M,zb){
 let k=Math.round(zb*500),old=M.at.get(k);if(old)return old;let {nx,ny,z}=M,B=new Uint16Array(nx*(ny+1)),F=new Int32Array((nx+1)*(ny+1)),N=new Int32Array((nx+1)*(ny+1)),D=new Int32Array((nx+1)*(ny+1)),good=new Uint8Array(nx*ny),R=5
 for(let y=0;y<ny;y++){let f=0,n=0,d=0;for(let x=0;x<nx;x++){let q=z[y*nx+x];if(q>zb-.03&&q<zb+.07)good[y*nx+x]=1;if(q>zb+.006)f++;if(q>zb-.035)n++;if(q>zb-.12)d++;let i=(y+1)*(nx+1)+x+1,u=y*(nx+1)+x+1;F[i]=F[u]+f;N[i]=N[u]+n;D[i]=D[u]+d}}
 for(let x=0;x<nx;x++){let run=[],n=0,s=0;for(let y=0;y<=ny;y++){let c=0;if(y<ny)for(let i=Math.max(0,x-R);i<=Math.min(nx-1,x+R);i++)c+=good[y*nx+i];if(c>1){n++;continue}if(n>=5)run.push([y-n,y]);n=0}let r=0;for(let y=0;y<ny;y++){while(r<run.length&&run[r][1]<=y)r++;if(r<run.length&&y>=run[r][0])s++;B[(y+1)*nx+x]=s}}
 let area=(T,x0,x1,y0,y1)=>{let a=M.col(x0),b=M.col(x1),c=M.row(y0),d=M.row(y1),w=nx+1;return b<=a||d<=c?0:T[d*w+b]-T[c*w+b]-T[d*w+a]+T[c*w+a]},cells=(x0,x1,y0,y1)=>Math.max(1,(M.col(x1)-M.col(x0))*(M.row(y1)-M.row(y0)))
 let out={held:(x,y0,y1)=>{let c=M.col(x);return y1<=y0?0:B[M.row(y1)*nx+c]-B[M.row(y0)*nx+c]},front:(...r)=>area(F,...r),share:(...r)=>area(N,...r)/cells(...r),deep:(...r)=>area(D,...r)/cells(...r)};M.at.set(k,out);return out
}
const fixThick=(v,q)=>{let b=leafBase(leafList(v)).get(q.key)?.front;return q.type==='drawer'||!b?.max?.02:Math.min(.03,Math.max(.012,(b.max.z-b.min.z)*sizeOf(v)[2]))}
// a door turns about the edge away from its handle
const hingeRight=q=>(q.hand?q.hand[0]:0)<(q.x0+q.x1)/2
// tells what is wrong with a leaf at a place: a function of its four edges and the side of its hinges
function leafJudge(v,q){
 let P=fixPlane(fixMap(v),q.z-fixThick(v,q)),b=q.base,copy=isCopy(q.key)
 // beside a front that left a gap in its own opening there is a fixed strip; that holds a hinge as well
 let strip=(x,out,x0,x1,y0,y1)=>{if(copy||Math.min(x1,b[1])-Math.max(x0,b[0])<(b[1]-b[0])*.4||Math.min(y1,b[3])-Math.max(y0,b[2])<(b[3]-b[2])*.4)return null;return (out<0?x-b[0]:b[1]-x)>.02?[b[2],b[3]]:null}
 let hold=(x,s,a,c)=>P.held(x,a,c)+(s?Math.max(0,Math.min(c,s[1])-Math.max(a,s[0]))/fixRow:0),lap=(q.type==='drawer'?.04:.008)
 return (x0,x1,y0,y1,right)=>{
  let h=y1-y0,bad=[]
  if(q.type==='door'){
   let x=right?x1:x0,s=strip(x,right?1:-1,x0,x1,y0,y1),z=Math.max(.10,h*.36),need=Math.min(5,z/fixRow*.55),up=hold(x,s,y1-z,y1)>=need,low=hold(x,s,y0,y0+z)>=need;if(h<.26)up=low=hold(x,s,y0,y1)>=Math.min(5,h/fixRow*.55)
   if(!up||!low)bad.push({kind:'hinge',up,low,x})
   if(P.front(x0+.01,x1-.01,y0+.01,y1-.01)>8)bad.push({kind:'shut'})
  }else{
   let need=Math.min(5,h/fixRow*.5),l=[-1,1].map(e=>{let x=e<0?x0:x1,s=strip(x,e,x0,x1,y0,y1);return [0,.012,.024,-.012].some(i=>hold(x-e*i,s,y0,y1)>=need)});if(!l[0]||!l[1])bad.push({kind:'rail',left:l[0],right:l[1]})
   if(P.deep(x0+.05,x1-.05,y0+.035,y1-.03)>.03)bad.push({kind:'cross'})
   if(P.front(x0+.01,x1-.01,y0+.01,y1-.01)>8)bad.push({kind:'shut'})}
  if(P.share(x0+.03,x1-.03,y0+.03,y1-.03)>.86)bad.push({kind:'blind'})
  return bad}
}
// the kinds of trouble a front has where the design puts it are no trouble
const fixPlain=v=>{let {lf,sw,pc,cp,...r}=v;return r},fixHomes=new Map()
const fixKey=v=>JSON.stringify([v.id,v.w,v.d,v.h,v.mk||0,v.sg||0,v.cad||0,v.sl||0])
function fixHome(v){
 let k=fixKey(v),old=fixHomes.get(k);if(old)return old;let p=fixPlain(v),out={leaf:{},items:null,tip:false};for(let q of leavesOf(p))if(q.base&&!q.off)out.leaf[q.key]=q.slant?['hinge','shut','rail','cross','blind']:leafJudge(p,q)(q.x0,q.x1,q.y0,q.y1,hingeRight(q)).map(b=>b.kind)
 out.items=looseItems(p);out.sides=new Map();out.at=new Map(out.items.map(q=>[q.id,q]));out.tip=fixTips(out.items);fixHomes.set(k,out);if(fixHomes.size>30)fixHomes.delete(fixHomes.keys().next().value);return out
}
// ---- boards. On which sides of a box others touch it; the floor counts as well
const fixGap=.0045
function boxTouch(a,b){ // null or [axis, direction, how deep]
 let o=[0,1,2].map(i=>Math.min(a[i*2+1],b[i*2+1])-Math.max(a[i*2],b[i*2]));if(o.some(x=>x<-fixGap)||o.filter(x=>x<.003).length>1)return null;let i=o.indexOf(Math.min(...o));return {i,d:a[i*2]+a[i*2+1]<b[i*2]+b[i*2+1]?1:-1,deep:o[i],o}
}
function boxSides(b,others){let out={n:0,by:{}};for(let q of others){let t=boxTouch(b,q.box);if(!t)continue;let k=t.i*2+(t.d>0?1:0);(out.by[k]??=[]).push(q)}if(b[2]<=.012)(out.by[2]??=[]).push(null);out.n=Object.keys(out.by).length;return out}
const homeSides=(H,id)=>{let s=H.sides.get(id);if(!s){let q=H.at.get(id);s=q?boxSides(q.home,H.items.filter(e=>e.id!==id).map(e=>({id:e.id,box:e.home}))):null;H.sides.set(id,s)}return s}
const longSide=b=>{let s=[b[1]-b[0],b[3]-b[2],b[5]-b[4]];return s.indexOf(Math.max(...s))}
// a frame or a ring fills only a little of the box around it; going through that means nothing
const fixFull=new WeakMap();function boxFull(v,id){
 let list=leafList(v),l=fixFull.get(list);if(!l)fixFull.set(list,l=new Map());let k=l.get(id);if(k!=null)return k;let e=loose(list).find(e=>e.id===id);if(!e)return 1;let P=e.m.g.attributes.position,I=e.m.g.index.array,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=0;for(let t=0;t<I.length;t+=3){if(e.of[I[t]]!==e.root)continue;a.fromBufferAttribute(P,I[t]);b.fromBufferAttribute(P,I[t+1]);c.fromBufferAttribute(P,I[t+2]);n+=a.dot(b.cross(c))/6}
 let s=e.box.getSize(a);k=Math.abs(n)/Math.max(1e-9,s.x*s.y*s.z);l.set(id,k);return k
}
// do the feet that are left still stand under the middle of the piece
function fixTips(items){let f=items.filter(q=>q.box[2]<=.012);if(!f.length)return true;let x0=Math.min(...f.map(q=>q.box[0])),x1=Math.max(...f.map(q=>q.box[1])),z0=Math.min(...f.map(q=>q.box[4])),z1=Math.max(...f.map(q=>q.box[5]));return x0>-.04||x1<.04||z0>-.02||z1<.02}
// what is wrong with a board in a place; src: the board of the design it is or was copied from
function boardJudge(v,id,src){
 let H=fixHome(v),now=looseItems(v),others=now.filter(q=>q.id!==id),home=homeSides(H,src),orig=H.at.get(src);if(!home||!orig)return ()=>[]
 let L=longSide(orig.home),ends=home.by[L*2]&&home.by[L*2+1],solid=boxFull(v,src)>.5,foot=orig.home[2]<=.012
 // boards that already lie in each other in the design are joined that way
 let through=new Set(H.items.filter(e=>{if(e.id===src)return false;let t=boxTouch(orig.home,e.home);return t&&t.deep>.006}).map(e=>e.id)),block=solid?others.filter(q=>!through.has(copyFrom(v,q.id))&&(boxFull(v,q.id)>.5)):[]
 return b=>{
  let s=boxSides(b,others),bad=[],mid=[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2],end=(i,hi)=>mid.map((x,a)=>a===i?b[i*2+(hi?1:0)]:x)
  for(let q of block){let t=boxTouch(b,q.box);if(t&&t.deep>.007){bad.push({kind:'hit',other:q,p:[0,1,2].map(i=>(Math.max(b[i*2],q.box[i*2])+Math.min(b[i*2+1],q.box[i*2+1]))/2)});break}}
  if(foot&&b[2]>.012)bad.push({kind:'leg',p:end(1,false),gap:b[2]})
  if(!s.n){if(home.n)bad.push({kind:'float',p:mid})}
  else{
   let rest=(s.by[2]||[]).some(q=>!q||Math.min(b[1],q.box[1])-Math.max(b[0],q.box[0])>(b[1]-b[0])*.6)
   if(ends&&!(L!==1&&rest)){let lack=[0,1].filter(e=>!s.by[L*2+e]);if(lack.length)bad.push({kind:'end',axis:L,hi:!!lack[0],both:lack.length>1,p:end(L,!!lack[0])})}
   if(!bad.length&&home.n>1&&s.n<2&&!rest)bad.push({kind:'weak',p:mid})
   if(!bad.length&&L===0&&b[1]-b[0]>.9&&home.by[2]&&!s.by[2]&&!s.by[4])bad.push({kind:'span',p:end(1,false),soft:true})}
  return bad}
}
// ---- the words
const boardWord=q=>q.name
const gapWord=n=>n+(/\d$/.test(n)?' ':'') // 'บาน 1 ตรงกับ'
function fixWords(e,q){
 let n=gapWord(q.label||boardWord(q)),side=x=>x?'ขวา':'ซ้าย',cm=x=>Math.max(1,Math.round(x*100))
 return {
  hinge:()=>['ตรงนี้ติดบานพับไม่ได้',(e.up||e.low)?'บานพับตัว'+(e.up?'ล่าง':'บน')+'ของ'+n+'ไม่มีแผ่นไม้ให้ขันสกรู บานจะห้อยและตกในไม่นาน':'ขอบด้าน'+side(e.right)+'ของ'+n+'ตรงกับช่องเปิด ไม่มีแผ่นข้างหรือแผ่นกั้นให้ขันบานพับ บานจึงไม่มีที่ยึด','ขอบด้านบานพับต้องตรงกับแผ่นตั้ง ทั้งช่วงบนและช่วงล่างของบาน'],
  rail:()=>['ตรงนี้ใส่รางลิ้นชักไม่ได้','รางต้องยึดกับแผ่นข้างทั้งสองด้าน แต่ด้าน'+(e.left?'ขวา':e.right?'ซ้าย':'ซ้ายและขวา')+'ของ'+n+'เป็นช่องเปิด','ต้องมีแผ่นตั้งชิดลิ้นชักทั้งซ้ายและขวา'],
  cross:()=>['กล่องลิ้นชักเลื่อนเข้าไม่ได้','มีแผ่นกั้นหรือชั้นขวางอยู่กลางช่องหลัง'+n+' กล่องลิ้นชักจะชนก่อนปิด','หลังหน้าลิ้นชักต้องเป็นช่องโล่ง'],
  shut:()=>[n+'ปิดไม่สนิท','มีส่วนของตู้ยื่นออกมาตรงที่'+n+'ปิดทับ จะชนและเปิดปิดไม่ได้','ด้านหลังต้องไม่มีขอบหรือชั้นที่ยื่นเลยหน้าตู้'],
  blind:()=>['หลัง'+n+'ไม่มีช่องให้ใช้','ตรงนี้เป็นแผ่นทึบ เปิดออกมาแล้วไม่มีที่เก็บของ','ควรอยู่หน้าช่องที่เปิดโล่ง'],
  wide:()=>[n+'กว้างเกินไป','กว้าง '+cm(e.w)+' ซม. น้ำหนักจะดึงบานพับจนบานตก และเปิดแล้วกินที่หน้าตู้มาก','บานเปิดควรกว้างไม่เกิน 60 ซม.'],
  hit:()=>['สองชิ้นอยู่ที่เดียวกัน',n+'ทะลุเข้าไปใน'+boardWord(e.other)+' ไม้สองแผ่นประกอบซ้อนกันแบบนี้ไม่ได้','เลื่อนให้ขอบชนกันพอดีแทน'],
  leg:()=>['ขาไม่ถึงพื้น',n+'ลอยจากพื้น '+cm(e.gap)+' ซม. เฟอร์นิเจอร์จะเอียงและโยก','ปลายขาต้องแตะพื้นเท่ากันทุกขา'],
  float:()=>[n+'ลอยอยู่','ไม่แตะชิ้นอื่นเลย จึงไม่มีที่ใส่เดือยหรือสกรู','ต้องแนบกับชิ้นข้างเคียงอย่างน้อยสองด้าน'],
  end:()=>['ปลายด้าน'+['ซ้าย','ขวา','ล่าง','บน','หลัง','หน้า'][e.axis*2+(e.hi?1:0)]+'ไม่มีที่ยึด',(e.both?'ปลายทั้งสองของ'+n+'ไม่แตะแผ่นไหน':n+'ยึดอยู่ปลายเดียว')+' รับน้ำหนักแล้วจะหักหรือหลุด','ปลายทั้งสองต้องแนบกับแผ่นที่รองรับ'],
  weak:()=>[n+'ยึดได้ด้านเดียว','แตะชิ้นอื่นเพียงด้านเดียว วางของแล้วจะบิดหรือหลุด','ต้องแนบกับชิ้นข้างเคียงอย่างน้อยสองด้าน'],
  span:()=>['ชั้นยาวเกินไป',n+'ยาว '+cm(q.box?q.box[1]-q.box[0]:0)+' ซม. และไม่มีแผ่นรับตรงกลาง วางของแล้วจะแอ่น','ชั้นที่ยาวเกิน 90 ซม. ควรมีตัวรับตรงกลาง'],
  tip:()=>['ตั้งแล้วล้ม','ขาที่เหลืออยู่ไม่รองรับกลางตัว เฟอร์นิเจอร์จะเอนล้ม','ขาต้องกระจายอยู่รอบจุดกลางของชิ้นงาน']}[e.kind]()
}
// ---- everything that is wrong now: [{id, kind, title, why, need, p:[x,y,z], marks:[[x,y,z,held]], soft}]
const fixMemo=new Map(),fixTouched=v=>!!(v.lf||v.sw||v.pc||v.cp||overTouched(v))&&!isProp(v)&&!isWindow(v)&&!isDecor(v)
const fixSig=v=>fixKey(v)+JSON.stringify([v.lf||0,v.sw||0,v.pc||0,v.cp||0,v.add||0])
function fixList(v){
 if(!fixTouched(v)||roomEdit?.preview)return [];let k=fixSig(v),old=fixMemo.get(k);if(old)return old;let H=fixHome(v),out=[],add=(id,q,e)=>{let [title,why,need]=fixWords(e,q);out.push({...e,id,q,title,why,need})}
 for(let e of overIssues(v)){let [title,why,need]=overWord[e.kind]?.(e,gapWord(e.front.q.label||''),x=>Math.max(1,Math.round(x*100)))||fixWords(e,e.q);out.push({...e,title,why,need})}
 for(let q of leavesOf(v)){if(!q.base||q.off||q.slant||out.some(e=>e.key===q.key))continue;let right=hingeRight(q),fine=H.leaf[copyFrom(v,q.key)]||[],e=leafJudge(v,q)(q.x0,q.x1,q.y0,q.y1,right).find(b=>!fine.includes(b.kind)),h=q.y1-q.y0,Z=q.z+.004
  if(e){let x=right?q.x1:q.x0,s=right?-1:1,at={hinge:()=>{let a=Math.min(.10,h*.2),up=[x+s*.02,q.y1-a,Z,e.up],low=[x+s*.02,q.y0+a,Z,e.low];return {right,p:(e.up?low:up).slice(0,3),marks:[up,low]}},rail:()=>{let y=(q.y0+q.y1)/2,l=[q.x0+.01,y,Z,e.left],r=[q.x1-.01,y,Z,e.right];return {p:(e.left?r:l).slice(0,3),marks:[l,r]}}}[e.kind]?.()||{p:[(q.x0+q.x1)/2,(q.y0+q.y1)/2,Z]};add('leaf|'+q.key,q,{...e,...at})}
  else if(q.type==='door'&&q.x1-q.x0>.62&&q.x1-q.x0>q.base[1]-q.base[0]+.02)add('leaf|'+q.key,q,{kind:'wide',soft:true,w:q.x1-q.x0,p:[(q.x0+q.x1)/2,q.y1-h*.2,Z]})}
 if(v.pc||v.cp){
  let all=looseItems(v),there=new Map(all.map(q=>[q.id,q])),off=new Set(H.items.filter(q=>{let e=there.get(q.id);return !e||e.off.some(Boolean)}).map(q=>q.id))
  for(let q of all){let src=copyFrom(v,q.id),mine=q.off.some(Boolean)||isCopy(q.id,v);if(!mine){let s=homeSides(H,q.id);if(!off.size||!s||!Object.values(s.by).flat().some(e=>e&&off.has(e.id)))continue}
   let e=boardJudge(v,q.id,src)(q.box).find(e=>mine||e.kind!=='hit');if(e)add('pc|'+q.id,q,{...e,given:!mine})}
  if(!H.tip&&fixTips(all)&&!out.some(e=>e.kind==='leg'))add('all',{label:'',name:'',box:[0,0,0,0,0,0]},{kind:'tip',p:[0,.02,v.d/200]})}
 // what the customer moved himself comes first
 out.sort((a,b)=>!!a.soft-!!b.soft||!!a.given-!!b.given);fixMemo.set(k,out);if(fixMemo.size>60)fixMemo.delete(fixMemo.keys().next().value);return out
}
// ---- the nearest place that works
function leafSpot(v,key,from,{size=null,far=1e9}={}){
 let all=leavesOf(v),q=all.find(q=>q.key===key);if(!q)return null;let judge=leafJudge(v,q),fine=fixHome(v).leaf[copyFrom(v,key)]||[],W=v.w/200,H=v.h/100,[ax,ay]=from||[q.x0,q.y0],w=size?.[0]||q.x1-q.x0,h=size?.[1]||q.y1-q.y0,right=hingeRight(q),rest=all.filter(p=>p!==q&&!p.off&&Math.abs(p.z-q.z)<.03),best=null
 // half centimetres, and exactly in line with the openings and with the fronts that are there
 let line=(a,L,l,snaps)=>{let out=[];for(let d=-Math.ceil((a+l)/.01);d<=Math.ceil((L-a)/.01);d++)out.push([a+d*.01,0]);for(let s of snaps)out.push([s,-.012]);return out.filter(([p])=>p>=-l-.0005&&p<=L-w9+.0005)},w9=w
 let xs=line(ax,W,W,[q.base[0],q.base[1]-w,...rest.flatMap(p=>[p.x0,p.x1-w,p.x1+.003,p.x0-w-.003])]);w9=h;let ys=line(ay,H,0,[q.base[2],q.base[3]-h,...rest.flatMap(p=>[p.y0,p.y1-h,p.y1+.003,p.y0-h-.003])]),C=[]
 let B=q.base,grid=(e,a)=>a+n1((e-a)*100)/100;for(let [x_,sx] of xs)for(let [y_,sy] of ys){let x=grid(x_,B[0]),y=grid(y_,B[2]),d=Math.hypot(x-ax,y-ay)+sx+sy;if(d<far)C.push([d,x,y])}C.sort((a,b)=>a[0]-b[0])
 for(let [d,x,y] of C){if(best&&d>=best.d)break;if(rest.some(p=>Math.min(x+w,p.x1)-Math.max(x,p.x0)>.0015&&Math.min(y+h,p.y1)-Math.max(y,p.y0)>.0015))continue
  for(let flip of q.type==='door'&&q.hand?[false,true]:[false]){let e=d+(flip?.09:0);if(best&&e>=best.d)continue;if(!judge(x,grid(x+w,B[1]),y,grid(y+h,B[3]),flip?!right:right).some(b=>!fine.includes(b.kind)))best={d:e,x0:x,x1:grid(x+w,B[1]),y0:y,y1:grid(y+h,B[3]),flip}}}
 return best
}
// the numbers that put a leaf there
function leafAt(v,key,r){
 let q=leavesOf(v).find(q=>q.key===key),b=q.base,l=[r.x0-b[0],b[1]-r.x1,r.y0-b[2],b[3]-r.y1].map(x=>n1(x*100)),hx=q.ins[4];if(r.flip&&q.hand)hx=n1(q.ins[4]+(q.x0+q.x1-2*q.hand[0])*100);l.push(hx,q.ins[5]);let {[key]:_,...lf}=v.lf||{};return {lf:noEmpty(l.some(x=>Math.abs(x)>.04)?{...lf,[key]:l}:lf)}
}
function boardSpot(v,id,from,{least=0,any=false}={}){ // any: held or not, as long as it goes through nothing
 let q=looseItems(v).find(q=>q.id===id);if(!q)return null;let judge=boardJudge(v,id,copyFrom(v,id)),b=from||q.box,s=[0,1,2].map(i=>b[i*2+1]-b[i*2]),edge=[-v.w/200,v.w/200,0,v.h/100,-v.d/200,v.d/200],H=q.home,others=looseItems(v).filter(e=>e.id!==id)
 let lists=[0,1,2].map(i=>{let a=b[i*2],l=[a,H[i*2]];for(let e of others)l.push(e.box[i*2+1],e.box[i*2]-s[i],e.box[i*2],e.box[i*2+1]-s[i],(e.box[i*2]+e.box[i*2+1]-s[i])/2);let lo=Math.min(edge[i*2],H[i*2]),hi=Math.max(edge[i*2+1],H[i*2+1])-s[i];return [...new Set(l.map(x=>Math.round(x*2000)/2000))].filter(x=>x>=lo-.0006&&x<=hi+.0006).sort((x,y)=>Math.abs(x-a)-Math.abs(y-a)).slice(0,34)}),C=[]
 for(let x of lists[0])for(let y of lists[1])for(let z of lists[2]){let d=Math.hypot(x-b[0],y-b[2],z-b[4]);if(d>=least)C.push([d,x,y,z])}C.sort((a,b)=>a[0]-b[0])
 for(let [d,...p] of C){let off=p.map((x,i)=>n1((x-H[i*2])*100)),box=[0,1,2].flatMap(i=>[H[i*2]+off[i]/100,H[i*2+1]+off[i]/100]);if(!judge(box).some(e=>!any||/hit|leg/.test(e.kind)))return {d,off,box}}return null
}
// a way out for an issue: {change, say, frame|cube}. When a board that held it was taken away, that board comes back
const wayOut=new Map()
function fixFor(v,e){
 let k=fixSig(v)+e.id+e.kind;if(wayOut.has(k))return wayOut.get(k);let r=null;try{r=fixFind(v,e)}catch(x){console.warn('fix',x)}wayOut.set(k,r);if(wayOut.size>60)wayOut.delete(wayOut.keys().next().value);return r
}
const dirWords=(dx,dy,dz=0)=>[Math.abs(dx)>=.3&&(dx>0?'ไปขวา ':'ไปซ้าย ')+Math.abs(n1(dx)),Math.abs(dy)>=.3&&(dy>0?'ขึ้น ':'ลง ')+Math.abs(n1(dy)),Math.abs(dz)>=.3&&(dz>0?'มาหน้า ':'ไปหลัง ')+Math.abs(n1(dz))].filter(Boolean).join(' ')
function fixFind(v,e){
 if(e.front)return overFind(v,e)
 let good=c=>{let next={...v,...c};for(let k in c)if(c[k]===undefined)delete next[k];return !fixList(next).some(x=>x.id===e.id&&x.kind===e.kind)}
 let back=ids=>{let pc={...v.pc};for(let id of ids)delete pc[id];if(Object.keys(pc).every(k=>k==='#'))pc={};return {pc:noEmpty(pc)}},H=fixHome(v),gone=H.items.filter(q=>v.pc?.[q.id]!==undefined)
 if(e.kind==='wide'){let c=leafTo(v,e.q.key,'w',60);return typeof c==='string'?null:{change:c,say:'ลดความกว้างเหลือ 60 ซม.'}}
 if(e.kind==='tip')return {change:back(gone.filter(q=>q.home[2]<=.012).map(q=>q.id)),say:'ใส่ขากลับที่เดิม'}
 if(e.id.startsWith('leaf|')){
  let key=e.q.key,q=e.q
  if(!v.lf?.[key]&&!v.sw?.[key]&&!isCopy(key)&&gone.length){let near=gone.filter(g=>g.home[1]>q.x0-.04&&g.home[0]<q.x1+.04&&g.home[3]>q.y0&&g.home[2]<q.y1);if(near.length){let c=back(near.map(g=>g.id));if(good(c))return {change:c,say:'ใส่แผ่นที่รับ'+gapWord(q.label)+'กลับที่เดิม',name:'ใส่แผ่นรับกลับ'}}}
  let s=leafSpot(v,key,null);if(s){let c=leafAt(v,key,s);return {change:c,say:(dirWords((s.x0-q.x0)*100,(s.y0-q.y0)*100)||'ที่เดิม')+(/\d$/.test(dirWords((s.x0-q.x0)*100,(s.y0-q.y0)*100))?' ซม.':'')+(s.flip?' และย้ายมือจับไปอีกข้าง':''),frame:[s.x0,s.x1,s.y0,s.y1,q.z]}}
  if(isCopy(key))return null;let {[key]:_,...lf}=v.lf||{};return {change:{lf:noEmpty(lf)},say:'กลับที่เดิม'}}
 let id=e.id.slice(3),q=e.q
 if(e.given){let ids=gone.map(g=>g.id),near=Object.values(homeSides(H,id)?.by||{}).flat().filter(x=>x&&ids.includes(x.id)).map(x=>x.id);if(near.length)return {change:back(near),say:'ใส่ชิ้นที่รองรับกลับที่เดิม',name:'ใส่ชิ้นรับกลับ'}}
 let s=boardSpot(v,id);if(s){let d=s.off.map((x,i)=>x-q.off[i]),{[id]:_,...pc}=v.pc||{},t=dirWords(...d);return {change:{pc:noEmpty(s.off.some(Boolean)?{...pc,[id]:s.off,'#':loose(leafList(v)).length}:Object.keys(pc).every(k=>k==='#')?{}:pc)},say:t+(t?' ซม.':''),cube:s.box}}
 return isCopy(id,v)?null:{change:back([id]),say:'กลับที่เดิม'}
}
// ---- one more of a part
// Copies are kept in v.cp=[{k:'door:0',n:70} or {k:'3.7',n:how many boards the design has}]. A copied front gets its own number from 70,
// a copied board a surface of its own after those of the design; from then on they are parts like all others.
const copyFirst=70,copyMost=28,isCopy=(k,v)=>k.includes(':')?+k.split(':')[1]>=copyFirst:!!v&&+k.split('.')[0]>=(leafPlain(v)||[]).length
const looseCopies=v=>(v.cp||[]).filter(c=>!c.k.includes(':'))
const copyFrom=(v,k)=>!v.cp||!isCopy(k,v)?k:k.includes(':')?v.cp.find(c=>c.k.includes(':')&&c.n===+k.split(':')[1])?.k||k:looseCopies(v)[+k.split('.')[0]-leafPlain(v).length]?.k||k
const copyBooks=new Map(),copyIds=new WeakMap();let copyNo=0
function copied(v,list){
 if(!v.cp?.length)return list;if(!copyIds.has(list))copyIds.set(list,++copyNo);let key=copyIds.get(list)+JSON.stringify(v.cp),old=copyBooks.get(key);if(old)return old
 let out=[...list],L=loose(list),empty=()=>{let g=new T.BufferGeometry();for(let [k,n] of [['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T.Float32BufferAttribute([],n));g.setIndex([]);return g}
 for(let c of looseCopies(v)){let e=L.length===c.n&&L.find(q=>q.id===c.k);out.push(e?{...e.m,g:boardGeo(e)}:{...list[0],g:empty(),part:'',tex:'none'})}
 for(let c of v.cp)if(c.k.includes(':'))for(let m of list)if(leafKeyOf(m.part)===c.k)out.push({...m,part:m.part.replace(/\d+$/,c.n)})
 copyBooks.set(key,out);if(copyBooks.size>40)copyBooks.delete(copyBooks.keys().next().value);return out
}
// one board of a surface as a shape of its own
function boardGeo(e){
 let g=e.m.g,I=g.index.array,to=new Map(),idx=[];for(let t=0;t<I.length;t++){if(e.of[I[t-t%3]]!==e.root)continue;let i=I[t];if(!to.has(i))to.set(i,to.size);idx.push(to.get(i))}
 let out=new T.BufferGeometry();for(let k in g.attributes){let a=g.attributes[k],n=a.itemSize,A=new Float32Array(to.size*n);for(let [i,j] of to)for(let c=0;c<n;c++)A[j*n+c]=a.getComponent(i,c);out.setAttribute(k,new T.BufferAttribute(A,n))}
 out.setIndex(idx);out.computeBoundingBox();out.computeBoundingSphere();return out
}
// gives back {change, id} or why there is no room
function copyPart(v,id){
 if((v.cp?.length||0)>=copyMost)return 'คัดลอกได้สูงสุด '+copyMost+' ชิ้นต่อแบบ'
 if(id.includes(':')){
  let q=leavesOf(v).find(q=>q.key===id);if(!q||q.add!=null)return 'ส่วนนี้คัดลอกไม่ได้';if(q.slant)return 'บานทรงเฉียงคัดลอกไม่ได้';let src=copyFrom(v,id),used=(v.cp||[]).filter(c=>c.k.includes(':')).map(c=>c.n),n=copyFirst;while(used.includes(n))n++;let key=q.type+':'+n,name=q.type==='door'?'บาน':'ลิ้นชัก'
  let next={...v,cp:[...(v.cp||[]),{k:src,n}]},fr=v.fr?.[id],hand=v.pc?.['hand:'+id]===0;if(fr)next.fr={...v.fr,[key]:fr};if(hand)next.pc={...v.pc,['hand:'+key]:0}
  let tint=Object.entries(v.tint||{}).filter(([k])=>/^(door|drawer|tray):\d+$/.test(k)&&k.split(':')[1]===id.split(':')[1]&&(k.startsWith('door')===(q.type==='door')));if(tint.length)next.tint={...v.tint,...Object.fromEntries(tint.map(([k,l])=>[k.replace(/\d+$/,n),l]))}
  next.lf={...v.lf};if(v.lf?.[id])next.lf[key]=[...v.lf[id]]
  // beside the first one; when nothing of this size fits, an empty opening of the piece it can be cut to
  let gap=.003,s=leafSpot(next,key,[q.x1+gap,q.y0]),t=leafSpot(next,key,[q.x0-(q.x1-q.x0)-gap,q.y0]);if(t&&(!s||t.d<s.d-.02))s=t
  if(!s)for(let c of fixCells(next,key)){let w=c[1]-c[0],h=c[3]-c[2];if(q.type==='door')w=Math.min(w,.6);if(w<.12||h<.1)continue;s=leafSpot(next,key,[c[0],c[2]],{size:[w,h],far:.03});if(s)break}
  if(!s)return 'ไม่มีช่องว่างที่ติด'+name+'เพิ่มได้ ลบหรือย่อ'+name+'อื่นก่อน'
  return {change:pickChange(v,{...next,...leafAt(next,key,s)}),id:'leaf|'+key}}
 let q=looseItems(v).find(q=>q.id===id);if(!q)return 'เลือกชิ้นที่จะคัดลอกก่อน';let base=leafPlain(v),src=copyFrom(v,id),next={...v,cp:[...(v.cp||[]),{k:src,n:loose(base).length}]},key=base.length+looseCopies(v).length+'.0'
 let fits=v.pc&&looseFits(v,leafList(v)),pc=fits?{...v.pc}:keepLeaves(v);next.pc=pc;pc['#']=loose(leafList(next)).length;pc[key]=q.off.some(Boolean)?[...q.off]:[0,.1,0]
 if(!looseItems(next).some(e=>e.id===key))return 'ชิ้นนี้คัดลอกไม่ได้'
 // along the thin side first: a shelf up or down, an upright board sideways, a leg along the front
 let s=[0,1,2].map(i=>q.box[i*2+1]-q.box[i*2]),leg=q.box[2]<=.012&&s[1]>s[0]*2&&s[1]>s[2]*2,ax=leg?0:s.indexOf(Math.min(...s)),lim=[-v.w/200,v.w/200,0,v.h/100,-v.d/200,v.d/200],judge=boardJudge(next,key,src),got=null
 // into the middle of the wider free space beside the first one
 let long=0;for(let e of ax===1?[-1,1]:[1,-1]){let from=null,to=null;for(let d=Math.max(.05,s[ax]+.03);d<4;d+=.01){let b=[...q.box];b[ax*2]+=e*d;b[ax*2+1]+=e*d;if(b[ax*2]<lim[ax*2]-.001||b[ax*2+1]>lim[ax*2+1]+.001)break;if(!judge(b).length){from??=d;to=d}else if(from!=null)break}
  if(from!=null&&(!got||to-from>long+.015)){long=to-from;let b=[...q.box],m=e*(Math.round((from+to)*50)/100);b[ax*2]+=m;b[ax*2+1]+=m;got=b}}
 got??=(boardSpot(next,key,q.box,{least:Math.max(.03,s[ax])})||boardSpot(next,key,q.box,{least:Math.max(.03,s[ax]),any:true}))?.box
 if(!got)return 'ไม่มีที่ว่างพอสำหรับ'+q.name+'อีกชิ้น ลองคัดลอกแผ่นชั้นหรือแผ่นกั้นแทน'
 pc[key]=[0,1,2].map(i=>n1((got[i*2]-q.home[i*2])*100));return {change:pickChange(v,next),id:'pc|'+key}
}
const pickChange=(v,next)=>Object.fromEntries(['cp','lf','pc','fr','tint'].filter(k=>JSON.stringify(v[k])!==JSON.stringify(next[k])).map(k=>[k,next[k]&&Object.keys(next[k]).length?next[k]:undefined]))
// the openings of the piece without a front, the largest first
function fixCells(v,skip){
 let R=partRows(v),L=leavesOf(v).filter(q=>!q.off&&q.key!==skip),W=v.w/200,cols=R.x.length?R.x:[{a:-W,b:W,i:0}],out=[];for(let c of cols){let row=R.y.find(y=>!y.at||(c.a+c.b)/2>y.at[0]&&(c.a+c.b)/2<y.at[1])||R.y[0];for(let r of row?.list||[]){if(r.i==='base')continue;let e=[c.a+.004,c.b-.004,r.a+.004,r.b-.004];if(!L.some(q=>Math.min(e[1],q.x1)-Math.max(e[0],q.x0)>.01&&Math.min(e[3],q.y1)-Math.max(e[2],q.y0)>.01))out.push(e)}}
 return out.sort((a,b)=>(b[1]-b[0])*(b[3]-b[2])-(a[1]-a[0])*(a[3]-a[2]))
}
// a copy that is taken away again leaves nothing behind
function dropCopy(v,k){
 let cp=[...v.cp],pc={...v.pc};if(k.includes(':')){let n=+k.split(':')[1],own=o=>o&&noEmpty(Object.fromEntries(Object.entries(o).filter(([q])=>!q.endsWith(':'+n))));cp=cp.filter(c=>c.n!==n||!c.k.includes(':'));return {cp:cp.length?cp:undefined,lf:own(v.lf),fr:own(v.fr),tint:own(v.tint),pc:own(v.pc)}}
 let i=+k.split('.')[0]-leafPlain(v).length,L=looseCopies(v);if(i!==L.length-1)return {pc:{...pc,[k]:0,'#':loose(leafList(v)).length}};delete pc[k];cp.splice(cp.indexOf(L[i]),1);let next={...v,cp:cp.length?cp:undefined};if(Object.keys(pc).every(q=>q==='#'))pc={};else if(pc['#']!=null)pc['#']=loose(leafList(next)).length;return {cp:next.cp,pc:noEmpty(pc)}
}
// a column or a row of a cabinet once more; the piece grows by it
function copyCell(v,axis,col,i){
 let was=planOf(v);if(!was||i==='base')return 'ส่วนนี้คัดลอกไม่ได้';let g=TFW.readGrid(was),l=axis==='x'?g:g[col].cells,R=partRows(v),me=(axis==='x'?R.x:R.y.find(q=>q.col===col)?.list)?.find(q=>q.i===i),D=axis==='x'?'w':'h',cad=segKind(v)==='cad',most=axis==='x'?cad?5:8:cad?6:8
 if(l.length>=most)return 'เพิ่มช่องได้สูงสุด '+most+' ช่อง';if(!me)return 'ส่วนนี้คัดลอกไม่ได้';let size=n1(v[D]+(me.b-me.a)*100);if(size>500)return 'ทั้งชิ้นยาวได้ไม่เกิน 500 ซม.'
 if(axis==='y'&&g.length>1)return 'ตู้หลายช่องคัดลอกได้เฉพาะช่องตามแนวกว้าง';l.splice(i+1,0,JSON.parse(JSON.stringify(l[i])));let G=TFW.writeGrid(g),next={[D]:size,...(cad?{cad:{...v.cad,g:G}}:{mk:{...v.mk,g:G}}),lf:undefined,sw:undefined,pc:undefined,cp:undefined};if(cad){let s=cadSpec({...v,...next});if(!s.ok)return s.errors[0]}return {change:next,at:i+1}
}
function copyWords(v){
 if(!v.cp?.length)return '';let c=x=>+(x*100).toFixed(1),out=leavesOf(v).filter(q=>isCopy(q.key)).map(q=>q.label+' '+c(q.x1-q.x0)+'×'+c(q.y1-q.y0)+' (ห่างซ้าย '+c(q.x0+v.w/200)+' ห่างพื้น '+c(q.y0)+')');for(let q of looseItems(v))if(isCopy(q.id,v))out.push(boardWord(q)+' '+q.note+' (ห่างซ้าย '+c(q.box[0]+v.w/200)+' สูงจากพื้น '+c(q.box[2])+')');return out.length?'เพิ่มจากการคัดลอก '+out.join(', '):''
}
