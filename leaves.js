// Doors and drawers with a size and a place of their own, while the piece itself keeps its size: v.lf={'door:0':[left,right,
// bottom,top,handle x,handle y]} in cm. The first four say how far each edge has moved inwards from where the design has it
// (below 0: over the door next to it); what is left open beside a front is closed with a fixed strip in the colour of the body.
const leafKnown=new WeakMap(),leafZero=[0,0,0,0,0,0]
const leafPlain=v=>isCad(v)?cadList(v):warped(v,products[v.id].make?craftBuild(builtOf(v)):meshes[products[v.id].name]),leafList=v=>copied(v,leafPlain(v)) // with the copies (check.js)
// the fronts of a list of parts, in the metres it was drawn in
function leafBase(list){
 let out=leafKnown.get(list);if(out)return out;out=new Map()
 for(let {g,part,tex,col} of list){let [,t,n]=/^(door|drawer|pull):(\d+)$/.exec(part||'')||[];if(!t)continue;let k=(t==='pull'?'door':t)+':'+n,q=out.get(k)||out.set(k,{type:t==='pull'?'door':t,front:null,hand:null}).get(k),hand=t==='pull'||tex==='metal'||tex==='plainwood'&&col==='#8a5a38';if(!hand&&tex==='plainwood')continue
  let b=boxOf(g),e=hand?'hand':'front';q[e]=q[e]?q[e].clone().union(b):b.clone();if(!hand&&(!q.big||g.attributes.position.count>q.big.attributes.position.count))q.big=g}
 for(let [k,q] of out){if(!q.front){out.delete(k);continue}let b=q.front,l=false,r=false,p=q.big.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>b.max.y-.006){if(p.getX(i)<b.min.x+.02)l=true;if(p.getX(i)>b.max.x-.02)r=true}q.slant=!(l&&r);delete q.big}
 leafKnown.set(list,out);return out
}
// [{key,type,label,add,x0,x1,y0,y1,z,base:[x0,x1,y0,y1],ins,hand:[x,y],slant}] in metres of this piece
function leavesOf(v){
 if(isProp(v)||isWindow(v)||isDecor(v))return [];let S=sizeOf(v),W=v.w/100,out=[]
 let base=leafBase(leafList(v));for(let [key,q] of base){if(isGone(v,key))continue;let own=q.front,b=base.get(slotOf(v,key))?.front||own,B=[b.min.x*S[0],b.max.x*S[0],b.min.y*S[1],b.max.y*S[1]],ins=[...leafZero.map((z,i)=>v.lf?.[key]?.[i]||0)],[l,r,d,t,hx,hy]=ins.map(n=>n/100),f=leafMap(own.min.x*S[0],own.max.x*S[0],B[0]+l,B[1]-r),g=leafMap(own.min.y*S[1],own.max.y*S[1],B[2]+d,B[3]-t),h=q.hand&&!isGone(v,'hand:'+key)&&[f((q.hand.min.x+q.hand.max.x)/2*S[0])+hx,g((q.hand.min.y+q.hand.max.y)/2*S[1])+hy]
  out.push({key,type:q.type,x0:B[0]+l,x1:B[1]-r,y0:B[2]+d,y1:B[3]-t,z:b.max.z*S[2],base:B,ins,hand:h||null,slant:q.slant})}
 ;(v.add||[]).forEach((a,i)=>{if(!fxTypes[a.t].zone)return;let p=placeOf(v,a),side=hostOf(v,a)?'x':a.f;if(side!=='f'){out.push({key:'add:'+i,type:fxLeafy(a.t)?'door':a.t,add:i,off:true,x0:p.x,x1:p.x,y0:p.y,y1:p.y,z:p.z,w:a.w,h:a.h});return}out.push({key:'add:'+i,type:fxLeafy(a.t)?'door':a.t,add:i,x0:p.x-a.w/200,x1:p.x+a.w/200,y0:p.y,y1:p.y+a.h/100,z:p.z,ins:leafZero,base:null,hand:null})})
 // the same numbers as on the switches
 nameMovers(out.map(q=>({type:q.type,center:q.add!=null?placeOf(v,v.add[q.add]):{x:(q.base[0]+q.base[1])/2,y:(q.base[2]+q.base[3])/2,z:q.z},q}))).forEach(m=>m.q.label=m.label)
 return out
}
// edges keep their shape, the middle gives way
function leafMap(a0,a1,b0,b1){let e=Math.min(.07,(a1-a0)*.3,Math.max(.01,(b1-b0)*.3)),k=(b1-b0-2*e)/Math.max(1e-6,a1-a0-2*e);return x=>x<=a0+e?b0+x-a0:x>=a1-e?b1-(a1-x):b0+e+(x-a0-e)*k}
const frontBooks=new Map();let frontNo=0;const frontIds=new WeakMap()
function fronted(v,list){
 if(!(v.lf&&Object.keys(v.lf).length)&&!v.sw)return list;if(!frontIds.has(list))frontIds.set(list,++frontNo);let S=sizeOf(v),more=(v.add||[]).filter(a=>fxTypes[a.t]?.zone&&a.f==='f'&&!hostOf(v,a)).map(a=>{let p=placeOf(v,a);return {X:[(p.x-a.w/200)/S[0],(p.x+a.w/200)/S[0]],Y:[p.y/S[1],(p.y+a.h/100)/S[1]]}}),key=frontIds.get(list)+JSON.stringify([v.lf||0,v.sw||0,more,Object.keys(v.pc||{}).filter(k=>/^d.*:/.test(k)),S]),old=frontBooks.get(key);if(old){frontBooks.delete(key);frontBooks.set(key,old);return old}
 let base=leafBase(list),made=[],now=new Map([...base].map(([k,q])=>{let [l,r,d,t,hx,hy]=leafZero.map((z,i)=>(v.lf?.[k]?.[i]||0)/100),b=q.front,to=base.get(slotOf(v,k))?.front||b,X=[to.min.x+l/S[0],to.max.x-r/S[0]],Y=[to.min.y+d/S[1],to.max.y-t/S[1]];return [k,{q,X,Y,f:leafMap(b.min.x,b.max.x,...X),g:leafMap(b.min.y,b.max.y,...Y),hx:hx/S[0],hy:hy/S[1],to,same:!v.lf?.[k]&&to===b,copy:isCopy(k)}]}))
 let out=list.map(m=>{let [,t,n]=/^(door|drawer|pull):(\d+)$/.exec(m.part||'')||[],w=t&&now.get((t==='pull'?'door':t)+':'+n);if(!w||w.same)return m
  let g=m.g.clone(),P=g.attributes.position;made.push(g);if(t==='pull'||m.tex==='metal'||m.tex==='plainwood'&&m.col==='#8a5a38'){let h=w.q.hand,cx=(h.min.x+h.max.x)/2,cy=(h.min.y+h.max.y)/2,kx=Math.min(1,(w.X[1]-w.X[0])*.82/Math.max(1e-6,h.max.x-h.min.x)),ky=Math.min(1,(w.Y[1]-w.Y[0])*.82/Math.max(1e-6,h.max.y-h.min.y)),dx=w.f(cx)+w.hx,dy=w.g(cy)+w.hy;for(let i=0;i<P.count;i++){P.setX(i,dx+(P.getX(i)-cx)*kx);P.setY(i,dy+(P.getY(i)-cy)*ky)}}
  else for(let i=0;i<P.count;i++){P.setX(i,w.f(P.getX(i)));P.setY(i,w.g(P.getY(i)))}
  // a shallower or deeper place: a door comes forward or back, a drawer gets shorter or longer
  let dz=w.to.max.z-w.q.front.max.z;if(Math.abs(dz)>1e-4){let back=t==='drawer'?Math.min(...list.filter(e=>e.part===m.part).map(e=>boxOf(e.g).min.z)):0,F=w.q.front.max.z,k=t==='drawer'&&!isHand(m)?(F+dz-back)/Math.max(.01,F-back):0;for(let i=0;i<P.count;i++)P.setZ(i,k>0?back+(P.getZ(i)-back)*k:P.getZ(i)+dz)}
  g.computeBoundingBox();g.computeBoundingSphere();return {...m,g}})
 // the strips beside a front
 let m=new Maker(products[v.id].color),any=false,rest=[...now].filter(([k])=>!isGone(v,k)).map(e=>e[1]),strip=(x0,x1,y0,y1,z,me)=>{if(x1-x0<.003||y1-y0<.003||[...rest,...more].some(o=>o!==me&&Math.min(x1,o.X[1])-Math.max(x0,o.X[0])>(x1-x0)*.5&&Math.min(y1,o.Y[1])-Math.max(y0,o.Y[0])>(y1-y0)*.5))return;any=true;m.box('frame',x0,x1,y0,y1,z-.02,z-.001,.0012)}
 for(let w of rest){if(w.same||w.copy)continue;let b=w.to,z=b.max.z,e=.0025;if(Math.min(w.X[1],b.max.x)-Math.max(w.X[0],b.min.x)<(b.max.x-b.min.x)*.4||Math.min(w.Y[1],b.max.y)-Math.max(w.Y[0],b.min.y)<(b.max.y-b.min.y)*.4)continue;strip(b.min.x,w.X[0]-e,b.min.y,b.max.y,z,w);strip(w.X[1]+e,b.max.x,b.min.y,b.max.y,z,w);let l=Math.max(b.min.x,w.X[0]),r=Math.min(b.max.x,w.X[1]);strip(l,r,b.min.y,w.Y[0]-e,z,w);strip(l,r,w.Y[1]+e,b.max.y,z,w)}
 if(any)for(let q of m.done()){made.push(q.g);out.push(q)}
 out.made=made;frontBooks.set(key,out);if(frontBooks.size>40){let [k,l]=frontBooks.entries().next().value;frontBooks.delete(k);l.made.forEach(g=>g.dispose())}return out
}
// ---- the numbers of one front, in cm
const leafSize=(v,q)=>({w:(q.x1-q.x0)*100,h:(q.y1-q.y0)*100,l:q.x0*100+v.w/2,r:v.w/2-q.x1*100,b:q.y0*100,t:v.h-q.y1*100,...(q.hand?{hx:(q.hand[0]-q.x0)*100,hy:q.hand[1]*100}:{})})
// a new number for a door or a drawer: the piece stays as large as it is. Gives back what changes, or why it cannot be
function leafTo(v,key,f,cm,depth=0){
 let all=leavesOf(v),q=all.find(q=>q.key===key);if(!q||q.add!=null)return 'ปรับส่วนนี้ไม่ได้';let size=leafSize(v,q),d=cm-size[f],ins=[...q.ins],lf={...v.lf},n1=x=>Math.round(x*10)/10,say=x=>+n1(x).toFixed(1),name=q.type==='door'?'บาน':'ลิ้นชัก';if(!isFinite(d))return 'ปรับส่วนนี้ไม่ได้'
 let done=()=>{let put=(k,l)=>{l=l.map(n1);if(l.every(x=>Math.abs(x)<.05))delete lf[k];else lf[k]=l};put(key,ins);return {lf:Object.keys(lf).length?lf:undefined}}
 if(f==='hx'){if(cm<1.5||cm>size.w-1.5)return 'มือจับต้องอยู่บน'+name;ins[4]+=d;return done()}
 if(f==='hy'){if(cm<size.b+1.5||cm>size.b+size.h-1.5)return 'มือจับต้องอยู่บน'+name;ins[5]+=d;return done()}
 if(q.slant&&f!=='b'&&f!=='w')return 'บานทรงเฉียงปรับได้ที่ความกว้าง ระยะจากพื้น และองศาของตู้'
 let x=f==='w'||f==='l'||f==='r',[lo,hi]=x?[0,1]:[2,3],least=x?10:6,span=x?size.w:size.h,far=x?size.r:size.t,near=x?size.l:size.b
 // moved away from one edge: it keeps its size while there is room, and gets smaller after that
 if(f==='l'||f==='b'||f==='r'||f==='t'){let a=f==='l'||f==='b'?lo:hi,z=a===lo?hi:lo,room=Math.max(0,ins[z]);if(ins[a]+d<Math.min(0,ins[a])-.04)return 'ชิดได้มากสุด '+say(size[f]-Math.max(0,ins[a]))+' ซม.';let use=d>0?Math.min(room,d):d;if(span-(d-use)<least)return name+'จะเล็กเกินไป';ins[a]+=d;ins[z]-=use;return done()}
 if(cm<least)return name+(x?'กว้าง':'สูง')+'อย่างน้อย '+least+' ซม.'
 // the other leaf of a pair of doors gives way or fills up
 let pair=x&&q.type==='door'?all.find(p=>p!==q&&p.base&&p.type==='door'&&!p.slant&&Math.abs(p.base[2]-q.base[2])<.01&&Math.abs(p.base[3]-q.base[3])<.01&&(Math.abs(p.base[0]-q.base[1])<.012||Math.abs(p.base[1]-q.base[0])<.012)&&sameCell(v,p,q)):null,meet=pair?pair.base[0]>q.base[0]?hi:lo:-1
 if(d<0){d=-d;if(pair)ins[meet===hi?lo:hi]+=d;else if(!x)ins[hi]+=d;else{let a=n1(d/2);ins[lo]+=a;ins[hi]+=d-a}return done()}
 for(let e of [lo,hi]){let u=Math.min(d,Math.max(0,ins[e]));ins[e]-=u;d-=u}
 if(d>.04&&pair){let p=pair.ins.slice(),room=(pair.x1-pair.x0)*100-10,u=Math.min(d,Math.max(0,room)),e=meet===hi?lo:hi;ins[meet]-=u;p[e]+=u;d-=u;lf[pair.key]=p.map(n1)}
 if(d<=.04)return done()
 // no more room in its opening: the opening grows and the one beside it gives way
 let most=say(cm-d),R=partRows(v),cx=(q.base[0]+q.base[1])/2,cy=(q.base[2]+q.base[3])/2,col=R.x.length?R.x.find(p=>cx>p.a&&cx<p.b):null,stop=(x?'กว้าง':'สูง')+'สุดได้ '+most+' ซม. ในขนาดตู้นี้';if(depth>1)return stop
 let t;if(x){if(!col||R.x.length<2)return stop;t=partTo(v,'x',0,col.i,(col.b-col.a)*100+d,true)}else{let c=R.y.find(p=>!p.at||cx>p.at[0]&&cx<p.at[1])||R.y[0],row=c?.list.find(p=>cy>p.a&&cy<p.b);if(!row||row.i==='base')return stop;t=partTo(v,'y',c.col,row.i,(row.b-row.a)*100+d,true)}
 if(typeof t==='string')return stop;put2();let next={...v,...t,lf:Object.keys(lf).length?lf:undefined},r=leafTo(next,key,f,cm,depth+1);return typeof r==='string'?r:{...t,...r}
 function put2(){let l=ins.map(n1);if(l.every(x=>Math.abs(x)<.05))delete lf[key];else lf[key]=l}
}
function sameCell(v,p,q){let R=partRows(v);if(segKind(v)==='sg')return true;let c=l=>{let m=(l.base[0]+l.base[1])/2;return R.x.length?R.x.findIndex(e=>m>e.a&&m<e.b):0};return c(p)===c(q)}
// what a part of a row or a column is called
function nameParts(v,R){
 let L=leavesOf(v).filter(q=>!q.off),k=segKind(v),p=products[v.id],type=p.type,words=l=>{let by={};for(let q of l)(by[q.type]??=[]).push(+(q.label.match(/\d+/)?.[0]||0));return Object.entries(by).map(([t,n])=>{n.sort((a,b)=>a-b);return (t==='door'?'บาน':'ลิ้นชัก')+(n[0]?' '+(n.length>1&&n.at(-1)-n[0]===n.length-1?n[0]+'–'+n.at(-1):n.join(',')):'')}).join('+')}
 let inside=(a,b,c,d)=>L.filter(q=>{let x=(q.x0+q.x1)/2,y=(q.y0+q.y1)/2;return x>a&&x<b&&y>c&&y<d}),seat=/^(chair|bench)$/.test(type)?(p.seat||p.make?.sh||.45)*v.h/p.h:0
 R.x.forEach((q,i)=>{let l=inside(q.a,q.b,-9,9),n=R.x.length;q.name=type==='sofa'&&n>2&&(i===0||i===n-1)?'ที่เท้าแขน'+(i?'ขวา':'ซ้าย'):type==='sofa'?'ที่นั่ง'+(n>3?' '+i:''):l.length&&l.length<4&&new Set(l.map(e=>e.type)).size===1?words(l):'ช่อง '+(i+1)})
 for(let c of R.y){let N=c.list.length;c.list.forEach((q,i)=>{let l=inside(...(c.at||[-9,9]),q.a,q.b),h=q.b-q.a,top=i===N-1;q.name=q.i==='base'?(/plinth|steel|sled/.test(isCad(v)?cadSpec(v).build.b:makeOf(v)?.base)||k==='slope'?'ฐาน':'ขา'):k!=='sg'?l.length?words(l):'ช่องเปิด':seat?q.b<seat+.03&&q.b>seat-.09?'ที่นั่ง':q.b<=seat?'ขา':'พนักพิง'+(N-i>1?' '+(N-i):''):type==='sofa'||type==='pouf'?i===0?'ฐาน':top&&type==='sofa'?'พนักพิง':'เบาะ'+(N>3?' '+i:''):l.length?words(l):top&&h<.09?type==='table'?'หน้าโต๊ะ หนา':'แผ่นบน หนา':i===0?type==='table'&&N<3?'ใต้โต๊ะ':'ใต้ชั้นล่าง':'ช่องชั้น '+(N-i-(c.list[N-1].b-c.list[N-1].a<.09?1:0))
  q.word=/หนา$/.test(q.name)?'':' สูง'})}
 return R
}
