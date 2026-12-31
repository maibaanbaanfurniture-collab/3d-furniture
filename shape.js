// Room outlines. A room is a w × d rectangle with rectangular pieces cut away: v.cuts=[{x,z,w,d}] in metres, measured from
// the back left corner. L, U, T and Z shaped rooms and columns all come from the same list. Everything returned by
// roomShape() is in room coordinates, with the middle of the full rectangle at 0,0.
const maxCuts=8,minCut=.2
const cmOf=x=>Math.round(x*100)
function cutOk(c,w,d){return c&&['x','z','w','d'].every(k=>typeof c[k]==='number'&&c[k]>=0&&Math.abs(c[k]*100-cmOf(c[k]))<.00001)&&c.w>=minCut&&c.d>=minCut&&cmOf(c.x)+cmOf(c.w)<=cmOf(w)&&cmOf(c.z)+cmOf(c.d)<=cmOf(d)}
let shapeMemo=[]
function roomShape(v){
 let cuts=(v.cuts||[]).filter(c=>c.w>0&&c.d>0),key=JSON.stringify([v.w,v.d,cuts,v.posts]),old=shapeMemo.find(m=>m.key===key);if(old)return old.shape
 let W=cmOf(v.w),D=cmOf(v.d),line=(n,k,s)=>[...new Set([0,n,...cuts.flatMap(c=>[cmOf(c[k]),cmOf(c[k])+cmOf(c[s])]).filter(q=>q>0&&q<n)])].sort((a,b)=>a-b)
 let xs=line(W,'x','w'),zs=line(D,'z','d'),nx=xs.length-1,nz=zs.length-1,box=cuts.map(c=>[cmOf(c.x),cmOf(c.z),cmOf(c.x)+cmOf(c.w),cmOf(c.z)+cmOf(c.d)])
 let floor=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;floor.push(!box.some(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]))}
 let on=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&floor[j*nx+i],mx=q=>(q-W/2)/100,mz=q=>(q-D/2)/100
 let cells=[],area=0;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(on(i,j)){cells.push({x0:mx(xs[i]),x1:mx(xs[i+1]),z0:mz(zs[j]),z1:mz(zs[j+1])});area+=(xs[i+1]-xs[i])*(zs[j+1]-zs[j])}
 // is the floor still in one piece?
 let left=new Set(floor.map((f,k)=>f?k:-1).filter(k=>k>=0)),pieces=0
 while(left.size){pieces++;let todo=[left.values().next().value];left.delete(todo[0]);while(todo.length){let k=todo.pop(),i=k%nx,j=(k-i)/nx;for(let [a,b] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]])if(on(a,b)&&left.delete(b*nx+a))todo.push(b*nx+a)}}
 // the wall runs by the side they stand on: B at the back looks to the front, L at the left looks to the right (walls); F at
 // the front and R at the right look the other way (open). Whichever stand behind the room for the current view are drawn
 let walls=[],open=[]
 function run(k,p,list,at,gap){let cur=null;for(let q of list){if(q.on){let g=gap(q.i);if(cur&&cur.b===q.a){cur.b=q.b;cur.gap=Math.min(cur.gap,g)}else{cur={k,p,a:q.a,b:q.b,gap:g};at.push(cur)}}else cur=null}}
 for(let j=0;j<=nz;j++){let row=f=>Array.from({length:nx},(_,i)=>({i,on:f(i),a:mx(xs[i]),b:mx(xs[i+1])}))
  run('B',mz(zs[j]),row(i=>on(i,j)&&!on(i,j-1)),walls,i=>{let q=j-1;while(q>=0&&!on(i,q))q--;return q<0?1e3:(zs[j]-zs[q+1])/100})
  run('F',mz(zs[j]),row(i=>on(i,j-1)&&!on(i,j)),open,i=>{let q=j;while(q<nz&&!on(i,q))q++;return q>=nz?1e3:(zs[q]-zs[j])/100})}
 for(let i=0;i<=nx;i++){let row=f=>Array.from({length:nz},(_,j)=>({i:j,on:f(j),a:mz(zs[j]),b:mz(zs[j+1])}))
  run('L',mx(xs[i]),row(j=>on(i,j)&&!on(i-1,j)),walls,j=>{let q=i-1;while(q>=0&&!on(q,j))q--;return q<0?1e3:(xs[i]-xs[q+1])/100})
  run('R',mx(xs[i]),row(j=>on(i-1,j)&&!on(i,j)),open,j=>{let q=i;while(q<nx&&!on(q,j))q++;return q>=nx?1e3:(xs[q]-xs[i])/100})}
 for(let w of open){w.len=w.b-w.a;w.mid=(w.a+w.b)/2}
 // every side has a name that stays the same when the room is resized: the outermost back wall is B0, and so on
 for(let k of 'BLFR'){let way=k==='B'||k==='L'?1:-1,row=[...walls,...open].filter(w=>w.k===k).sort((p,q)=>(p.p-q.p)*way||p.a-q.a);row.forEach((w,i)=>{w.key=k+i;w.name=sideNames[k]+(row.length>1?' '+(i+1):'')})}
 for(let w of walls){w.len=w.b-w.a;w.inner=walls.some(q=>q.k!==w.k&&q.p===w.a&&q.a===w.p);w.outer=walls.some(q=>q.k!==w.k&&q.p===w.b&&q.b===w.p)}
 let holes=box.map(b=>({x0:mx(b[0]),z0:mz(b[1]),x1:mx(b[2]),z1:mz(b[3])})),X=W/200,Z=D/200,cols=(v.posts||[]).map(p=>({x0:p.x-p.w/2-X,x1:p.x+p.w/2-X,z0:p.z-p.d/2-Z,z1:p.z+p.d/2-Z})),shut=[...holes,...cols]
 let inside=(x,z,pad=0)=>Math.abs(x)<=X-pad&&Math.abs(z)<=Z-pad&&!shut.some(h=>x>h.x0-pad&&x<h.x1+pad&&z>h.z0-pad&&z<h.z1+pad)
 // nearest place where something with half size hx × hz stands completely on the floor
 function fit(x,z,hx,hz){
  if(!shut.length)return [x,z]
  let e=1e-6,grown=shut.map(h=>[h.x0-hx,h.z0-hz,h.x1+hx,h.z1+hz]),ok=(a,b)=>!grown.some(g=>a>g[0]+e&&a<g[2]-e&&b>g[1]+e&&b<g[3]-e);if(ok(x,z))return [x,z]
  let mX=Math.max(0,X-hx),mZ=Math.max(0,Z-hz),pick=(q,m,i)=>[q,...grown.flatMap(g=>[g[i],g[i+2]]).filter(n=>Math.abs(n)<=m+e),-m,m],best=null,B=1e9
  for(let a of pick(x,mX,0))for(let b of pick(z,mZ,1)){let d=(a-x)**2+(b-z)**2;if(d<B&&ok(a,b)){B=d;best=[a,b]}}
  return best||[x,z]
 }
 // the largest clear rectangle, preferably with a real wall behind it: sample furniture is arranged in it
 let main=null,score=-1,sum=Array.from({length:nz+1},()=>new Int32Array(nx+1));for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)sum[j+1][i+1]=sum[j][i+1]+sum[j+1][i]-sum[j][i]+(on(i,j)?1:0)
 for(let j0=0;j0<nz;j0++)for(let i0=0;i0<nx;i0++)if(on(i0,j0))for(let j1=j0+1;j1<=nz;j1++)for(let i1=i0+1;i1<=nx;i1++){if(sum[j1][i1]-sum[j0][i1]-sum[j1][i0]+sum[j0][i0]!==(j1-j0)*(i1-i0))break
  let back=0;for(let i=i0;i<i1;i++)if(!on(i,j0-1))back+=xs[i+1]-xs[i];let w=xs[i1]-xs[i0],d=zs[j1]-zs[j0],s=w*d*(.5+.5*back/w)*Math.min(1,Math.min(w,d)/260);if(s>score){score=s;main={x0:mx(xs[i0]),x1:mx(xs[i1]),z0:mz(zs[j0]),z1:mz(zs[j1]),x:mx((xs[i0]+xs[i1])/2),z:mz((zs[j0]+zs[j1])/2),w:w/100,d:d/100}}}
 let shape={cells,holes,pillars:cols,area:area/1e4,pieces,walls,open,inside,fit,main,cut:shut.length>0}
 shapeMemo.unshift({key,shape});shapeMemo.length=Math.min(shapeMemo.length,12);return shape
}
// which way a wall looks into the room, and how something hung on it is turned
const sideNames={B:'ด้านหลัง',R:'ด้านขวา',F:'ด้านหน้า',L:'ด้านซ้าย'}
// how high the walls are, and the colour of one side: v.h in metres, v.paint={B0:'#98aa95'} for the sides painted by themselves
const lowWall=2.4,highWall=6,wallHigh=v=>v.h||2.7,wallTone=(v,key)=>v.paint?.[key]||v.wall
const highOk=h=>h===undefined||typeof h==='number'&&h>=lowWall&&h<=highWall&&Math.abs(h*100-Math.round(h*100))<.00001
const paintOk=p=>p===undefined||!!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length<=60&&Object.entries(p).every(([k,c])=>/^[BLFR]\d{1,2}$/.test(k)&&typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c))
const wallWay={B:[0,1,0],L:[1,0,90],F:[0,-1,180],R:[-1,0,270]},alongX=k=>k==='B'||k==='F'
// A side of a room is a wall, a railing or nothing at all: v.sides={F0:'rail'}. A side that is not named is a wall
const sideKinds=[['wall','ผนังทึบ'],['rail','ราวเหล็ก'],['glass','ราวกระจก'],['wood','ราวไม้'],['none','เปิดโล่ง']],railHigh=1
const sideOf=(v,key)=>v?.sides?.[key]||'wall',isWall=(v,w)=>sideOf(v,w.key)==='wall'
const sidesOk=p=>p===undefined||!!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length<=60&&Object.entries(p).every(([k,c])=>/^[BLFR]\d{1,2}$/.test(k)&&['rail','glass','wood','none'].includes(c))
// the side something hangs on: of those that look the same way the one nearest to where it was put
function sideAt(list,r){let k=wallWay[r.wall]?r.wall:'L',l=list.filter(w=>w.k===k);if(!l.length)return null;let edge=r.line??(k==='F'||k==='R'?Math.max:Math.min)(...l.map(w=>w.p)),score=w=>Math.abs(w.p-edge)+Math.max(0,w.a-r.u,r.u-w.b)*.5+((w.b-w.a)*100<r.v.w-1?1.5:0);return l.sort((a,b)=>score(a)-score(b))[0]}
// doors and windows wait out of sight while their side has no wall
const asleep=(v,r)=>{if(!v.sides||!onWall(r.v))return false;let s=roomShape(v),w=sideAt([...s.walls,...s.open],r);return !!w&&!isWall(v,w)}
// Whether a point outside of the floor lies behind a side that is there: a wall to its full height, a railing up to the hand rail.
// Gives the way back to the floor [x,z,how far], or null
function behindSide(v,shape,x,z,y,most=.45){
 let best=null;for(let w of [...shape.walls,...shape.open]){let f=alongX(w.k),u=f?x:z,p=f?z:x,n=wallWay[w.k],out=(w.p-p)*(f?n[1]:n[0]);if(out<-.001)continue;let far=Math.hypot(out,Math.max(0,w.a-u,u-w.b));if(far<most&&(!best||far<best.far-1e-4))best={far,out,w,n}}
 if(!best)for(let h of shape.pillars){if(x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1){let l=[[h.x1-x,1,0],[x-h.x0,-1,0],[h.z1-z,0,1],[z-h.z0,0,-1]].sort((a,b)=>a[0]-b[0])[0];return [l[1],l[2],l[0]]}}
 if(!best)return null;let k=sideOf(v,best.w.key);return y>(k==='wall'?wallHigh(v):k==='none'?0:railHigh)?null:[best.n[0],best.n[1],best.out]
}
// seen from az the walls behind the room look at the viewer; those in front show their back and are left out.
// az null = inside the room (photos), where only the back and the left wall belong to the picture; from above all are shown
const wallFaces=(k,az,el=.5)=>az===null?k==='B'||k==='L':el>1.4||wallWay[k][0]*Math.sin(az)+wallWay[k][1]*Math.cos(az)>.02
// a wall that stands in front of floor is drawn see-through, so no part of the room is ever hidden
function hidesFloor(shape,w,az,el,high=2.7){
 if(!shape.cut||w.gap>999||w.len<=1&&w.gap<=1||el>1.4)return false
 let c=1/Math.tan(el),n=0,hit=0
 for(let i=0;i<9;i++)for(let y=.25;y<high;y+=high/6.75){let u=w.a+w.len*(i+.5)/9,x=(alongX(w.k)?u:w.p)-y*c*Math.sin(az),z=(alongX(w.k)?w.p:u)-y*c*Math.cos(az);n++;if(shape.inside(x,z,-.001))hit++}
 return hit/n>.04
}

