// Moving and taking away parts of a piece. v.sw={'door:0':'door:2'}: a front stands in the place of another one.
// v.pc={'door:1':0,'hand:door:0':0,'3.12':0,'3.7':[x,y,z],'#':n}: 0 = taken away, three numbers = moved so many cm.
// '3.7' is one loose part (a board, a leg, a cushion): the 7th closed shape of the 3rd surface; '#' how many there are, so a
// change of the construction never hits the wrong board.
const isGone=(v,k)=>v.pc?.[k]===0,goneOf=v=>Object.keys(v.pc||{}).filter(k=>v.pc[k]===0),slotOf=(v,k)=>v.sw?.[k]||k
const isHand=m=>/^pull:/.test(m.part||'')||m.tex==='metal'||m.tex==='plainwood'&&m.col==='#8a5a38'
const leafKeyOf=part=>{let [,t,n]=/^(door|drawer|pull):(\d+)$/.exec(part||'')||[];return t?(t==='pull'?'door':t)+':'+n:null}
const loosePart=m=>!/^(door|drawer|pull|deco|stuff|soft|head)\b/.test(m.part||'')&&m.tex!=='glow'
const looseBooks=new WeakMap()
function loose(list){
 let out=looseBooks.get(list);if(out)return out;out=[]
 list.forEach((m,mi)=>{
  if(!loosePart(m)||!m.g.index)return;let P=m.g.attributes.position,I=m.g.index.array,n=P.count,up=new Int32Array(n).map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},at=new Map()
  for(let i=0;i<n;i++){let k=Math.round(P.getX(i)*1e4)+','+Math.round(P.getY(i)*1e4)+','+Math.round(P.getZ(i)*1e4),j=at.get(k);if(j==null)at.set(k,i);else up[find(i)]=find(j)}
  for(let t=0;t<I.length;t+=3){let a=find(I[t]);up[find(I[t+1])]=a;up[find(I[t+2])]=a}
  // boards that touch share corners; drawn one after the other, each is complete as soon as all its edges have met
  let groups=new Map();for(let t=0;t<I.length;t+=3){let r=find(I[t]);groups.has(r)?groups.get(r).push(t):groups.set(r,[t])}
  let of=new Int32Array(n).fill(-1),same=[],top=i=>{while(same[i]!==i)i=same[i]=same[same[i]];return i},spot=i=>at.get(Math.round(P.getX(i)*1e4)+','+Math.round(P.getY(i)*1e4)+','+Math.round(P.getZ(i)*1e4))
  for(let ts of groups.values()){let open=new Set(),now=same.length,last=now;same.push(now);for(let t of ts){if(now<0){now=same.length;same.push(now)}let v=[I[t],I[t+1],I[t+2]],s=v.map(spot);for(let i of v){if(of[i]<0)of[i]=now;else if(top(of[i])!==top(now))same[top(now)]=top(of[i])}for(let k=0;k<3;k++){let a=s[k],b=s[(k+1)%3];if(a===b)continue;let e=a<b?a+'_'+b:b+'_'+a;open.has(e)?open.delete(e):open.add(e)}if(!open.size){last=now;now=-1}}if(now>=0&&now!==last)same[top(now)]=top(last)}
  for(let i=0;i<n;i++)if(of[i]>=0)of[i]=top(of[i])
  let by=new Map(),q=new T.Vector3();for(let t=0;t<I.length;t++){let r=of[I[t]],e=by.get(r);if(!e)by.set(r,e={id:mi+'.'+by.size,m,mi,root:r,of,box:new T.Box3()});e.box.expandByPoint(q.fromBufferAttribute(P,I[t]))}
  for(let e of by.values())out.push(e)})
 looseBooks.set(list,out);return out
}
const looseFits=(v,list)=>v.pc?.['#']===loose(list).length
// the list of parts without what was taken away and with the moved ones in their new place
const trimBooks=new Map(),trimIds=new WeakMap();let trimNo=0
function trimmed(v,list){
 if(!v.pc||!Object.keys(v.pc).length)return list;if(!trimIds.has(list))trimIds.set(list,++trimNo);let S=sizeOf(v),key=trimIds.get(list)+JSON.stringify([v.pc,S]),old=trimBooks.get(key);if(old){trimBooks.delete(key);trimBooks.set(key,old);return old}
 let base=leafList(v),made=[],L=looseFits(v,base)?loose(base).filter(e=>v.pc[e.id]!==undefined):[],by=new Map();for(let e of L)by.set(e.mi,[...(by.get(e.mi)||[]),e])
 let out=list.map((m,i)=>{let k=leafKeyOf(m.part);if(k)return isGone(v,k)||isHand(m)&&isGone(v,'hand:'+k)?null:m;let l=by.get(i);if(!l)return m
  let g=m.g.clone(),P=g.attributes.position,of=l[0].of,go=new Map(l.map(e=>[e.root,v.pc[e.id]]));for(let j=0;j<P.count;j++){let d=go.get(of[j]);if(d)P.setXYZ(j,P.getX(j)+d[0]/100/S[0],P.getY(j)+d[1]/100/S[1],P.getZ(j)+d[2]/100/S[2])}
  let I=m.g.index.array,keep=[];for(let t=0;t<I.length;t+=3)if(go.get(of[I[t]])!==0)keep.push(I[t],I[t+1],I[t+2]);if(!keep.length){g.dispose();return null}
  g.setIndex(keep);g.computeBoundingBox();g.computeBoundingSphere();made.push(g);return {...m,g}}).filter(Boolean)
 trimBooks.set(key,out);out.made=made;if(trimBooks.size>40){let [k,l]=trimBooks.entries().next().value;trimBooks.delete(k);l.made.forEach(g=>g.dispose())}return out
}
// the loose parts that can be chosen, in metres of this piece
const looseNames={wood:'ชิ้นไม้',plainwood:'ชิ้นไม้ด้านใน',plain:'ชิ้นส่วน',metal:'ชิ้นโลหะ',stone:'หน้าหิน',ceramic:'ชิ้นเซรามิก',fabric:'เบาะ',knit:'ผ้า',glass:'กระจก',cane:'หวายสาน'}
// a board is called by what it does: where it lies and which way it faces
function woodName(v,b){
 let s=[b[1]-b[0],b[3]-b[2],b[5]-b[4]],o=[0,1,2].sort((i,j)=>s[i]-s[j]),W=v.w/200,H=v.h/100,D=v.d/200,seat=/เก้าอี้|โซฟา|สตูล|เตียง|หัวเตียง|ม้านั่ง/.test(products[v.id].kind)
 if(s[o[2]]>s[o[1]]*3.2&&s[o[1]]<.12)return o[2]===1?b[2]<.02?'ขา':'เสาตั้ง':o[2]===0?'คานแนวยาว':'คานแนวลึก'
 if(s[o[0]]>s[o[1]]*.4)return null
 if(o[0]===0)return seat?'แผ่นข้าง':b[0]<-W+.05?'แผ่นข้างซ้าย':b[1]>W-.05?'แผ่นข้างขวา':'แผ่นกั้น'
 if(o[0]===1)return b[3]>H-.05?'แผ่นบน':b[2]<.14?'แผ่นล่าง':seat?'แผ่นนอน':'แผ่นชั้น'
 return b[4]<-D+.06?'แผ่นหลัง':b[5]>D-.06?'แผ่นหน้า':'แผ่นตั้ง'
}
let lastLoose=null
function looseItems(v){
 if(isProp(v)||isWindow(v)||isDecor(v))return [];let list=leafList(v),S=sizeOf(v),key=JSON.stringify([v.id,v.pc||0,S]);if(lastLoose?.list===list&&lastLoose.key===key)return lastLoose.out
 let fits=looseFits(v,list),c=x=>Math.max(.1,Math.round(x*1000)/10),out=loose(list).map(e=>{let d=fits&&v.pc[e.id];if(d===0)return null;let b=[e.box.min.x*S[0],e.box.max.x*S[0],e.box.min.y*S[1],e.box.max.y*S[1],e.box.min.z*S[2],e.box.max.z*S[2]],size=[b[1]-b[0],b[3]-b[2],b[5]-b[4]];if(Math.max(...size)<.025)return null
  let k=partKey(v.id,e.m),name=k&&!/^(frame|inside|inner|board|back)$/.test(k)&&partName(v,k)||/^(wood|plainwood|plain)$/.test(e.m.tex)&&woodName(v,b)||looseNames[e.m.tex]||'ชิ้นส่วน';return {id:e.id,home:b,off:d||[0,0,0],box:b.map((x,i)=>x+(d?d[i>>1]/100:0)),name,note:size.map(c).join(' × ')}}).filter(Boolean)
 lastLoose={list,key,out};return out
}
// which part lies under the pointer
function partAt(v,mesh,point){
 let k=leafKeyOf(mesh.userData.part);if(k)return 'leaf|'+k;let e=.004,[x,y,z]=point.toArray(),best=null,least=1e9
 for(let q of looseItems(v)){let b=q.box;if(x<b[0]-e||x>b[1]+e||y<b[2]-e||y>b[3]+e||z<b[4]-e||z>b[5]+e)continue;let n=(b[1]-b[0]+.01)*(b[3]-b[2]+.01)*(b[5]-b[4]+.01);if(n<least){least=n;best=q}}
 return best&&'pc|'+best.id
}
const n1=x=>Math.round(x*10)/10,noEmpty=o=>Object.keys(o).length?o:undefined
// one loose part a little further, always within the outside of the piece. Gives back what changes, or why not
function moveLoose(v,id,to){
 let q=looseItems(v).find(q=>q.id===id);if(!q)return 'เลือกชิ้นที่จะย้ายก่อน';let edge=[-v.w/200,v.w/200,0,v.h/100,-v.d/200,v.d/200]
 let d=to.map((x,i)=>{let lo=Math.min(0,(edge[i*2]-q.home[i*2])*100),hi=Math.max(0,(edge[i*2+1]-q.home[i*2+1])*100);return n1(Math.max(lo,Math.min(hi,x)))})
 if(d.every((x,i)=>Math.abs(x-q.off[i])<.05))return 'สุดขอบของชิ้นงานแล้ว';let {[id]:_,...pc}=v.pc&&looseFits(v,leafList(v))?v.pc:keepLeaves(v);return {pc:noEmpty(d.some(Boolean)?{...pc,[id]:d,'#':loose(leafList(v)).length}:pc)}
}
const keepLeaves=v=>Object.fromEntries(Object.entries(v.pc||{}).filter(([k])=>/:/.test(k)))
// a door or a drawer beside where it stands: only where nothing else is
function moveLeaf(v,key,dx,dy){
 let all=leavesOf(v),q=all.find(q=>q.key===key);if(!q)return 'ปรับส่วนนี้ไม่ได้';if(q.slant)return 'บานทรงเฉียงย้ายไม่ได้';let W=v.w/200,H=v.h/100,free=(a,b)=>{let x0=q.x0+a/100,x1=q.x1+a/100,y0=q.y0+b/100,y1=q.y1+b/100;return x0>-W-.001&&x1<W+.001&&y0>-.001&&y1<H+.001&&!all.some(p=>p!==q&&!p.off&&Math.abs(p.z-q.z)<.03&&Math.min(x1,p.x1)-Math.max(x0,p.x0)>.002&&Math.min(y1,p.y1)-Math.max(y0,p.y0)>.002)}
 let far=(d,f)=>{let s=Math.sign(d),a=Math.abs(d);while(a>.04&&!f(s*a))a=Math.max(0,n1(a-(a>1?.5:.1)));return a>.04?s*a:0},x=far(dx,a=>free(a,0)),y=far(dy,b=>free(x,b));if(Math.abs(x)<.3&&Math.abs(y)<.3)return 'ติดส่วนข้าง ๆ แล้ว ย่อขนาดก่อน หรือเลือกสลับตำแหน่ง'
 let l=[q.ins[0]+x,q.ins[1]-x,q.ins[2]+y,q.ins[3]-y,q.ins[4],q.ins[5]].map(n1),{[key]:_,...lf}=v.lf||{};return {lf:noEmpty(l.some(Boolean)?{...lf,[key]:l}:lf)}
}
// two fronts of one kind change places; each takes the size of the opening it comes to
function swapLeaves(v,a,b){
 let base=leafBase(leafList(v)),p=base.get(slotOf(v,a)),q=base.get(slotOf(v,b));if(!p||!q||p.type!==q.type)return 'สลับได้เฉพาะชนิดเดียวกัน';if(p.slant||q.slant)return 'บานทรงเฉียงสลับไม่ได้'
 let sw={...v.sw,[a]:slotOf(v,b),[b]:slotOf(v,a)},lf={...v.lf};for(let k in sw)if(sw[k]===k)delete sw[k];delete lf[a];delete lf[b];return {sw:noEmpty(sw),lf:noEmpty(lf)}
}
// columns and rows of a cabinet that is drawn from a plan
const planOf=v=>{let k=segKind(v);return k==='cad'?cadSpec(v).build.g:k==='cabinet'?{...cabParts,...makeOf(v)}.grid:null}
function planDo(v,axis,col,i,op){
 let was=planOf(v);if(!was||i==='base')return 'ส่วนนี้ย้ายหรือลบไม่ได้';let g=TFW.readGrid(was),l=axis==='x'?g:g[col].cells,f=axis==='x'?'w':'h',j=op==='up'||op==='left'?i-1:op==='cut'?i?i-1:1:i+1
 if(l.length<2)return op==='cut'?'เหลือช่องเดียวแล้ว':'มีช่องเดียว ย้ายไม่ได้';if(!l[j])return 'สุดขอบแล้ว'
 if(op==='cut'){l[j][f]=Math.round((l[j][f]+l[i][f])*100)/100;l.splice(i,1);j=Math.min(i,j)}else[l[i],l[j]]=[l[j],l[i]]
 let G=TFW.writeGrid(g),next={...(segKind(v)==='cad'?{cad:{...v.cad,g:G}}:{mk:{...v.mk,g:G}}),lf:undefined,sw:undefined,pc:undefined,cp:undefined};if(next.cad){let s=cadSpec({...v,...next});if(!s.ok)return s.errors[0]}return {change:next,at:j}
}
// for the order, in words
function pieceWords(v){
 let out=[copyWords(v)].filter(Boolean),gone=goneOf(v).filter(k=>!isCopy(k.replace('hand:',''),v));if(!v.pc&&!v.sw&&!v.cp&&!v.lf)return ''
 let list=leafList(v),S=sizeOf(v),base=leafBase(list),cm=x=>Math.round(x*100),at=k=>{k=k.replace('hand:','');let b=base.get(slotOf(v,k))?.front;return b?cm((b.max.x-b.min.x)*S[0])+'×'+cm((b.max.y-b.min.y)*S[1])+' (ห่างซ้าย '+cm(b.min.x*S[0]+v.w/200)+' ห่างพื้น '+cm(b.min.y*S[1])+')':''}
 for(let [r,t] of [[/^door/,'ไม่เอาบาน '],[/^drawer/,'ไม่เอาลิ้นชัก '],[/^hand/,'ไม่เอามือจับของบาน ']]){let l=gone.filter(k=>r.test(k)).map(at).filter(Boolean);if(l.length)out.push(t+l.join(', '))}
 if(looseFits(v,list)){let c=x=>Math.max(.1,Math.round(x*1000)/10),say=e=>{let b=e.box.getSize(new T.Vector3()),m=e.box.getCenter(new T.Vector3()),k=partKey(v.id,e.m);return (k&&k!=='frame'&&partName(v,k)||looseNames[e.m.tex]||'ชิ้นส่วน')+' '+[b.x*S[0],b.y*S[1],b.z*S[2]].map(c).join('×')+' (สูงจากพื้น '+c(m.y*S[1])+')'}
  let L=loose(list).filter(e=>v.pc[e.id]!==undefined&&!isCopy(e.id,v)),cut=L.filter(e=>v.pc[e.id]===0),go=L.filter(e=>v.pc[e.id]!==0);if(cut.length)out.push('ตัดออก '+cut.map(say).join(', '));for(let e of go){let [x,y,z]=v.pc[e.id];out.push('ย้าย '+say(e)+[x&&(x>0?'ไปขวา ':'ไปซ้าย ')+Math.abs(x),y&&(y>0?'ขึ้น ':'ลง ')+Math.abs(y),z&&(z>0?'มาหน้า ':'ไปหลัง ')+Math.abs(z)].filter(Boolean).map(t=>' '+t).join(''))}}
 if(v.sw)out.push('สลับตำแหน่งบาน/ลิ้นชัก '+Object.keys(v.sw).length+' ชิ้น');let bad=fixList(v);if(bad.length)out.push('ให้ร้านตรวจก่อนผลิต '+bad.map(e=>(e.q.label||e.q.name||'')+' ('+e.title+')').join(', '));return out.join(' · ')
}
