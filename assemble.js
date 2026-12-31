// จำลองการประกอบ. The piece as it is designed right now is put together from the boards it is really made of, one part after the
// other; a part is not seen before its turn comes. Nothing here is prepared by hand: the parts are the closed shapes of the model itself (pieces.js, loose),
// with their own size, thickness, grain and colour; the order comes from what each part is, on which storey it stands and which
// parts it touches. Screws, dowels and glue are not in the model, so none are shown.
// One part: {name, meshes, box [x0,x1,y0,y1,z0,z1] in metres, rank, tier, dir, out, tilt, t0, t1}
const asmIcon='M12 2.500l7 4-7 4-7-4zM5 11l7 4 7-4M5 15.500l7 4 7-4',asmLoose=new WeakMap()
const asmBoxOf=(g,I,M,box=[1e9,-1e9,1e9,-1e9,1e9,-1e9])=>{let P=g.attributes.position,q=new T.Vector3(),n=I?I.length:P.count;for(let i=0;i<n;i++){q.fromBufferAttribute(P,I?I[i]:i).applyMatrix4(M);for(let a=0;a<3;a++){let x=q.getComponent(a);if(x<box[a*2])box[a*2]=x;if(x>box[a*2+1])box[a*2+1]=x}}return box}
const asmJoin=(a,b)=>a.map((x,i)=>i%2?Math.max(x,b[i]):Math.min(x,b[i])),asmSize=b=>[b[1]-b[0],b[3]-b[2],b[5]-b[4]],asmMid=b=>[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2]
const asmNear=(a,b,e)=>a[0]<b[1]+e&&b[0]<a[1]+e&&a[2]<b[3]+e&&b[2]<a[3]+e&&a[4]<b[5]+e&&b[4]<a[5]+e
// ---- the model, taken apart
function asmParts(v){
 let body=furniture(isWindow(v)?{...v,open:0}:showcase(v),true),units=body.userData.units||[],items=[],by=new Map();body.updateMatrixWorld(true)
 let shown=m=>{for(;m;m=m.parent)if(!m.visible)return false;return true},up=(m,f)=>{for(;m;m=m.parent){let r=f(m);if(r!=null)return r}return null}
 let put=(key,name,kind,mesh,geo,box)=>{let it=key&&by.get(key);if(!it){it={name,kind,meshes:[],box:null,tex:mesh.userData.tex};items.push(it);if(key)by.set(key,it)}let m=new T.Mesh(geo,mesh.material);m.castShadow=mesh.castShadow;m.receiveShadow=true;m.matrixAutoUpdate=false;m.frustumCulled=false;m.userData={...mesh.userData,home:mesh.matrixWorld.clone()};it.meshes.push(m);it.box=it.box?asmJoin(it.box,box):box;return it}
 body.traverse(m=>{
  if(!m.isMesh||!shown(m)||m.userData.beam||m.userData.view||m.isSkinnedMesh||!m.geometry.attributes.position)return;let part=m.userData.part||'';if(exampleOnly(part)||part==='soft:mattress'&&v.foam===0)return
  let g=m.geometry,W=m.matrixWorld,whole=()=>asmBoxOf(g,g.index?.array,W),fx=up(m,q=>typeof q.userData.fx==='number'?q.userData.fx:null),look=m.userData.look||'',leaf=leafKeyOf(part)
  if(fx!=null)return void put('fx'+fx,fxTypes[units[fx]?.a.t]?.name||'อุปกรณ์เสริม','fx',m,g,whole())
  if(leaf){let hand=/^pull/.test(part)||look==='handle'||m.userData.tex==='metal',tray=!hand&&/^tray/.test(look),[t,n]=leaf.split(':');return void put(leaf+(hand?'h':tray?'t':''),(hand?'มือจับ':tray?'กล่องลิ้นชัก':t==='door'?'บานประตู':'หน้าลิ้นชัก'),hand?'hand':tray?'tray':t==='door'?'door':'front',m,g,whole())}
  if(up(m,q=>q.userData.head||null)||/^head/.test(part))return void put('head','หัวเตียง','head',m,g,whole())
  if(/^soft/.test(part))return void put('soft','ฟูก','soft',m,g,whole())
  let l=asmLoose.get(g);if(!l&&g.index)asmLoose.set(g,l=loose([{g,part:'',tex:'wood'}]))
  if(!l?.length)return void put(null,asmName(v,m,whole()),asmKind(m),m,g,whole())
  let of=l[0].of,I=g.index.array,rows=new Map(l.map(e=>[e.root,[]]));if(l.length>1)for(let i=0;i<I.length;i+=3)rows.get(of[I[i]])?.push(I[i],I[i+1],I[i+2])
  for(let e of l){let own=g;if(l.length>1){own=new T.BufferGeometry();for(let k in g.attributes)own.setAttribute(k,g.attributes[k]);own.setIndex(rows.get(e.root))}let box=asmBoxOf(own,own.index.array,W);put(null,asmName(v,m,box),asmKind(m),m,own,box)}
 })
 // welded frames, taps and lamps are one part; so is a button on a cushion or a peg with the board it sits in
 let tie=(a,b)=>{a.meshes.push(...b.meshes);a.box=asmJoin(a.box,b.box);items.splice(items.indexOf(b),1)}
 for(let i=0;i<items.length;i++)if(/^(metal|ceramic)$/.test(items[i].kind))for(let j=i+1;j<items.length;j++)if(items[j].kind===items[i].kind&&asmNear(items[i].box,items[j].box,.004)){tie(items[i],items[j]);j=i}
 // the piping around a cushion belongs to the cushion
 for(let it of [...items]){let s=asmSize(it.box);if(it.kind!=='cloth'||Math.min(...s)>.02)continue;let to=items.filter(q=>q!==it&&q.kind==='cloth'&&Math.min(...asmSize(q.box))>.03&&[0,1,2].every(a=>it.box[a*2]>q.box[a*2]-.02&&it.box[a*2+1]<q.box[a*2+1]+.02)).sort((a,b)=>asmSize(a.box).reduce((x,y)=>x*y)-asmSize(b.box).reduce((x,y)=>x*y))[0];if(to)tie(to,it)}
 for(let it of [...items].sort((a,b)=>Math.max(...asmSize(a.box))-Math.max(...asmSize(b.box)))){
  let s=asmSize(it.box);if(!items.includes(it)||it.kind!=='board'&&it.kind!=='cloth'&&it.kind!=='metal'||Math.max(...s)>(it.kind==='cloth'?.12:.045)||items.length<3)continue
  let c=asmMid(it.box),to=items.filter(q=>q!==it&&asmNear(q.box,it.box,.006)&&!/^(hand|fx)$/.test(q.kind)).sort((a,b)=>Math.hypot(...asmMid(a.box).map((x,i)=>x-c[i]))-Math.hypot(...asmMid(b.box).map((x,i)=>x-c[i])))[0];if(to)tie(to,it)}
 return {items,lift:body.userData.lift||0,body}
}
const asmKind=m=>/^(metal)$/.test(m.userData.tex)?'metal':/^(ceramic)$/.test(m.userData.tex)?'ceramic':/^(fabric|knit|leather)$/.test(m.userData.tex)?'cloth':/^stone$/.test(m.userData.tex)?'stone':/^glass/.test(m.userData.tex)?'glass':'board'
function asmName(v,m,b){let k=m.userData.look,t=m.userData.tex,kind=products[v.id].kind;if(t==='ceramic'&&/อ่าง|ครัว|เคาน์เตอร์|น้ำ/.test(kind))return 'อ่าง';if(t==='metal'&&/อ่าง/.test(kind)&&b[3]>v.h/100-.32&&Math.max(...asmSize(b))<.5)return 'ก๊อกน้ำ'
 let n=asmCall(v,m,b,k,t);return /^ชิ้นไม้|^ชิ้นส่วน/.test(n)?'ไม้เสริม':n==='ชิ้นโลหะ'?'ชิ้นส่วนโลหะ':n}
