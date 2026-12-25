// The "วัสดุและสี" tab: choose a part of the piece, then its surface, then a shade from the colour card. A part that has been
// given its own look never changes when another part is painted. There is no free colour: only what is on the card
// (paints.js) or, for laminate and melamine, in the panel book (panels.js).
let paintPart='all',paintAt='classic',paintFam=-1,paintAsk=''
const bakedPiece=()=>!!roomEdit?.preview
const partOrder=['cushion','seat','rest','frame','top','board','door','drawer','handle','leg','head','pad','slat','inner','plinth','metal']
// the parts this piece really has, each with its single pieces when there are several
function partsOf(v){
 let got=new Map(),name=products[v.id].name,put=k=>{let [a,n]=k.split(':');if(!got.has(a))got.set(a,[]);if(n!=null&&!got.get(a).includes(k))got.get(a).push(k)}
 if(!bakedPiece()){
  if(isWindow(v)){put('frame');put('door');if(styleOf(v)!=='Sudare')put('handle')}
  else if(isDecor(v)){if(['Oru','Kake'].includes(styleOf(v))){put('frame');put('metal')}}
  else{let bed=isBed(v);for(let m of meshes[name]){if(bed&&v.box&&m.part==='leg')continue;let k=partKey(v.id,m);if(k)put(k)}
   if(bed)for(let m of meshes.Heads)if(m.part==='head:'+v.head){let k=partKey(v.id,m);if(k)put(k)}}
  ;(v.add||[]).forEach((a,i)=>{if(a.t==='drawer'||a.t==='door'){put(a.t);got.get(a.t).push('add:'+i);if(a.n||a.t==='door')put('handle')}})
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
 return lookFor(o,k)||{surface:-1,color:craftTone(o,k)||{handle:'#b08d57',metal:o.id===15?'#26221f':'#b08d57',inner:'#c7a47c',plinth:'#26221f',pad:o.head===6?'#9aa38c':'#e7dac4'}[k.split(':')[0]],finish:0}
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
 else if(i===0)writeLook({surface:0,color:naturalOf(o,origin()),finish:now.finish||0})
 else if(i>1&&i<4)writeLook({surface:i,color:naturalOf(o,origin()),finish:0})
 else{let old=paintOf(now.color),p=old&&(!metalPart()||old.kind==='solid')?old:i===4&&!metalPart()?paints.filter(q=>q.kind==='stain').reduce((a,b)=>Math.abs(lumOf(b.hex)-lumOf(now.color))<Math.abs(lumOf(a.hex)-lumOf(now.color))?b:a):nearestPaint(now.color,true);paintAt=p.book;paintFam=-1;paintAsk='';writeLook({surface:i,color:p.hex,finish:isPaint(now)?now.finish||0:0})}
 settings();if(paintPart!=='all')stage?.flash(paintPart)
}
function pickPart(k,flash=true){
 if(stage?.chosen>=0)stage.select(-1);paintPart=k;let p=paintOf(paintNow().color);if(p)paintAt=p.book;paintFam=-1;paintAsk='';setTab='look';settings();if(flash&&k!=='all')stage?.flash(k)
}
function pickWood(i){
 o.mat=i;let c=naturalOf(o,origin());if(o.surface===0&&!upholstered(o))o.color=c
 if(o.tint)o.tint=Object.fromEntries(Object.entries(o.tint).map(([k,l])=>[k,l.surface===0&&!isFabric(k)?{...l,color:c}:l]))
 if(o.add?.some(a=>a.c?.surface===0))o.add=o.add.map(a=>a.c?.surface===0?{...a,c:{...a.c,color:c}}:a)
 settings()
}
const eachName=(k,n,list)=>{let [a]=k.split(':');if(a==='seat'||a==='rest')return ['ซ้าย','กลาง','ขวา'][n]||String(n+1);let m=stage?.movers.find(m=>m.key===k)?.label;return m?.match(/\d+/)?.[0]||String(n+1)}
// ---- pictures of a look for buttons and for the sample card: [class,style]
const bright=h=>{let [r,g,b]=rgbOf(h);return r*.3+g*.59+b*.11>150}
function chipOf(l,fabric){
 if(isProp(o))return ['','background-color:'+l.color]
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
 if(l.surface===0&&!fabric){let base=naturalOf(o,origin()).toLowerCase(),c=l.color.toLowerCase(),n=colors.slice(0,6).findIndex(q=>q.toLowerCase()===c);return ['สีธรรมชาติ',woods[o.mat],c===base?'โทนเดิมของแบบ':woodTones[n]||'โทนไม้ธรรมชาติ']}
 if(!fabric&&l.surface>1&&l.surface<4)return [skins[l.surface],'แตะลายที่ชอบด้านล่าง','ยังไม่ได้เลือกลาย']
 return [fabric?'ผ้า':metalPart(k)?'โลหะ':'วัสดุเดิม','','สีเดิมของแบบ']
}
// the sample card on top of the tab. Pointing at a shade shows it here before it is chosen.
function sampleCard(peek){
 let box=$('sample');if(!box)return
 let k=paintPart,l=peek?{...paintNow(),panel:undefined,...peek}:paintNow(),[kind,code,name]=lookWords(l),fabric=fabricPart(),[cls,css]=chipOf(metalPart()&&l.surface<0?{...l,metal:1}:l,fabric),x=ppFor(l)
 if(x)css='background-color:'+x.color+';background-size:1200% auto;background-position:'+x.i%12*100/11+'% '+((Math.floor(x.i/12)*1.5+.55)/(19.5-.4)*100).toFixed(2)+'%'
 let mine=ownLook(),group=k.split(':')[0],part=isProp(o)?o.kind:k.startsWith('add:')?fxTypes[o.add[+k.slice(4)].t].name:partName(o,k)+(k.includes(':')?' '+eachName(k,+k.split(':')[1]):''),keeps=!isProp(o)&&(keepsOwn.test(group)||metalPart()||upholstered(o)&&!fabric)
 let back=isProp(o)?'':k==='all'?fabric&&paintOf(o.color)?'สีเดิม':'':mine?fabric&&k!=='pad'?'ตามผ้าทั้งตัว':keeps?'สีเดิม':'ตามทั้งชิ้น':''
 let shine=isPaint(l)&&!isStain(l)?['soft','','gloss'][l.finish||0]:!fabric&&!isProp(o)&&l.surface>=0?['soft','','gloss'][l.finish||0]:''
 box.className='sample '+shine+(peek?' peek':'')
 box.innerHTML='<div class="face '+cls+'" style="'+css+'"></div><u></u><div class="tag"><div><small>'+esc(part)+' <s>·</s> '+esc(kind)+'</small><b>'+esc(name)+'</b><em>'+esc([code,!isProp(o)&&!fabric&&l.surface>=0?(isPaint(l)?isStain(l)?stainFilm:films[l.finish||0]:l.surface===0?'เคลือบ'+coats[l.finish||0]:''):''].filter(Boolean).join(' · ')||(k==='all'||mine||keeps?'':fabric?'เหมือนผ้าทั้งตัว':'ใช้สีเดียวกับทั้งชิ้น'))+'</em></div>'+(back&&!peek?'<button id="skin-own" onclick="'+(k==='all'?'fabricBack()':'pickSkin(null)')+'">'+svg('M4 12a8 8 0 1 0 3-6.200M4 4v5h5')+back+'</button>':'')+'</div>'
}
const partKind=k=>{let g=partGroup(k);return fabricPart(k)?'fabric':metalPart(k)||g==='plinth'?'metal':'wood'}
const marble=(ppList.find(x=>x.category==='ลายหิน'&&x.pl)||ppList[0]).key
const step3=(n,t,s='')=>'<legend><i>'+n+'</i>'+t+(s?' <small>'+s+'</small>':'')+'</legend>'
// the timber grain and the weave of the 3D models, also used by the buttons
let artOn=false
function swatchArt(){
 if(artOn||!grain)return;artOn=true
 let put=(k,t,w)=>{let c=document.createElement('canvas'),i=t.image,h=Math.round(w*i.height/i.width);c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);document.documentElement.style.setProperty(k,'url('+c.toDataURL('image/webp',.72)+')')}
 put('--grain',grain,Math.min(512,grain.image.width));let f=surfaceMap('fabric');if(f)put('--weave',f.map,256)
}
// every surface shows a piece of itself; far: tiles for a part that is not the chosen one
function skinTiles(k,far){
 let now=paintNow(k),base=naturalOf(o,origin()),list=metalPart(k)||partGroup(k)==='plinth'?[4,1]:skinOrder
 let pic=i=>i===0?['grain','background-color:'+base]:i===1?['brushed','background-color:'+(isSolid(now)?now.color:'#7f9b8c')]:i===4?['sprayed','background-color:'+(isSolid(now)?now.color:'#d8694a')]:chipOf(now.surface===i&&now.panel?now:{surface:i,panel:i===2?marble:ppList[1].key})
 return '<div class="skinPick" style="--n:'+list.length+'" role="radiogroup" aria-label="ผิว">'+list.map(i=>{let [c,s]=pic(i);return '<button id="'+(far?'frame-':'skin-')+i+'" role="radio" aria-checked="'+(now.surface===i)+'" onclick="'+(far?'pickPart(\''+k+'\',false);':'')+'pickSkin('+i+')"><i class="sw '+c+'" style="'+s+'"></i><span>'+skins[i].replace('สีธรรมชาติ','ธรรมชาติ')+'</span></button>'}).join('')+'</div>'
}
function lookTab(){
 swatchArt()
 let parts=partsOf(o),group=paintPart.startsWith('add:')?partGroup(paintPart):paintPart.split(':')[0],solo=paintPart.startsWith('add:')&&o.add?.[+paintPart.slice(4)]
 if(!solo&&!parts.some(p=>p.key===group)||paintPart.startsWith('add:')&&!solo){paintPart=group='all'}
 let here=parts.find(p=>p.key===group),now=paintNow(),fabric=fabricPart(),metal=metalPart(),out='<div id="sample" class="sample"></div>',n=1
 let tick=svg('M5 12.500l4.500 4.500L19 7.500')
 if(parts.length>1||solo){
  // fabric, timber and metal are chosen first, so a sofa shows its timber finishes at a glance
  let kinds=['fabric','wood','metal'].map(q=>[q,parts.filter(p=>partKind(p.key)===q)]).filter(q=>q[1].length),mine=partKind(paintPart),list=(kinds.find(q=>q[0]===mine)||kinds[0])[1]
  let head=q=>q[0]==='fabric'?['ผ้าหุ้ม',paintBook[0].list.length+paintBook[1].list.length+' สี']:q[0]==='wood'?[upholstered(o)?'โครงไม้':'งานไม้','ธรรมชาติ ลามิเนต เมลามีน']:[q[1].length<3?q[1].map(p=>p.label).join(' '):'โลหะและฐาน','สีพ่น สีทา']
  out+='<fieldset class="partBox pcard">'+step3(n++,'เลือกส่วนที่จะลงสี','หรือแตะบนโมเดล')
  let base=naturalOf(o,origin()),strip=q=>q[0]==='wood'&&mine!=='wood'?'<span class="strip">'+[['grain','background-color:'+base],chipOf({surface:2,panel:marble}),chipOf({surface:3,panel:ppList[1].key})].map(([c,s])=>'<i class="sw '+c+'" style="'+s+'"></i>').join('')+'</span>':chip2(q[1][0].key)
  if(kinds.length>1)out+='<div class="kinds" role="radiogroup" aria-label="ชนิดของส่วน">'+kinds.map(q=>{let [a,b]=head(q),k=q[1][0].key;return '<button id="kind-'+q[0]+'" role="radio" aria-checked="'+(q[0]===mine)+'" onclick="pickPart(\''+k+'\')">'+strip(q)+'<span><b>'+a+'</b><small>'+b+'</small></span></button>'}).join('')+'</div>'
  if(list.length>1||solo&&!here)out+='<div class="partPick" role="radiogroup" aria-label="ส่วนที่จะลงสี">'+list.map(p=>'<button id="part-'+p.key+'" role="radio" aria-checked="'+(p.key===group&&!(solo&&!here))+'" onclick="pickPart(\''+p.key+'\')">'+chip2(p.key)+'<span>'+p.label+'</span>'+tick+'</button>').join('')+(solo&&!here?'<button role="radio" aria-checked="true">'+chip2(paintPart)+'<span>'+fxTypes[solo.t].name+'</span>'+tick+'</button>':'')+'</div>'
  if(here?.each.length>1)out+='<div class="eachPick" role="radiogroup" aria-label="เลือกทีละชิ้น"><button role="radio" aria-checked="'+(paintPart===group)+'" onclick="pickPart(\''+group+'\')">'+(group==='door'?'ทุกบาน':'ทั้งหมด')+'</button>'+here.each.filter(k=>!/^(door|drawer|add):/.test(k)||!stage?.movers.length||stage.movers.some(m=>m.key===k)).map((k,n)=>[k,n,eachName(k,n)]).sort((a,b)=>/^\d+$/.test(a[2])?a[2]-b[2]:a[1]-b[1]).map(([k,n,t])=>'<button role="radio" aria-checked="'+(paintPart===k)+'" onclick="pickPart(\''+k+'\')">'+chip2(k)+t+'</button>').join('')+'</div>'
  out+='</fieldset>'
 }
 if(!fabric){
  out+='<fieldset class="pcard">'+step3(n++,'เลือกผิว')+skinTiles(paintPart)
  if(now.surface>=0){let names=isPaint(now)?films:coats
   out+=isStain(now)?'<p class="sub" id="filmNote">สีย้อมไม้มีฟิล์มเดียว คือ'+stainFilm+' โชว์ลายไม้</p>':'<div class="shine" id="filmPick" role="radiogroup" aria-label="ความเงา">'+[1,0,2].map(i=>'<button id="opt-finish-'+i+'" data-film="'+i+'" role="radio" aria-checked="'+((now.finish||0)===i)+'" onclick="paintWith({finish:'+i+'})"><i class="ball f'+i+'" style="--c:'+now.color+'"></i>'+names[i]+'</button>').join('')+'</div>'}
  out+='</fieldset>'
 }
 out+='<fieldset class="pcard" id="shadeCard">'+step3(n++,now.surface===2||now.surface===3?'เลือกลาย':now.surface===0&&!fabric?'เลือกโทนไม้':'เลือกสี')
 if(!fabric&&!metal&&group!=='plinth'&&now.surface===0)out+=toneRow(paintPart)
 else if(!fabric&&(now.surface===2||now.surface===3))out+='<div id="ppPicker"></div>'
 else out+='<div id="paintCard"></div>'
 out+='</fieldset>'
 // the timber of a sofa stays in reach while its fabric is chosen
 let timber=fabric&&(parts.find(p=>p.key==='frame')||parts.find(p=>p.key==='leg'))
 if(timber)out+='<fieldset class="pcard" id="frameSkins">'+step3(n++,timber.key==='frame'&&parts.some(p=>p.key==='leg')||timber.key==='frame'?'ผิวโครงไม้':'ผิว'+timber.label)+skinTiles(timber.key,true)+'</fieldset>'
 out+='<fieldset class="pcard"><legend>'+svg('M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.500')+'เนื้อไม้ของโครง <small>มีผลกับราคา</small></legend><div class="materials" role="radiogroup" aria-label="วัสดุโครง">'+woods.map((v,i)=>'<button id="opt-mat-'+i+'" role="radio" aria-checked="'+(o.mat===i)+'" onclick="pickWood('+i+')"><i class="sw grain" style="background-color:'+(i===0&&!upholstered(o)?products[o.id].color:colors[i]||colors[0])+'"></i><span>'+v+'<small data-mat="'+i+'">'+money(cost({...o,mat:i}))+'</small></span></button>').join('')+'</div></fieldset>'
 return out
}
// natural timber: the tone the piece was designed in and the ones the workshop keeps
const woodTones=['น้ำตาลทอง','น้ำผึ้งอ่อน','ครีมไม้','น้ำตาลแดง','น้ำตาลกลาง','น้ำตาลเข้ม']
function toneRow(k){
 let now=paintNow(k),base=naturalOf(o,origin()).toLowerCase(),list=[[base,'โทนเดิม'],...colors.slice(0,6).map((c,i)=>[c.toLowerCase(),woodTones[i]]).filter(([c])=>c!==base)]
 return '<div class="woodTones"><div class="toneRow" role="radiogroup" aria-label="โทนไม้ธรรมชาติ">'+list.map(([c,n])=>'<button type="button" role="radio" data-peek="0,'+c+'" aria-checked="'+(now.surface===0&&now.color.toLowerCase()===c)+'" onclick="pickTone(\''+c+'\',\''+k+'\')"><i class="grain" style="background-color:'+c+'"></i><span>'+n+'</span></button>').join('')+'</div></div>'
}
function pickTone(c,k){let was=paintPart,now=paintNow(k);paintPart=k;writeLook({surface:0,color:c,finish:isPaint(now)?0:now.finish||0});paintPart=was;settings();if(k!=='all')stage?.flash(k)}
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
 let l=paintNow(),p=paintOf(l.color)&&(ownLook()||isPaint(l))&&paintOf(l.color);sampleCard()
 $('shades')?.querySelectorAll('[data-hex]').forEach(b=>b.setAttribute('aria-pressed',!!p&&b.dataset.hex===l.color))
 document.querySelectorAll('#settings [data-dot]').forEach(i=>{let t=document.createElement('template');t.innerHTML=chip2(i.dataset.dot);let q=t.content.firstChild;i.className=q.className;i.style.cssText=q.style.cssText})
 let f=$('filmPick');if(f)f.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-checked',(l.finish||0)===+b.dataset.film);b.firstChild.style.setProperty('--c',l.color)})
}
