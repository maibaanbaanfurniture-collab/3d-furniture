// The "วัสดุและสี" tab: what the piece is made of (timber.js), then a part of it, then the surface that goes with that material, then
// a shade from the colour card. A part that has been
// given its own look never changes when another part is painted. There is no free colour: only what is on the card
// (paints.js) or, for laminate and melamine, in the panel book (panels.js).
let paintPart='all',paintAt='classic',paintFam=-1,paintAsk=''
const bakedPiece=()=>!!roomEdit?.preview
const partOrder=['cushion','seat','rest','frame','top','board','door','drawer','tray','handle','leg','head','pad','slat','inner','plinth','metal']
// the parts this piece really has, each with its single pieces when there are several
function partsOf(v){
 let got=new Map(),name=products[v.id].name,put=k=>{let [a,n]=k.split(':');if(!got.has(a))got.set(a,[]);if(n!=null&&!got.get(a).includes(k))got.get(a).push(k)}
 if(!bakedPiece()){
  if(isWindow(v)){put('frame');put('door');if(styleOf(v)!=='Sudare')put('handle')}
  else if(isDecor(v)){if(['Oru','Kake'].includes(styleOf(v))){put('frame');put('metal')}}
  else{let bed=isBed(v);for(let m of isCad(v)?cadList(v):meshes[name]||[]){if(bed&&v.box&&m.part==='leg'||v.pc&&isGone(v,leafKeyOf(m.part)))continue;let k=partKey(v.id,m);if(k)put(k)}
   if(bed)for(let m of (v.head>9?headMeshes():meshes.Heads)||[])if(m.part==='head:'+v.head){let k=partKey(v.id,m);if(k)put(k)}}
  ;(v.add||[]).forEach((a,i)=>{if(a.t==='drawer'||a.t==='door'){put(a.t);got.get(a.t).push('add:'+i);if(a.t==='drawer')put('tray');if(!fxAt(a)&&(a.n||a.t==='door'))put('handle')}})
 }
 let list=partOrder.filter(k=>got.has(k)).map(k=>({key:k,label:partName(v,k),each:got.get(k)}))
 return [{key:'all',label:partName(v,'all'),each:[]},...(list.length>1?list:[])]
}
const partGroup=k=>k.startsWith('add:')?o.add?.[+k.slice(4)]?.t||'':k.split(':')[0]
const fabricPart=(k=paintPart)=>k==='all'?upholstered(o):isFabric(k)
const metalPart=(k=paintPart)=>k.startsWith('add:')?fxMetal(o.add[+k.slice(4)]):/^(handle|metal)/.test(k)
const ownLook=(k=paintPart)=>k==='all'?o:k.startsWith('add:')?o.add?.[+k.slice(4)]?.c:o.tint?.[k]
// how the part looks now, also when it only follows something else
function paintNow(k=paintPart){
 if(k==='all')return o
 if(k.startsWith('add:')){let a=o.add?.[+k.slice(4)];return a?a.c||(fxMetal(a)?{surface:-1,color:'#b08d57',finish:0}:fxLook(o,a)):o}
 return lookFor(o,k)||{surface:-1,color:craftTone(o,k)||{handle:'#b08d57',metal:o.id===15?'#26221f':'#b08d57',inner:'#c7a47c',tray:'#c7a47c',plinth:'#26221f',pad:o.head===6?'#9aa38c':'#e7dac4'}[k.split(':')[0]],finish:0}
}
const bare=l=>{let q={surface:l.surface,color:l.color,finish:l.finish||0};if(l.panel)q.panel=l.panel;return q}
function writeLook(look){
 let k=paintPart
 if(k==='all'){
  Object.assign(o,look);if(!look.panel)delete o.panel
  // the whole piece at once: parts that follow it lose their own colour, handles and the like keep theirs
  let t={};for(let p in o.tint||{})if(upholstered(o)?!isFabric(p):keepsOwn.test(p.split(':')[0]))t[p]=o.tint[p]
  if(Object.keys(t).length)o.tint=t;else delete o.tint
  if(!upholstered(o)&&o.add?.some(a=>a.c&&!fxMetal(a)))o.add=o.add.map(a=>{if(!a.c||fxMetal(a))return a;let {c,...b}=a;return b})
 }else if(k.startsWith('add:')){let i=+k.slice(4);o.add=o.add.map((a,j)=>{if(j!==i)return a;let {c,...b}=a;return look?{...b,c:look}:b})}
 else{let t={...o.tint};delete t[k];if(!k.includes(':')){for(let p in t)if(p.startsWith(k+':'))delete t[p];if((k==='door'||k==='drawer')&&o.add?.some(a=>a.t===k&&a.c))o.add=o.add.map(a=>{if(a.t!==k||!a.c)return a;let {c,...b}=a;return b})}
  if(look)t[k]=look;if(Object.keys(t).length)o.tint=t;else delete o.tint}
}
// change only what is given; quiet keeps the lists where they are scrolled to
function paintWith(part,quiet){let now=paintNow(),q=bare({...now,surface:now.surface<0?metalPart()?1:4:now.surface,...part});writeLook(q);if(quiet){refreshPrices();markLook();track()}else settings()}
function pickSkin(i){
 let now=paintNow()
 if(i===null)writeLook(null)
 else if(i===0)writeLook({surface:0,color:woodHex(o.mat),finish:now.surface===0||isPaint(now)?now.finish||0:0})
 else if(i===5)writeLook(rawLook(o))
 // a pattern is there at once, so what is seen can always be ordered
 else if(i>1&&i<4){let x=ppFor({surface:i,panel:now.panel})||ppKeys.get(firstPanel);writeLook({surface:i,color:x.color,panel:x.key,finish:0});ppReady().then(()=>stage?.refresh())}
 else{let old=paintOf(now.color),p=old&&(!metalPart()||old.kind==='solid')?old:nearestPaint(now.color,true);paintAt=p.book;paintFam=-1;paintAsk='';writeLook({surface:i,color:p.hex,finish:isPaint(now)?now.finish||0:0})}
 settings();if(paintPart!=='all')stage?.flash(paintPart)
}
// the box of a drawer can only be seen while it is open
let trayOut=false
function pullTrays(k){let on=/^tray/.test(k),n=k.split(':')[1];if(!stage||!on&&!trayOut)return;for(let m of stage.movers)if(m.type==='drawer')stage.flip(m.key,on&&(n==null||m.key==='drawer:'+n)?1:0);trayOut=on}
function pickPart(k,flash=true){
 if(stage?.chosen>=0)stage.select(-1);paintPart=k;let p=paintOf(paintNow().color);if(p)paintAt=p.book;paintFam=-1;paintAsk='';setTab='look';settings();pullTrays(k);if(flash&&k!=='all')stage?.flash(k)
}
const firstPanel='PL4056BW'
// Another material: first of all it is shown as it is, without colour. A part that was painted stays painted as long as it is timber,
// and one that was covered stays covered as long as it is a board
function pickWood(i){
 let board=i===4,soft=upholstered(o),stays=l=>l.surface>=0&&(board?l.surface===2||l.surface===3:isPaint(l)),mine=k=>!isFabric(k)&&!/^(handle|metal|pad)/.test(k);o.mat=i
 let raw=rawLook(o,o.finish||0);if(!soft){Object.assign(o,raw);delete o.panel}
 let t={};for(let k in o.tint||{})if(!mine(k)||stays(o.tint[k]))t[k]=o.tint[k]
 // oak is what every design starts from; asked for by name, the timber of a sofa shows it too
 if(soft&&i===0)for(let p of partsOf(o))if(p.key!=='all'&&mine(p.key)&&!t[p.key])t[p.key]=raw
 if(Object.keys(t).length)o.tint=t;else delete o.tint
 if(o.add?.some(a=>a.c&&!fxMetal(a)&&!stays(a.c)))o.add=o.add.map(a=>{if(!a.c||fxMetal(a)||stays(a.c))return a;let {c,...b}=a;return b})
 if(!soft&&!metalPart()&&!fabricPart())paintPart='all'
 settings();if(renderer&&!woodPic(i).ok)woodPic(i).ready.then(()=>{shotFor='';stage?.refresh();if($('settings'))partShots()})
}
const eachName=(k,n,list)=>{let [a]=k.split(':');if(a==='seat'||a==='rest'){let all=partsOf(o).find(p=>p.key===a)?.each.length;return (all===2?['ซ้าย','ขวา']:all===3?['ซ้าย','กลาง','ขวา']:[])[n]||String(n+1)};let m=stage?.movers.find(m=>m.key===k.replace('tray:','drawer:'))?.label;return m?.match(/\d+/)?.[0]||String(n+1)}
// ---- pictures of a look for buttons and for the sample card: [class,style]
const bright=h=>{let [r,g,b]=rgbOf(h);return r*.3+g*.59+b*.11>150}
function chipOf(l,fabric){
 if(isProp(o))return ['','background-color:'+l.color]
 let w=fabric?undefined:realWood(l);if(w!=null)return ['timber',woodCss(w)]
 let x=ppFor(l);if(x)return ['ppImg','background-color:'+x.color+';background-position:'+x.i%12*100/11+'% '+Math.floor(x.i/12)*100/12+'%']
 return [fabric&&!isPaint(l)||fabric?'weave':l.surface===0||l.surface<0&&!l.metal||isStain(l)?'grain':'','background-color:'+l.color]
}
const chip2=(k,l=paintNow(k))=>{let [c,s]=chipOf(metalPart(k)&&l.surface<0?{...l,metal:1}:l,fabricPart(k));return '<i class="sw '+c+'" style="'+s+'" data-dot="'+k+'"></i>'}
// what the chosen part looks like now, in words
function lookWords(l=paintNow(),k=paintPart){
 let x=ppFor(l),p=paintOf(l.color),fabric=fabricPart(k)
 if(isProp(o))return p?['สี','รหัส '+p.code,p.name]:['สี','','สีเดิมของแบบ']
 if(x)return [skins[l.surface],l.surface===2?x.pl.split(' (')[0]:x.code,x.name]
 if(p&&(isPaint(l)||fabric))return [fabric?'สีผ้า':isStain(l)?'สีย้อมไม้':skins[l.surface],'รหัส '+p.code,p.name]
 if(l.surface===5)return [woods[4],'เนื้อแผ่นสีเขียว','ไม่ปิดผิว']
 if(l.surface===0&&!fabric){let w=realWood(l);return [w!=null?'สีธรรมชาติ':'ย้อมสี',w!=null?'เนื้อไม้จริง':'สีเดิมของแบบ',woods[w??o.mat]]}
 if(!fabric&&l.surface>1&&l.surface<4)return [skins[l.surface],'แตะลายที่ชอบด้านล่าง','ยังไม่ได้เลือกลาย']
 return [fabric?'ผ้า':metalPart(k)?'โลหะ':'วัสดุเดิม','','สีเดิมของแบบ']
}
// the sample card on top of the tab. Pointing at a shade shows it here before it is chosen.
function sampleCard(peek){
 let box=$('sample');if(!box)return
 let k=paintPart,l=peek?{...paintNow(),panel:undefined,...peek}:paintNow(),[kind,code,name]=lookWords(l),fabric=fabricPart(),[cls,css]=chipOf(metalPart()&&l.surface<0?{...l,metal:1}:l,fabric),x=ppFor(l)
 let real=fabric?undefined:realWood(l);if(real!=null)css=woodFace(real)
 if(x)css='background-color:'+x.color+';background-size:1200% auto;background-position:'+x.i%12*100/11+'% '+((Math.floor(x.i/12)*1.5+.55)/(19.5-.4)*100).toFixed(2)+'%'
 let mine=ownLook(),group=k.split(':')[0],part=isProp(o)?o.kind:k.startsWith('add:')?fxTypes[o.add[+k.slice(4)].t].name:partName(o,k)+(k.includes(':')?' '+eachName(k,+k.split(':')[1]):''),keeps=!isProp(o)&&(keepsOwn.test(group)||metalPart()||upholstered(o)&&!fabric)
 let back=isProp(o)?'':k==='all'?fabric&&paintOf(o.color)?'สีเดิม':'':mine?fabric&&k!=='pad'?'ตามผ้าทั้งตัว':keeps?'สีเดิม':'ตามทั้งชิ้น':''
 let shine=isPaint(l)&&!isStain(l)?['soft','','gloss'][l.finish||0]:!fabric&&!isProp(o)&&l.surface>=0?['soft','','gloss'][l.finish||0]:''
 box.className='sample '+shine+(peek?' peek':'')
 box.innerHTML='<div class="face '+cls+'" style="'+css+'"></div><u></u><div class="tag"><div><small>'+esc(part)+' <s>·</s> '+esc(kind)+'</small><b>'+esc(name)+'</b><em>'+esc([code,!isProp(o)&&!fabric&&l.surface>=0?(isPaint(l)?isStain(l)?stainFilm:films[l.finish||0]:l.surface===0||l.surface===2||l.surface===3?'เคลือบ'+coats[l.finish||0]:''):''].filter(Boolean).join(' · ')||(k==='all'||mine||keeps?'':fabric?'เหมือนผ้าทั้งตัว':'ใช้สีเดียวกับทั้งชิ้น'))+'</em></div>'+(back&&!peek?'<button id="skin-own" onclick="'+(k==='all'?'fabricBack()':'pickSkin(null)')+'">'+svg('M4 12a8 8 0 1 0 3-6.200M4 4v5h5')+back+'</button>':'')+'</div>'
}
// ---- pictures for the part buttons: the piece in pale clay, one part in its real colour with an orange line around it, also
// where something stands in front. They are drawn together a moment after the last change and kept until the next one.
const shotKept=new Map();let shotWait=0,shotFor='',clay
function partShots(){
 let need=[...document.querySelectorAll('#settings [data-shot]')];if(!need.length)return
 if(!renderer){need.forEach(i=>i.closest('.partPick').classList.add('noView'));return}
 for(let i of need){let k=i.dataset.shot,c=shotKept.get(o.id+k);if(c&&c.parentNode!==i)i.replaceChildren(c)}
 clearTimeout(shotWait);shotWait=setTimeout(drawShots,need.every(i=>i.firstChild)?160:0)
}
function drawShots(){
 let need=[...document.querySelectorAll('#settings [data-shot]')],sig=JSON.stringify([o.id,o.w,o.d,o.h,o.surface,o.color,o.panel,o.finish,o.tint,o.add,o.opt,o.sl,o.mk,o.sg,o.lf,o.sw,o.pc,o.cp,o.fr,o.cad,o.head,o.box,o.mat,o.foam]);if(!need.length)return
 if(sig===shotFor&&need.every(i=>i.firstChild))return;shotFor=sig
 if(shotKept.size>60)for(let k of shotKept.keys())if(!k.startsWith(o.id+''))shotKept.delete(k)
 clay??=new T.MeshStandardMaterial({color:'#d3d8dd',roughness:.95,side:T.DoubleSide})
 let W=264,H=204,scene=new T.Scene(),g=calmGlow(furniture(showcase(o),true)),key=lights(scene,false),list=[];key.castShadow=false;key.position.set(-2.7,9,3.6);setExamples(g,o,false);scene.add(g);g.updateMatrixWorld(true)
 g.traverse(m=>{if(!m.isMesh)return;if(m.userData.beam||m.material.uniforms?.live)m.visible=false;let on=true;for(let q=m;q;q=q.parent)on&&=q.visible;if(on){let f=m;while(f&&f.userData.fx==null)f=f.parent;list.push([m,m.material,m.userData.look,f?f.userData.fx:-1])}})
 let box=new T.Box3();for(let [m] of list)box.expandByObject(m);let mid=box.getCenter(new T.Vector3()),a=isDecor(o)?.4:.56,p=isDecor(o)?.2:.32,cam=new T.OrthographicCamera(-1,1,1,-1,.01,70)
 cam.position.set(Math.sin(a)*Math.cos(p)*18,Math.sin(p)*18,Math.cos(a)*Math.cos(p)*18).add(mid);cam.lookAt(mid);cam.updateMatrixWorld()
 let x=0,y=0,v=new T.Vector3();for(let i=0;i<8;i++){v.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).applyMatrix4(cam.matrixWorldInverse);x=Math.max(x,Math.abs(v.x));y=Math.max(y,Math.abs(v.y))}
 let s=Math.max(y*1.07,x*1.06*H/W);Object.assign(cam,{left:-s*W/H,right:s*W/H,top:s,bottom:-s});cam.updateProjectionMatrix()
 let mine=(k,l,i)=>{if(k==='all')return !upholstered(o)||!!l&&isFabric(l);if(k.startsWith('add:'))return i===+k.slice(4);return l===k||!!l?.startsWith(k+':')||(k==='door'||k==='drawer')&&i>=0&&o.add?.[i]?.t===k&&l!=='handle'}
 let shot=document.createElement('canvas'),line=document.createElement('canvas');line.width=W;line.height=H;let lx=line.getContext('2d')
 for(let i of need){
  let k=i.dataset.shot,c=document.createElement('canvas'),pulled=/^tray/.test(k);for(let m of g.userData.movers||[])if(m.type==='drawer')m.set(pulled?.62:0);g.updateMatrixWorld(true);c.width=W;c.height=H;let q=c.getContext('2d'),whole=k==='all'&&!upholstered(o)
  for(let [m,own,l,n] of list){m.visible=true;m.material=mine(k,l,n)?own:clay}
  render3(shot,scene,cam,W,H);q.drawImage(shot,0,0)
  if(!whole){
   for(let [m,own,l,n] of list)m.visible=mine(k,l,n);render3(shot,scene,cam,W,H)
   // what is hidden shows faintly through, then the outline
   q.globalAlpha=.42;q.drawImage(shot,0,0);q.globalAlpha=1
   lx.globalCompositeOperation='source-over';lx.clearRect(0,0,W,H);for(let j=0;j<12;j++)lx.drawImage(shot,Math.cos(j*.5236)*2.6,Math.sin(j*.5236)*2.6)
   lx.globalCompositeOperation='source-in';lx.fillStyle='#ff6a2b';lx.fillRect(0,0,W,H);lx.globalCompositeOperation='destination-out';lx.drawImage(shot,0,0);q.drawImage(line,0,0)
  }
  shotKept.set(o.id+k,c);i.replaceChildren(c)
 }
 key.shadow.dispose();stage?.refresh()
}
// the colour a part wears now, in a word or two
const partSub=k=>{let [kind,,name]=lookWords(paintNow(k),k);return /^(สีเดิมของแบบ|ยังไม่ได้เลือกลาย)$/.test(name)?kind==='วัสดุเดิม'?'สีเดิม':kind:name}
const marble=(ppList.find(x=>x.category==='ลายหิน'&&x.pl)||ppList[0]).key
const step3=(n,t,s='')=>'<legend><i>'+n+'</i>'+t+(s?' <small>'+s+'</small>':'')+'</legend>'
// the timber grain and the weave of the 3D models, also used by the buttons
let artOn=false
function swatchArt(){
 if(artOn||!renderer)return;artOn=true
 let put=(k,t,w)=>{let c=document.createElement('canvas'),i=t.image||t,h=k==='--grain'?w/2:w,q=t===grain?1:k==='--grain'?.42:.34;c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,i.width*q,i.width*q*h/w,0,0,w,h);document.documentElement.style.setProperty(k,'url('+c.toDataURL('image/webp',.72)+')')}
 let shot=(k,n,w)=>{let i=new Image();i.src=txPath+n+'.webp'+modelsV;i.decode().then(()=>put(k,i,w)).catch(()=>{})} // the 3D ones may be packed for the graphics card
 if(!tx.wood)put('--grain',grainTex(),512);if(tx.wood){shot('--grain','wood',512);shot('--weave','cloth',256)}else{let f=surfaceMap('fabric');if(f)put('--weave',f.map,256)}
}
// every surface shows a piece of itself; far: tiles for a part that is not the chosen one. Only what goes with the material is there
function skinTiles(k,far){
 let now=paintNow(k),list=skinsFor(o,{metal:metalPart(k),plinth:partGroup(k)==='plinth'});if(now.surface>=0&&!list.includes(now.surface)&&!metalPart(k))list=[...list,now.surface] // saved before materials came first
 let pic=i=>i===0?['timber',woodCss(o.mat)]:i===5?['timber',woodCss(4)]:i===1?['sprayed','background-color:'+(isSolid(now)?now.color:'#d8694a')]:i===4?['brushed','background-color:'+(isSolid(now)?now.color:'#7f9b8c')]:chipOf(now.surface===i&&now.panel?now:{surface:i,panel:i===2?marble:firstPanel})
 return '<div class="skinPick" style="--n:'+list.length+'" role="radiogroup" aria-label="ผิว">'+list.map(i=>{let [c,s]=pic(i);return '<button id="'+(far?'frame-':'skin-')+i+'" role="radio" aria-checked="'+(now.surface===i)+'" onclick="'+(far?'pickPart(\''+k+'\',false);':'')+'pickSkin('+i+')"><i class="sw '+c+'" style="'+s+'"></i><span>'+skins[i]+'</span></button>'}).join('')+'</div>'
}
// step one: the material, each with its own surface and what the piece costs in it
function woodCard(){
 let list=o.mat===3?[...woodOrder,3]:woodOrder,board=isBoard(o),soft=upholstered(o)
 return '<fieldset class="pcard" id="woodCard">'+step3(1,soft?'เลือกวัสดุโครง':'เลือกวัสดุ','ราคาเปลี่ยนตามวัสดุ')+'<div class="timberPick" role="radiogroup" aria-label="วัสดุ">'+list.map(i=>'<button id="opt-mat-'+i+'" role="radio" aria-checked="'+((o.mat||0)===i)+'" onclick="pickWood('+i+')" title="'+woodWords[i]+'"><i class="'+(i===3?'grain':'timber')+'" style="'+(i===3?'background-color:'+colors[3]:woodCss(i))+'"></i><u>'+svg('M5 12.500l4.500 4.500L19 7.500')+'</u><b>'+woods[i]+'</b><small data-mat="'+i+'">'+money(cost(inWood(i)))+'</small></button>').join('')+'</div><p class="woodNote">'+(board?'<b>ไม้ HMR</b> เลือกได้ ลามิเนต เมลามีน หรือไม่ปิดผิว ซึ่งเห็นเนื้อแผ่นสีเขียวและราคาถูกลง':'<b>'+woods[o.mat||0]+'</b> เลือกได้ สีธรรมชาติเคลือบใส ทาสี หรือพ่นสี ตามสีที่ร้านมี')+'</p></fieldset>'
}
// the price of the piece as it would be shown right after the material is chosen
function inWood(i){if(i===(o.mat||0))return o;let q={...o,mat:i};if(!upholstered(o))Object.assign(q,rawLook(q,o.finish||0),{panel:undefined});return q}
function lookTab(){
 swatchArt()
 let parts=partsOf(o),group=paintPart.startsWith('add:')?partGroup(paintPart):paintPart.split(':')[0],solo=paintPart.startsWith('add:')&&o.add?.[+paintPart.slice(4)]
 if(!solo&&!parts.some(p=>p.key===group)||paintPart.startsWith('add:')&&!solo){paintPart=group='all'}
 let here=parts.find(p=>p.key===group),now=paintNow(),fabric=fabricPart(),metal=metalPart(),out='<div id="sample" class="sample"></div>'+woodCard(),n=2
 let tick=svg('M5 12.500l4.500 4.500L19 7.500')
 if(parts.length>1||solo){
  // every part is a picture of this very piece with that part lit up, and the colour it wears now underneath
  let tile=(id,k,label,on)=>'<button'+(id?' id="part-'+id+'"':'')+' role="radio" aria-checked="'+on+'"'+(id?' onclick="pickPart(\''+id+'\')"':'')+'><i class="pview" data-shot="'+k+'"></i><u>'+tick+'</u><b>'+label+'</b><small>'+chip2(k)+'<span data-sub="'+k+'">'+esc(partSub(k))+'</span></small></button>'
  out+='<fieldset class="partBox pcard">'+step3(n++,'เลือกส่วนที่จะลงสี','หรือแตะบนโมเดล')
  out+='<div class="partPick" role="radiogroup" aria-label="ส่วนที่จะลงสี">'+parts.map(p=>tile(p.key,p.key,p.label,p.key===group&&!(solo&&!here))).join('')+(solo&&!here?tile('',paintPart,fxTypes[solo.t].name,true):'')+'</div>'
  if(here?.each.length>1){let many=group==='door'?'ทุกบาน':'ทั้งหมด'
   out+='<div class="eachPick" role="radiogroup" aria-label="เลือกทีละชิ้น"><small>'+(group==='door'?'เลือกทีละบาน':'เลือกทีละชิ้น')+'</small><button role="radio" aria-checked="'+(paintPart===group)+'" onclick="pickPart(\''+group+'\')">'+many+'</button>'+here.each.filter(k=>!/^(door|drawer|tray|add):/.test(k)||!stage?.movers.length||stage.movers.some(m=>m.key===k.replace('tray:','drawer:'))).map((k,n)=>[k,n,eachName(k,n)]).sort((a,b)=>/^\d+$/.test(a[2])?a[2]-b[2]:a[1]-b[1]).map(([k,n,t])=>'<button role="radio" aria-checked="'+(paintPart===k)+'" onclick="pickPart(\''+k+'\')">'+chip2(k)+t+'</button>').join('')+'</div>'}
  out+='</fieldset>'
 }
 if(!fabric){
  out+='<fieldset class="pcard">'+step3(n++,'เลือกผิว')+skinTiles(paintPart)
  if(now.surface>=0&&now.surface!==5){let names=isPaint(now)?films:coats.map((c,i)=>i?'เคลือบ'+c:c)
   out+=isStain(now)?'<p class="sub" id="filmNote">สีย้อมไม้มีฟิล์มเดียว คือ'+stainFilm+' โชว์ลายไม้</p>':'<div class="shine" id="filmPick" role="radiogroup" aria-label="ความเงา">'+(isPaint(now)?[1,0,2]:[2,1,0]).map(i=>'<button id="opt-finish-'+i+'" data-film="'+i+'" role="radio" aria-checked="'+((now.finish||0)===i)+'" onclick="paintWith({finish:'+i+'})"><i class="ball f'+i+'" style="--c:'+now.color+'"></i>'+names[i]+'</button>').join('')+'</div>'}
  out+='</fieldset>'
 }
 // natural timber and the bare board have no colour to choose
 if(fabric||metal||now.surface!==0&&now.surface!==5&&(now.surface>=0||!isBoard(o)))out+='<fieldset class="pcard" id="shadeCard">'+step3(n++,!fabric&&(now.surface===2||now.surface===3)?'เลือกลาย':'เลือกสี',!fabric&&(now.surface===2||now.surface===3)?'เฉพาะลายที่ร้านมี':'เฉพาะสีที่ร้านมี')+(!fabric&&(now.surface===2||now.surface===3)?'<div id="ppPicker"></div>':'<div id="paintCard"></div>')+'</fieldset>'
 // the timber of a sofa stays in reach while its fabric is chosen
 let timber=fabric&&(parts.find(p=>p.key==='frame')||parts.find(p=>p.key==='leg'))
 if(timber)out+='<fieldset class="pcard" id="frameSkins">'+step3(n++,timber.key==='frame'&&parts.some(p=>p.key==='leg')||timber.key==='frame'?'ผิวโครงไม้':'ผิว'+timber.label)+skinTiles(timber.key,true)+'</fieldset>'
 return out
}
function fabricBack(){o.color=origin().color;settings()}
// the colour card, category by category as printed. Long lists open in two steps instead of scrolling inside the panel.
let shadesOpen=false
const famDots=['#f6efdc','#f3a81c','#d2312b','#a884bd','#2f78ae','#3f8a4c','#7c4a28','#6d706e']
function paintCard(){
 let box=$('paintCard');if(!box)return
 let solid=fabricPart()||metalPart()||isProp(o),books=paintBook.filter(b=>!solid||b.kind==='solid');if(!books.some(b=>b.key===paintAt))paintAt=books[0].key
 box.innerHTML='<div class="shadeTop"><div class="books" role="tablist" aria-label="หมวดสี" style="--n:'+books.length+'">'+books.map(b=>'<button role="tab" id="book-'+b.key+'" data-book="'+b.key+'">'+b.name.replace(' Colours','')+'<small>'+b.list.length+'</small></button>').join('')+'</div><button class="ask" id="askShade" aria-label="ค้นหาสี" aria-expanded="'+!!paintAsk+'">'+svg('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20')+'</button></div>'+
 '<input type="search" id="shadeAsk" autocomplete="off" placeholder="ค้นรหัสหรือชื่อ เช่น 112, Teak, เขียว" aria-label="ค้นหาสี" value="'+esc(paintAsk)+'"'+(paintAsk?'':' hidden')+'><div class="fams" id="shadeFams" role="radiogroup" aria-label="กลุ่มสี"></div><p class="bookLine" id="bookLine"></p><div class="shades" id="shades"></div><button class="moreShades" id="moreShades" hidden></button><small class="ppHint">Nippon Paint Wood &amp; Metal · สีบนจอใกล้เคียงแคตตาล็อก โปรดเทียบตัวอย่างจริงก่อนผลิต · ★ เฉดสีพิเศษ</small>'
 let grid=$('shades'),norm=s=>s.toLowerCase().replace(/[\s._-]/g,'')
 function show(){
  let q=norm(paintAsk),book=paintBook.find(b=>b.key===paintAt),stain=book.kind==='stain',list=q?books.flatMap(b=>b.list).filter(p=>norm(p.name).includes(q)||norm(p.code).includes(q)||families[p.family].split('–').some(f=>f.includes(q)||q.includes(f))):book.list.filter(p=>paintFam<0||p.family===paintFam)
  box.querySelectorAll('[data-book]').forEach(b=>b.setAttribute('aria-selected',!q&&b.dataset.book===paintAt));$('bookLine').innerHTML=q?'พบ <b>'+list.length+' สี</b> จากทุกหมวด':'<b>'+(paintFam<0?stain?'สีย้อมไม้ โชว์ลายไม้':'ทุกสี':families[paintFam])+'</b> '+list.length+' สี'
  let has=new Set(book.list.map(p=>p.family));$('shadeFams').hidden=!!q||stain;$('shadeFams').innerHTML=[[-1,'ทุกสี'],...families.map((f,i)=>[i,f]).filter(([i])=>has.has(i))].map(([i,f])=>'<button role="radio" data-fam="'+i+'" aria-checked="'+(paintFam===i)+'" aria-label="'+f+'" title="'+f+'"><i'+(i<0?' class="every"':' style="background:'+famDots[i]+'"')+'></i></button>').join('')
  let l=paintNow(),at=list.findIndex(p=>p.hex===l.color),cap=30,rest=shadesOpen||at>=cap||list.length<=cap+5?0:list.length-cap
  grid.innerHTML=(rest?list.slice(0,cap):list).map(p=>'<button type="button" data-hex="'+p.hex+'" class="'+(p.kind==='stain'?'grain ':'')+(bright(p.hex)?'':'dark')+'" style="background-color:'+p.hex+'" title="'+p.name+' '+p.code+'" aria-label="'+p.name+' รหัส '+p.code+(p.pre?' เฉดสีพิเศษ':'')+'"><span>'+p.code+'</span>'+(p.pre?'<s>★</s>':'')+'</button>').join('')||'<small class="none">ไม่พบสีที่ตรงกัน ลองใช้รหัสหรือชื่อภาษาอังกฤษ</small>'
  let more=$('moreShades');more.hidden=!rest;more.textContent='ดูอีก '+rest+' สี';markLook()
 }
 $('moreShades').onclick=()=>{shadesOpen=true;show()}
 $('askShade').onclick=()=>{let e=$('shadeAsk'),on=e.hidden;e.hidden=!on;$('askShade').setAttribute('aria-expanded',on);if(on)e.focus();else if(paintAsk){paintAsk=e.value='';show()}}
 box.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>{paintAt=b.dataset.book;paintFam=-1;paintAsk='';shadesOpen=false;$('shadeAsk').value='';show()})
 $('shadeFams').onclick=e=>{let b=e.target.closest('[data-fam]');if(b){paintFam=+b.dataset.fam;show()}}
 $('shadeAsk').oninput=e=>{paintAsk=e.target.value.trim();show()}
 grid.onclick=e=>{let b=e.target.closest('[data-hex]');if(!b)return;let now=paintNow(),p=paintOf(b.dataset.hex);if(isProp(o)||fabricPart()&&ownLook()&&paintOf(now.color))return paintWith({color:p.hex},true);if(fabricPart())return paintWith({surface:0,color:p.hex})
  if(ownLook()&&isPaint(now))return paintWith({color:p.hex},isStain(now)===(p.kind==='stain'));paintWith({surface:metalPart()?1:4,color:p.hex,panel:undefined})}
 grid.onpointerover=e=>{let b=e.target.closest('[data-hex]');if(b&&e.pointerType==='mouse'){let l=paintNow();if(b.getAttribute('aria-pressed')==='true')sampleCard();else sampleCard({color:b.dataset.hex,...(fabricPart()||isProp(o)||isPaint(l)?{}:{surface:metalPart()?1:4})})}}
 grid.onpointerleave=()=>sampleCard()
 show()
}
// colours shown in the panel follow the piece without drawing the panel again
function markLook(){
 let l=paintNow(),p=paintOf(l.color)&&(ownLook()||isPaint(l))&&paintOf(l.color);sampleCard();partShots()
 $('shades')?.querySelectorAll('[data-hex]').forEach(b=>b.setAttribute('aria-pressed',!!p&&b.dataset.hex===l.color))
 document.querySelectorAll('#settings [data-dot]').forEach(i=>{let t=document.createElement('template');t.innerHTML=chip2(i.dataset.dot);let q=t.content.firstChild;i.className=q.className;i.style.cssText=q.style.cssText})
 document.querySelectorAll('#settings [data-sub]').forEach(i=>i.textContent=partSub(i.dataset.sub))
 let f=$('filmPick');if(f)f.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-checked',(l.finish||0)===+b.dataset.film);b.firstChild.style.setProperty('--c',l.color)})
}
