// The furniture design page: a model that can be turned freely, opened, dressed with examples when the customer asks,
// and changed by dragging functions onto it. Every change can be undone.
// ---- things that show how a piece is used. They never belong to the order
const showcase=v=>isDecor(v)&&decorKind[styleOf(v)]==='shelf'?{...v,opt:0}:v
function setExamples(g,v,on){g.traverse(m=>{let p=m.userData.part;if(exampleOnly(p))m.visible=on;else if(p==='soft:mattress')m.visible=v.foam!==0||on})}
// lamps look right in a dim room; on this bright stage they need a softer glow
let softLamp;const calmGlow=g=>{g.traverse(m=>{if(m.material?.emissiveIntensity===.9)m.material=softLamp??=new T.MeshStandardMaterial({color:'#f3e3c6',emissive:'#ffb765',emissiveIntensity:.22,roughness:.8,side:T.DoubleSide})});return g}
// sample things for the pattern-book designs: on top where there is a top to reach, and in every open bay they fit into
const topThings={'ชั้นวางทีวี':[['tv',0,-.02],['flowers',-.42,0]],'ตู้โชว์':[['flowers',-.30,0],['photo',.28,.02,-10]],'ตู้ลิ้นชัก':[['tablelamp',-.32,-.05],['photo',.26,.02,-8]],'ตู้เอกสาร':[['bookrow',-.24,0],['deskclock',.28,.02]],'ตู้ครัว':[['teapot',-.30,.05],['fruit',.28,.02]],'เกาะกลางครัว':[['fruit',0,0],['mug',.30,.15]],'รถเข็นครัว':[['teapot',-.2,0],['mug',.24,.1]],'โต๊ะสนาม':[['teapot',-.08,0],['mug',.14,.12]],'โต๊ะประชุม':[['laptop',-.28,.18],['mug',-.12,.24],['laptop',.28,-.18,180]],'โต๊ะช่าง':[['bookstack',-.3,0]],'โต๊ะเครื่องแป้ง':[['smallplant',-.36,-.08],['photo',.34,-.05,-10],['candle',.20,.08]]},bayThings=['bookrow','basket','folded','photo','plates','smallplant','bookstack','teapot','deskclock','mug']
function sampleSet(v){
 let b=products[v.id],m=b.make;if(!m)return []
 let W=v.w/100,D=v.d/100,H=v.h/100,size=k=>{let p=props.find(q=>q.prop===k);return [p.w/100,p.d/100,p.h/100]},out=[]
 if(m.kind==='tiers')for(let i=0,n=m.n;i<n;i++)for(let j=0,k=Math.max(2,Math.floor(W/.30));j<k;j++)out.push(['smallplant',W*((j+.5)/k-.5)*.94,D/2-D/n*(i+.5),H*(i+1)/n,j*70+i*40])
 if(m.hutch){let tall=builtOf(v).h/100,y=H-m.hutch*H/tall;out.push(['laptop',-W*.10,D*.10,y],['mug',W*.24,D*.20,y],['bookrow',-W*.30,-D/2+.09,y+m.hutch*.45*H/tall+.008])}
 else if(H<1.12)for(let [k,x,z,a] of topThings[b.kind]||[])if(size(k)[0]<W*(k==='tv'?1:.6)&&Math.abs(W*x)+size(k)[0]/2<W/2+.01&&!(k==='flowers'&&b.kind==='ชั้นวางทีวี'&&W<1.7))out.push([k,W*x,D*z,H,a])
 if(m.f==='rack'||m.f==='cabinet'||m.f==='slope')zonesOf(v).filter(z=>z.kind==='bay'&&z.f==='f').forEach((z,i)=>{let w=z.a[1]-z.a[0],h=z.y[1]-z.y[0],n=w>.75?2:1;for(let j=0;j<n;j++)for(let q=0;q<bayThings.length;q++){let k=bayThings[(i*3+j*4+q+v.id)%bayThings.length],[a,b2,c]=size(k);if(a<w/n-.03&&b2<Math.min(z.depth,D)+.01&&c<h-.015){out.push([k,z.a[0]+w*(j+.5)/n,z.at-Math.min(z.depth,D-.03)/2,z.y[0]+.001,(i%3-1)*6]);break}}})
 return out
}
const sampled=v=>!!products[v.id].make&&sampleSet(v).length>0
// [prop with its size, x, z, y, turn] for everything that would stand on a piece
function exampleSets(v){
 if(isWindow(v)||isDecor(v)||isProp(v))return []
 let [sx,,sz]=sizeOf(v),W=v.w/100,D=v.d/100,H=v.h/100,sets={
  1:[['bookstack',-.18,.02,H,12],['mug',.12,.05,H]],3:[['bookstack',-W*.24,.02,H,-14],['flowers',W*.04,-D*.12,H],['mug',W*.25,D*.12,H]],
  2:[['flowers',-W*.36,.02,H*.4286],['photo',-W*.22,.04,H*.4286,12],['fruit',W*.30,.02,H*.4286]],
  9:[['tablelamp',-W*.18,-D*.08,H],['mug',W*.28,D*.18,H]],
  13:[['computer',-W*.10,-D*.10,H],['tablelamp',W*.36,-D*.16,H],['mug',W*.22,D*.18,H],['bookstack',-W*.38,D*.02,H,8]],
  14:[['basket',-W*.30,0,H],['folded',W*.24,0,H,4]]
 }[products[v.id].make?.hutch?-1:products[v.id].ex??v.id]||[]
 if((products[v.id].ex??v.id)===11&&/^(round|hex)$/.test(products[v.id].make?.top)){let n=W<1?3:4,r=Math.min(W,D)/2-.19;for(let i=0;i<n;i++){let a=i/n*6.28319;sets.push(['dining',Math.sin(a)*r,Math.cos(a)*r,H,a*57.2958])}if(W>1)sets.push(['fruit',0,0,H])}
 else if((products[v.id].ex??v.id)===11){let n=Math.max(1,Math.floor(W/.6)),e=/^(pill|super|boat)$/.test(products[v.id].make?.top)?.72:.86;for(let s of [-1,1])for(let i=0;i<n;i++)sets.push(['dining',W*((i+.5)/n-.5)*e,s*(D/2-(e<.8?.23:.19)),H,s>0?0:180]);if(D>.65)sets.push(['fruit',0,0,H])}
 if(sampled(v))sets=[...sets,...sampleSet(v)]
 let S=sizeOf(v),k=Math.min(1,...S),comes=isBed(v)||products[v.id].make?null:comesWith[products[v.id].name];if(comes)for(let l of Object.values(comes))for(let [key,x,y,z,a=0,own] of l)sets.push([key,x*S[0],z*S[2],y*S[1],a,{...own,k}])
 return sets.map(([key,x,z,y,deg=0,own])=>{let p={...props.find(q=>q.prop===key),...own};if(own)for(let q of ['w','d','h'])p[q]*=own.k;delete p.k;return p.w/100>W+.1||p.d/100>D+.12?null:[p,x,z,y,deg]}).filter(Boolean)
}
const examples=v=>exampleSets(v).map(([p,x,z,y,deg])=>{let g=propUnit(p);g.position.set(x,y,z);g.rotation.y=deg*Math.PI/180;g.userData.drop=1;return calmGlow(g)})
// ---- undo and redo: compares the piece with how it was, so every control is covered without extra work
const kept=['w','d','h','mat','finish','surface','color','panel','tint','opt','sl','mk','sg','lf','sw','pc','cp','fr','head','box','foam','add','cad'],copyOf=()=>JSON.stringify(Object.fromEntries(kept.map(k=>[k,o[k]])))
let trail={past:[],next:[],now:'',at:0,by:''},stage=null,setTab='shape',examplesPinned=false
function track(){
 if(!o||stage?.dragging)return
 let now=copyOf();if(now===trail.now)return
 let by=document.activeElement?.type==='number'||document.activeElement?.type==='range'?document.activeElement.id:'',t=Date.now()
 if(!(by&&by===trail.by&&t-trail.at<1500)){trail.past.push(trail.now);if(trail.past.length>80)trail.past.shift()}
 Object.assign(trail,{now,at:t,by,next:[]});trailButtons()
}
function step(back){
 let from=back?trail.past:trail.next,to=back?trail.next:trail.past;if(!from.length)return
 to.push(trail.now);trail.now=from.pop();trail.by='';let v=JSON.parse(trail.now);for(let k of kept)if(v[k]===undefined)delete o[k];else o[k]=v[k]
 stage?.select(-1);trailButtons();settings()
}
function trailButtons(){if($('undo'))$('undo').disabled=!trail.past.length;if($('redo'))$('redo').disabled=!trail.next.length}
const svg=(d,extra='')=>'<svg viewBox="0 0 24 24" aria-hidden="true"'+extra+'><path d="'+d+'"/></svg>'
// functions that make sense for this piece
function fxFor(v){
 let baked=!!roomEdit?.preview;if(baked||isProp(v))return []
 if(isWindow(v))return isDoor(v)?['led','hook','lock','plug']:['led','shelf','hook','rail']
 if(isDecor(v))return ['led','hook','rail','plug','shelf','lamp']
 let soft=/^(sofa|chair|bench|stool)$/.test(products[v.id].type)?/^(peg|board|vent|deco|wine|shoe|divider|arm|stand|cushion|organ)$/:null
 return Object.keys(fxTypes).filter(t=>!soft?.test(t)&&(fxTypes[t].zone?fxLeafy(t)?zonesOf(v).some(z=>z.kind==='face'||z.kind==='bay'):zonesOf(v).length:true))
}
const lineBtn=()=>'<button class="pillBtn mini" id="lineBtn" aria-pressed="'+!!lineMode+'" aria-label="เส้นขนาด" onclick="toggleLines()">'+svg('M3 8h18v8H3zM7 8v4M11 8v3M15 8v4M19 8v3')+'<span>เส้นขนาด</span></button>'
function editor(){
 document.querySelectorAll('body>#dimEdit').forEach(e=>e.remove())
 trail={past:[],next:[],now:copyOf(),at:0,by:''};setTab='shape';examplesPinned=false;paintPart='all';fxPick=null
 app.innerHTML='<div class="editor"><div class="viewer" id="viewer"><canvas id="model" tabindex="0" aria-label="โมเดล 3 มิติ ลากเพื่อหมุน คลิกบานหรือลิ้นชักเพื่อเปิดปิด"></canvas>'+
 '<a href="#'+page+'" class="back">'+svg('M15 6l-6 6 6 6')+'<span>ดูแบบทั้งหมด</span></a>'+
 '<div class="viewDock"><div class="viewBar steps" role="group" aria-label="ย้อนการแก้ไข"><button id="undo" title="ย้อนกลับ (Ctrl+Z)" aria-label="ย้อนกลับ" onclick="step(true)" disabled>'+svg('M9 4L4 9l5 5M4.500 9H14a6 6 0 0 1 0 12h-2')+'</button><button id="redo" title="ทำซ้ำ (Ctrl+Shift+Z)" aria-label="ทำซ้ำ" onclick="step(false)" disabled>'+svg('M15 4l5 5-5 5M19.500 9H10a6 6 0 0 0 0 12h2')+'</button></div>'+
 (roomEdit?.preview?'':isProp(o)?'<div class="viewSide">'+lineBtn()+'</div>':'<div class="viewSide"><button class="pillBtn dark" onclick="openSheet()">'+svg('M4 3h16v18H4zM8 7h8v6H8zM8 17h3M14 17h2')+'แบบ 2D</button>'+(canAssemble(o)?'<button class="pillBtn asmBtn" id="asmBtn" data-tip="build" aria-label="จำลองการประกอบ" onclick="openAssembly()">'+svg(asmIcon)+'<span>จำลองการประกอบ</span></button>':'')+lineBtn()+(manFor(o)?'<button class="pillBtn mini" id="manBtn" data-tip="man" aria-label="เทียบส่วนสูงกับคน" aria-pressed="'+man.on+'" onclick="manToggle()">'+svg(manIcon)+'<span>เทียบคน</span></button>':'')+(isUnder(o)?'<button class="pillBtn mini" id="simBtn" aria-label="บันไดจำลอง" aria-pressed="'+!!simNow().on+'" onclick="simShow(!simNow().on)">'+svg('M3 20h5v-5h5v-5h5V5h3')+'<span>บันได</span></button>':'')+(canDress(o)?'<button class="pillBtn mini" id="dressBtn" aria-label="ลองวางของ" aria-pressed="false" onclick="pinExamples()">'+svg('M4 13h16v3H4zM6 16v5M18 16v5M9 13V7h6v6M12 7V3')+'<span>ลองวางของ</span></button>':'')+'</div>')+
 '<div class="viewBar viewCtl"><button aria-label="ซูมออก" onclick="stage.zoom(.86)">−</button><button class="txt" onclick="stage.reset()">'+svg('M4 12a8 8 0 1 0 3-6.200M4 4v5h5')+'<span>รีเซ็ตมุมกล้อง</span></button><button aria-label="ซูมเข้า" onclick="stage.zoom(1.16)">+</button></div>'+'</div>'+
 '<aside class="switches" id="switches" aria-label="เปิดปิด" hidden></aside>'+
 ''+lineHTML()+'<div class="fxCard" id="fxCard" hidden></div><div class="fxTip" id="fxTip" hidden></div><aside class="manCard" id="manCard" aria-label="หุ่นเทียบส่วนสูง" hidden></aside><b class="manTag" id="manTag" hidden></b></div><section class="settings" id="settings" aria-label="ปรับแต่งสินค้า"></section></div>'
 if(roomEdit){let back=app.querySelector('.back');back.href=roomEdit.back;back.lastChild.textContent='กลับห้อง'}
 closeSize();stage=mountDesign();lineButtons();releaseStage=()=>{closeAssembly(true);closeSize();$('dimEdit')?.remove();$('fixCard')?.remove();stage?.stop();stage=null;releaseStage=()=>{}}
 settings()
 if(man.on&&manFor(o)){manCard();stage.figure(true)}
}
const canDress=v=>isBed(v)||[1,2,3,8,9,10,11,12,13,14,15,0].includes(v.id)||products[v.id].ex!=null||sampled(v)||isDecor(v)&&['Tana','Hako','Oru'].includes(styleOf(v))
function pinExamples(){examplesPinned=!examplesPinned;let b=$('dressBtn');b.setAttribute('aria-pressed',examplesPinned);b.lastChild.textContent=examplesPinned?'เอาของออก':'ลองวางของ';stage.dress()}
const fxPlain=t=>{let k=fxTypes[t],a={t,f:'f',x:0,y:0,z:0};if(k.w)a.w=k.w[2];if(k.h)a.h=k.h[2];if(k.d)a.d=k.d[2];if(k.n)a.n=t==='plug'?1:0;if(fxFooted(t))a.f='u';if(fxTopOnly(t))a.f='t';if(fxMore[t])a.n=fxLast[t]??10;return a}
// a function as it is about to be put on: in the design picked from the list
const freshFx=t=>{let a=fxPlain(t);if(setTab==='more'&&fxPick?.t===t&&fxPick.at==null)a.n=fxPick.n;return a}
function paint(){stage?.refresh()}
function mountDesign(){
 let c=$('model'),host=$('viewer'),scene=new T.Scene(),cam=new T.PerspectiveCamera(19,1,.2,90),key=lights(scene,false),live=true,frame=0,last=0
 let lamps=scene.children.filter(l=>l.isLight).map(l=>[l,l.intensity]),floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.17}));floor.receiveShadow=true;scene.add(floor)
 let start=()=>isDecor(o)?{yaw:.36,pitch:.2,zoom:1,x:0,y:0}:{yaw:.58,pitch:.34,zoom:1,x:0,y:0},view=start(),goal=null
 let steps=null,stepBox=null,leafIds=[],body,built='',movers=[],units=[],opens={},shown={},extras=null,dressed=0,lit=true,dim=0,chosen=-1,ghost=null,run,quick=matchMedia('(prefers-reduced-motion: reduce)').matches
 const ease=t=>t*t*(3-2*t),baked=()=>roomEdit?.preview
 // ---- building
 let finer=0
 function build(list=o.add){
  let v={...o,add:list||[]};if(body)scene.remove(body);clearTimeout(finer);finer=setTimeout(()=>live&&woodsFiner(o,request),900)
  if(baked()){body=roomEdit.preview;bakedStyle(body,o,body.userData.base);scene.add(body);movers=[];units=[];return}
  body=furniture(isWindow(o)?{...v,open:shown.sash??restOpen(o)}:showcase(v),true);if(isDecor(o))for(let m of body.children)if(m.userData.beam)m.visible=false
  scene.add(calmGlow(body));movers=nameMovers(body.userData.movers||[]);units=body.userData.units||[]
  for(let m of movers){if(m.key==='sash'){shown.sash??=m.k;opens.sash??=shown.sash}else if(shown[m.key])m.set(ease(shown[m.key]))}
  for(let u of units)u.light?.(lit)
  body.updateMatrixWorld(true);leafIds=isWindow(o)?hubsOf(body).filter(g=>g.userData.fx==null&&ownerOf(g)<0):[]
  if(extras){scene.remove(extras);extras=null}
  stair(true);if(fig||man.on){clearTimeout(figWait);figWait=setTimeout(()=>figure(),110)}
  scene.userData.picked=chosen>=0?units[chosen]?.g||null:null;drop()
 }
 // the stair of the customer over the piece; only a picture, never touched by the pointer
 function stair(quiet){
  if(steps)scene.remove(steps);steps=stepBox=null;if(isUnder(o)&&!baked()&&simNow().on&&(steps=simUnit(o))){scene.add(steps);stepBox=new T.Box3().setFromObject(steps).union(new T.Box3().setFromObject(body))}
  if(isUnder(o)&&!baked())slopeLabels()
  if(!quiet)request()
 }
 // the white figure for scale (manikin.js): quick while something changes, smooth once it is at rest
 let fig=null,figBox=null,figWait=0,figNow=0
 // worked out as if everything that is shown on the piece had already come to rest there
 function posed(f){if(!examplesPinned||ghost||baked()||asm)return f();let was=dressed;dressed=1;drop();if(extras){extras.visible=true;manDress=extras}try{return f()}finally{manDress=null;dressed=was;drop()}}
 function figure(look){
  clearTimeout(figWait);if(!live)return;let on=man.on&&manFor(o)&&!asm&&body;if(fig){scene.remove(fig);fig=null}
  if(on){let q=posed(()=>manPose(manNow(),man.h/100,o,body)),t=$('manTell');fig=manFigure(q,man.h/100,false);scene.add(fig);figBox=new T.Box3().setFromObject(fig).union(new T.Box3().setFromObject(body));if(t){t.textContent=q.tell;t.classList.toggle('bad',!!q.bad)}
   if(look){let s=q.view?{...q.view,x:0,y:0,zoom:1}:start();goal={...s,yaw:s.yaw+Math.round((view.yaw-s.yaw)/6.28319)*6.28319}}figWait=setTimeout(()=>{if(!live||!fig||asm)return;scene.remove(fig);fig=manFigure(q,man.h/100,true);scene.add(fig);request()},240)}
  padNow=padNow&&[...padNow];request()
 }
 const figFrame=()=>{let q=figBox.getSize(new T.Vector3()),c=figBox.getCenter(new T.Vector3());return {flat:q.x*Math.abs(Math.cos(view.yaw))+q.z*Math.abs(Math.sin(view.yaw)),h:figBox.max.y,x:c.x,z:c.z}}
 function figTag(W,H){let e=$('manTag');if(!e)return;e.hidden=!fig||!fig.visible||figNow<.5;if(e.hidden)return;let p=fig.userData.head.clone().project(cam);e.textContent=man.h+' ซม.';e.style.transform='translate('+((p.x+1)/2*W).toFixed(1)+'px,'+((1-p.y)/2*H).toFixed(1)+'px) translate(-50%,-100%)'}
 function dressing(){
  if(extras||baked())return
  extras=new T.Group();for(let g of examples(o)){g.position.y+=body.userData.lift||0;extras.add(g)}scene.add(extras)
  // every example rests on its own spot; keep it so it can drop there
  let b=new T.Box3().setFromObject(extras);extras.top=extras.children.length?b.max.y:0
  extras.list=[...extras.children];body.traverse(m=>{if(exampleOnly(m.userData.part)||m.userData.part==='soft:mattress'&&o.foam===0)extras.list.push(m)})
  extras.list.sort((a,b)=>(a.userData.part==='soft:mattress'?-1:0)-(b.userData.part==='soft:mattress'?-1:0));for(let m of extras.list)m.userData.rest??=m.position.y
 }
 function drop(){
  if(!body||baked())return
  if(ghost||run?.move)dressed=0;if(dressed>0)dressing();setExamples(body,o,dressed>0);if(!extras)return
  extras.visible=dressed>0;let n=extras.list.length
  extras.list.forEach((m,i)=>{let t=Math.max(0,Math.min(1,dressed*1.7-(n>1?i/(n-1):0)*.7)),q=1-t,s=m.parent===extras?1:1/(m.parent.scale.y||1);m.visible=t>.02;m.position.y=m.userData.rest+q*q*.34*s})
 }
 // ---- drawing
 let padNow=null,nearNow=[0,0,0,1]
 function fit(W,H){
  padNow??=pads();let w=o.w/100,d=o.d/100,h=(isBed(o)&&o.head===9?.7:Math.max(o.h/100,isBed(o)?.7:0)),reach=movers.reduce((n,m)=>Math.max(n,(shown[m.key]||0)*(m.key==='sash'?w*.45:m.reach||0)),0),flat=Math.hypot(w,d)+reach*.75,p=Math.abs(view.pitch),pad=padNow,aw=Math.max(120,W-pad[0]-pad[1]),ah=Math.max(120,H-pad[2]-pad[3]);h+=Math.max(0,(extras?.top||0)-h)*Math.min(1,dressed*1.4)
  if(stepBox){let q=stepBox.getSize(new T.Vector3());flat=q.x*Math.abs(Math.cos(view.yaw))+q.z*Math.abs(Math.sin(view.yaw));flat=Math.max(flat,w*.9)*.94;h=q.y;p*=.6}
  if(figBox&&figNow>0){let q=figFrame(),k=ease(figNow);flat+=(q.flat-flat)*k;h+=(Math.max(q.h,h)-h)*k}
  let need=Math.max(flat*ah/aw,h*Math.cos(p)+flat*Math.sin(p))*(lineOn()?lineMode===2?1.36:siz&&siz.tab!=='all'?1.12:onPhone()?1.13:1.26:onPhone()?1.08:1.20)*(H/ah),dist=need/2/Math.tan(cam.fov*Math.PI/360)+flat*.32
  return {dist:dist/view.zoom,h,pad}
 }
 function pads(){let q=host.getBoundingClientRect(),sw=$('switches'),s=sw&&!sw.hidden?sw.getBoundingClientRect():null;let phone=matchMedia('(max-width:760px)').matches,e=$('fxCard');return phone&&siz?[0,0,siz.tab==='all'?66:46,104]:[!phone&&man.on&&!manTight()?250:0,s&&q.width>560&&s.height>s.width*.5&&s.width<q.width*.4?q.right-s.left:0,phone?lineOn()?lineMode===2?80:34:22:56,(phone?lineOn()?66:46:86)+(man.on&&$('manCard')?.offsetHeight&&(phone||manTight())?$('manCard').offsetHeight+4:0)].map((n,i)=>i===1&&!phone&&siz&&q.width>640?Math.max(n,372):n)}
 // while one part is being sized the camera comes closer to it; for a distance to the edge the whole piece stays in view
 function closer(){let q=siz&&siz.tab!=='all'&&siz.tab!=='piece'&&siz.m==='size'&&!stepBox&&sizeNow();if(!q)return [0,0,0,1];let [a,b,l,h]=q.key?[q.x0,q.x1,q.y0,q.y1]:q.rect,k=q.key&&/^([lrbt]|hy)$/.test(siz.f)?1:Math.max(.42,Math.min(1,Math.max((b-a)/(o.w/100),(h-l)/(o.h/100),Math.max(b-a,h-l)*1.9/Math.max(o.w/100,o.h/100))));let m=1-k;return k>.93?[0,0,0,1]:[(a+b)/2*Math.min(1,m*1.9),((l+h)/2-o.h/200)*Math.min(1,m*1.9),(q.key?q.z:o.d/200)*Math.min(1,m*1.5),k]}
 // ---- the piece being put together (assemble.js): its parts stand in for the piece, the camera stays in the hands of the customer
 let asm=null,keptView=null
 function assemble(me){
  if(asm)scene.remove(asm.root);asm=me;goal=null;if(me){keptView={...view};view.x=view.y=0;view.zoom=1;scene.add(me.root)}else if(keptView){Object.assign(view,keptView);keptView=null}
  for(let g of [body,steps,fig])if(g)g.visible=!me;if(extras)extras.visible=!me&&dressed>0;scene.userData.picked=null;padNow=null;request()
 }
 function drawAssembly(){
  let W=c.clientWidth||1,H=c.clientHeight||1,r=gfxRatio(Math.min(devicePixelRatio||1,2),W,H),b=asm.frame(),pad=asm.pad(W,H),aw=W-pad[0]-pad[1],ah=Math.max(120,H-pad[2]-pad[3]),p=view.pitch,flat=Math.hypot(b[1]-b[0],b[5]-b[4]),h=b[3]-b[2]
  let need=Math.max(flat*ah/aw,h*Math.cos(p)+flat*Math.abs(Math.sin(p)))*.97*(H/ah),dist=(need/2/Math.tan(cam.fov*Math.PI/360)+flat*.32)/view.zoom,m=[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2]
  cam.aspect=W/H;cam.setViewOffset(W,H,-(pad[0]-pad[1])/2-view.x,-(pad[2]-pad[3])/2-view.y,W,H);cam.position.set(m[0]+Math.sin(view.yaw)*Math.cos(p)*dist,m[1]+Math.sin(p)*dist,m[2]+Math.cos(view.yaw)*Math.cos(p)*dist);cam.lookAt(...m);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  floor.position.set(0,-.002,0);floor.rotation.x=-Math.PI/2;floor.visible=p>.02;key.position.set(-2.7,9,3.6);for(let [l,n] of lamps)l.intensity=n;scene.userData.dim=0;scene.userData.fx=null
  let now=asm.moving,ids=now?.map(q=>q.meshes[0].id).join('_');scene.userData.picked=now&&!asm.light?{id:'asm'+ids,parent:true,traverse:f=>{for(let q of now)q.meshes.forEach(f)},updateMatrixWorld(){asm?.root.updateMatrixWorld(true)}}:null
  render3(c,scene,cam,Math.round(W*r),Math.round(H*r));let V=new T.Vector3();asm.label(q=>{V.copy(q).project(cam);return [(V.x+1)/2*W,(1-V.y)/2*H]},W,H)
 }
 function draw(){
  if(asm)return drawAssembly()
  let W=c.clientWidth||1,H=c.clientHeight||1,r=gfxRatio(Math.min(devicePixelRatio||1,2),W,H),{dist,h,pad}=fit(W,H),p=view.pitch,[nx,ny,nz,nk]=nearNow;dist*=nk;if(figBox&&figNow>0){let q=figFrame(),k=ease(figNow);nx+=q.x*k;nz+=q.z*k}
  cam.aspect=W/H;cam.setViewOffset(W,H,-(pad[0]-pad[1])/2-view.x,-(pad[2]-pad[3])/2-view.y,W,H)
  cam.position.set(Math.sin(view.yaw)*Math.cos(p)*dist,h/2+Math.sin(p)*dist,Math.cos(view.yaw)*Math.cos(p)*dist);if(stepBox){let q=stepBox.getCenter(new T.Vector3());cam.position.x+=q.x;cam.position.z+=q.z;cam.lookAt(q.x,h/2,q.z)}else{cam.position.x+=nx;cam.position.y+=ny;cam.position.z+=nz;cam.lookAt(nx,h/2+ny,nz)}cam.updateProjectionMatrix();cam.updateMatrixWorld()
  if(isDecor(o)){floor.position.set(0,0,-o.d/200-.001);floor.rotation.x=0;key.position.set(-1.6,4.2,10)}else{floor.position.set(0,-.002,0);floor.rotation.x=-Math.PI/2;key.position.set(-2.7,9,3.6);floor.visible=p>.02}
  scene.userData.dim=dim;for(let [l,n] of lamps)l.intensity=n*(1-.52*dim);floor.material.opacity=.17+.2*dim
  let list=[];if(lit)for(let u of units)if(u.light){u.g.updateWorldMatrix(true,false);let n=Math.max(1,Math.min(4,Math.round(u.long/.3)));for(let i=0;i<n;i++){let q=new T.Vector3((n>1?(i+.5)/n-.5:0)*u.long,0,.05);if(u.a.r)q.set(0,q.x,.05);if(u.a.t==='lamp')q.set(0,u.a.f==='t'?-.17:.17,.22);q.applyMatrix4(u.g.matrixWorld);list.push({x:q.x,y:q.y,z:q.z,power:(.16+.36*dim)*Math.min(1,.4+u.long)/Math.sqrt(n),host:null})}}
  scene.userData.fx=list.length?{occ:[],lamps:list.slice(0,8),gain:1}:null
  render3(c,scene,cam,Math.round(W*r),Math.round(H*r));figTag(W,H);host.style.setProperty('--dim',dim.toFixed(3));drawLines(cam,view.yaw,body?.userData.lift,W,H,dist*2*Math.tan(cam.fov*Math.PI/360)/H);drawFix(cam,body?.userData.lift||0,W,H,pad)
 }
 function tick(t){
  frame=0;if(!live)return
  let now=performance.now(),dt=quick?1e3:Math.max(.004,Math.min(.05,(now-last)/1000)),real=Math.max(.004,Math.min(.12,(now-last)/1000)),more=false;last=now
  if(asm){dt=Math.min(.05,real);let on=asm.tick(real);if(goal){let k=1-Math.exp(-dt*9);for(let q in goal)view[q]+=(goal[q]-view[q])*k;if(Object.keys(goal).every(q=>Math.abs(goal[q]-view[q])<.002)){Object.assign(view,goal);goal=null}else on=true}draw();if(on){asm.pace?.(performance.now());request()}return}
  for(let m of movers){let to=opens[m.key]||0,at=shown[m.key]||0;if(at!==to){at+=Math.sign(to-at)*dt*(m.type==='sash'?1.1:1.7);if((to-at)*Math.sign(to-(shown[m.key]||0))<=0)at=to;shown[m.key]=at;m.set(ease(at));more=more||at!==to}}
  let want=examplesPinned&&!ghost&&!run?.move?1:0;if(dressed!==want){dressed=want>dressed?Math.min(1,dressed+dt*1.5):Math.max(0,dressed-dt*3.4);drop();more=true}
  let dark=lit&&units.some(u=>u.light)?1:0;if(Math.abs(dim-dark)>.001){dim+=Math.sign(dark-dim)*Math.min(Math.abs(dark-dim),dt*2.4);more=true}
  if(goal){let k=1-Math.exp(-dt*9);for(let q in goal)view[q]+=(goal[q]-view[q])*k;if(Object.keys(goal).every(q=>Math.abs(goal[q]-view[q])<.002)){Object.assign(view,goal);goal=null}else more=true}
  let there=fig&&!asm?1:0;if(figNow!==there){figNow=Math.abs(there-figNow)<dt*3.2?there:figNow+Math.sign(there-figNow)*dt*3.2;if(!figNow)figBox=null;more=true}
  let to=pads();if(padNow){let far=0,k=1-Math.exp(-dt*11);padNow=padNow.map((v,i)=>{let e=to[i]-v;far=Math.max(far,Math.abs(e));return Math.abs(e)<.6?to[i]:v+e*k});if(far>.6)more=true}
  let by=closer(),off=0,kk=1-Math.exp(-dt*8);nearNow=nearNow.map((v,i)=>{let e=by[i]-v;off=Math.max(off,Math.abs(e));return Math.abs(e)<.0015?by[i]:v+e*kk});if(off>.0015)more=true
  draw();if(chosen>=0&&!run?.move)anchorCard();if(more)request()
 }
 function request(){if(live&&!frame){if(performance.now()-last>120&&!asm)last=performance.now();frame=requestAnimationFrame(tick)}}
  // says that what lies on the piece is only an example; shown while the button is on
 function note(){let t=$('fxTip');if(!t||t.dataset.move)return;t.hidden=!examplesPinned;t.textContent=isBed(o)&&o.foam===0?'ภาพจำลอง ฟูกและเครื่องนอนไม่รวมในราคา':'ของที่วางเป็นภาพจำลอง ไม่รวมในราคา'}
 function refresh(){if(asm)return;let now=copyOf()+(baked()?Math.random():'');if(now!==built){built=now;if(chosen>=(o.add||[]).length)select(-1);build();drop();switches();if(chosen>=0)card();note();keepDraft()}request()}
 // ---- pointing at things
 const caster=new T.Raycaster();caster.params.Line={threshold:0}
 function aim(e){let b=c.getBoundingClientRect();caster.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);return caster}
 const shownUp=m=>{for(;m;m=m.parent)if(!m.visible)return false;return true},ownerOf=m=>{for(;m;m=m.parent)if(typeof m.userData.fx==='number')return m.userData.fx;return -1}
 function touch(e){ // first thing under the pointer: an added function, a leaf that opens, or the body
  let h=aim(e).intersectObject(body,true).find(h=>!h.object.userData.beam&&!h.object.userData.view&&shownUp(h.object));if(!h)return null
  let i=ownerOf(h.object);return {h,i,mover:i>=0?movers.find(m=>m.fx===i):movers.find(m=>m.key==='sash'||m.meshes.includes(h.object))}
 }
 const near=(z,u,y)=>Math.max(0,z.a[0]-u,u-z.a[1])+Math.max(0,z.y[0]-y,y-z.y[1])
 // on top of another function: frame of that one, measured while everything is shut
 function hostSpot(old,j,p,f){
  let h=o.add[j],a={...old,on:'add:'+j,f};if(isWindow(o)&&a.r)a.r=0
  if(a.t==='drawer'){a.x=p.x;a=fitOn(h,a);if(a.w<20||a.h<6)return null;let clash=(o.add||[]).some((b,i)=>b.t==='drawer'&&hostAt(b)===j&&i!==run?.i&&Math.abs(b.x-a.x)<(b.w+a.w)/200-.004);return {a,ok:!clash,kind:'under'}}
  Object.assign(a,{x:p.x,y:p.y-(fxTall(a)?a.h/200:0),z:p.z});a=fitOn(h,a)
  if(f==='f'&&h.t!=='shelf'){ // rest on the highest rib of the front
   let g=units[j].g,r=new T.Raycaster(),n=new T.Vector3(0,0,-1).transformDirection(g.matrixWorld),top=0,w=(a.w||(a.t==='plug'?fxSpan(a)-.6:4))/200,y0=a.y+(a.h?a.h/200:0);r.far=.06
   for(let i=-3;i<=3;i++){let q=new T.Vector3(a.x+(a.r?0:w*i/3*.96),y0+(a.r?w*i/3*.96:0),.055).applyMatrix4(g.matrixWorld);r.set(q,n);let hit=r.intersectObject(g,true).find(h=>shownUp(h.object)&&!h.object.userData.beam&&ownerOf(h.object)===j);if(hit)top=Math.max(top,.055-hit.distance)}
   a.z=Math.round(top*1e4)/1e4}
  return {a,ok:true,host:j}
 }
 const taken=(i=run?.i)=>i==null?new Set():carried(o.add,i)
 // the first function under the pointer that can carry this one
 function onHost(old,r){
  let skip=taken();for(let h of r.intersectObject(body,true)){
   if(h.object.userData.beam||h.object.userData.view||!shownUp(h.object)||exampleOnly(h.object.userData.part))continue
   let j=ownerOf(h.object);if(j<0)return null;if(skip.has(j)||!fxFaces[o.add?.[j]?.t])continue
   let g=units[j]?.g;if(!g)continue;let n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(n.dot(r.ray.direction)>0)n.negate();let back=shutHit(h,movers.find(m=>m.fx===j));if(back)n.transformDirection(h.turned);let inv=g.matrixWorld.clone().invert(),p=h.point.clone().applyMatrix4(inv);n.transformDirection(inv)
   try{
   let f=n.y>.7?'t':n.y<-.7?'u':n.z>.6?'f':null;if(old.t==='drawer'&&o.add[j].t==='shelf')f='u';if(!f||!fxFits(o.add[j],old.t,f))continue
   return hostSpot(old,j,p,f)}finally{back?.()}}
  return null
 }
 // tapped while a function that can carry it is chosen: put it there
 function onChosen(t){
  let h=o.add?.[chosen];if(!h)return null
  let mates=o.add.filter(b=>hostAt(b)===chosen),order={led:['u','f','t'],drawer:['u'],hook:['f'],grip:['f']}[t]||['t','f','u']
  for(let f of order){if(!fxFits(h,t,f))continue
   let D=(f==='f'?h.h||0:h.d)/100,W=h.w/200,a=freshFx(t);if(f==='f'&&h.t!=='shelf'&&a.h)a.h=Math.min(a.h,Math.round(h.h*.7));for(let [x,y] of [[0,.5],[-.5,.5],[.5,.5],[0,.8],[0,.2],[-.75,.5],[.75,.5],[-.5,.8],[.5,.8],[-.5,.2],[.5,.2]]){
    let q=hostSpot(a,chosen,new T.Vector3(x*W,f==='f'?y*D+(fxTall(a)?a.h/200:0):0,f==='f'?0:y*D),f);if(!q?.ok)continue
    let [w,v]=spread(q.a);if(t!=='drawer'&&mates.some(b=>b.f===f&&Math.abs(b.x-q.a.x)<w+spread(b)[0]+.01&&Math.abs((f==='f'?b.y:b.z)-(f==='f'?q.a.y:q.a.z))<v+spread(b)[1]+.01))continue
    return q}}
  return null
 }
 // where a function would land under the pointer; null = it cannot go there
 function spot(old,e,grab=[0,0]){
  let k=fxTypes[old.t],r=aim(e),a={...old};delete a.on
  if(o.add?.length){let q=onHost(old,r);if(q)return q}
  let lift=body.userData.lift||0;r.ray.origin.y-=lift
  if(k.zone)return zoneSpot(a,(z)=>{let n=new T.Vector3(...faceAt(z.f,0,0,1)),d=r.ray.direction.dot(n);if(d>-.04)return null;let t=(z.at-r.ray.origin.dot(n))/d,p=r.ray.at(t,new T.Vector3());return [faceU(z.f,p)-grab[0],p.y-grab[1],t]})
  if(fxFooted(old.t)){r.ray.origin.y+=lift;let h=r.intersectObject(body,true).find(h=>shownUp(h.object)&&ownerOf(h.object)<0&&!exampleOnly(h.object.userData.part)),p=h?.point;if(!p){let t=-r.ray.origin.y/r.ray.direction.y;if(t<0)return null;p=r.ray.at(t,new T.Vector3());if(Math.abs(p.x)>o.w/200+.25||Math.abs(p.z)>o.d/200+.25)return null}
   let q=footSpot(p.x,p.z);return q&&{a:share(o,{...a,f:'u'},new T.Vector3(q[0],0,q[1])),ok:true}}
  r.ray.origin.y+=lift
  let h=r.intersectObject(body,true).find(h=>!h.object.userData.beam&&!h.object.userData.view&&shownUp(h.object)&&ownerOf(h.object)<0&&!exampleOnly(h.object.userData.part))
  if(o.id===15&&['rail','mirror','hook','lamp','shelf'].includes(old.t)){let w=o.w/200,d=o.d/200,g=null;for(let [f,half,at] of [['l',d,w*.985],['r',d,w*.985],['b',w,d*.97]]){let n=new T.Vector3(...faceAt(f,0,0,1)),q=r.ray.direction.dot(n);if(q>-.04)continue;let t=(at-r.ray.origin.dot(n))/q,p=r.ray.at(t,new T.Vector3()),u=faceU(f,p);if(Math.abs(u)<half+.03&&p.y>.05&&p.y<o.h/100+lift&&(!h||t<h.distance+.02)&&(!g||t<g.t))g={t,f,p,half}}
   if(g){a.f=g.f;if(a.w)a.w=Math.min(a.w,Math.floor(g.half*200));let m=Math.max(0,g.half-(a.w||0)/200),u=Math.max(-m,Math.min(m,faceU(g.f,g.p))),y=g.p.y-lift-(old.t==='mirror'?a.h/200:0);return {a:share(o,a,new T.Vector3(...faceAt(g.f,u,Math.max(0,y),Math.abs(({b:g.p.z,l:g.p.x,r:g.p.x})[g.f])))),ok:true}}}
  if(!h||/^soft/.test(h.object.userData.part||''))return null
  let n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(n.dot(r.ray.direction)>0)n.negate()
  if(fxMore[a.t]&&!/^(pocket|cushion)$/.test(a.t)&&/^(fabric|knit|leather)$/.test(h.object.userData.tex||''))return null
  let back=shutHit(h,movers.find(m=>m.meshes.includes(h.object)));if(back)n.transformDirection(h.turned);try{return surface1()}finally{back?.()}
  function surface1(){
  let f=n.y>.7?'t':n.y<-.7?'u':Math.abs(n.x)>Math.abs(n.z)?n.x>0?'r':'l':n.z>0?'f':'b';if(!k.on.includes(f))return null
  // on a window or door, long things follow the frame: a strip stands up along the posts, shelves only fit the top and bottom rail
  if(isWindow(o)&&a.w&&f!=='t'&&f!=='u'){let y=h.point.y-lift,post=Math.abs(h.point.x)>o.w/200-.09&&y>.10&&y<o.h/100-.10;if(post&&a.t!=='led')return null;if(a.t==='led')a.r=post?1:0}
  a.f=f;let m=movers.find(m=>m.meshes.includes(h.object)),up=h.object;for(;up;up=up.parent)if(up.userData.head)a.on='head';if(m&&m.key!=='sash'&&(f==='f'||f==='b'))a.on=m.key
  if(isWindow(o)&&h.object.parent!==body){if(a.w||['Kage','Sudare'].includes(styleOf(o)))return null;let i=leafIds.indexOf(h.object.parent);if(i>=0)a.on='leaf:'+i}
  let p=h.point.clone();settleWide(a,p,f,n);p.y-=lift;if(fxTall(a))p.y=Math.max(0,p.y-a.h/200);fxKeep(o,a,p);onLeaf(a,p);let ok=roomFor(a,p,f,m,lift);return {a:share(o,a,p),ok,...(ok?{}:{say:fxTopOnly(a.t)?'ช่องนี้เตี้ยเกินไปสำหรับ'+k.name:'พื้นที่ไม่พอ ลองเลื่อนหรือย่อขนาด'})}}
 }
 // the new headings need something behind all of their width and height, on one leaf or on none, and air above what stands on a top
 function roomFor(a,p,f,m,lift){
  let k=fxTypes[a.t];if(!fxMore[a.t]||fxFooted(a.t))return true
  let r=new T.Raycaster(),hit=()=>r.intersectObject(body,true).find(h=>!h.object.userData.beam&&shownUp(h.object)&&ownerOf(h.object)<0&&!exampleOnly(h.object.userData.part))
  if(k.flat){let rise=fxRise(a,o),w=Math.max(.02,(a.w||12)/200-.02),d=Math.max(.02,(a.d||10)/200-.02);if(f!=='t')return true;r.far=rise;for(let [x,z] of [[0,0],[-w,-d],[w,-d],[-w,d],[w,d]]){r.set(new T.Vector3(p.x+x,p.y+lift+.012,p.z+z),new T.Vector3(0,1,0));if(hit())return false}
   r.far=.06;let n=0;for(let [x,z] of [[-w,-d],[w,-d],[-w,d],[w,d]]){r.set(new T.Vector3(p.x+x,p.y+lift+.03,p.z+z),new T.Vector3(0,-1,0));if(hit())n++}return n>2}
  let face=new T.Vector3(...faceAt(f,0,0,1)),side=f==='l'||f==='r'?new T.Vector3(0,0,1):new T.Vector3(1,0,0),w=(a.w||10)/200*.92,h=(a.h||6)/100,n=0;r.far=.12
  for(let i of [-1,0,1])for(let j of [.06,.5,.94]){r.set(p.clone().addScaledVector(side,w*i).add(new T.Vector3(0,lift+(k.tall?h*j:(j-.5)*h),0)).addScaledVector(face,.06),face.clone().negate());let q=hit();if(q&&movers.find(m=>m.meshes.includes(q.object))===m)n++}
  return n>(k.tall?7:6)
 }
 function allFour(a){let W=o.w/200,D=o.d/200,list=cutFx(o.add,q=>fxFooted(q.t)).list;for(let [x,z] of [[-1,1],[1,1],[-1,-1],[1,-1]]){let q=footSpot(x*W*.98,z*D*.98);if(q)list.push(share(o,{t:a.t,f:'u',n:a.n||0,...(a.h?{h:a.h}:{})},new T.Vector3(q[0],0,q[1])))}select(-1);o.add=list;settings();notify('ใส่'+fxTypes[a.t].name+'ครบ 4 มุมแล้ว')}
 // what is fixed on one leaf swings with it: it stays within that leaf, never across the gap to the next one
 function onLeaf(a,p){
  let m=a.on&&!hostOf(o,a)&&(a.f==='f'||a.f==='b')&&movers.find(m=>m.key===a.on&&m.key!=='sash'&&m.meshes.length);if(!m)return p
  let S=sizeOf(o),b=new T.Box3();for(let q of m.meshes)if(!/^pull/.test(q.userData.part||''))b.union(boxOf(q.geometry));if(b.isEmpty())return p
  let x0=b.min.x*S[0]+.004,x1=b.max.x*S[0]-.004,y0=b.min.y*S[1]+.004,y1=b.max.y*S[1]-.004,cl=(v,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v)),tall=fxTall(a)
  if(a.w)a.w=Math.max(5,Math.min(a.w,Math.floor((a.r?y1-y0:x1-x0)*100+.001)));if(tall)a.h=Math.max(5,Math.min(a.h,Math.floor((y1-y0)*100+.001)))
  let w=a.r?.01:(a.w||4)/200,h=a.r?a.w/200:.012;p.x=cl(p.x,x0+w,x1-w);p.y=tall?cl(p.y,y0,y1-a.h/100):cl(p.y,y0+h,y1-h);return p
 }
 // wide things stay within the face and rest on its highest ribs, not down in a groove
 function settleWide(a,p,f,n){
  let along=new T.Vector3(1,0,0),half=o.w/200;if(f==='l'||f==='r'){along.set(0,0,1);half=o.d/200}
  if(a.w){if(a.r){let flat=up2of(f),L=flat?o.d/100:o.h/100,lift=body.userData.lift||0;along=flat?new T.Vector3(0,0,1):new T.Vector3(0,1,0);a.w=Math.max(fxTypes[a.t].w[0],Math.min(a.w,Math.floor(L*100)));let mid=flat?0:L/2+lift,u=p.dot(along)-mid,m=Math.max(0,L/2-a.w/200);p.addScaledVector(along,Math.max(-m,Math.min(m,u))-u)}else{a.w=Math.max(fxTypes[a.t].w[0],Math.min(a.w,Math.floor(half*200)));let u=p.dot(along),m=Math.max(0,half-a.w/200);p.addScaledVector(along,Math.max(-m,Math.min(m,u))-u)}}
  let r=new T.Raycaster(),w=(a.w||(/^(plug|hook)$/.test(a.t)?fxSpan(a)-.6:4))/200,top=0,face=new T.Vector3(...(up2of(f)?[0,f==='t'?1:-1,0]:faceAt(f,0,0,1)))
  r.far=.055;for(let i=-4;i<=4;i++){r.set(p.clone().addScaledVector(along,w*i/4*.98).addScaledVector(face,.05),face.clone().negate());let h=r.intersectObject(body,true).find(h=>!h.object.userData.beam&&shownUp(h.object)&&ownerOf(h.object)<0&&!exampleOnly(h.object.userData.part));if(h)top=Math.max(top,.05-h.distance)}
  p.addScaledVector(face,Math.max(0,top))
 }
 const up2of=f=>f==='t'||f==='u'
 // drawers and doors stand in a frame of the piece: keep them inside it, side by side, never on top of each other
 function zoneSpot(a,hitAt){
  let best=null
  for(let z of zonesOf(o)){if(fxLeafy(a.t)&&z.kind!=='face'&&z.kind!=='bay')continue
   let q=hitAt(z);if(!q)continue;let e=near(z,q[0],q[1])+(q[2]||0)*.001;if(!best||e<best.e)best={z,q,e}}
  if(!best||best.e>.45)return null
  let {z,q}=best,W=z.a[1]-z.a[0],H=z.y[1]-z.y[0],k=fxTypes[a.t],cm=x=>Math.floor(x*100+.001);a.f=z.f
  a.w=Math.min(a.w,cm(W));a.h=z.kind==='bed'?cm(H):Math.min(a.h,cm(H));if(a.w<Math.min(k.w[0],20)||a.h<6)return null;if(a.t==='drawer')a.d=Math.round(Math.min(55,z.depth*100))
  let w=a.w/100,h=a.h/100,u=Math.max(z.a[0]+w/2,Math.min(z.a[1]-w/2,q[0])),y=z.kind==='bed'?z.y[0]:z.kind==='under'?z.y[1]-h:Math.max(z.y[0],Math.min(z.y[1]-h,q[1]-h/2))
  let others=(o.add||[]).filter((b,i)=>fxTypes[b.t].zone&&b.f===z.f&&i!==run?.i&&!hostOf(o,b)).map(b=>{let p=placeOf(o,b),m=faceU(b.f,p);return [m-b.w/200,m+b.w/200,p.y,p.y+b.h/100]}).filter(b=>b[2]<z.y[1]&&b[3]>z.y[0]&&b[0]<z.a[1]&&b[1]>z.a[0])
  let clash=(u,y)=>others.some(b=>Math.min(b[1],u+w/2)-Math.max(b[0],u-w/2)>.004&&Math.min(b[3],y+h)-Math.max(b[2],y)>.004)
  // settle against a neighbour, the middle or the edge when close to it
  let tries=[[z.a[0]+w/2,y],[z.a[1]-w/2,y],[(z.a[0]+z.a[1])/2,y],...others.flatMap(b=>[[b[1]+w/2+.004,y],[b[0]-w/2-.004,y],[u,b[3]+.004],[u,b[2]-h-.004],[(b[0]+b[1])/2,b[3]+.004],[(b[0]+b[1])/2,b[2]-h-.004],[b[1]+w/2+.004,b[2]],[b[0]-w/2-.004,b[2]]])].filter(([U,Y])=>U>=z.a[0]+w/2-.001&&U<=z.a[1]-w/2+.001&&Y>=z.y[0]-.001&&Y<=z.y[1]-h+.001&&!clash(U,Y)).map(([U,Y])=>[U,Y,Math.hypot(U-u,Y-y)]).sort((a,b)=>a[2]-b[2])
  let free=!clash(u,y);if(tries[0]&&(tries[0][2]<.03||!free)){[u,y]=tries[0];free=true}
  let out=share(o,a,new T.Vector3(...faceAt(z.f,u,y,z.at)));if(free&&z.kind==='bed'&&bedDepth({...o,add:(o.add||[]).filter((_,i)=>i!==run?.i)},out,z.depth)<.25)return {a:out,ok:false,kind:z.kind,say:'มุมนี้ชนกับลิ้นชักอีกด้าน เลื่อนไปอีกนิด'}
  return {a:out,ok:free,kind:z.kind}
 }
 // castors go where the piece touches the floor: anywhere under a plinth, otherwise under the nearest leg
 let feet=null,feetOf=''
 function footSpot(x,z){
  let id=[o.id,o.w,o.d,o.box,o.head].join();if(feetOf!==id){feetOf=id;feet=[];let g=furniture({...o,add:(o.add||[]).filter(a=>a.t==='drawer')},true);g.updateMatrixWorld(true);let p=new T.Vector3(),seen=new Set(),base=[]
   g.traverse(m=>{if(!m.isMesh||exampleOnly(m.userData.part)||ownerOf(m)>=0)return;let q=m.geometry.attributes.position,I=m.geometry.index?.array,n=I?I.length:q.count;for(let i=0;i<n;i++){p.fromBufferAttribute(q,I?I[i]:i).applyMatrix4(m.matrixWorld);if(p.y<.013){let s=Math.round(p.x*40)+','+Math.round(p.z*40);if(!seen.has(s)){seen.add(s);feet.push([p.x,p.z])}}}});feet.g=g}
  if(!feet.length)return null
  let up=new T.Raycaster(new T.Vector3(x,-1,z),new T.Vector3(0,1,0)),h=up.intersectObject(feet.g,true)[0];if(h&&h.point.y<.02)return [x,z]
  let b=feet.map(q=>[q[0],q[1],Math.hypot(q[0]-x,q[1]-z)]).sort((a,b)=>a[2]-b[2])[0],group=feet.filter(q=>Math.hypot(q[0]-b[0],q[1]-b[1])<.09),n=group.length,m=[group.reduce((s,q)=>s+q[0],0)/n,group.reduce((s,q)=>s+q[1],0)/n]
  // the corners of a plinth: step in so the wheel stays underneath
  let wide=feet.length<40&&feet.some(q=>Math.hypot(q[0]-b[0],q[1]-b[1])>.2)&&n<3;return wide?[b[0]-Math.sign(b[0])*.045,b[1]-Math.sign(b[1])*.045]:m
 }
 // room taken by a function on its face: half width and half height
 const spread=a=>{let w=(a.w||(fxTypes[a.t].flat?a.t==='arm'?30:20:Math.max(7,fxSpan(a))))/200,h=(fxTypes[a.t].flat?a.d||16:a.h||(a.t==='lamp'?26:a.t==='grip'?fxAt(a)?.s===4?32:17:8))/200;return a.r?[h,w]:[w,h]}
 function crowded(a,p){let [w,h]=spread(a),u=faceU(a.f,p)??p.x;return (o.add||[]).some(b=>{if(b.f!==a.f||hostOf(o,b))return false;let q=placeOf(o,b),[W,H]=spread(b),y=q.y+(b.h&&!fxTypes[b.t].flat?b.h/200:0),d=a.f==='t'?Math.abs(p.z-q.z):Math.abs(p.y+(a.h?a.h/200:0)-y);return Math.abs((faceU(b.f,q)??q.x)-u)<w+W+.02&&d<h+H+.02})}
 // a sensible first place when a function is tapped instead of dragged
 function autoSpot(t){
  let up=onChosen(t);if(up)return up
  let k=fxTypes[t],a=freshFx(t),W=o.w/200,D=o.d/200,H=o.h/100,r=c.getBoundingClientRect(),taken=(o.add||[]).filter(b=>b.t===t).map(b=>placeOf(o,b))
  if(k.zone){let zs=zonesOf(o),got=null;for(let size of [1,.7,.45])for(let z of zs)for(let fy of [.5,.15,.85])for(let fu of [.5,.2,.8,.35,.65]){let q=zoneSpot({...a,w:Math.max(k.w[0],Math.round(a.w*size)),h:Math.max(k.h[0],Math.round(a.h*size))},y=>y.f===z.f&&y.at===z.at&&y.a[0]===z.a[0]&&y.y[0]===z.y[0]?[z.a[0]+(z.a[1]-z.a[0])*fu,z.y[0]+(z.y[1]-z.y[0])*fy,0]:null);if(q?.ok)return q}return got}
  if(fxFooted(t)){taken=(o.add||[]).filter(b=>fxFooted(b.t)).map(b=>placeOf(o,b));for(let [x,z] of [[-W,D],[W,D],[-W,-D],[W,-D],[0,D],[0,-D],[-W,0],[W,0]]){let q=footSpot(x*.98,z*.98);if(q&&!taken.some(p=>Math.hypot(p.x-q[0],p.z-q[1])<.07))return {a:share(o,a,new T.Vector3(q[0],0,q[1])),ok:true}}return null}
  // try visible points of the model until one is allowed and free
  let list=[],n0=0;for(let i=1;i<260;i++){if(fxMore[t]&&(list.length>9||++n0>90))break;let e={clientX:r.left+r.width*(.22+.6*((i*.618)%1)),clientY:r.top+r.height*(.18+.62*((i*.377+.3)%1))},q=spot(a,e);if(q&&!q.ok&&fxMore[t]&&a.w&&!fxTopOnly(t))for(let s of [.75,.55]){let b={...a,w:Math.max(k.w[0],Math.round(a.w*s))};if(k.h)b.h=Math.max(k.h[0],Math.round(a.h*s));q=spot(b,e);if(!q||q.ok)break}if(!q?.ok)continue;let p=placeOf(o,q.a);if(taken.some(b=>b.distanceTo(p)<.16)||crowded(q.a,p))continue;let u=faceU(q.a.f,p)||p.x,w=(a.w||10)/200,half=(q.a.f==='l'||q.a.f==='r'?D:W);list.push([Math.abs(u)*.4+Math.max(0,Math.abs(u)+w-half)*4+(q.a.f==='f'||q.a.f==='t'?0:.5)+Math.abs(p.y-H*.6)*.3,q])}
  return list.sort((a,b)=>a[0]-b[0])[0]?.[1]||null
 }
 function put(q,say){
  if(!q)return notify('ชิ้นนี้ไม่มีที่ให้วาง'+say),false
  if(!q.ok)return notify(q.say||'ตรงนี้มีของอยู่แล้ว ลองเลื่อนไปอีกนิด'),false
  if((o.add||[]).length>=40)return notify('ใส่ได้สูงสุด 40 รายการต่อชิ้น'),false
  let next={};if(q.kind==='bed'&&!o.box){next.box=1;notify('เปลี่ยนเป็นฐานทึบให้แล้ว เพื่อใส่ลิ้นชัก')}
  if(q.host>=0||q.kind==='under'&&hostAt(q.a)>=0)notify('ติดบน'+fxTypes[o.add[hostAt(q.a)].t].name+'ให้แล้ว')
  Object.assign(o,next,{add:[...(o.add||[]),q.a]});chosen=-1;settings();select(o.add.length-1);return true
 }
 function shutAll(now){for(let m of movers)if(m.key!=='sash'||now){opens[m.key]=0;if(now&&shown[m.key]){shown[m.key]=0;m.set(0)}}if(now)body?.updateMatrixWorld(true);switches()}
 // for a moment everything is shut, so that places are measured in the frame of the piece; then each leaf is back where it was
 function whileShut(f){let a={...opens},b={...shown};shutAll(true);try{return f()}finally{let n={};for(let m of movers)n[m.key]=1;for(let k in a)if(n[k])opens[k]=a[k];for(let k in b)if(n[k])shown[k]=b[k];for(let m of movers)if(shown[m.key])m.set(ease(shown[m.key]));body?.updateMatrixWorld(true);built='';switches()}}
 // the same for the one leaf under the pointer: its surface is taken back to where it is when shut
 function shutHit(h,m){
  if(!m||!shown[m.key]||m.key==='sash')return null;let inv=h.object.matrixWorld.clone().invert();m.set(0);body.updateMatrixWorld(true);let M=new T.Matrix4().multiplyMatrices(h.object.matrixWorld,inv);h.point.applyMatrix4(M);h.turned=M;return ()=>{m.set(ease(shown[m.key]));body.updateMatrixWorld(true)}
 }
 // ---- dragging a function in from the panel
 let carry=false
 function bring(t,e,b){
  let begin=[e.clientX,e.clientY],chip=null,q=null,moved=false,touchy=e.pointerType==='touch';b.setPointerCapture?.(e.pointerId)
  // a finger scrolls the panel as usual; holding it for a moment (or pulling sideways) picks the function up
  let armed=!touchy,wait=touchy?setTimeout(()=>{armed=true;carry=true;b.classList.add('held');navigator.vibrate?.(12)},230):0
  let move=e=>{
   let dx=e.clientX-begin[0],dy=e.clientY-begin[1]
   if(!moved){if(Math.hypot(dx,dy)<8)return;if(!armed){if(Math.abs(dx)<Math.abs(dy)*1.2)return;armed=true}carry=true;moved=true;if(b.dataset.kind)fxChoose(+b.dataset.kind);b.classList.add('held');select(-1);if(isWindow(o))shutAll(true);ghost={t};if(!baked()&&fxTypes[t].zone&&isBed(o)&&!o.box){ghost.box=true;o.box=1;build()}chip=document.createElement('div');chip.className='fxChip';chip.innerHTML=svg(fxTypes[t].icon)+'<span>'+fxTypes[t].name+'</span>';document.body.append(chip);document.body.classList.add('fxDragging')}
   e.preventDefault();chip.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';chip.style.marginLeft=e.clientX+chip.offsetWidth+22>innerWidth?-chip.offsetWidth-12+'px':''
   let r=c.getBoundingClientRect(),inside=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom&&!document.elementFromPoint(e.clientX,e.clientY)?.closest('.settings,.switches,.viewSide')
   build(o.add);q=inside?spot(freshFx(t),e):null;let good=q?.ok
   build(good?[...(o.add||[]),q.a]:o.add);scene.userData.picked=good?units.at(-1)?.g:null;chip.classList.toggle('on',!!good);chip.classList.toggle('no',inside&&!good);chip.lastChild.textContent=good?measure(q.a):inside?(q?q.say||'มีของอยู่แล้ว':'วางตรงนี้ไม่ได้'):fxTypes[t].name;request()
  }
  let end=e=>{
   b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',end);chip?.remove();document.body.classList.remove('fxDragging');clearTimeout(wait);carry=false;b.classList.remove('held')
   if(ghost?.box&&!(e?.type==='pointerup'&&q?.ok))o.box=0;ghost=null;scene.userData.picked=null
   if(!e||e.type==='pointercancel'){built='';refresh();return}
   if(!moved){b.blur();return fxChoose(+b.dataset.kind)}
   if(q?.ok)put(q);else{built='';refresh()}
  }
  b.addEventListener('pointermove',move);b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)
 }
 // distances a carpenter would ask for
 function sides(a){let h=hostOf(o,a);if(h){let left=['จากซ้าย',a.x+h.w/200-fxHalf(a)];return a.t==='drawer'?[left]:a.f==='f'?h.t==='shelf'?[left]:[left,['จากล่าง',a.y]]:[left,['จากหน้า',h.d/100-a.z]]}let p=placeOf(o,a),u=faceU(a.f,p),up=a.f==='t'||a.f==='u',half=a.f==='l'||a.f==='r'?o.d/200:o.w/200;if(up)return [['จากซ้าย',p.x+o.w/200-fxHalf(a)],['จากหน้า',o.d/200-p.z]];return [['จากซ้าย',u+half-fxHalf(a)],['จากพื้น',p.y+(body?.userData.lift||0)]]}
 const measure=a=>sides(a).map(([s,n])=>s+' '+Math.round(n*100)+' ซม.').join(' · ')
 function moveTo(i,n,cm){ // typed distance
  let h=hostOf(o,o.add[i]);if(h){let a={...o.add[i]};if(n)a.f==='f'?a.y=cm/100:a.z=h.d/100-cm/100;else a.x=cm/100-h.w/200+fxHalf(a);return edit1(i,fitOn(h,a))}
  let a={...o.add[i]},p=placeOf(o,a),up=a.f==='t'||a.f==='u',half=a.f==='l'||a.f==='r'?o.d/200:o.w/200,m=cm/100,wide=fxHalf(a)
  let u=faceU(a.f,p),y=p.y,at=Math.abs(({f:p.z,b:p.z,l:p.x,r:p.x})[a.f]||0);run={i}
  if(up){if(n)p.z=o.d/200-m;else p.x=m-o.w/200+wide;p.x=Math.max(-o.w/200,Math.min(o.w/200,p.x));p.z=Math.max(-o.d/200,Math.min(o.d/200,p.z));if(fxFooted(a.t)){let q=footSpot(p.x,p.z);if(q)[p.x,p.z]=q}fxKeep(o,a,p);a=share(o,a,p)}
  else{if(n)y=m-(body.userData.lift||0);else u=m-half+wide
   if(fxTypes[a.t].zone){let z0=zoneFor(o,a),q=zoneSpot(a,z=>z.f===z0.f&&z.at===z0.at&&z.a[0]===z0.a[0]?[u,y+a.h/200,z.y[0]===z0.y[0]?0:1]:null);if(!q?.ok){run=null;notify('ตรงนั้นวางไม่ได้');return card()}a=q.a}
   else{let q=new T.Vector3(...faceAt(a.f,Math.max(-half,Math.min(half,u)),Math.max(0,Math.min(o.h/100,y)),at));fxKeep(o,a,q);onLeaf(a,q);a=share(o,a,q)}}
  run=null;edit1(i,a)
 }
 function edit1(i,a){let h=hostOf(o,a);o.add=fitAll(o.add.map((b,j)=>j===i?h?fitOn(h,a):a:b));settings();card()}
 function resize1(i,part){ // new size: keep it inside its frame
  let a={...o.add[i],...part},h=hostOf(o,a);if(h)a=fitOn(h,a);else if(fxTypes[a.t].zone){let z0=zoneFor(o,o.add[i]),p=placeOf(o,o.add[i]);run={i};let q=zoneSpot(a,z=>z.f===z0.f&&z.at===z0.at&&z.a[0]===z0.a[0]&&z.y[0]===z0.y[0]?[faceU(a.f,p),p.y+a.h/200,0]:null);run=null;if(!q?.ok)return false;a=q.a}else if(a.w&&!a.r&&part.w){let p=placeOf(o,a),half=a.f==='l'||a.f==='r'?o.d/200:o.w/200,m=Math.max(0,half-a.w/200),ax=a.f==='l'||a.f==='r'?'z':'x';p[ax]=Math.max(-m,Math.min(m,p[ax]));fxKeep(o,a,p);onLeaf(a,p);a=share(o,a,p)}else if((part.h||part.d)&&!fxFooted(a.t)){let p=placeOf(o,a);fxKeep(o,a,p);onLeaf(a,p);a=share(o,a,p)}
  // feet are all of one height, else the piece would stand on one of them
  o.add=fitAll(o.add.map((b,j)=>j===i?a:a.t==='foot'&&b.t==='foot'?{...b,h:a.h}:b));refreshPrices();return true
 }
 function remove(i){
  let q=cutFx(o.add,(_,j)=>j===i),keep={};for(let k in opens){let n=/^add:(\d+)$/.exec(k)?.[1];if(n==null)keep[k]=opens[k];else if(q.map.has(+n))keep['add:'+q.map.get(+n)]=opens[k]}opens=keep;shown={...keep}
  if(q.gone.size>1)notify('เอาออกพร้อมของที่ติดอยู่อีก '+(q.gone.size-1)+' ชิ้น กดย้อนกลับได้');select(-1);o.add=q.list;if(paintPart.startsWith('add:'))paintPart='all';settings()
 }
 function select(i){if(i>=0)closeSize();if(i>=0&&chosen<0){let q=$('fxCard');q.style.pointerEvents='none';setTimeout(()=>q.style.pointerEvents='',320)}chosen=i;scene.userData.picked=i>=0?units[i]?.g||null:null;if($('fxHint'))$('fxHint').textContent=fxHint();let e=$('fxCard');if(!e)return;e.hidden=i<0;host.classList.toggle('picking',i>=0);if(i>=0)card();document.querySelectorAll('.fxRow').forEach((r,j)=>r.classList.toggle('on',j===i));request()}
 // ---- the small card beside the chosen function
 function card(){
  let e=$('fxCard'),a=o.add?.[chosen];if(!e||!a)return;let k=fxTypes[a.t],i=chosen,m=movers.find(m=>m.fx===i),d=sides(a),h=hostOf(o,a),onto=fxFaces[a.t]?fxFor(o).filter(t=>fxFaces[a.t].some(f=>fxFits(a,t,f))):[]
  let slide=(key,label)=>{let [lo,hi]=k[key],z=k.zone&&zoneFor(o,a);if(h)hi=Math.min(hi,key==='w'?a.r?a.f==='f'?h.h||2:h.d:h.w:key==='h'?a.t==='drawer'?18:h.h||hi:hi);else if(z)hi=Math.min(hi,Math.floor((key==='w'?z.a[1]-z.a[0]:z.y[1]-z.y[0])*100+.001));else if(key==='w'&&!a.r)hi=Math.min(hi,a.f==='l'||a.f==='r'?o.d:o.w);if(z?.kind==='bed'&&key==='h')return '';lo=Math.min(lo,hi);return '<label class="fxSize"><span>'+label+'</span><input type="range" id="fx-r-'+key+'" data-size="'+key+'" min="'+lo+'" max="'+hi+'" value="'+a[key]+'" aria-label="'+label+'"><input type="number" inputmode="numeric" id="fx-n-'+key+'" data-size="'+key+'" min="'+lo+'" max="'+hi+'" value="'+a[key]+'" aria-label="'+label+' เซนติเมตร"></label>'}
  e.innerHTML='<div class="cardHead"><div><b>'+k.name+'</b><small id="fxPriceNow">'+money(fxPrice(a))+'</small>'+(h?'<small class="onHost">ติดอยู่บน'+fxTypes[h.t].name+'</small>':'')+'</div><button class="shutCard" aria-label="ปิด">'+svg('M6 6l12 12M18 6 6 18')+'</button></div>'+
  '<button type="button" class="fxSwap" data-act="kind"><canvas id="fxMini"></canvas><span><b>'+fxWords(a.t,a.n)+'</b><small>เปลี่ยนแบบ · '+fxDesigns[a.t].s.length*fxDesigns[a.t].f.length+' แบบ</small></span>'+svg('M9 6l6 6-6 6')+'</button>'+(a.t==='door'?'<div class="fxKinds" role="radiogroup" aria-label="ด้านบานพับ">'+['บานพับซ้าย','บานพับขวา'].map((s,j)=>'<button role="radio" aria-checked="'+(+fxSwing(a)===j)+'" data-n="'+j+'">'+s+'</button>').join('')+'</div>':'')+
  (k.w?slide('w',a.t==='led'||a.t==='rail'?'ยาว':'กว้าง'):'')+(k.h?slide('h','สูง'):'')+(k.d?slide('d','ลึก'):'')+
  '<div class="fxPlace">'+d.map(([s,n],j)=>'<label><span>'+s+'</span><input type="number" id="fx-p-'+j+'" data-place="'+j+'" value="'+Math.round(n*100)+'" aria-label="'+s+' เซนติเมตร"></label>').join('')+'</div>'+
  (onto.length?'<div class="fxOn"><small>ติดเพิ่มบน'+k.name+'นี้</small><div>'+onto.map(t=>'<button data-onto="'+t+'" title="'+fxTypes[t].name+' '+money(fxPrice(freshFx(t)))+'" aria-label="ติด'+fxTypes[t].name+'บน'+k.name+'">'+svg(fxTypes[t].icon)+'</button>').join('')+'</div></div>':'')+
  '<div class="fxActs">'+(fxPaintable(a)?'<button data-act="paint">'+svg('M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2.200-.6-1.500.3-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 11v.010M11 7.500v.010M15.500 8.500v.010')+'<span>สี</span></button>':'')+(m?'<button data-act="open">'+svg(a.t==='door'?'M5 21V3h9v18M14 6l5 2v13h-5M3 21h18':'M3 8h18v9H3zM9 12h6M12 17v4M9 19l3 2 3-2')+'<span>'+((opens[m.key]||0)>.5?'ปิด':'เปิด')+'</span></button>':'')+(k.turn?'<button data-act="turn">'+svg('M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5')+'<span>หมุน</span></button>':'')+(fxFooted(a.t)?'<button data-act="four">'+svg('M4 4h16v16H4zM4 4h3v3H4zM17 4h3v3h-3zM4 17h3v3H4zM17 17h3v3h-3z')+'<span>ครบ 4 มุม</span></button>':'<button data-act="twin">'+svg('M8 8h12v12H8zM16 8V4H4v12h4')+'<span>ทำซ้ำ</span></button>')+'<button data-act="drop" class="remove">'+svg('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13')+'<span>เอาออก</span></button></div>'
  e.querySelector('.shutCard').onclick=()=>select(-1)
  e.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>edit1(i,{...o.add[i],[fxAt(o.add[i])?'s':'n']:+b.dataset.n}));fxShot($('fxMini'),a.t,a.n||0,112)
  e.querySelectorAll('[data-size]').forEach(q=>{let key=q.dataset.size,twin=e.querySelector((q.type==='range'?'#fx-n-':'#fx-r-')+key);let go=()=>{let n=Math.round(+q.value);if(!q.value||n<+q.min||n>+q.max)return;if(resize1(i,{[key]:n})){twin.value=n;$('fxPriceNow').textContent=money(fxPrice(o.add[i]))}else q.value=twin.value=o.add[i][key];track()};q.oninput=go;q.onchange=()=>{q.value=twin.value=o.add[i][key];settings()}})
  e.querySelectorAll('[data-place]').forEach(q=>q.onchange=()=>{if(q.value!=='')moveTo(i,+q.dataset.place,+q.value)})
  e.querySelectorAll('[data-onto]').forEach(b=>b.onclick=()=>{fxOpen(b.dataset.onto);if(matchMedia('(max-width:760px)').matches)e.hidden=true})
  e.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>({kind(){fxOpen(a.t,i);if(matchMedia('(max-width:760px)').matches)e.hidden=true},paint(){select(-1);pickPart('add:'+i)},open(){flip(m.key);card()},turn(){edit1(i,{...o.add[i],r:o.add[i].r?0:1})},drop(){remove(i)},
   four(){allFour(a)},
   twin(){let q;if(h){let w=(a.w&&!a.r?a.w:14)/100+.02;for(let s of [1,-1,2,-2]){let b=fitOn(h,{...a,x:a.x+s*w});if(Math.abs(b.x-a.x)>w*.9&&!o.add.some(c=>hostAt(c)===hostAt(a)&&c.f===a.f&&Math.abs(c.x-b.x)<w*.9)){q={a:b,ok:true};break}}if(!q){let j=chosen;chosen=hostAt(a);q=onChosen(a.t)||autoSpot(a.t);chosen=j;if(q)q.a={...q.a,n:a.n,...(a.s?{s:1}:{})}}}else if(k.zone){let p=placeOf(o,a),z0=zoneFor(o,a);for(let s of [1,-1,2,-2,3,-3]){q=zoneSpot({...a},z=>z.f===z0.f&&z.at===z0.at&&z.a[0]===z0.a[0]&&z.y[0]===z0.y[0]?[faceU(a.f,p)+s*(a.w/100+.004),p.y+a.h/200,0]:null);if(q?.ok)break}if(!q?.ok)q=autoSpot(a.t);if(q?.ok)q.a={...q.a,n:a.n,...(a.s?{s:1}:{})}}else{let p=placeOf(o,a),s=(a.w||14)/100+.04;p.add(new T.Vector3(...faceAt(a.f==='t'||a.f==='u'?'f':a.f,a.r?0:s,a.r?s:0,0)));if(Math.abs(p.x)>o.w/200)p.x-=2*s*Math.sign(p.x);q={a:share(o,a,p),ok:true}}put(q,k.name)}})[b.dataset.act]())
  anchorCard()
 }
 function anchorCard(){
  let e=$('fxCard'),g=units[chosen]?.g;if(!e||e.hidden||!g||matchMedia('(max-width:760px)').matches){if(e)e.style.left=e.style.top='';return}
  let b=screenBox(g,cam);if(!b)return;let W=host.clientWidth,H=host.clientHeight,p=pads(),w=e.offsetWidth,h=e.offsetHeight,R=[b[0]*W,b[1]*H,b[2]*W,b[3]*H],lo=p[0]+10,hi=W-p[1]-10,fit=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v)),best
  for(let [x,like] of [[R[2]+20,(R[0]+R[2])/2>(lo+hi)/2?0:1],[R[0]-20-w,(R[0]+R[2])/2>(lo+hi)/2?1:0]]){let l=fit(x,lo,hi-w),over=Math.max(0,Math.min(l+w,R[2])-Math.max(l,R[0])),q=over*10+like;if(!best||q<best.q)best={q,l}}
  e.style.left=best.l+'px';e.style.top=fit((R[1]+R[3])/2-h/2,62,H-h-74)+'px'
 }
 // ---- switches: one for every leaf and drawer
 function flip(key,to){let m=movers.find(m=>m.key===key);if(!m)return;opens[key]=to??((opens[key]||0)>.5?0:1);switches();request()}
 function switches(){
  let e=$('switches');if(!e)return;let glow=units.some(u=>u.light),n=movers.length;e.hidden=!n&&!glow;if(e.hidden)return
  let all=n>0&&movers.every(m=>(opens[m.key]||0)>.5),row=(key,label,on)=>'<button role="switch" aria-checked="'+on+'" data-key="'+key+'"><span>'+label+'</span><i></i></button>',list=[...movers].sort((a,b)=>a.type===b.type?parseInt(a.label.match(/\d+/)||0)-parseInt(b.label.match(/\d+/)||0):a.type<b.type?-1:1),sig=JSON.stringify([list.map(m=>m.key+m.label),glow])
  if(e.dataset.sig!==sig){e.dataset.sig=sig;e.innerHTML='<b>เปิด – ปิด</b><div class="swList">'+(glow?row('light','เปิดไฟ',lit):'')+list.map(m=>row(m.key,m.label,false)).join('')+(n>1?row('all','ทั้งหมด',all):'')+'</div>'
   e.querySelectorAll('button').forEach(b=>{let k=b.dataset.key;b.onclick=()=>{if(k==='light'){lit=!lit;for(let u of units)u.light?.(lit);switches();request()}else if(k==='all'){let to=movers.every(m=>(opens[m.key]||0)>.5)?0:1;for(let m of movers)opens[m.key]=to;switches();request()}else flip(k)}
    b.onpointerenter=ev=>{if(ev.pointerType!=='mouse'||chosen>=0)return;let m=movers.find(m=>m.key===k);if(!m||k==='sash')return;scene.userData.picked=m.group||{id:'m'+k,parent:true,traverse:f=>m.meshes.forEach(f),updateMatrixWorld(){}};request()};b.onpointerleave=()=>{if(chosen<0&&scene.userData.picked){scene.userData.picked=null;request()}}})}
  for(let b of e.querySelectorAll('button')){let k=b.dataset.key;b.setAttribute('aria-checked',k==='light'?lit:k==='all'?all:(opens[k]||0)>.5)}
 }
 // ---- hands on the model: drag to turn, two fingers to zoom, tap a leaf to open it, drag a function to move it
 let fingers=new Map(),pinch=null,lastTap={}
 c.onpointerdown=e=>{
  c.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);goal=null
  if(fingers.size===2){let [a,b]=[...fingers.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,view:{...view}};if(run?.move)cancelMove();run=null;return}
  let hit=baked()||asm?null:touch(e);run={x:e.clientX,y:e.clientY,view:{...view},hit,pan:e.button===2||e.shiftKey,i:hit?.i>=0?hit.i:undefined}
 }
 const partHit=q=>q.i>=0?null:partAt(o,q.h.object,q.h.point.clone().setY(q.h.point.y-(body.userData.lift||0)))
 const cancelMove=()=>{if(run?.was){o.add=run.was;run=null;built='';refresh()}}
 c.onpointermove=e=>{
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(pinch&&fingers.size===2){let [a,b]=[...fingers.values()];view.zoom=Math.max(.45,Math.min(5,pinch.view.zoom*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d));view.x=pinch.view.x+(a[0]+b[0])/2-pinch.x;view.y=pinch.view.y+(a[1]+b[1])/2-pinch.y;return request()}
  if(!run){
   if(e.pointerType==='mouse'&&!ghost){let t=baked()||asm?null:touch(e);c.style.cursor=t?.i>=0?'move':t?.mover||siz&&t?'pointer':'grab';let id=siz&&t&&!(t.i>=0)?partHit(t):null;if(id!==fixHover){fixHover=id;request()}}
   return}
  let dx=e.clientX-run.x,dy=e.clientY-run.y;if(!run.moved&&Math.hypot(dx,dy)<6)return;if(!run.moved&&siz?.m==='move'&&(siz.tab==='piece'||run.hit)&&siz.tab!=='cell'&&(run.hit&&partHit(run.hit)===sizeId()||sizeNear(aim({clientX:run.x,clientY:run.y}).ray,body.userData.lift||0)))run.part=sizeGrab(cam,aim({clientX:run.x,clientY:run.y}).ray,body.userData.lift||0);run.moved=true
  if(run.part){stage.dragging=true;let t=run.part(aim(e).ray),tip=$('fxTip');tip.hidden=false;tip.dataset.move=1;tip.textContent=t;c.style.cursor='grabbing';return refresh()}
  if(run.i!=null){ // carry the function along the surface
   if(!run.move){run.move=true;run.was=o.add;stage.dragging=true;if(chosen!==run.i)select(run.i);$('fxCard').hidden=true;if(isWindow(o))shutAll(true);let a=o.add[run.i],p=placeOf(o,a),q=fxTypes[a.t].zone&&!hostOf(o,a)&&spotRaw(a,{clientX:run.x,clientY:run.y});run.grab=q?[q[0]-faceU(a.f,p),q[1]-p.y-a.h/200]:[0,0]}
   let q=spot({...o.add[run.i],...(run.size||={w:o.add[run.i].w,h:o.add[run.i].h,d:o.add[run.i].d})},e,run.grab),tip=$('fxTip');if(q?.ok){o.add=o.add.map((b,j)=>j===run.i?q.a:b);build();drop();scene.userData.picked=units[run.i].g;tip.textContent=measure(q.a)}else tip.textContent='วางตรงนี้ไม่ได้';tip.hidden=false;tip.dataset.move=1;return request()}
  if(run.pan){view.x=run.view.x+dx;view.y=run.view.y+dy}else{view.yaw=run.view.yaw-dx*.0095;view.pitch=Math.max(-1.55,Math.min(1.55,run.view.pitch+dy*.0085))}
  request()
 }
 function spotRaw(a,e){let r=aim(e),z=zoneFor(o,a);if(!z)return null;let n=new T.Vector3(...faceAt(z.f,0,0,1)),d=r.ray.direction.dot(n);if(Math.abs(d)<.04)return null;let p=r.ray.at((z.at-r.ray.origin.dot(n))/d,new T.Vector3());return [faceU(z.f,p),p.y-(body.userData.lift||0)]}
 c.onpointerup=c.onpointercancel=e=>{
  fingers.delete(e.pointerId);if(fingers.size<2)pinch=null;let r=run;run=null;let tip=$('fxTip');if(tip.dataset.move){delete tip.dataset.move;note()}
  if(!r)return;if(r.part){stage.dragging=false;r.part(null,e.type==='pointercancel');settings();return}if(r.move){stage.dragging=false;if(e.type==='pointercancel'){o.add=r.was}built='';settings();select(r.i);return}
  if(r.moved||e.type==='pointercancel')return
  if(siz&&r.hit&&!(r.hit.i>=0)){let id=partHit(r.hit);if(id)return openSize(id,siz.m)}
  if(setTab==='look'&&r.hit&&!baked()){ // in the colour tab a tap picks the part to paint
   let m=r.hit.h.object,l=m.userData.look,i=r.hit.i,k=l==='handle'?l:i>=0?fxPaintable(o.add[i])?'add:'+i:null:l||null
   if(k){let [g,n]=k.split(':');if(!k.startsWith('add:')&&n!=null&&paintPart!==g&&paintPart.split(':')[0]!==g)k=g;if(partsOf(o).length>1||k.startsWith('add:'))return pickPart(k)}}
  if(r.hit?.i>=0){select(r.hit.i);return}
  if(chosen>=0)select(-1)
  // a tap opens a door, a second one right after it takes the door in hand; a board is taken in hand at once
  if(r.hit?.mover){let k=r.hit.mover.key,again=lastTap.k===k&&performance.now()-lastTap.t<380;lastTap={k,t:performance.now()};flip(k,again?0:undefined);if(again&&/^(door|drawer):/.test(k)&&!baked())openSize('leaf|'+k,'move')}
  else if(setTab==='shape'&&r.hit&&!baked()&&hasParts(o)){let id=partHit(r.hit);if(id?.startsWith('pc|'))openSize(id,'move')}
 }
 c.oncontextmenu=e=>e.preventDefault();c.onpointerleave=()=>{if(fixHover){fixHover=null;request()}}
 c.onwheel=e=>{e.preventDefault();goal=null;view.zoom=Math.max(.45,Math.min(5,view.zoom*Math.exp(-e.deltaY*.0011)));request()}
 function keys(e){
  if(asm)return
  if(e.target.matches?.('input:not([type=range]),textarea,select')||panel.open||$('sheetView')?.open)return
  let k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();step(k==='z'&&!e.shiftKey);return}
  if(siz&&!(chosen>=0)&&k==='delete'){e.preventDefault();sizeCut();return}if(siz&&k==='d'&&(e.ctrlKey||e.metaKey)){e.preventDefault();sizeCopy();return}
  if(chosen>=0&&(k==='delete'||k==='backspace')){e.preventDefault();remove(chosen)}if(k==='escape'&&chosen>=0)select(-1)
  if(e.target===c&&/^arrow/.test(k)){e.preventDefault();goal=null;if(k==='arrowleft')view.yaw-=.12;if(k==='arrowright')view.yaw+=.12;if(k==='arrowup')view.pitch=Math.min(1.55,view.pitch+.1);if(k==='arrowdown')view.pitch=Math.max(-1.55,view.pitch-.1);request()}
 }
 addEventListener('keydown',keys);// the palette is in the panel beside the model and is drawn again with it, so the panel itself listens
 let side=$('settings'),hold=0;side.addEventListener('touchmove',e=>{if(carry)e.preventDefault()},{passive:false});side.oncontextmenu=e=>{if(e.target.closest('[data-kind]'))e.preventDefault()}
 side.onpointerdown=e=>{
  let b=e.target.closest('[data-kind]');if(b&&!e.button&&fxPick?.at==null)return bring(fxPick.t,e,b)
  // − and + keep counting while they are held
  let t=e.target.closest('[data-step]');if(!t||t.disabled||e.button)return
  let k=t.closest('[data-dim]').dataset.dim,go=()=>{let n=dimTick(k),v=o[k]+n*t.dataset.step;setDim(k,n>1?Math[+t.dataset.step>0?'floor':'ceil'](v/n)*n:v)},quit=()=>{clearTimeout(hold);removeEventListener('pointerup',quit);removeEventListener('pointercancel',quit)}
  t.held=Date.now();go();let again=()=>{go();hold=setTimeout(again,90)};hold=setTimeout(again,420);addEventListener('pointerup',quit);addEventListener('pointercancel',quit)
 }
 side.onclick=e=>{let q=e.target.closest('[data-kind]');if(q)return e.detail===0||fxPick?.at!=null?fxChoose(+q.dataset.kind):0;let t=e.target.closest('[data-step]');if(t&&!t.disabled&&!(Date.now()-t.held<5000)){let k=t.closest('[data-dim]').dataset.dim;setDim(k,o[k]+dimTick(k)*t.dataset.step)}}
 // the edge that is being changed lights up on the drawing
 side.onpointerover=side.onfocusin=e=>{let r=e.target.closest?.('[data-dim]')?.dataset.dim;side.querySelectorAll('[data-edge]').forEach(x=>x.classList.toggle('on',x.dataset.edge===r))}
 let watch=new ResizeObserver(()=>request());watch.observe(host)
 // a short orange outline around the part that is being painted
 function flash(k){
  let list=[],n=k.startsWith('add:')?+k.slice(4):-1,g=k.split(':')[0];body?.traverse(m=>{if(!m.isMesh||!shownUp(m))return;let l=m.userData.look,i=ownerOf(m);if(n>=0?i===n:l===k||l?.startsWith(k+':')||(g==='door'||g==='drawer')&&k===g&&i>=0&&o.add[i]?.t===g&&l!=='handle')list.push(m)})
  if(!list.length)return;let root={id:'look'+k+list.length,parent:true,traverse:f=>list.forEach(f),updateMatrixWorld(){}};scene.userData.picked=root;request();setTimeout(()=>{if(live&&scene.userData.picked===root){scene.userData.picked=chosen>=0?units[chosen]?.g||null:null;request()}},1100)
 }
 return {redraw:()=>request(),assemble,figure,look(y){goal={yaw:y};request()},figBoxOn(){return fig&&screenBox(fig,cam)},front(){let a=Math.atan2(Math.sin(view.yaw),Math.cos(view.yaw));if(Math.abs(a)>.75){goal={...goal,yaw:view.yaw-a+Math.sign(a)*.45};request()}},stair,spot,flash,scene,cam,refresh,select,remove,flip,settle(){let q=quick;quick=true;tick();quick=q},dress(){note();if(man.on)figure();request()},zoom(n){goal={zoom:Math.max(.45,Math.min(5,view.zoom*n))};request()},reset(){let s=start(),turn=Math.round((view.yaw-s.yaw)/6.28319)*6.28319;view.yaw-=turn;goal=s;request()},
  place(t){let ok=put(whileShut(()=>autoSpot(t)),fxTypes[t].name);if(ok)fixFresh();if(ok&&t==='foot'&&o.add.filter(a=>a.t==='foot').length===1)allFour(o.add.at(-1));return ok},add(t){return put(whileShut(()=>autoSpot(t)),fxTypes[t].name)},get movers(){return movers},get units(){return units},get view(){return view},get opens(){return opens},get dressed(){return dressed},get chosen(){return chosen},dragging:false,
  stop(){live=false;cancelAnimationFrame(frame);watch.disconnect();removeEventListener('keydown',keys);document.querySelectorAll('.fxChip').forEach(e=>e.remove());key.shadow.dispose();floor.geometry.dispose();floor.material.dispose()}}
}