// ---- drawing the outline: a small floor plan where pieces are cut away with the pointer
const shapeNames=['สี่เหลี่ยม','ตัว L','ตัว U','ตัว T','ตัว Z','กากบาท'],shapeIcons=['M4 4h16v16H4z','M4 4h16v8h-8v8H4z','M4 4h16v16h-5v-8H9v8H4z','M3 4h18v7h-6v9H9v-9H3z','M4 4h10v6h6v10H10v-6H4z','M9 3h6v6h6v6h-6v6H9v-6H3V9h6z']
let cutSel=-1
function presetCuts(k,w,d){
 let r=(x,m)=>Math.min(m,Math.max(minCut,Math.round(x*10)/10)),c=(x,z,a,b)=>({x:cmOf(x)/100,z:cmOf(z)/100,w:a,d:b})
 if(k===1){let a=r(w*.45,w-.2),b=r(d*.4,d-.2);return [c(w-a,d-b,a,b)]}
 if(k===2){let a=r(w*.36,w-.4),b=r(d*.45,d-.2);return [c(Math.round((w-a)*50)/100,d-b,a,b)]}
 if(k===3){let a=r(w*.3,w/2-.1),b=r(d*.45,d-.2);return [c(0,d-b,a,b),c(w-a,d-b,a,b)]}
 if(k===4){let a=r(w*.4,w/2-.1),b=r(d*.35,d/2-.1);return [c(w-a,0,a,b),c(0,d-b,a,b)]}
 if(k===5){let a=r(w*.28,w/2-.1),b=r(d*.28,d/2-.1);return [c(0,0,a,b),c(w-a,0,a,b),c(0,d-b,a,b),c(w-a,d-b,a,b)]}
 return []
}
const flipCuts=(list,w,d,x)=>list.map(c=>x?{...c,x:cmOf(w-c.x-c.w)/100}:{...c,z:cmOf(d-c.z-c.d)/100})
const cutsKey=l=>JSON.stringify(l.map(c=>[c.x,c.z,c.w,c.d].map(cmOf)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]))
function presetOf(v){let k=cutsKey(v.cuts);return shapeNames.findIndex((_,i)=>{let p=presetCuts(i,v.w,v.d),q=flipCuts(p,v.w,v.d,true);return [p,q,flipCuts(p,v.w,v.d,false),flipCuts(q,v.w,v.d,false)].some(l=>cutsKey(l)===k)})}
// keep pieces against the wall they were cut from when the room gets larger or smaller
function refitCuts(v,w0,d0){
 for(let [p,s,n0,n] of [['x','w',cmOf(w0),cmOf(v.w)],['z','d',cmOf(d0),cmOf(v.d)]])if(n!==n0)for(let c of v.cuts){let a=cmOf(c[p]),b=a+cmOf(c[s]);if(b===n0){if(a===0)b=n;else if(n-(b-a)<20){a=Math.min(n-20,Math.round(a/n0*n));b=n}else{a+=n-n0;b=n}}else if(b>n){a=Math.max(0,a-(b-n));b=Math.min(b,n)}c[p]=Math.max(0,a)/100;c[s]=(b-Math.max(0,a))/100}
 v.cuts=v.cuts.filter(c=>cutOk(c,v.w,v.d)&&!(cmOf(c.w)===cmOf(v.w)&&cmOf(c.d)===cmOf(v.d)));if(cutSel>=v.cuts.length)cutSel=-1
}
function shapeIssue(v){let s=roomShape(v);return !s.cells.length?'ตัดออกหมดทั้งห้องแล้ว ลดขนาดส่วนที่ตัดลง':s.pieces>1?'ห้องขาดเป็น '+s.pieces+' ส่วน ลดหรือเลื่อนส่วนที่ตัดให้พื้นเชื่อมถึงกัน':''}
function shapeHTML(){
 let ico=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
 return '<fieldset class="shapeBox"><legend>รูปทรงห้อง'+tipDot('shape')+'</legend><div class="shapes">'+shapeNames.map((n,k)=>'<button type="button" data-shape="'+k+'">'+ico(shapeIcons[k])+n+'</button>').join('')+'</div>'+
 '<svg id="planMap" role="application" tabindex="0" aria-label="ผังห้อง ลากเพื่อตัดบางส่วนออก"></svg><p class="mapHint" id="mapHint"></p><div class="stairNow" hidden></div>'+
 '<div class="shapeTools"><button type="button" data-do="add">'+ico('M12 5v14M5 12h14')+'ตัดเพิ่ม</button><button type="button" data-do="fx">'+ico('M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5')+'พลิกซ้าย–ขวา</button><button type="button" data-do="fz">'+ico('M3 12h18M7 8l5-5 5 5M7 16l5 5 5-5')+'พลิกหน้า–หลัง</button></div>'+
 '<div id="cutFields" hidden><div class="cutHead"><b></b><button type="button" data-do="del">'+ico('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5')+'ลบส่วนนี้</button></div><div class="measures">'+[['w','ตัดกว้าง'],['d','ตัดยาว'],['x','ห่างจากซ้าย'],['z','ห่างจากหลัง']].map(([k,n])=>'<label>'+n+' (ม.)<input type="number" data-cut="'+k+'" min="0" step="0.05" inputmode="decimal"></label>').join('')+'</div></div></fieldset>'
}
function mountShape(changed){
 let box=document.querySelector('.shapeBox'),map=$('planMap'),fields=$('cutFields'),drag=null,view={k:1,p:24};cutSel=-1
 let v=()=>working,near=(q,n,skip,p,s)=>{let lines=[0,n,...v().cuts.flatMap((c,i)=>i===skip?[]:[c[p],c[p]+c[s]])],b=lines.reduce((m,l)=>Math.abs(l-q)<Math.abs(m-q)?l:m,1e9);return Math.abs(b-q)*view.k<9?b:Math.max(0,Math.min(n,Math.round(q*10)/10))}
 let at=e=>{let m=map.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [(q.x-view.p)/view.k,(q.y-view.p)/view.k]}
 function select(i){cutSel=i;if(i>=0)stairSel=-1;show();changed()}
 function setCuts(list,sel=-1){v().cuts=list;cutSel=sel;show();changed()}
 function show(){
  let r=v(),k=view.k=Math.min(300/r.w,210/r.d),p=view.p,W=r.w*k,D=r.d*k,s=roomShape(r),bad=!!shapeIssue(r),X=x=>(p+(x+r.w/2)*k).toFixed(1),Z=z=>(p+(z+r.d/2)*k).toFixed(1),out=''
  map.setAttribute('viewBox','0 0 '+(W+2*p).toFixed(1)+' '+(D+2*p).toFixed(1))
  out+='<defs><pattern id="cutHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v8" stroke="#00000026" stroke-width="2"/></pattern><marker id="upTip" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8z" fill="context-stroke" stroke="none"/></marker></defs>'
  out+='<rect class="whole" x="'+p+'" y="'+p+'" width="'+W+'" height="'+D+'"/>'
  for(let c of s.cells)out+='<rect class="fl" x="'+X(c.x0)+'" y="'+Z(c.z0)+'" width="'+((c.x1-c.x0)*k+.4)+'" height="'+((c.z1-c.z0)*k+.4)+'"/>'
  let step=Math.max(r.w,r.d)>14?5:1;for(let x=step;x<r.w-.01;x+=step)out+='<path class="gr" d="M'+(p+x*k)+' '+p+'v'+D+'"/>';for(let z=step;z<r.d-.01;z+=step)out+='<path class="gr" d="M'+p+' '+(p+z*k)+'h'+W+'"/>'
  r.cuts.forEach((c,i)=>out+='<rect class="cut'+(i===cutSel?' on':'')+'" data-i="'+i+'" x="'+(p+c.x*k)+'" y="'+(p+c.z*k)+'" width="'+c.w*k+'" height="'+c.d*k+'"/>')
  out+=stairMap(r,X,Z,k)+'<g class="wls'+(bad?' bad':'')+'">'+[...s.walls,...s.open].map(w=>sideMark(r,w,w.k==='B'||w.k==='F'?'M'+X(w.a)+' '+Z(w.p)+'H'+X(w.b):'M'+X(w.p)+' '+Z(w.a)+'V'+Z(w.b))).join('')+'</g>'
  out+='<text x="'+(p+W/2)+'" y="15">ด้านหลัง · '+r.w+' ม.</text><text x="'+(p+W/2)+'" y="'+(D+2*p-6)+'">ด้านหน้า</text><text transform="translate(14 '+(p+D/2)+') rotate(-90)">'+r.d+' ม.</text>'
  let c=r.cuts[cutSel]
  if(c){let x=p+c.x*k,z=p+c.z*k,w=c.w*k,d=c.d*k
   if(w>54&&d>18)out+='<text class="sz" x="'+(x+w/2)+'" y="'+(z+d/2+4)+'">'+c.w+' × '+c.d+'</text>'
   for(let [a,b] of [[0,0],[1,0],[0,1],[1,1],...(w>64?[[.5,0],[.5,1]]:[]),...(d>64?[[0,.5],[1,.5]]:[])])out+='<g class="hd" data-h="'+a+','+b+'" style="cursor:'+(a===.5?'ns':b===.5?'ew':a===b?'nwse':'nesw')+'-resize"><circle r="13" cx="'+(x+w*a)+'" cy="'+(z+d*b)+'"/><circle r="5.5" cx="'+(x+w*a)+'" cy="'+(z+d*b)+'"/></g>'}
  map.innerHTML=out
  let issue=shapeIssue(r);$('mapHint').textContent=issue||(c?'ลากเพื่อเลื่อน ลากจุดส้มเพื่อปรับขนาด':stairSel>=0?'ลากบันไดบนผังเพื่อย้าย':r.cuts.length?'แตะส่วนที่ตัดเพื่อปรับ หรือลากบนผังเพื่อตัดเพิ่ม':'ลากบนผังเพื่อตัดบางส่วนของห้องออก');$('mapHint').classList.toggle('bad',!!issue)
  fields.hidden=!c;if(c){fields.querySelector('b').textContent='ส่วนที่ตัด '+(cutSel+1);fields.querySelectorAll('input').forEach(n=>{if(document.activeElement!==n)n.value=c[n.dataset.cut]})}
  let now=presetOf(r);box.querySelectorAll('[data-shape]').forEach(b=>{let on=+b.dataset.shape===now;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)})
  for(let k of ['fx','fz'])box.querySelector('[data-do='+k+']').disabled=!r.cuts.length;box.querySelector('[data-do=add]').disabled=r.cuts.length>=maxCuts
 }
 box.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{let r=v(),list=presetCuts(+b.dataset.shape,r.w,r.d);if(!list.every(c=>cutOk(c,r.w,r.d)))return notify('ห้องเล็กเกินไปสำหรับรูปทรงนี้');setCuts(list,list.length===1?0:-1);map.scrollIntoView({block:'nearest',behavior:'smooth'})})
 let act={
  fx(){setCuts(flipCuts(v().cuts,v().w,v().d,true),cutSel)},fz(){setCuts(flipCuts(v().cuts,v().w,v().d,false),cutSel)},
  del(){if(cutSel>=0)setCuts(v().cuts.filter((_,i)=>i!==cutSel))},
  add(){ // first corner that is still whole, otherwise the middle of a side
   let r=v(),a=Math.max(minCut,Math.round(Math.min(1.5,r.w*.35)*10)/10),b=Math.max(minCut,Math.round(Math.min(1.5,r.d*.35)*10)/10),f=q=>cmOf(q)/100
   for(let [x,z] of [[r.w-a,r.d-b],[0,r.d-b],[r.w-a,0],[0,0],[(r.w-a)/2,r.d-b],[r.w-a,(r.d-b)/2],[(r.w-a)/2,0],[0,(r.d-b)/2]]){let c={x:f(x),z:f(z),w:a,d:b},list=[...r.cuts,c]
    if(cutOk(c,r.w,r.d)&&!r.cuts.some(q=>q.x<c.x+c.w-.001&&c.x<q.x+q.w-.001&&q.z<c.z+c.d-.001&&c.z<q.z+q.d-.001)&&!shapeIssue({...r,cuts:list}))return setCuts(list,list.length-1)}
   notify('ไม่มีที่ว่างพอให้ตัดเพิ่ม')}}
 box.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>act[b.dataset.do]())
 fields.oninput=e=>{e.stopPropagation();let c=v().cuts[cutSel],k=e.target.dataset.cut,r=v();if(!c||e.target.value==='')return
  let q=cmOf(+e.target.value)/100,n='xw'.includes(k)?r.w:r.d,other={x:'w',w:'x',z:'d',d:'z'}[k],small='wd'.includes(k)?minCut:0
  if(!(q>=small))return;c[k]=Math.min(q,'wd'.includes(k)?n:cmOf(n-c[other])/100);if('wd'.includes(k)&&cmOf(c[k])+cmOf(c[other])>cmOf(n))c[other]=cmOf(n-c[k])/100;show();changed()}
 fields.addEventListener('focusout',()=>setTimeout(show))
 map.onpointerdown=e=>{if(e.button)return;e.preventDefault();map.focus({preventScroll:true});map.setPointerCapture(e.pointerId);let q=at(e),h=e.target.closest('.hd'),i=e.target.closest('.cut')?.dataset.i,s=e.target.closest('.st')
  if(s){stairSel=+s.dataset.stairAt;cutSel=-1;let o=v().stairs[stairSel];drag={st:o,by:[o.x-q[0],o.z-q[1]]};show();return changed()}
  if(h)drag={h:h.dataset.h.split(',').map(Number),c:{...v().cuts[cutSel]}}
  else if(i!==undefined){if(+i!==cutSel){cutSel=+i;stairSel=-1;show();changed()}drag={move:q,c:{...v().cuts[cutSel]}}}
  else{if(cutSel>=0)select(-1);drag={from:q,n:-1}}}
 map.onpointermove=e=>{if(!drag)return;let r=v(),[x,z]=at(e),fix=q=>cmOf(q)/100
  if(drag.st){drag.st.x=x+drag.by[0];drag.st.z=z+drag.by[1];seatStair(drag.st,r);show();return changed()}
  if(drag.from){
   if(drag.n<0&&Math.hypot(x-drag.from[0],z-drag.from[1])*view.k<7)return;if(r.cuts.length>=maxCuts&&drag.n<0){drag=null;return notify('ตัดได้สูงสุด '+maxCuts+' ส่วนต่อห้อง')}
   let clip=(q,n)=>Math.max(0,Math.min(n,q)),x0=near(clip(drag.from[0],r.w),r.w,drag.n,'x','w'),z0=near(clip(drag.from[1],r.d),r.d,drag.n,'z','d'),x1=near(clip(x,r.w),r.w,drag.n,'x','w'),z1=near(clip(z,r.d),r.d,drag.n,'z','d'),c={x:fix(Math.min(x0,x1)),z:fix(Math.min(z0,z1)),w:fix(Math.abs(x1-x0)),d:fix(Math.abs(z1-z0))}
   if(!cutOk(c,r.w,r.d))return;if(drag.n<0){drag.n=r.cuts.length;r.cuts=[...r.cuts,c]}else r.cuts[drag.n]=c;cutSel=drag.n
  }else if(drag.h){let [a,b]=drag.h,o=drag.c,c={...o},side=(q,p,s,n,m)=>{if(q===.5)return;let f=near(m,n,cutSel,p,s),far=q?o[p]:o[p]+o[s];f=q?Math.max(far+minCut,f):Math.min(far-minCut,f);f=Math.max(0,Math.min(n,f));c[p]=fix(Math.min(f,far));c[s]=fix(Math.abs(far-f))}
   side(a,'x','w',r.w,x);side(b,'z','d',r.d,z);if(!cutOk(c,r.w,r.d))return;r.cuts[cutSel]=c
  }else{let o=drag.c,c={...o};for(let [p,s,n,m] of [['x','w',r.w,x-drag.move[0]],['z','d',r.d,z-drag.move[1]]]){let q=o[p]+m,a=near(q,n,cutSel,p,s),b=near(q+o[s],n,cutSel,p,s)-o[s];q=Math.abs(b-q)<Math.abs(a-q)-.0001&&Math.abs(b-q)*view.k<9?b:a;c[p]=fix(Math.max(0,Math.min(n-o[s],q)))}
   if(!cutOk(c,r.w,r.d))return;r.cuts[cutSel]=c}
  show();changed()}
 map.onpointerup=map.onpointercancel=()=>{drag=null}
 map.onkeydown=e=>{let c=v().cuts[cutSel],m={ArrowLeft:['x',-.1],ArrowRight:['x',.1],ArrowUp:['z',-.1],ArrowDown:['z',.1]}[e.key];if(!c)return
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();act.del()}else if(m){e.preventDefault();let n=m[0]==='x'?v().w-c.w:v().d-c.d;c[m[0]]=cmOf(Math.max(0,Math.min(n,c[m[0]]+m[1])))/100;show();changed()}}
 show();return show
}