function asmCall(v,m,b,k,t){return k&&!/^(frame|inside|inner|board|back)$/.test(k)&&partName(v,k)||/^(wood|plainwood|plain)$/.test(t||'wood')&&woodName(v,b)||looseNames[t]||'ชิ้นส่วน'}
// ---- in which order. A part's place in the work, by what it is; the numbers only say what comes before what
function asmRank(it,v){
 let n=it.name,b=it.box,s=asmSize(b),onFloor=b[2]<.03
 if(it.kind==='tray')return 60;if(it.kind==='front')return 62;if(it.kind==='door')return 64;if(it.kind==='hand')return 68;if(it.kind==='fx')return 72;if(it.kind==='soft')return 76;if(it.kind==='head')return 42
 if(it.kind==='stone')return 46;if(it.kind==='ceramic')return 47;if(it.kind==='glass')return 45;if(it.kind==='metal')return /ราว/.test(n)?49:onFloor?10:Math.max(...s)>.35?26:50
 if(it.kind==='cloth')return /พิง|หมอน/.test(n)?56:/ตัวโซฟา|ฐาน/.test(n)?52:54
 if(/^(ขา|ฐานตู้)|เสามุม|เสาและขา|ขาและขอบ/.test(n))return 10
 if(/ข้างเตียง/.test(n))return 16;if(/ปลายเตียง|ด้านใน/.test(n))return 17;if(/รองฟูก/.test(n))return 36;if(/แผ่นล่าง/.test(n))return 14;if(/คาน/.test(n))return /โต๊ะ|เก้าอี้|สตูล|เตียง|โซฟา|ม้านั่ง/.test(products[v.id].kind)?18:30;if(/แผ่นข้าง|เสาตั้ง/.test(n))return 20;if(/แผ่นกั้น|แผ่นตั้ง/.test(n))return 24
 if(/หลัง/.test(n)&&!/หลังคา/.test(n))return 28;if(/ชั้น|แผ่นนอน|ซี่ไม้|ระแนง/.test(n))return 32;if(/แผ่นหน้า/.test(n))return 34;if(/แผ่นบน|หน้าโต๊ะ|ท็อป|แผ่นนั่ง|หลังคา|ฝา/.test(n))return 38;if(/พนัก/.test(n))return 40;return onFloor?12:30
}
const asmStep=it=>({hand:'มือจับ',door:'บานประตู',front:'หน้าลิ้นชัก',tray:'กล่องลิ้นชัก',soft:'ฟูก'})[it.kind]||it.name.replace(/(ซ้าย|ขวา)$/,'').replace(/^คานแนว.*/,'คาน')
function asmOrder(items,v,lift,loosely){
 // storeys: a wide flat board at which the uprights below end carries what stands on it
 let all=items.reduce((b,q)=>b?asmJoin(b,q.box):q.box,null),W=all[1]-all[0],D=all[5]-all[4],levels=[...new Set(items.filter(q=>{let s=asmSize(q.box);return /^(board|stone)$/.test(q.kind)&&s[1]<.07&&s[0]>W*.8&&s[2]>D*.55&&q.box[3]<all[3]-.25&&q.box[2]>.25}).map(q=>Math.round(q.box[3]*200)/200))].filter(y=>!items.some(q=>{let s=asmSize(q.box);return /^(board|metal)$/.test(q.kind)&&q.box[2]<y-.12&&q.box[3]>y+.12&&s[2]>D*.3}))
 if(isBed(v)){let bars=items.filter(q=>/^คาน/.test(q.name)&&asmSize(q.box)[0]>W*.4);if(bars.length>5)for(let q of bars)q.name='ระแนงรองฟูก';for(let q of items)if(/^แผ่น(ข้าง|หน้า|หลัง)$/.test(q.name)&&q.kind==='board')q.name={'แผ่นข้าง':'ไม้ข้างเตียง','แผ่นหน้า':'ไม้ปลายเตียง','แผ่นหลัง':'ไม้หัวเตียงด้านใน'}[q.name]}
 for(let q of items){q.rank=asmRank(q,v);q.step=asmStep(q);q.tier=levels.filter(y=>q.box[2]>y-.03).length;if(q.rank>=60)q.tier=9}
 let left=[...items],done=[],at=q=>q.tier*100+q.rank,side=(a,b)=>Math.abs(a.box[2]-b.box[2])>.03?a.box[2]-b.box[2]:Math.abs(asmMid(a.box)[0]-asmMid(b.box)[0])>.02?asmMid(a.box)[0]-asmMid(b.box)[0]:asmMid(b.box)[2]-asmMid(a.box)[2]
 while(left.length){let last=done[done.length-1],can=left.filter(q=>q.box[2]<lift+.02||done.some(p=>asmNear(p.box,q.box,q.rank>=60?.03:.02)));if(loosely||!can.length)can=left
  let q=can.reduce((m,q)=>{if(!m)return q;let d=at(q)-at(m)||(last?(q.step===last.step?0:1)-(m.step===last.step?0:1):0)||q.step.localeCompare(m.step)||side(q,m);return d<0?q:m},null);left.splice(left.indexOf(q),1);done.push(q)}
 return done
}
// from which side a part can come in without running through what already stands there
const asmWays={x:[1,0,0],X:[-1,0,0],y:[0,1,0],z:[0,0,1],Z:[0,0,-1]}
function asmWay(it,done,C){
 let c=asmMid(it.box),s=asmSize(it.box),sx=c[0]<C[0]-.01?'X':'x',sz=c[2]<C[2]-.01?'Z':'z',r=it.rank,ask=r===10&&s[0]>.6&&s[0]>s[1]*3?['z','y']:r===10?[sx,sz,'y']:r===14?['y','z','Z']:r===20?[sx,'y',sz]:r===28?['Z','y']:r===38||r===42&&it.kind!=='head'?['y','z']:it.kind==='head'?['Z','y']:r===24?['y','z']:r===32?['z','y','Z',sx]:r===34?['z','y']:r===18||r===30||r===26?[s[0]>=s[2]?sz:sx,'y',s[0]>=s[2]?'z':sx]:/^(tray|front|door|hand)$/.test(it.kind)?['z']:it.kind==='fx'?[c[1]>C[1]*1.9?'y':Math.abs(c[0]-C[0])>Math.abs(c[2]-C[2])*1.6?sx:sz,'z','y']:['y','z',sx]
 let hit=w=>{let b=[...it.box],d=asmWays[w],far=.45;for(let a=0;a<3;a++){b[a*2]+=.006;b[a*2+1]-=.006;if(d[a]>0)b[a*2+1]+=far;if(d[a]<0)b[a*2]-=far}let n=0;for(let p of done){if(p.full<.35)continue;let q=p.box,v=1;for(let a=0;a<3;a++)v*=Math.max(0,Math.min(b[a*2+1],q[a*2+1])-Math.max(b[a*2],q[a*2])-.004);let u=1;for(let a=0;a<3;a++)u*=Math.max(0,Math.min(it.box[a*2+1],q[a*2+1])-Math.max(it.box[a*2],q[a*2])-.004);n+=Math.max(0,v-u)}return n}
 let best=null;for(let w of [...new Set([...ask,'y','z',sx,sz])]){let n=hit(w);if(n<1e-6)return asmWays[w];if(!best||n<best.n*.7)best={n,w}}return asmWays[best.w]
}
// ---- the plan: parts in order, steps, and when each one moves. Seconds at normal speed
function asmPlan(v){
 let {items,lift,body}=asmParts(v);if(items.length<2)return null
 // from the ground up, each part on what already stands. When that jumps about too much between the same kinds of parts, kind after kind
 let turns=l=>l.reduce((n,q,i)=>n+(l[i-1]?.step!==q.step?1:0),0),list=asmOrder(items,v,lift);if(turns(list)>12){let other=asmOrder(items,v,lift,true);if(turns(other)<turns(list)*.8)list=other}
 let all=list.reduce((b,q)=>b?asmJoin(b,q.box):q.box,null),C=asmMid(all),S=asmSize(all),big=Math.max(...S),steps=[]
 for(let q of list){let s=asmSize(q.box),vol=0,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(let m of q.meshes){let P=m.geometry.attributes.position,I=m.geometry.index?.array,n=I?I.length:P.count,k=Math.abs(m.userData.home.determinant()),x=0;for(let t=0;t<n;t+=3){a.fromBufferAttribute(P,I?I[t]:t);b.fromBufferAttribute(P,I?I[t+1]:t+1);c.fromBufferAttribute(P,I?I[t+2]:t+2);x+=a.dot(b.cross(c))/6}vol+=Math.abs(x)*k}q.full=vol/Math.max(1e-9,s[0]*s[1]*s[2])}
 let done=[];for(let q of list){q.dir=asmWay(q,done,C);done.push(q);let last=steps[steps.length-1];if(last&&last.name===q.step)last.items.push(q);else steps.push({name:q.step,tier:q.tier,items:[q]})}
 // where a part appears when its turn comes: a little away from the middle, in the direction it comes from. The feet stay on the floor
 list.forEach((q,i)=>{let c=asmMid(q.box),push=big*({front:.24,door:.26,hand:.20,tray:.24,fx:.15}[q.kind]||.16)+.08,h=i*2.399;q.mid=c;q.out=[(c[0]-C[0])*.16+q.dir[0]*push,(c[1]-all[2])*.10+Math.max(0,q.dir[1])*push*1.1+(q.rank>10?.04:0),(c[2]-C[2])*.25+q.dir[2]*push]
  let s=asmSize(q.box),slim=/^(hand|fx|tray|soft)$/.test(q.kind)?.4:1;q.tilt=[Math.sin(h)*.13*slim,Math.cos(h*1.3)*.2*slim,Math.sin(h*.7+1)*.11*slim];if(q.rank===10&&q.box[2]<lift+.02)q.tilt=[0,q.tilt[1],0]
  let low=q.box[2]+q.out[1]-Math.hypot(s[0],s[2])*.5*Math.max(Math.abs(q.tilt[0]),Math.abs(q.tilt[2]));if(low<0)q.out[1]-=low;q.near=Math.min(.24,.07+Math.max(...s)*.16)})
 // strictly one at a time; when many of the same kind follow each other they go in faster
 let t=0;for(let s of steps){let n=s.items.length,each=n<4?1.45:Math.max(.62,5.6/n);s.t0=t;s.items.forEach((q,i)=>{q.t0=t+i*each;q.t1=q.t0+each-.06;q.no=steps.indexOf(s)});t+=each*n;s.t1=t;t+=.28}
 // the picture holds the whole piece and the part that is on its way
 let holds=q=>{let s=asmSize(q.box),r=[Math.abs(q.tilt[1])*s[2]/2+Math.abs(q.tilt[2])*s[1]/2,Math.abs(q.tilt[2])*s[0]/2+Math.abs(q.tilt[0])*s[2]/2,Math.abs(q.tilt[1])*s[0]/2+Math.abs(q.tilt[0])*s[1]/2];return q.box.map((x,i)=>x+q.out[i>>1]+(i%2?1:-1)*r[i>>1])}
 let views=[];for(let s of steps){let b=s.items.reduce((m,q)=>asmJoin(m,holds(q)),all);views.push([s.t0,b],[s.t1-.2,b])}views.push([t+.4,all])
 return {v,list,steps,all,views,body,end:t+.7}
}
const asmEase=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// where a part is at a moment: not there yet, on its way, or in its place
const asmQ=new T.Quaternion(),asmE=new T.Euler(),asmV=new T.Vector3(),asmOne=new T.Vector3(1,1,1),asmM=new T.Matrix4(),asmN=new T.Matrix4()
function asmPose(q,t){
 let here=t>=q.t0;for(let m of q.meshes)m.visible=here;if(!here)return
 let c=q.mid,x=q.out,r=1,off;if(t>=q.t1){off=[0,0,0];r=0}
 else{let u=Math.max(0,(t-q.t0)/(q.t1-q.t0)-.08)/.92,near=q.dir.map(d=>d*q.near);if(u<.64){let f=asmEase(u/.64),arc=Math.sin(f*Math.PI)*.04;off=x.map((e,a)=>e+(near[a]-e)*f+(a===1?arc:0));r=1-asmEase(u/.56)}else{let f=(u-.64)/.36;f=f<.8?asmEase(f/.8):1;off=near.map(e=>e*(1-f));r=0}}
 if(!r&&!off[0]&&!off[1]&&!off[2]){for(let m of q.meshes)m.matrix.copy(m.userData.home);return}
 asmM.compose(asmV.set(c[0]+off[0],c[1]+off[1],c[2]+off[2]),asmQ.setFromEuler(asmE.set(q.tilt[0]*r,q.tilt[1]*r,q.tilt[2]*r)),asmOne).multiply(asmN.makeTranslation(-c[0],-c[1],-c[2]));for(let m of q.meshes)m.matrix.multiplyMatrices(asmM,m.userData.home)
}
// ---- the player
let asmNow=null
function openAssembly(){
 if(asmNow||!stage||!$('viewer'))return;closeSize();stage.select(-1);let plan=null;try{plan=asmPlan(o)}catch(e){console.error('assembly',e)}if(!plan)return notify('แบบนี้ยังแยกชิ้นส่วนไม่ได้')
 let host=$('viewer'),root=new T.Group();for(let q of plan.list)root.add(...q.meshes);let ui=document.createElement('div'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,cm=x=>+(x*100).toFixed(1),n=plan.list.length;ui.className='asm';ui.id='asm'
 ui.innerHTML='<header class="asmTop"><button type="button" class="asmBack" data-asm="close">'+svg('M15 6l-6 6 6 6')+'<span>กลับไปออกแบบ</span></button><div><b>จำลองการประกอบ</b><small>'+esc(products[o.id].name)+' · '+o.w+' × '+o.d+' × '+o.h+' ซม. · '+n+' ชิ้น</small></div></header>'+
 '<ol class="asmList" aria-label="ขั้นตอนทั้งหมด">'+plan.steps.map((s,i)=>'<li><button type="button" data-to="'+i+'"><i>'+(i+1)+'</i><span>'+esc(s.name)+'</span>'+(s.items.length>1?'<small>'+s.items.length+' ชิ้น</small>':'')+'</button></li>').join('')+'</ol><b class="asmTag" hidden></b>'+
 '<section class="asmBar" aria-label="เครื่องเล่น"><div class="asmSay" aria-live="polite"><small></small><b></b><span></span></div><div class="asmLine"><div class="asmFill"></div>'+plan.steps.map(s=>'<i style="left:'+(s.t0/plan.end*100).toFixed(2)+'%"></i>').join('')+'<input type="range" min="0" max="1000" step="1" value="0" aria-label="เลื่อนดูขั้นตอน"></div>'+
 '<div class="asmKeys"><button type="button" data-asm="again" aria-label="เล่นใหม่" title="เล่นใหม่">'+svg('M4 12a8 8 0 1 0 3-6.200M4 4v5h5')+'</button><button type="button" data-asm="prev" aria-label="ย้อนกลับหนึ่งขั้น" title="ย้อนกลับ (←)">'+svg('M18 6l-8 6 8 6zM6 6v12')+'</button><button type="button" class="asmPlay" data-asm="play"></button><button type="button" data-asm="next" aria-label="ขั้นตอนถัดไป" title="ขั้นตอนถัดไป (→)">'+svg('M6 6l8 6-8 6zM18 6v12')+'</button><button type="button" class="asmSpeed" data-asm="speed" title="ความเร็ว"></button></div></section>'
 host.append(ui);host.classList.add('asmOn');document.body.classList.add('assembling')
 let get=s=>ui.querySelector(s),range=get('input'),tag=get('.asmTag'),say=get('.asmSay'),list=get('.asmList'),speeds=[.5,1,2],me={plan,root,t:0,playing:!calm,speed:1,to:null,moving:null,stepNow:-2}
 let look=()=>{get('.asmPlay').innerHTML=svg(me.t>=plan.end-.01?'M4 12a8 8 0 1 0 3-6.200M4 4v5h5':me.playing?'M8 5v14M16 5v14':'M8 5l11 7-11 7z');get('.asmPlay').setAttribute('aria-label',me.playing?'หยุดชั่วคราว':'เล่น');get('.asmPlay').classList.toggle('on',me.playing);get('.asmSpeed').innerHTML='<b>'+me.speed+'×</b>';get('.asmSpeed').setAttribute('aria-label','ความเร็ว '+me.speed+' เท่า')}
 let stepAt=t=>{let i=plan.steps.findIndex(s=>t<s.t1+.14);return i<0?plan.steps.length:i}
 let words=()=>{let i=stepAt(me.t),s=plan.steps[i],q=me.moving?.[me.moving.length-1]||(s?.items.filter(q=>q.t0<=me.t).pop()||s?.items[0]),key=i+'|'+(q?plan.list.indexOf(q):'');if(key===me.said)return;me.said=key
  let [a,b,c]=!s?['ครบทุกขั้นตอน','ประกอบเสร็จสมบูรณ์',n+' ชิ้น · '+plan.steps.length+' ขั้นตอน']:['ขั้นที่ '+(i+1)+' จาก '+plan.steps.length,s.name,(s.items.length>1?'ชิ้นที่ '+(s.items.indexOf(q)+1)+'/'+s.items.length+' · ':'')+(q.name!==s.name?q.name+' ':'')+asmSize(q.box).map(cm).join(' × ')+' ซม.'];say.children[0].textContent=a;say.children[1].textContent=b;say.children[2].textContent=c;ui.classList.toggle('done',!s)
  if(i!==me.stepNow){me.stepNow=i;[...list.children].forEach((e,j)=>{e.className=j<i?'was':j===i?'now':''});let e=list.children[Math.max(0,Math.min(i,list.children.length-1))];if(e&&list.offsetWidth)list.scrollTop=e.offsetTop-list.clientHeight/2+30}}
 // on a slow device the glow around the part gives way to a plain orange frame, which costs nothing
 let beat=0,late=0,frames=[];me.pace=now=>{if(beat&&!me.light&&now-beat<900&&me.moving){late=now-beat>48?late+1:Math.max(0,late-.5);if(late>14)me.light=true}beat=now}
 let mark=()=>{let l=me.light&&me.moving||[];while(frames.length<Math.min(8,l.length)){let f=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),new T.LineBasicMaterial({color:'#ff6a2b',depthTest:false}));f.matrixAutoUpdate=false;f.frustumCulled=false;f.renderOrder=9;frames.push(f);root.add(f)}frames.forEach((f,i)=>{let q=l[i];f.visible=!!q;if(q){let s=asmSize(q.box);f.matrix.copy(asmM.copy(q.meshes[0].matrix).multiply(asmN.copy(q.meshes[0].userData.home).invert())).multiply(asmN.makeTranslation(...q.mid)).multiply(asmN.makeScale(s[0]+.012,s[1]+.012,s[2]+.012))}})}
 me.free=()=>frames.forEach(f=>{f.geometry.dispose();f.material.dispose()})
 me.pose=()=>{let t=me.t;me.moving=null;for(let q of plan.list){asmPose(q,t);if(t>=q.t0&&t<q.t1+.18)me.moving=[q]};mark();words();range.value=t/plan.end*1000;ui.style.setProperty('--at',(t/plan.end*100).toFixed(2)+'%')}
 // the box of the room that has to be in the picture now
 me.frame=()=>{let l=plan.views,t=me.t,i=l.findIndex(q=>q[0]>t);if(i<0)return l[l.length-1][1];if(!i)return l[0][1];let [a,A]=l[i-1],[b,B]=l[i],k=asmEase((t-a)/Math.max(.001,b-a));return A.map((x,j)=>x+(B[j]-x)*k)}
 me.tick=dt=>{let more=false;if(me.to!=null){let d=me.to-me.t,s=Math.max(Math.abs(d)*6,2.4)*dt;if(calm||Math.abs(d)<=s){me.t=me.to;me.to=null;if(me.after){me.after=false;me.playing=true}look()}else{me.t+=Math.sign(d)*s;more=true}}else if(me.playing){me.t=Math.min(plan.end,me.t+dt*me.speed);if(me.t>=plan.end){me.playing=false;look()}else more=true}me.pose();return more||me.to!=null||me.playing}
 // the name beside the part that is on its way
 me.label=(px,W,H)=>{let q=me.moving?.[me.moving.length-1];tag.hidden=!q;if(!q)return;let b=new T.Vector3(...q.mid).applyMatrix4(asmN.copy(q.meshes[0].matrix).multiply(asmM.copy(q.meshes[0].userData.home).invert())),p=px(b);if(tag.textContent!==q.name)tag.textContent=q.name;let w=tag.offsetWidth;tag.style.transform='translate('+Math.max(8,Math.min(W-w-8,p[0]+16)).toFixed(1)+'px,'+Math.max(64,Math.min(H-60,p[1]-44)).toFixed(1)+'px)'}
 // the part of the screen that is free for the piece: beside the list and above the player
 me.pad=(W,H)=>{let q=get('.asmBar').getBoundingClientRect(),h=host.getBoundingClientRect(),wide=list.offsetWidth>0;return [wide?258:0,wide?40:0,H<560?46:W<760?66:80,Math.max(60,Math.min(H*.6,h.bottom-q.top+(H<560?4:12)))]}
 let seek=(t,play)=>{me.after=!!play;me.playing=false;me.to=Math.max(0,Math.min(plan.end,t));look();stage.redraw()}
 me.do=(k,at)=>{let i=stepAt(me.to??me.t),S=plan.steps
  if(k==='close')return closeAssembly();if(k==='play'){if(me.t>=plan.end-.01){me.t=0;me.playing=true}else{me.to=null;me.playing=!me.playing}look()}
  if(k==='again'){me.t=0;me.to=null;me.playing=!calm;look()}if(k==='speed'){me.speed=speeds[(speeds.indexOf(me.speed)+1)%speeds.length];look()}
  if(k==='next')seek(i>=S.length-1?plan.end:me.t<S[i].t1-.05?S[i].t1+.1:S[i+1].t1+.1)
  if(k==='prev'){let j=i>=S.length?S.length-1:i,now=me.to??me.t;seek(now>S[j].t0+.4||!j?S[j].t0:S[j-1].t0)}
  if(k==='to')seek(S[at].t0,true);stage.redraw()}
 ui.onclick=e=>{let b=e.target.closest('[data-asm],[data-to]');if(b)me.do(b.dataset.asm||'to',+b.dataset.to)}
 range.oninput=()=>{me.playing=false;me.to=null;me.t=range.value/1000*plan.end;look();stage.redraw()};ui.onpointerdown=e=>e.stopPropagation()
 me.keys=e=>{if(e.target.closest?.('input')&&e.key.startsWith('Arrow'))return;let k={Escape:'close',' ':'play',ArrowRight:'next',ArrowLeft:'prev'}[e.key];if(k&&!(k==='play'&&e.target.closest?.('button'))){e.preventDefault();e.stopPropagation();me.do(k)}};addEventListener('keydown',me.keys,true)
 me.gone=()=>closeAssembly(true);if(!history.state?.asm)history.pushState({asm:1},'');addEventListener('popstate',me.gone)
 asmNow=me;stage.assemble(me);look();me.pose();get('.asmPlay').focus({preventScroll:true})
}
function closeAssembly(back){
 let me=asmNow;if(!me)return;asmNow=null;removeEventListener('keydown',me.keys,true);removeEventListener('popstate',me.gone);$('asm')?.remove();$('viewer')?.classList.remove('asmOn');document.body.classList.remove('assembling');stage?.assemble(null)
 me.free();let shared=new Set();me.plan.body.traverse(m=>{if(m.isMesh)shared.add(m.geometry)});for(let q of me.plan.list)for(let m of q.meshes)if(!shared.has(m.geometry))m.geometry.dispose();if(back!==true&&history.state?.asm)history.back();lineButtons();$('asmBtn')?.focus({preventScroll:true})
}
// windows, doors and what hangs on the wall come in one piece
const canAssemble=v=>!isProp(v)&&!isWindow(v)&&!isDecor(v)&&!roomEdit?.preview