// ---- the options beside the model
const optionShown=v=>optionOf(v)&&(roomEdit||decorKind[styleOf(v)]!=='shelf')?optionOf(v):null
function resetProduct(){let p=origin();for(let k of kept)if(p[k]===undefined)delete o[k];else o[k]=p[k];stage?.select(-1);settings();notify('คืนค่าแบบตั้งต้นแล้ว กดย้อนกลับได้')}
function changed(){let p=origin();return kept.some(k=>JSON.stringify(o[k]||0)!==JSON.stringify(p[k]||0)&&!(k==='add'&&!o.add?.length&&!p.add?.length))}
// small line drawings used in the panel
const setIcon={shape:'M4 8V4h4M20 16v4h-4M4 4l16 16M16 4h4v4M8 20H4v-4',look:'M12 3a9 9 0 1 0 0 18c1.600 0 2-1 1.600-2.200-.5-1.500.4-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 11.500v.01M10.500 7.500v.01M15 8v.01',more:'M4 4h7v7H4zM4 14.500h6.500V21H4zM14 14.500h6.500V21H14zM17.250 3v8M13.250 7h8',back:'M4 12a8 8 0 1 0 3-6.200M4 4v5h5',cart:'M3 4h2.500l2.300 11.500h10L20 7.500H6.300M9.500 19.500v.01M16.500 19.500v.01'}
// width, depth and height: a drawing of the size, a slider and a stepper for each, and the sizes most people ask for
const dimMost=k=>Math.min(500,Math.max(o[k],Math.ceil(origin()[k]*(k==='h'?1.6:2)/10)*10))
function dimCard(names,lock={}){
 return '<fieldset class="pcard dims"><legend>'+svg(setIcon.shape)+'ขนาด <small>เซนติเมตร · '+least(o)+'–500'+(cadStep(o)<1?' ละเอียด 1 มม.':'')+'</small></legend><div class="dimPic" id="dimPic"></div>'+
 ['w','d','h'].map((k,i)=>'<div class="dimRow" data-dim="'+k+'"><label for="dim-'+k+'">'+names[i]+'</label><input type="range" id="rng-'+k+'" aria-label="เลื่อนปรับ'+names[i]+'" min="'+least(o)+'" max="'+dimMost(k)+'" step="1" value="'+o[k]+'" '+(lock[k]?'disabled ':'')+'oninput="setDim(\''+k+'\',+this.value,this)"><div class="stepper"><button type="button" aria-label="ลด'+names[i]+'" data-step="-1" '+(lock[k]?'disabled':'')+'>−</button><input id="dim-'+k+'" type="number" inputmode="'+(cadStep(o)<1?'decimal':'numeric')+'" min="'+least(o)+'" max="500" step="'+cadStep(o)+'" value="'+o[k]+'" '+(lock[k]?'disabled ':'')+'oninput="resizeProduct(\''+k+'\',this)" onchange="this.value=o.'+k+';this.removeAttribute(\'aria-invalid\');$(\'dimIssue\').textContent=\'\'"><button type="button" aria-label="เพิ่ม'+names[i]+'" data-step="1" '+(lock[k]?'disabled':'')+'>+</button></div></div>').join('')+
 '<p id="dimIssue" role="alert"></p>'+(isProp(o)||roomEdit?.preview?'':'<div class="sizeSet" role="group" aria-label="ขนาดสำเร็จรูป">'+sizeSet().map(([n,t],i)=>'<button type="button" id="size-'+i+'" onclick="pickSize('+i+')"><b>'+n+'</b><small>'+t+'</small></button>').join('')+'</div>')+'</fieldset>'
}
// ready sizes: mattress sizes for beds, narrower and wider for the rest
function sizeSet(){
 let p=origin(),five=x=>Math.max(least(o),Math.min(500,Math.round(x/5)*5))
 if(isBed(o))return [['3.5 ฟุต','ฟูก 107 × 198',{w:116,d:215}],['5 ฟุต','ฟูก 152 × 198',{w:161,d:215}],['6 ฟุต','ฟูก 183 × 198',{w:192,d:215}]]
 let small=isDoor(o)?{w:p.w-10}:{w:five(p.w*.8)},big=isDoor(o)?{w:p.w+10}:{w:five(p.w*1.25)}
 if(p.w<30){small={w:Math.round(p.w*.8),h:Math.round(p.h*.8)};big={w:Math.round(p.w*1.25),h:Math.round(p.h*1.25)}}
 return [['เล็ก',small],['มาตรฐาน',{w:p.w,d:p.d,h:p.h}],['ใหญ่',big]].map(([n,q])=>{q={w:p.w,d:p.d,h:p.h,...q};return [n,q.w+' × '+(onWall(o)?q.h:q.d),q]})
}
function pickSize(i){Object.assign(o,sizeSet()[i][2]);fitZones();settings()}
const dimTick=k=>o[k]>=60?5:1
function setDim(k,n,from){
 n=Math.max(least(o),Math.min(500,Math.round(n/cadStep(o))*cadStep(o)));o[k]=+n.toFixed(1);fitZones();if($('dimIssue'))$('dimIssue').textContent='';drawDims(k);if($('cadNote'))$('cadNote').innerHTML=cadNote();if(isBed(o)&&$('foamNote'))$('foamNote').textContent=foamNote();refreshPrices();track()
}
// a box drawn to scale with the three measures written on its edges
function drawDims(now){
 let box=$('dimPic');if(!box)return
 let sets=isProp(o)?[]:sizeSet();document.querySelectorAll('.sizeSet button').forEach((b,i)=>b.setAttribute('aria-pressed',Object.entries(sets[i][2]).every(([k,v])=>o[k]===v)))
 for(let k of ['w','d','h']){let n=$('dim-'+k),r=$('rng-'+k);if(document.activeElement!==n)n.value=o[k];if(+r.max<o[k])r.max=o[k];r.value=o[k];r.style.setProperty('--p',((o[k]-r.min)/((r.max-r.min)||1)*100).toFixed(1)+'%')}
 let W=300,H=136,cx=.866,sy=.42,{w,d,h}=o,s=Math.min((W-120)/((w+d)*cx),(H-34)/((w+d)*sy+h)),ww=(w+d)*cx*s,x0=(W-ww)/2+d*cx*s,y0=H-19-(H-34-((w+d)*sy+h)*s)/2
 let P=(a,b,c)=>[(x0+(a-b)*cx*s).toFixed(1),(y0-(a+b)*sy*s-c*s).toFixed(1)].join(),face=(c,...p)=>'<polygon class="'+c+'" points="'+p.join(' ')+'"/>',edge=(k,a,b)=>'<polyline class="edge'+(k===now?' on':'')+'" data-edge="'+k+'" points="'+a+' '+b+'"/>'
 let word=(k,a,b,dx,dy,at)=>{let [x1,y1]=a.split(',').map(Number),[x2,y2]=b.split(',').map(Number);return '<text class="'+(k===now?'on':'')+'" data-edge="'+k+'" x="'+((x1+x2)/2+dx).toFixed(1)+'" y="'+((y1+y2)/2+dy).toFixed(1)+'" text-anchor="'+at+'">'+o[k]+'</text>'}
 let O=P(0,0,0),A=P(w,0,0),B=P(0,d,0),A2=P(w,0,h),B2=P(0,d,h),O2=P(0,0,h),T2=P(w,d,h)
 box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="กว้าง '+w+' ลึก '+d+' สูง '+h+' เซนติเมตร">'+face('top',O2,A2,T2,B2)+face('left',O,B,B2,O2)+face('right',O,A,A2,O2)+edge('w',O,A)+edge('d',O,B)+edge('h',A,A2)+word('w',O,A,9,13,'start')+word('d',O,B,-9,13,'end')+word('h',A,A2,9,4,'start')+'</svg>'
}
const foamNote=()=>o.foam!==0?'แถมฟรี '+(o.w-9)+' × '+(o.d-17)+' ซม. ปิดได้ถ้าไม่ต้องการ':'ไม่รับฟูก ได้เตียงพร้อมไม้ระแนงรองฟูก'
// what a headboard or a storage base makes the bed cost more or less than the one it comes with. The boards of each have to be measured
// first, so the line is filled in one after the other when the card is there
const diffText=(k,i)=>{let p=products[o.id],d=cost({...o,[k]:i})-cost({...o,[k]:p[k]||0});return d?(d>0?'+':'−')+money(Math.abs(d)):k==='box'&&!i?'ใต้เตียงโล่ง':'รวมในราคา'}
const diffNote=(k,i)=>'<small data-diff="'+k+'.'+i+'">'+(takeMem.has(takeKey({...o,[k]:i}))?diffText(k,i):'&nbsp;')+'</small>'
let diffWait=0
function fillDiffs(){let l=[...document.querySelectorAll('#settings [data-diff]')],go=()=>{let e=l.shift();if(!e||!e.isConnected||page!=='design')return;let [k,i]=e.dataset.diff.split('.');e.textContent=diffText(k,+i);diffWait=setTimeout(go,4)};clearTimeout(diffWait);diffWait=setTimeout(go,120)}
const specTags=()=>(isBed(o)&&o.head!==9?spec(o).replace(heads[o.head][0],s=>s.replace(' · ',' ')):spec(o)).split(' · ').map(t=>'<span>'+esc(t)+'</span>').join('')
const setHead=(crumb,name,rest='')=>'<div class="setHead"><div class="who"><div><small>'+crumb+'</small><h1>'+name+'</h1></div><button class="resetAll" id="resetAll" onclick="resetProduct()" title="คืนค่าแบบตั้งต้น"'+(changed()?'':' hidden')+'>'+svg(setIcon.back)+'<span>เริ่มใหม่</span></button></div>'+rest+'</div>'
function settings(){
 if(!isProp(o)){let q=tidyItem(o,origin());if(q!==o){for(let k of ['surface','color','panel','tint'])if(q[k]===undefined)delete o[k];else o[k]=q[k]}if(ppFor(o)&&!upholstered(o))o.color=ppFor(o).color}
 let box=$('settings');if(!box)return
 let old=box.querySelector('.setBody'),same=old&&box.dataset.tab===setTab&&box.dataset.fx===(fxPick?.t||''),top=same?old.scrollTop:0,focus=document.activeElement?.id,baked=!!roomEdit?.preview
 if(isProp(o))return propSettings(box)
 let bed=isBed(o)&&!baked,list=baked?[]:o.add||[],fx=fxFor(o),opt=optionShown(o)
 let low=isUnder(o)&&!baked,shape=()=>(low?underCard(1):'')+dimCard(['กว้าง',onWall(o)?'หนา':bed?'ยาว':'ลึก',bed?'หัวเตียงสูง':'สูง'],{h:bed&&o.head===9})+(baked?'':frontCard()+partsCard())+(low?underCard():'')+cadCard()+
 (bed?'<label class="foam pcard'+(o.foam!==0?' on':'')+'"><span class="pic">'+svg('M3 9.500h18v7H3zM3 13h18M6.500 9.500V8a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1v1.500')+'</span><span><b>รับฟูกที่นอนแถมด้วย</b><small id="foamNote">'+foamNote()+'</small></span><input type="checkbox" role="switch" id="opt-foam" '+(o.foam!==0?'checked ':'')+'onchange="o.foam=this.checked?1:0;settings()"></label>'+
 '<fieldset class="pcard"><legend>'+svg('M4 19V6h16v13M4 14h16M9 6v8M15 6v8')+'หัวเตียง <small>'+heads[o.head][0]+'</small></legend><div class="headPick" role="radiogroup" aria-label="แบบหัวเตียง">'+heads.map(([n],i)=>{let pic={...o,head:i,add:[],h:i===9?o.h:Math.max(o.h,60)};return '<button id="opt-head-'+i+'" role="radio" aria-checked="'+(o.head===i)+'" class="'+(o.head===i?'on':'')+'" onclick="pickHead('+i+')"><span class="pic">'+thumb(pic)+'</span><b>'+n+'</b>'+diffNote('head',i)+'</button>'}).join('')+'</div></fieldset>'+
 '<fieldset class="pcard"><legend>'+svg('M3 12h18v5H3zM5 17v3M19 17v3M12 12v5')+'ใต้เตียง</legend><div class="pickTwo" role="radiogroup" aria-label="ตัวเตียง"><button id="opt-box-0" role="radio" aria-checked="'+!o.box+'" onclick="pickBox(0)">'+svg('M2.500 9.500h19v3h-19zM4.500 12.500V19M19.500 12.500V19')+'<span><b>ขาไม้</b>'+diffNote('box',0)+'</span></button><button id="opt-box-1" role="radio" aria-checked="'+!!o.box+'" onclick="pickBox(1)">'+svg('M2.500 8.500h19v10h-19zM12 8.500v10M6 13h2.500M15.500 13H18')+'<span><b>ลิ้นชักเก็บของ</b>'+diffNote('box',1)+'</span></button></div>'+(o.box?'<div class="bedDrawers"><span>มี '+list.filter(a=>a.t==='drawer').length+' ช่อง ลากบนโมเดลเพื่อย้ายที่</span><button class="pillBtn" id="moreDrawer" onclick="stage.add(\'drawer\')">'+svg('M12 5v14M5 12h14')+'เพิ่มลิ้นชัก</button></div>':'')+'</fieldset>':'')+
 (opt?'<fieldset class="pcard"><legend>'+svg('M4 7h10M18 7h2M4 17h2M10 17h10M14 4.500v5M6 14.500v5')+opt[0]+'</legend><div class="chips" role="radiogroup" aria-label="'+opt[0]+'">'+opt[1].map((v,i)=>'<button id="opt-opt-'+i+'" role="radio" aria-checked="'+((o.opt||0)===i)+'" onclick="o.opt='+i+';settings()">'+v+'</button>').join('')+'</div></fieldset>':'')
 // the functions to add, and below them what is on the piece already
 if(fxPick&&(setTab!=='more'||fxPick.at!=null&&list[fxPick.at]?.t!==fxPick.t))fxPick=null
 let more=()=>fxPick?fxListHTML():'<fieldset class="pcard fxDock" id="fxDock" aria-label="ฟังก์ชันเสริม"><legend>'+svg('M12 5v14M5 12h14')+'เพิ่มฟังก์ชัน'+tipDot('fx')+'</legend><p class="fxHint" id="fxHint">'+fxHint()+'</p>'+[...fxGroups,['อื่น ๆ',fx.filter(t=>!fxGroups.some(g=>g[1].includes(t)))]].map(([head,l])=>{l=l.filter(t=>fx.includes(t));return l.length?'<h4 class="fxHead">'+head+'</h4><div class="fxGrid">'+l.map(t=>{let k=fxTypes[t],n=list.filter(a=>a.t===t).length;return '<button type="button" id="fx-'+t+'" onclick="fxOpen(\''+t+'\')" aria-label="ดูแบบ'+k.name+'ทั้งหมด">'+(n?'<em>'+n+'</em>':'')+'<i>'+svg(k.icon)+'</i><span>'+k.name+'</span><small>'+fxDesigns[t].s.length*fxDesigns[t].f.length+' แบบ</small></button>'}).join('')+'</div>':''}).join('')+'</fieldset>'+
 '<fieldset class="pcard fxList"><legend>'+svg('M5 12.500l4.500 4.500L19 7.500')+'ที่เพิ่มแล้ว <small>'+(list.length?list.length+' รายการ · '+money(list.reduce((s,a)=>s+fxPrice(a),0)):'')+'</small></legend>'+(list.length?'<div class="fxRows">'+list.map((a,i)=>{let h=hostOf(o,a);return '<div class="fxRow'+(h?' sub':'')+'" data-row="'+i+'"><button class="fxPick" onclick="stage.select('+i+')"><i>'+svg(fxTypes[a.t].icon)+'</i><span>'+fxName(a)+'<small>'+money(fxPrice(a))+(h?' · ติดบน'+fxTypes[h.t].name:'')+'</small></span></button><button class="fxDrop" aria-label="เอา'+fxTypes[a.t].name+'ออก" onclick="stage.remove('+i+')">'+svg('M6 6l12 12M18 6 6 18')+'</button></div>'}).join('')+'</div>':'<p class="fxNone">ยังไม่มี เลือกจากด้านบนได้เลย</p>')+'</fieldset>'
 let tabs=[['shape',bed?'แบบเตียง':'ขนาด'],['look','วัสดุและสี'],...(fx.length?[['more','ฟังก์ชัน'+(list.length?' <i>'+list.length+'</i>':'')]]:[])];if(!tabs.some(t=>t[0]===setTab))setTab='shape'
 box.dataset.tab=setTab;box.dataset.fx=setTab==='more'&&fxPick?.t||''
 box.innerHTML=setHead(rooms[o.room]+' · '+o.kind,baked?o.kind:o.name,(edit>=0?'<span class="badge">กำลังแก้ไขแบบในตะกร้า</span>':'')+'<div class="setTabs" role="tablist" style="--n:'+tabs.length+';--at:'+tabs.findIndex(t=>t[0]===setTab)+'">'+tabs.map(([k,n])=>'<button role="tab" id="tab-'+k+'" aria-selected="'+(setTab===k)+'" onclick="openTab(\''+k+'\')">'+svg(setIcon[k])+'<span>'+n+'</span></button>').join('')+'</div>')+'<div class="setBody'+(same?'':' fresh')+'">'+({shape,look:lookTab,more})[setTab]()+
 (fxPick?'':'<div class="summary pcard"><b>สรุปแบบ</b><output id="specLine">'+specTags()+'</output></div>')+'</div>'+
 '<div class="setFoot">'+fixBar()+'<div class="priceBox"><small>'+(baked?'ลากโมเดลเพื่อหมุนดู':'ราคาประเมินต่อชิ้น')+'</small><strong class="price" id="price"'+(baked?' hidden':'')+'>'+money(cost(o))+'</strong></div><button class="cta" onclick="'+'fixGate(()=>'+(roomEdit?'applyPiece()':'add()')+')'+'">'+(roomEdit||edit>=0?svg('M5 12.500l4.500 4.500L19 7.500'):svg(setIcon.cart))+(roomEdit?'ใช้ในห้อง':edit>=0?'บันทึกการแก้ไข':'เพิ่มลงตะกร้า')+'</button>'+(roomEdit?'':'<p class="sub" id="priceSplit">'+splitText()+'</p>')+(shopSide()&&!baked?'<button type="button" class="link costLink" onclick="costFor(o)">ใบต้นทุน (เฉพาะร้าน)</button>':'')+'</div>'
 if(setTab==='look'){sampleCard();partShots();paintCard();panelPicker()}
 if(setTab==='shape'){drawDims();mountUnder()}
 if(fxPick)mountFxList()
 let body=box.querySelector('.setBody');if(body)body.scrollTop=top
 if(focus&&$(focus))$(focus).focus({preventScroll:true})
 if(bed)fillDiffs();track();paint();lineButtons()
}
// going to the colours with a function chosen paints that function
function openTab(k){fxPick=null;let i=stage?.chosen??-1;setTab=k;if(k==='look'&&i>=0){stage.select(-1);if(fxPaintable(o.add[i]))return pickPart('add:'+i)}settings()}
const fxHint=()=>{let a=o.add?.[stage?.chosen??-1];return a&&fxFaces[a.t]?'เลือกหัวข้อ แล้วเลือกแบบที่จะติดบน'+fxTypes[a.t].name+'ที่เลือกอยู่':'แตะหัวข้อเพื่อดูแบบทั้งหมด ยังไม่เพิ่มลงชิ้นงาน'}
const splitText=()=>{let n=(o.add||[]).reduce((s,a)=>s+fxPrice(a),0)-(products[o.id].add||[]).reduce((s,a)=>s+fxPrice(a),0);return n>0?'ตัวชิ้นงาน '+money(cost(o)-n)+' + ฟังก์ชัน '+money(n)+' · ร้านจะยืนยันราคาก่อนผลิต':'ร้านจะยืนยันขนาด วัสดุ และราคาก่อนผลิต'}
function pickHead(i){o.head=i;settings()}
function pickBox(on){
 if(!!o.box===!!on)return;o.box=on
 if(on){if(!(o.add||[]).some(a=>a.t==='drawer'&&hostAt(a)<0)){let keep=o.add||[],w=Math.min(94,Math.floor((o.d-12)/2));o.add=[...keep,bedDrawer(o.id,'r',-.23,w),bedDrawer(o.id,'r',.23,w)]}notify('ใส่ลิ้นชักให้ 2 ช่องแล้ว ลากย้ายได้')}else o.add=cutFx(o.add||[],a=>a.t==='drawer'&&hostAt(a)<0).list
 stage?.select(-1);settings()
}
// props are not for sale: only size and colour
function propSettings(box){
 box.dataset.tab='prop';box.innerHTML=setHead('พล็อพตกแต่ง · '+o.group,o.kind)+'<div class="setBody"><div id="sample" class="sample"></div><fieldset class="pcard"><legend>'+svg(setIcon.look)+'เลือกสี'+tipDot('paint')+'</legend><div id="paintCard"></div></fieldset>'+dimCard(['กว้าง','ลึก','สูง'])+stairCard()+'<p class="propNote">ของประกอบฉากสำหรับแต่งห้อง ไม่ใช่สินค้าของร้าน</p></div><div class="setFoot"><button class="cta" onclick="applyPiece()">'+svg('M5 12.500l4.500 4.500L19 7.500')+'ใช้ในห้อง</button></div>'
 sampleCard();paintCard();drawDims();track();paint()
}
function refreshPrices(){if($('resetAll'))$('resetAll').hidden=!changed();if(isProp(o))return paint()
 if($('price'))$('price').textContent=money(cost(o));if($('priceSplit'))$('priceSplit').textContent=splitText();document.querySelectorAll('[data-mat]').forEach(e=>e.textContent=money(cost(inWood(+e.dataset.mat))));if(isBed(o))fillDiffs();if($('specLine'))$('specLine').innerHTML=specTags();paint()}
