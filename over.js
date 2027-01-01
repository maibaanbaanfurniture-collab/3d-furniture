// Fronts that share one place. Drawers and doors can be added, moved and copied freely, so two of them may end up over each other,
// hang in the middle of an opening or stand where nothing holds a runner. This file finds such places – check.js lists them with the
// rest – and looks for the nearest thing that can be built: the added front gets an opening of its own, and the door or drawer
// that was there gives way, gets shorter or is taken out.
const overGap=.003
// every front on the outside of a piece, in the numbers of its face: u along it, y up. f: the face, at: how far out it stands
function frontsOf(v){
 return leavesOf(v).filter(q=>q.add==null||!hostOf(v,v.add[q.add])).map(q=>{if(q.add==null)return {q,key:q.key,type:q.type,f:'f',u0:q.x0,u1:q.x1,y0:q.y0,y1:q.y1,at:q.z}
  let a=v.add[q.add],p=placeOf(v,a),u=faceU(a.f,p),z=zoneFor(v,a);return {q,key:q.key,type:q.type,add:q.add,f:a.f,u0:u-a.w/200,u1:u+a.w/200,y0:p.y,y1:p.y+a.h/100,at:Math.abs(a.f==='l'||a.f==='r'?p.x:p.z),zone:z}})
}
// how deep it goes: the box of a drawer, or only the leaf
const overDeep=(v,e)=>{if(e.type!=='drawer')return .02;if(e.add==null)return .35;let a=v.add[e.add],z=e.zone;return Math.max(.12,z?.kind==='bed'?bedDepth(v,a,z.depth):Math.min(z?.depth||.4,(a.d||55)/100,overFree(v,a)))}
const overLap=(a,b,v)=>a.f!==b.f||a.at+.018<b.at-overDeep(v,b)||b.at+.018<a.at-overDeep(v,a)||Math.abs(a.at-b.at)>.04&&(a.type!=='drawer'||b.type!=='drawer')?null:(([u0,u1,y0,y1])=>u1-u0>.0022&&y1-y0>.0022?[u0,u1,y0,y1]:null)([Math.max(a.u0,b.u0),Math.min(a.u1,b.u1),Math.max(a.y0,b.y0),Math.min(a.y1,b.y1)])
// who came last: an added one, then a copy, then one that was moved
const overRank=(v,e)=>e.add!=null?1000+e.add:isCopy(e.key)?500+ +e.key.split(':')[1]:v.lf?.[e.key]||v.sw?.[e.key]?100:0
// the way back from the front of an added drawer to the first board behind it
function overFree(v,a){
 if(hostOf(v,a)||!'fblr'.includes(a.f))return 9;let p=placeOf(v,a),u=faceU(a.f,p),w=a.w/200,h=a.h/100,at=Math.abs(a.f==='l'||a.f==='r'?p.x:p.z),s=a.f==='f'||a.f==='r'?1:-1,side=a.f==='l'||a.f==='r',lap=zoneFor(v,a)?.kind==='face'?.022:.007,free=9 // the front laps over the boards round its opening, the box behind it does not
 for(let q of overItems(v)){let b=q.box,[u0,u1]=side?[b[4],b[5]]:[b[0],b[1]];if(a.f==='b'||a.f==='r')[u0,u1]=[-u1,-u0];if(Math.min(u1,u+w)-Math.max(u0,u-w)<lap&&(u0<u-w||u1>u+w)||Math.min(u1,u+w)-Math.max(u0,u-w)<.004||Math.min(b[3],p.y+h)-Math.max(b[2],p.y)<lap&&(b[2]<p.y||b[3]>p.y+h)||Math.min(b[3],p.y+h)-Math.max(b[2],p.y)<.004)continue;let [n,f]=side?[b[0],b[1]]:[b[4],b[5]];if(s<0)[n,f]=[-f,-n];if(n>at+.014)continue;free=Math.min(free,Math.max(0,at-.003-f))}
 return free
}
// the whole body of a drawer, front to back
const overBody=(v,e)=>{let D=overDeep(v,e),[a,b]=[faceAt(e.f,e.u0,e.y0,e.at-D),faceAt(e.f,e.u1,e.y1,e.at+.016)];return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),e.y0,e.y1,Math.min(a[2],b[2]),Math.max(a[2],b[2])]}
const overCut=(a,b,s=.006)=>Math.min(...[0,2,4].map(i=>Math.min(a[i+1],b[i+1])-Math.max(a[i],b[i])))>s
const overSolid=new WeakMap();function overItems(v){let l=looseItems(v),k=leafList(v),s=overSolid.get(k);if(!s)overSolid.set(k,s=new Map());return l.filter(q=>{let f=s.get(q.id);if(f==null)s.set(q.id,f=isCopy(q.id,v)||boxFull(v,q.id)>.45);return f})}
const overBox=e=>{let [a,b,d]=[faceAt(e.f,e.u0,e.y0,e.at),faceAt(e.f,e.u1,e.y1,e.at+.02),0];return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),e.y0,e.y1,Math.min(a[2],b[2]),Math.max(a[2],b[2])]}
const overOut=e=>e.at+.022 // just before the front
const overTouched=v=>!!(v.add||[]).some(a=>fxTypes[a.t]?.zone)
function overIssues(v){
 let F=frontsOf(v),out=[],seen=new Set(),plain=null
 let tell=(e,kind,more)=>{let q={...e.q,box:overBox(e)};if(e.f!=='f')delete q.key;out.push({id:'leaf|'+e.key,key:e.key,kind,q,front:e,p:faceAt(e.f,(e.u0+e.u1)/2,(e.y0+e.y1)/2,overOut(e)),...more})}
 let pairs=[];for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){let o=overLap(F[i],F[j],v);if(!o)continue;let [a,b]=[F[i],F[j]],ra=overRank(v,a),rb=overRank(v,b);if(!ra&&!rb)continue
  if(a.add==null&&b.add==null){plain??=new Map(leavesOf(fixPlain(v)).map(q=>[q.key,q]));let [p,q]=[a,b].map(e=>plain.get(copyFrom(v,e.key)));if(!isCopy(a.key)&&!isCopy(b.key)&&p&&q&&Math.min(p.x1,q.x1)-Math.max(p.x0,q.x0)>.0022&&Math.min(p.y1,q.y1)-Math.max(p.y0,q.y0)>.0022)continue}
  if(rb<ra||rb===ra&&j<i)[a,b]=[b,a];pairs.push([b,a,o,(o[1]-o[0])*(o[3]-o[2])])}
 for(let [e,other,o] of pairs.sort((a,b)=>b[3]-a[3])){if(seen.has(e.key))continue;seen.add(e.key);tell(e,'over',{other:other.q,area:{f:e.f,u0:o[0],u1:o[1],y0:o[2],y1:o[3],at:Math.max(e.at,other.at)+.004},p:faceAt(e.f,(o[0]+o[1])/2,(o[2]+o[3])/2,Math.max(e.at,other.at)+.022)})}
 // an added front with a place of its own: does anything hold it
 for(let e of F){if(e.add==null||seen.has(e.key))continue;let bad=overHold(v,e,F);if(bad)tell(e,bad.kind,bad)}
 return out
}
// a drawer stands on a shelf, hangs under a top or reaches from side to side; a door needs an upright for its hinges
function overHold(v,e,F){
 let a=v.add[e.add],z=e.zone,eps=.007;if(!z)return null;let w=e.u1-e.u0,h=e.y1-e.y0
 if(z.kind==='bed'){if(bedDepth(v,a,z.depth)<.20)return {kind:'corner'};return null}
 if(a.t==='drawer'&&z.kind!=='face'){
  let low=e.y0-z.y[0]<eps,high=z.y[1]-e.y1<eps,sides=e.u0-z.a[0]<eps&&z.a[1]-e.u1<eps,on=F.some(o=>o!==e&&o.f===e.f&&Math.abs(o.at-e.at)<.04&&Math.abs(o.y1-e.y0)<.009&&Math.min(o.u1,e.u1)-Math.max(o.u0,e.u0)>w*.6)
  if(z.kind==='under'?!high&&!sides:!low&&!high&&!sides&&!on)return {kind:'rest',under:z.kind==='under'};
 }
 if(a.t==='drawer'){ // nothing of the piece and no drawer from another side may stand in its way
  let b=overBody(v,e);if(overFree(v,a)<.20)return {kind:'cross'}
  if(F.some(o=>o!==e&&o.f!==e.f&&o.type==='drawer'&&(o.add==null||o.add<e.add)&&overCut(b,overBody(v,o))))return {kind:'corner',in:true}}
 if(z.kind!=='face'&&a.t==='drawer')return null
 if(e.f!=='f'||a.t==='flap'||a.t==='slide')return null
 let q={key:e.key,type:a.t==='drawer'?'drawer':'door',z:e.at+(z.kind==='face'?0:.02),base:[9,9,9,9]},right=a.t==='door'&&fxSwing(a),bad=leafJudge(v,q)(e.u0,e.u1,e.y0,e.y1,right).find(b=>b.kind!=='blind'&&(z.kind==='face'||b.kind==='hinge'));if(!bad)return null
 let Z=e.at+.024,y=(e.y0+e.y1)/2,m=Math.min(.10,h*.2),x=right?e.u1:e.u0,s=right?-1:1
 if(bad.kind==='hinge'){let up=[x+s*.02,e.y1-m,Z,bad.up],lo=[x+s*.02,e.y0+m,Z,bad.low];return {...bad,right,p:(bad.up?lo:up).slice(0,3),marks:[up,lo]}}
 if(bad.kind==='rail'){let l=[e.u0+.01,y,Z,bad.left],r=[e.u1-.01,y,Z,bad.right];return {...bad,p:(bad.left?r:l).slice(0,3),marks:[l,r]}}
 return bad
}
// does a built-in front lie behind this one: then it is set on top of it, otherwise it closes flush with the others
function overLeaf(v,a){if(a.f!=='f'||hostOf(v,a))return false;let p=placeOf(v,a),w=a.w/200,h=a.h/100;return leavesOf(v).some(q=>q.base&&!q.off&&Math.abs(q.z-p.z)<.04&&Math.max(0,Math.min(q.x1,p.x+w)-Math.max(q.x0,p.x-w))*Math.max(0,Math.min(q.y1,p.y+h)-Math.max(q.y0,p.y))>a.w*a.h/1e4*.12)}
const overWord={
 over:(e,n,cm)=>[n+'ซ้อนกับ'+gapWord(e.other.label||e.other.name||'ชิ้นอื่น').trim(),'สองชิ้นทับกัน '+cm(e.area.u1-e.area.u0)+' × '+cm(e.area.y1-e.area.y0)+' ซม. อยู่ที่เดียวกันไม่ได้ เปิดแล้วชนกัน และไม่มีที่ติดรางหรือบานพับ','แต่ละชิ้นต้องมีช่องของตัวเอง เว้นร่องระหว่างกัน 3 มม.'],
 rest:(e,n)=>[n+'ลอยอยู่กลางช่อง',e.under?'กล่องลิ้นชักไม่ชิดใต้แผ่นบน จึงไม่มีที่แขวนราง':'กล่องลิ้นชักไม่แตะชั้นล่าง แผ่นบน หรือแผ่นข้างทั้งสองด้าน จึงไม่มีที่ยึดราง',e.under?'ต้องแขวนชิดใต้แผ่นบน':'วางบนชั้น แขวนใต้แผ่นบน หรือกว้างเต็มช่อง'],
 corner:(e,n)=>[n+'ชนกับลิ้นชักอีกด้าน',e.in?'กล่องลิ้นชักจากสองด้านกินที่ซ้อนกันอยู่ข้างใน ปิดพร้อมกันไม่ได้':'กล่องลิ้นชักสองด้านมาเจอกันที่มุมเตียง เหลือความลึกไม่ถึง 20 ซม.',e.in?'ข้างในต้องมีที่ให้กล่องลิ้นชักเพียงใบเดียว':'เว้นมุมให้ลิ้นชักด้านเดียว']
}
// ---- the nearest thing that can be built
const overMost=90
function overFind(v,e){
 let hard=l=>l.filter(x=>!x.soft).length,was=fixList(v),now=hard(was),had=new Set(was.map(x=>x.id)),clean=c=>{let n={...v,...c};for(let k in c)if(c[k]===undefined)delete n[k];return n}
 let good=c=>{let l=fixList(clean(c));return !l.some(x=>!x.soft&&(x.id===e.id||!had.has(x.id)))&&hard(l)<now}
 return e.front.add==null?overOwn(v,e,good):overAdded(v,e,good,clean)
}
// a front of the piece itself, or a copy of one: cut back to its opening, moved beside, made smaller, or back where it was
function overOwn(v,e,good){
 let key=e.key,q=leavesOf(v).find(q=>q.key===key);if(!q)return null;let others=leavesOf(v).filter(p=>p!==q&&!p.off&&Math.abs(p.z-q.z)<.04&&Math.min(p.x1,q.x1)-Math.max(p.x0,q.x0)>.0015&&Math.min(p.y1,q.y1)-Math.max(p.y0,q.y0)>.0015),C=[],r=[q.x0,q.x1,q.y0,q.y1],least=q.type==='door'?[.12,.18]:[.15,.08]
 let cut=(r,p)=>[[p.x1+overGap,r[1],r[2],r[3]],[r[0],p.x0-overGap,r[2],r[3]],[r[0],r[1],p.y1+overGap,r[3]],[r[0],r[1],r[2],p.y0-overGap]],all=[r];for(let p of others.slice(0,3))all=all.flatMap(r=>Math.min(p.x1,r[1])-Math.max(p.x0,r[0])>.0015&&Math.min(p.y1,r[3])-Math.max(p.y0,r[2])>.0015?cut(r,p):[r])
 if(!q.slant)for(let n of all)if(n[1]-n[0]>=least[0]&&n[3]-n[2]>=least[1]){let lost=1-(n[1]-n[0])*(n[3]-n[2])/((r[1]-r[0])*(r[3]-r[2]));C.push({cost:lost*.5,rect:n,say:'ย่อเหลือ '+overSize(n)+' ให้พอดีช่องที่ว่าง',name:'ย่อให้พอดี'})}
 let s=leafSpot(v,key,null);if(s)C.push({cost:s.d+.02,rect:[s.x0,s.x1,s.y0,s.y1],flip:s.flip,say:overMove([s.x0,s.x1,s.y0,s.y1],r)+(s.flip?' และย้ายมือจับไปอีกข้าง':'')})
 C.sort((a,b)=>a.cost-b.cost);for(let c of C.slice(0,10)){let change=leafAt(v,key,{x0:c.rect[0],x1:c.rect[1],y0:c.rect[2],y1:c.rect[3],flip:c.flip});if(good(change))return {change,say:c.say,name:c.name,frame:[...c.rect,q.z]}}
 for(let k of [.85,.7,.55]){let s=leafSpot(v,key,null,{size:[(r[1]-r[0])*k,(r[3]-r[2])*(q.type==='door'?1:k)]});if(!s)continue;let change=leafAt(v,key,s);if(good(change))return {change,say:'ย่อเหลือ '+overSize([s.x0,s.x1,s.y0,s.y1])+' แล้ววางในช่องที่ว่าง',frame:[s.x0,s.x1,s.y0,s.y1,q.z]}}
 if(isCopy(key))return {change:dropCopy(v,key),say:'ในขนาดนี้ไม่มีช่องว่างสำหรับชิ้นนี้',name:'เอาชิ้นที่ซ้อนออก'}
 let {[key]:_,...lf}=v.lf||{},change={lf:noEmpty(lf)};if(v.sw?.[key]!==undefined&&!good(change))change.sw=undefined;return {change,say:'กลับที่เดิม'}
}
const overNames=l=>l.map(p=>p.q.label).join(' และ')
const overSize=r=>Math.round((r[1]-r[0])*100)+' × '+Math.round((r[3]-r[2])*100)+' ซม.'
const overMove=(n,r)=>{let t=dirWords((n[0]+n[1]-r[0]-r[1])*50,(n[2]-r[2])*100);return t?'ย้าย'+t+(/\d$/.test(t)?' ซม.':''):'ตั้งให้ชิดพอดี'}
// an added front: into the free part of an opening, or an opening is made for it in the doors and drawers that are there
function overAdded(v,e,good,clean){
 let i=e.front.add,a=v.add[i],r=[e.front.u0,e.front.u1,e.front.y0,e.front.y1],W=r[1]-r[0],H=r[3]-r[2],cu=(r[0]+r[1])/2,cy=(r[2]+r[3])/2,leafy=fxLeafy(a.t),k=fxTypes[a.t],lim=[Math.max(.20,k.w[0]/100),k.w[1]/100,Math.max(leafy?.20:.08,k.h[0]/100),k.h[1]/100],C=[]
 let F=frontsOf(v).filter(o=>o.add!==i),base=leavesOf(v).filter(q=>q.base&&!q.off&&!q.slant)
 let put=(z,R,extra={},pen=0)=>{let w=Math.floor((R[1]-R[0])*100+.01)/100,h=Math.floor((R[3]-R[2])*100+.01)/100;if(w<lim[0]-.001||w>lim[1]+.001||h<lim[2]-.001||h>lim[3]+.001)return
  // whole centimetres: what is left over goes to the side away from the door that gives way
  let u=Math.max(R[0]+w/2,Math.min(R[1]-w/2,(R[0]+R[1])/2)),y=extra.up?R[3]-h:R[2],cost=Math.hypot((u-cu),(y+h/2)-cy)+.45*(Math.abs(w-W)+Math.abs(h-H))+pen;C.push({cost,z,R:[u-w/2,u+w/2,y,y+h],...extra})}
 for(let z of zonesOf(v)){
  if(leafy&&z.kind!=='face'&&z.kind!=='bay')continue;let side=z.f===e.front.f?0:.6,others=F.filter(o=>o.f===z.f&&Math.abs(o.at-z.at)<.04&&Math.min(o.u1,z.a[1])-Math.max(o.u0,z.a[0])>.002&&Math.min(o.y1,z.y[1])-Math.max(o.y0,z.y[0])>.002),[z0,z1]=z.a,[b0,b1]=z.y,zw=z1-z0,zh=b1-b0
  let hit=R=>others.some(o=>Math.min(o.u1,R[1])-Math.max(o.u0,R[0])>.0018&&Math.min(o.y1,R[3])-Math.max(o.y0,R[2])>.0018)
  // free places, whole or smaller, along the edges and beside the others
  for(let w of new Set([W,zw,W*.8,W*.6].map(w=>Math.min(w,zw))))for(let h of new Set([H,leafy?zh:H,H*.8,H*.6,z.kind==='bed'?zh:H].map(h=>Math.min(h,zh)))){
   let us=[cu-w/2,z0,z1-w,(z0+z1-w)/2,...others.flatMap(o=>[o.u1+overGap,o.u0-w-overGap])],ys=z.kind==='bed'?[b0]:[r[2],b0,b1-h,...others.flatMap(o=>[o.y1+overGap,o.y0-h-overGap])]
   for(let u of us)for(let y of ys){u=Math.max(z0,Math.min(z1-w,u));y=Math.max(b0,Math.min(b1-h,y));let R=[u,u+w,y,y+h];if(!hit(R))put(z,R,{up:Math.abs(y+h-b1)<.002},side)}}
  if(z.kind!=='face'||z.f!=='f')continue
  // the fronts of the piece that stand here, one opening at a time: two doors before one opening belong together
  let mine=others.filter(o=>o.add==null&&base.some(q=>q.key===o.key)),used=new Set(),adds=others.filter(o=>o.add!=null)
  for(let o of mine){if(used.has(o.key))continue;let g=[o];used.add(o.key);if(o.type==='door'){let t=mine.find(p=>p!==o&&!used.has(p.key)&&p.type==='door'&&Math.abs(p.y0-o.y0)<.02&&Math.abs(p.y1-o.y1)<.02&&(Math.abs(p.u0-o.u1)<.012||Math.abs(p.u1-o.u0)<.012)&&sameCell(v,base.find(q=>q.key===p.key),base.find(q=>q.key===o.key)));if(t){g.push(t);used.add(t.key)}}
   let c=[Math.min(...g.map(p=>p.u0)),Math.max(...g.map(p=>p.u1)),Math.min(...g.map(p=>p.y0)),Math.max(...g.map(p=>p.y1))],free=R=>!adds.some(p=>Math.min(p.u1,R[1])-Math.max(p.u0,R[0])>.0018&&Math.min(p.y1,R[3])-Math.max(p.y0,R[2])>.0018),names=overNames(g),ch=c[3]-c[2]
   if(o.type==='door'){
    // above or below the door, which gets shorter
    for(let h of new Set([H,H*.85,H*.7,H*1.15,H*1.3,.15,.18,.20,.25].map(h=>Math.round(h*100)/100)))for(let up of [false,true]){let rest=ch-h-overGap;if(rest<.25)continue;let R=up?[c[0],c[1],c[3]-h,c[3]]:[c[0],c[1],c[2],c[2]+h];if(free(R))put(z,R,{up,shrink:g.map(p=>p.key),line:up?c[3]-h-overGap:c[2]+h+overGap,names},side)}}
   else{ // in the place of drawers that are there: one, or some on top of each other
    let run=[o];for(;;){let R=[c[0],c[1],Math.min(...run.map(p=>p.y0)),Math.max(...run.map(p=>p.y1))];if(free(R)&&R[3]-R[2]<=lim[3]+.001)put(z,R,{gone:run.map(p=>p.key),names:overNames(run)},side+.03*run.length);let t=mine.find(p=>p.type==='drawer'&&!run.includes(p)&&Math.abs(p.u0-o.u0)<.02&&Math.abs(p.u1-o.u1)<.02&&Math.abs(p.y0-R[3])<.02);if(!t||run.length>2)break;run.push(t)}}
   // or instead of it altogether
   if(o.type==='door'&&free(c))put(z,c,{gone:g.map(p=>p.key),names},side+.10)}}
 C.sort((a,b)=>a.cost-b.cost);let tried=new Set(),n=0
 for(let c of C){let id=c.R.map(x=>Math.round(x*200)).join()+c.z.f+(c.gone||c.shrink||'');if(tried.has(id))continue;tried.add(id);if(++n>overMost)break
  let change=overBuild(v,i,c);if(!change)continue;let nx=clean(change),nF=frontsOf(nx),me=nF.find(x=>x.add===i);if(!me||nF.some(x=>x!==me&&overLap(me,x,nx))||overHold(nx,me,nF)||!good(change))continue;let same=c.z.f===e.front.f,box=overBox({f:c.z.f,u0:c.R[0],u1:c.R[1],y0:c.R[2],y1:c.R[3],at:c.z.at})
  let big=Math.abs(c.R[1]-c.R[0]-W)>.006||Math.abs(c.R[3]-c.R[2]-H)>.006,say=(big?'ขนาด '+overSize(c.R)+' ':'')+(c.gone?'แทนที่'+c.names:c.shrink?(c.up?'ไว้ด้านบน ':'ไว้ด้านล่าง ')+'และย่อ'+gapWord(c.names)+'ให้พอดี':same?overMove(c.R,r):'ย้ายไปอีกด้าน');return {change,say,name:c.gone||c.shrink?'ปรับให้ผลิตได้':undefined,...(c.z.f==='f'?{frame:[...c.R,c.z.at]}:{cube:box})}}
 // nothing left: without it the piece can be built
 let cutOut=cutFx(v.add,(_,j)=>j===i).list,change={add:cutOut};return {change,say:'ในขนาดนี้ไม่มีช่องที่ใส่ชิ้นนี้ได้',name:'เอาชิ้นที่ซ้อนออก',drop:true}
}
// puts an added front into a place and lets the fronts of the piece give way
function overBuild(v,i,c){
 let n={...v,add:[...v.add]},a={...n.add[i],f:c.z.f,w:Math.round((c.R[1]-c.R[0])*100),h:Math.round((c.R[3]-c.R[2])*100)};if(a.t==='drawer'&&c.z.kind!=='bed')a.d=Math.round(Math.min(55,c.z.depth*100));n.add[i]=share(v,a,new T.Vector3(...faceAt(c.z.f,(c.R[0]+c.R[1])/2,c.R[2],c.z.at)))
 let change={add:n.add}
 if(c.shrink)for(let key of c.shrink){let q=leavesOf(n).find(q=>q.key===key);if(!q)return null;let x=leafAt(n,key,{x0:q.x0,x1:q.x1,y0:c.up?q.y0:c.line,y1:c.up?c.line:q.y1});n={...n,...x};change.lf=x.lf}
 if(c.gone){let pc={...n.pc};for(let key of c.gone)pc[key]=0;change.pc=pc}
 return change
}
// every place that cannot be built, one after the other, until nothing is left that has a way out
function fixAll(){
 if(isProp(o)||isWindow(o)||isDecor(o))return;let v={...o},n=0,out=0;for(let g=0;g<18;g++){let l=fixList(v).filter(e=>!e.soft);if(!l.length)break;let done=false;for(let e of l){let f=fixFor(v,e);if(!f)continue;let w={...v,...f.change};for(let k in f.change)if(f.change[k]===undefined)delete w[k];if(f.drop||fixList(w).filter(e=>!e.soft).length<l.length){v=w;n++;if(f.drop)out++;done=true;break}}if(!done)break}
 if(!n)return notify('จุดนี้ต้องย่อหรือย้ายชิ้นอื่นก่อน');stage?.select?.(-1);if(siz)closeSize();for(let k of ['add','lf','pc','cp','sw'])if(v[k]===undefined)delete o[k];else o[k]=v[k];fixAsk=null;settings();let left=fixList(o).filter(e=>!e.soft).length;notify('ปรับให้แล้ว '+n+' จุด'+(out?' (เอาออก '+out+' ชิ้นที่ไม่มีช่องให้ใส่)':'')+(left?' เหลืออีก '+left+' จุด':' ผลิตได้ทุกจุด')+' กดย้อนกลับได้')
}
