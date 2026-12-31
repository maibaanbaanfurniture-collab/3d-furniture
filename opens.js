// What opens when it is clicked during the walk through a room (walk.js): a drawer, one door of a cabinet, one leaf of a door or a
// window, the doors of a fridge, the lid of a washer. Only the one that was clicked moves. Windows and doors are kept with the room
// (turnLeaves in studio.js); furniture is shut again when the customer comes back.
// how far each leaf of a window or a door is to stand open. rec.leaf only counts as long as it fits rec.open, their mean
function leafNow(it){let u=it.root.children[0]?.userData,n=u?.leafHubs?.().length||1,r=it.rec,o=r.open??restOpen(r.v),l=r.leaf;return Array.isArray(l)&&l.length===n&&Math.abs(l.reduce((a,b)=>a+b,0)/n-o)<.002?[...l]:Array(n).fill(o)}
function keepAjar(r,l){r.open=l.reduce((a,b)=>a+b,0)/l.length;if(l.every(k=>k===l[0]))delete r.leaf;else r.leaf=[...l]}
// the leaf that closes the place p of a door or a window, in its own directions
function leafNear(it,p){
 let u=it.root.children[0].userData,hubs=u.leafHubs();if(hubs.length<2)return 0
 let was=u.leafAt(),best=0,near=1e9,box=new T.Box3(),q=new T.Box3(),M=new T.Matrix4();u.setLeaves(was.map(()=>0));it.root.updateMatrixWorld(true);let back=it.root.matrixWorld.clone().invert()
 hubs.forEach((h,i)=>{box.makeEmpty();h.traverse(m=>{if(!m.isMesh)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();box.union(q.copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(back,m.matrixWorld)))})
  let d=Math.max(box.min.x-p.x,p.x-box.max.x,0)+Math.max(box.min.y-p.y,p.y-box.max.y,0)+Math.abs((box.min.x+box.max.x)/2-p.x)*.01;if(d<near){near=d;best=i}})
 u.setLeaves(was);it.root.updateMatrixWorld(true);return best
}
const isWashing=it=>isWasher(products[it.rec.v.id].prop),drawnSeen=m=>{for(;m;m=m.parent)if(!m.visible)return false;return true}
// which moving part of a piece this is: {kind, key, …} or null for a part that stands still
function openAt(it,h){
 let v=it.rec.v,g=it.root.children[0],u=g?.userData,m=h.object;if(!u)return null
 if(isWindow(v)){
  if(!u.leafHubs)return null;let hubs=u.leafHubs();for(let q=m;q&&q!==it.root;q=q.parent){let i=hubs.indexOf(q);if(i>=0&&hubs.length>1)return {kind:'sash',i}}
  return {kind:'sash',i:leafNear(it,it.root.worldToLocal(h.point.clone()))}
 }
 if(isProp(v)){
  let key=products[v.id].prop,cool=fridgeKinds[key],n=/^leaf(\d*)$/.exec(m.userData.use||'')?.[1];if(!cool&&!isWashing(it))return null
  if(cool&&n!=null)return {kind:'cool',key:'leaf'+n,leaf:leafOf(it,n?+n:null)}
  for(let k of cool?['leaf',...(cool.doors||[]).map((_,i)=>'leaf'+i)]:['leaf']){let leaf=k==='leaf'&&!cool?leafOf(it):u[k];if(leaf?.parts.includes(m))return {kind:'cool',key:k,leaf}}return null
 }
 let list=u.movers||[];for(let q=m;q&&q!==g;q=q.parent){
  let f=q.userData.fx;if(f==null)continue;let own=list.find(k=>k.fx===f);if(own)return {kind:'part',key:own.key,mv:own}
  let on=v.add?.[f]?.on,host=list.find(k=>k.key===on);if(host)return {kind:'part',key:host.key,mv:host} // a handle or a hook on a door opens the door
 }
 let mv=list.find(k=>k.meshes.includes(m));return mv?{kind:'part',key:mv.key,mv}:null
}
// people open wardrobes too (doorOf in actor.js): from then on that door hangs on a hinge of its own
const hingeOf=(it,mv)=>{let n=/^door:(\d+)$/.exec(mv.key)?.[1];return n!=null&&it.hinges?.[n]?.door||null}
function movePart(it,mv,k){let h=hingeOf(it,mv);if(!h)return mv.set(k);mv.k=k;mv.move(k);for(let r of mv.riders)r();h.rotation.y=mv.turn*k}
const partOpen=(it,p)=>{if(p.kind==='cool')return p.leaf.k();let h=hingeOf(it,p.mv);return h?h.rotation.y/p.mv.turn:p.mv.k}
// at once, before somebody takes the handle
function shutPart(it,key){let mv=it.root.children[0]?.userData.movers?.find(m=>m.key===key);if(!mv||!mv.k)return;if(it.turns)it.turns[key]=(it.turns[key]||0)+1;if(it.goals)delete it.goals[key];movePart(it,mv,0)}
// opens or shuts it, from wherever it is just now
function turnPart(it,p,refresh){
 let from=partOpen(it,p),runs=it.turns??={},goals=it.goals??={},to=(goals[p.key]??(from>.4?1:0))>.5?0:1,n=runs[p.key]=(runs[p.key]||0)+1,t0=performance.now(),long=Math.max(180,(p.mv?.type==='drawer'?620:820)*Math.abs(to-from)),still=matchMedia('(prefers-reduced-motion: reduce)').matches;goals[p.key]=to
 let step=t=>{if(runs[p.key]!==n||!it.root.parent)return;let k=still?1:Math.max(0,Math.min(1,(t-t0)/long)),q=from+(to-from)*k*k*(3-2*k);p.kind==='cool'?p.leaf.move(q):movePart(it,p.mv,q);refresh();if(k<1)requestAnimationFrame(step)}
 requestAnimationFrame(step);return to
}