function resizeProduct(k,input){
 let ok=input.value!==''&&input.validity.valid
 input.toggleAttribute('aria-invalid',!ok);$('dimIssue').textContent=ok?'':(cadStep(o)<1?'กรอกตัวเลข ':'กรอกตัวเลขเต็ม ')+least(o)+'–500 ซม. ระบบจะใช้ค่าล่าสุดที่ถูกต้อง ('+o[k]+' ซม.)'
 if(ok){o[k]=+input.value;fitZones();drawDims(k);if($('cadNote'))$('cadNote').innerHTML=cadNote();if($('foamNote'))$('foamNote').textContent=foamNote();refreshPrices();track()}
}
// a smaller piece may leave a drawer too wide for its frame
function fitZones(){
 let cm=x=>Math.floor(x*100+.001);if(!(o.add||[]).some(a=>fxTypes[a.t].zone))return
 o.add=o.add.map(a=>{if(!fxTypes[a.t].zone||hostOf(o,a))return a;let z=zoneFor(o,a);if(!z)return a;let b={...a,w:Math.max(8,Math.min(a.w,cm(z.a[1]-z.a[0]))),h:Math.max(5,Math.min(a.h,cm(z.y[1]-z.y[0])))},p=placeOf(o,a),u=faceU(a.f,p),w=b.w/200;u=Math.max(z.a[0]+w,Math.min(z.a[1]-w,u));let y=z.kind==='bed'?z.y[0]:z.kind==='under'?z.y[1]-b.h/100:Math.max(z.y[0],Math.min(z.y[1]-b.h/100,p.y));return share(o,b,new T.Vector3(...faceAt(z.f,u,y,z.at)))})
}
