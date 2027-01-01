// The furniture catalogue: rooms and the one wood colour on top, products below. A colour chosen here is put on every model of the page,
// the prices follow, and a design that is opened starts in that colour. Only colours of the shop's card (paints.js) are offered.
const market={ask:'',manner:'',bands:new Set(),low:'',high:'',sort:'best',tone:'',liked:false,own:new Map(),tonesOpen:false,fam:0,y:0,n:24}
const shopTones=['900','148','175','180','157','914','T103','T105','T104','T108','T102','T111','124','151','104','111','117','101','139','1127'].map(c=>paints.find(p=>p.code===c)).filter(Boolean)
const priceBands=[[0,2000,'ต่ำกว่า ฿2,000'],[2000,5000,'฿2,000 – 5,000'],[5000,10000,'฿5,000 – 10,000'],[10000,20000,'฿10,000 – 20,000'],[20000,1e9,'มากกว่า ฿20,000']]
const shopSorts=[['best','แนะนำ'],['new','แบบใหม่ก่อน'],['low','ราคาน้อยไปมาก'],['high','ราคามากไปน้อย'],['small','ขนาดเล็กไปใหญ่'],['name','ชื่อ A–Z']]
// the collections of range2.js: a manner that runs through every room
const manners=[['Hinoka','ไม้อ่อน เส้นเรียบ'],['Miyabi','หรูขรึม ขอบทอง'],['Sazanami','โค้งคลื่น ลอนไม้'],['Kohaku','ย้อนยุค ขาเรียว'],['Yamabuki','อาร์ตเดโค'],['Satoyama','บ้านสวน คลาสสิก'],['Tetsu','ไม้คู่เหล็ก ลอฟต์'],['Umikaze','หวาย ริมทะเล'],['Komorebi','ทรงกลม สีสดใส'],['Kurogane','ไม้เข้ม หนักแน่น'],['Hanagasumi','วินเทจ อ่อนหวาน'],['Tsuchi','ดิน หิน ธรรมชาติ'],['Kazahana','เส้นบาง โปร่งเบา'],['Mangetsu','วงกลม ครึ่งวงกลม'],['Akatsuki','งานไม้ดั้งเดิม'],['Shizuku','โค้งนุ่ม หยดน้ำ'],['Asagiri','หมอกเช้า โค้งมน'],['Hoshizora','ท้องฟ้ายามค่ำ หรูนิ่ง'],['Kawara','ลายอิฐ ทรงหนัก'],['Tsubaki','กลีบดอก อ่อนช้อย'],['Matsukaze','ป่าสน เรียบอบอุ่น'],['Yukimi','ขาวหิมะ สะอาดตา'],['Ajisai','ลวดลาย สีสวนดอกไม้'],['Irori','ไม้เข้ม เส้นเหล็ก'],['Suzukaze','ลมเย็น หวายสาน'],['Takibi','สีไฟ งานกลึงมือ']]
const mannerOf=v=>v.id>=newFrom&&!v.prop?v.name.split(' ')[0]:'',mannerSay=new Map(manners),wordsOf=v=>(v.name+' '+v.kind+' '+(mannerSay.get(mannerOf(v))||'')).toLowerCase()
// the first range and the large one side by side: one of the first, then two of the other. In a mixed list the large one is not
// told room after room
function mixed(list,loose){
 let a=list.filter(v=>v.id<newFrom),b=list.filter(v=>v.id>=newFrom);if(loose&&b.length>2){let n=b.length,k=Math.max(1,Math.round(n*.618));while(((x,y)=>{while(y)[x,y]=[y,x%y];return x})(k,n)!==1)k++;b=b.map((_,i)=>b[i*k%n])}
 let out=[],i=0,j=0;while(i<a.length||j<b.length){if(i<a.length)out.push(a[i++]);for(let q=0;q<2&&j<b.length;q++)out.push(b[j++])}return out
}
let likes=new Set();try{likes=new Set(JSON.parse(localStorage.getItem('tfw.likes')||'[]'))}catch{}
// the colour is for the timber. Upholstery gets a shade of the card that goes with it and is never the same: quiet neutrals beside
// strong colours, a cooler or deeper shade beside pale and golden ones
const clothPairs=['4012T',['157','106'],'4015P','1306',['180','4015P'],['1306','4015P'],['1325','4015P'],['4015P','4012T']].map(l=>[l].flat().map(c=>paints.find(p=>p.code===c).hex))
function clothFor(hex){let l=clothPairs[familyOf(hex)],dark=lumOf(hex)<(familyOf(hex)===6?105:120),c=l[dark?l.length-1:0];return c!==hex?c:clothPairs[hex===clothPairs[2][0]?0:2][0]}
// the timber parts an upholstered design really has
const timberMemo={},timberOf=p=>meshes[p.name]?timberMemo[p.id]??=[...new Set((meshes[p.name]||[]).map(m=>partKey(p.id,m)?.split(':')[0]))].filter(k=>k&&!isFabric(k)&&!/^(metal|handle|tray)$/.test(k)):[]
// a design with its timber in one of the card's colours
function inTone(p,hex){
 let c=hex&&paintOf(hex),v={...p};if(!c)return v
 let wood={surface:4,color:c.hex,finish:0},cloth={surface:0,color:clothFor(c.hex),finish:0}
 if(upholstered(p))return {...v,surface:0,color:cloth.color,tint:{...v.tint,...Object.fromEntries(timberOf(p).map(k=>[k,wood]))}}
 v={...v,...wood};delete v.panel
 if(isBed(p)&&/บุนวม/.test(heads[full({id:p.id}).head]?.[0]||''))v.tint={...v.tint,pad:cloth}
 return v
}
const chosenTone=()=>market.tone&&paintOf(market.tone)
const toneAt=id=>market.own.has(id)?market.own.get(id):market.tone
const priceIn=new Map(),shopPrice=v=>{let k=v.id+toneAt(v.id);if(!everything.done&&toneAt(v.id))return cost(full({...inTone(v,toneAt(v.id)),qty:1}));if(!priceIn.has(k))priceIn.set(k,cost(full({...inTone(v,toneAt(v.id)),qty:1})));return priceIn.get(k)}
const toneName2=h=>{let p=h&&paintOf(h);return p?p.name:'สีเดิมของแบบ'}
const toneDot=(p,extra='')=>'<button type="button" class="tone'+(p?p.kind==='stain'?' grain':'':' asis')+(p&&!bright(p.hex)?' dark':'')+'" data-tone="'+(p?p.hex:'')+'" title="'+(p?p.name+' '+p.code:'สีเดิมของแบบ')+'" aria-label="'+(p?p.name+' รหัส '+p.code:'สีเดิมของแบบ')+'"'+(p?' style="background-color:'+p.hex+'"':'')+extra+'></button>'
const shopIcon={sofa:'M4 12V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2zM5 18v2M19 18v2',lamp:'M8 3h8l3 9H5zM12 12v7M8 21h8M10 19h4',filter:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.500v5M6 14.500v5',heart:'M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20z',sort:'M7 4.500v15M3.500 16L7 19.500 10.500 16M17 19.500v-15M13.500 8L17 4.500 20.500 8',down:'M6 9.500l6 6 6-6',size:'M4 8V4h4M20 16v4h-4M4 4l16 16'}
const shopFaces={1:()=>goods.find(isBed),2:()=>products[0]}
function catalog(){
 swatchArt()
 app.innerHTML='<div class="market"><div class="mkHead"><h1>ออกแบบเฟอร์นิเจอร์</h1><label class="mkFind">'+svg('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20')+'<input id="search" type="search" placeholder="ค้นหาชื่อหรือประเภท เช่น โซฟา ตู้" aria-label="ค้นหาสินค้า" value="'+esc(market.ask)+'"></label><div class="mkTone" id="mkTone"></div></div>'+draftHTML()+
 '<div class="mkRailBox"><div class="mkRail" id="mkRail" role="radiogroup" aria-label="หมวดห้อง">'+roomOrder.map(i=>{let v=i&&(shopFaces[i]?.()||goods.find(v=>v.room===i));return '<button type="button" role="radio" data-room="'+i+'"><span>'+(v?thumb(v):svg(roomIcons[0]))+'</span><b>'+rooms[i]+'</b><small>'+(i?goods.filter(v=>v.room===i).length:goods.length).toLocaleString('th-TH')+' แบบ</small></button>'}).join('')+'</div></div>'+
 '<button type="button" class="mkBack" id="mkBack">'+svg('M15 6l-6 6 6 6')+'<b></b><span>เปลี่ยนหมวด</span></button><div class="mkBar" id="mkBar"><h2 class="kindHead" id="kindHead"></h2><div class="mkKinds" id="kinds" role="group" aria-label="ประเภท"></div><div class="mkTools"><div class="mkPop"><button type="button" id="mannerBtn" aria-haspopup="true" aria-expanded="false">'+svg('M12 3.500l8.500 4.700L12 13 3.500 8.200zM4 12.300l8 4.500 8-4.500M4 16.300l8 4.500 8-4.500')+'<span>สไตล์</span>'+svg(shopIcon.down)+'</button><div class="mkCard mannerCard" id="mannerCard" role="radiogroup" aria-label="สไตล์" hidden></div></div><div class="mkPop"><button type="button" id="priceBtn" aria-haspopup="true" aria-expanded="false">'+svg('M3 7h18v10H3zM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM6 12h.01M18 12h.01')+'<span>ราคา</span>'+svg(shopIcon.down)+'</button><div class="mkCard" id="priceCard" hidden></div></div><button type="button" id="likedBtn" aria-label="เฉพาะแบบที่ชอบ" title="เฉพาะแบบที่ชอบ">'+svg(shopIcon.heart)+'<i></i></button><div class="mkPop"><button type="button" id="sortBtn" aria-haspopup="true" aria-expanded="false">'+svg(shopIcon.sort)+'<span></span>'+svg(shopIcon.down)+'</button><div class="mkCard sortMenu" id="sortMenu" role="radiogroup" aria-label="เรียงสินค้า" hidden></div></div></div></div>'+
 '<div class="mkFound"><p id="total" role="status"></p><div class="picks" id="picked"></div><button class="link" id="clearFilter" onclick="clearFilters()">ล้างทั้งหมด</button>'+(shopSide()?'<a class="pillBtn shopBtn" href="#prices">'+svg('M4 19V5M4 19h16M8 15v-4M12 15V8M16 15v-6')+'ราคาและต้นทุน</a>':'')+'</div><div class="goods" id="grid"></div><div class="mkShade"></div></div>'
 let box=app.querySelector('.market'),pops=[[$('mannerBtn'),$('mannerCard')],[$('priceBtn'),$('priceCard')],[$('sortBtn'),$('sortMenu')]],shut=()=>{for(let [b,m] of pops){m.hidden=true;b.setAttribute('aria-expanded',false)}box.classList.remove('popped');if(market.tonesOpen){market.tonesOpen=false;toneBoard()}}
 market.shut=shut
 for(let [b,m] of pops)b.onclick=()=>{let on=m.hidden;shut();if(on){m.hidden=false;b.setAttribute('aria-expanded',true);box.classList.add('popped');m.querySelector('[aria-checked=true]')?.focus({preventScroll:true})}}
 box.addEventListener('pointerdown',e=>{if(!e.target.closest('.mkPop,.mkTone'))shut()});box.onkeydown=e=>{if(e.key==='Escape')shut()}
 $('search').oninput=e=>{market.ask=e.target.value;filter(24,false,true)}
 $('mkBack').onclick=()=>{room=0;kind='ทั้งหมด';filter()}
 $('likedBtn').onclick=()=>{market.liked=!market.liked;filter()}
 $('sortMenu').onclick=e=>{let b=e.target.closest('[data-sort]');if(b){market.sort=b.dataset.sort;shut();filter()}}
 $('picked').onclick=e=>{let b=e.target.closest('[data-off]');if(!b)return;let k=b.dataset.off;if(k==='room'){room=0;kind='ทั้งหมด'}if(k==='kind')kind='ทั้งหมด';if(k==='manner')market.manner='';if(k==='ask'){market.ask='';$('search').value=''}if(k==='liked')market.liked=false;if(k==='own')market.low=market.high='';if(k==='tone')return setShopTone('');if(k.startsWith('band'))market.bands.delete(+k.slice(4));filter()}
 for(let k of ['mkTone','mkRail','kinds','priceCard','mannerCard'])$(k).addEventListener('click',siftClick)
 $('priceCard').oninput=e=>{market.low=$('priceLow').value;market.high=$('priceHigh').value;clearTimeout(market.wait);market.wait=setTimeout(()=>{if($('grid'))filter(24,true)},350)}
 for(let k of ['mkRail','kinds'])$(k).addEventListener('wheel',e=>{let el=e.currentTarget;if(el.scrollWidth>el.clientWidth+2&&e.shiftKey){e.preventDefault();el.scrollLeft+=e.deltaY}},{passive:false})
 let grid=$('grid');grid.onclick=wareClick;toneBoard()
 // the page comes back to where it was left
 let y=market.back?market.y:0,n=market.back?market.n:24;market.back=false;filter(n);if(y)requestAnimationFrame(()=>scrollTo(0,y))
}
// a board in the chosen colour: this one colour goes on every model of the page
function toneBoard(){
 let box=$('mkTone');if(!box)return;let c=chosenTone(),skin=c?c.hex:'#a8713f',fam=market.fam,all=paints.filter(p=>fam===9?p.kind==='stain':p.kind==='solid'&&p.family===fam)
 box.innerHTML='<button type="button" class="tonePick" data-more="tones" aria-haspopup="true" aria-expanded="'+market.tonesOpen+'" title="สีไม้ของทุกแบบในหน้านี้"><i class="'+(c?c.kind==='stain'?'grain':'':'asis')+'"'+(c?' style="background-color:'+skin+'"':'')+'></i><span><small>สีไม้</small><b>'+toneName2(market.tone)+'</b></span>'+svg(shopIcon.down)+'</button>'+
 (market.tonesOpen?'<div class="mkCard tonePop"><div class="toneTop"><b>ลองสีไม้กับทุกแบบ</b>'+(c||market.own.size?'<button type="button" class="link" data-tone="">คืนสีเดิม</button>':'')+'</div><div class="toneGrid fast">'+toneDot(null)+shopTones.slice(0,13).map(p=>toneDot(p)).join('')+'</div><small class="toneNote">ครบ '+paints.length+' สีในการ์ดสีของร้าน</small><div class="toneFams" role="radiogroup" aria-label="กลุ่มสี">'+[...families.map((f,i)=>[i,f]),[9,'สีย้อมไม้']].filter(([i])=>i===9||paints.some(p=>p.kind==='solid'&&p.family===i)).map(([i,f])=>'<button type="button" role="radio" data-fam="'+i+'" aria-checked="'+(fam===i)+'" aria-label="'+f+'" title="'+f+'"><i class="'+(i===9?'grain':'')+'" style="background-color:'+(i===9?'#793d1e':famDots[i])+'"></i></button>').join('')+'</div><div class="toneGrid all">'+all.map(p=>toneDot(p)).join('')+'</div></div>':'')
 markTones(box)
}
function clearFilters(){Object.assign(market,{ask:'',manner:'',low:'',high:'',liked:false});market.bands.clear();room=0;kind='ทั้งหมด';if($('search'))$('search').value='';market.tone='';market.own.clear();toneBoard();filter()}
const waresOf=()=>{ // everything but the price and the colour
 let q=market.ask.trim().toLowerCase();return goods.filter(v=>(!room||v.room===room)&&(kind==='ทั้งหมด'||v.kind===kind)&&(!market.liked||likes.has(v.id))&&(!market.manner||mannerOf(v)===market.manner)&&(!q||(wordsOf(v)+' '+rooms[v.room]).toLowerCase().includes(q)))}
function filter(first=24,typing=false,asking=false){
 let base=waresOf(),low=+market.low||0,high=+market.high||1e9,fits=v=>{let p=shopPrice(v);if(!Number.isFinite(p))return !market.low&&!market.high&&!market.bands.size;return p>=low&&p<=high&&(!market.bands.size||[...market.bands].some(i=>p>=priceBands[i][0]&&p<priceBands[i][1]))}
 let list=base.filter(fits),size=v=>v.w*v.d*v.h
 if(market.sort==='best')list=mixed(list,kind==='ทั้งหมด');if(market.sort==='new')list=[...mixed(list.filter(v=>v.id>=freshFrom),kind==='ทั้งหมด'),...mixed(list.filter(v=>v.id>=newFrom&&v.id<freshFrom),kind==='ทั้งหมด'),...list.filter(v=>v.id<newFrom)]
 if(market.sort==='low')list.sort((a,b)=>shopPrice(a)-shopPrice(b));if(market.sort==='high')list.sort((a,b)=>shopPrice(b)-shopPrice(a));if(market.sort==='small')list.sort((a,b)=>size(a)-size(b));if(market.sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name))
 sift(base,list,typing);let was=market.list;market.list=list
 if(asking&&list.length&&was?.length===list.length&&list.every((v,i)=>v===was[i])&&$('grid').children.length)return // letters that change nothing leave the pictures alone
 let grid=$('grid');market.eye?.();market.n=24
 if(list.length)growList(grid,list,ware,()=>market.n=grid.children.length,first)
 else grid.innerHTML='<div class="empty"><h3>'+(market.liked&&!likes.size?'ยังไม่มีแบบที่ชอบ':'ไม่พบแบบที่ตรงกับตัวกรอง')+'</h3><p class="sub">'+(market.liked&&!likes.size?'กดรูปหัวใจบนการ์ดเพื่อเก็บแบบไว้ดูภายหลัง':'ลองขยายช่วงราคา เปลี่ยนหมวด หรือดูแบบทั้งหมด')+'</p><button class="cta" onclick="clearFilters()">ดูแบบทั้งหมด</button></div>'
}
// ---- what is chosen now, shown on the page
function sift(base,list,typing){
 let kinds=[...new Set(goods.filter(v=>!room||v.room===room).map(v=>v.kind))],count=k=>goods.filter(v=>(!room||v.room===room)&&v.kind===k).length,chosen=chosenTone()
 let n=i=>base.filter(v=>{let p=shopPrice(v);return p>=priceBands[i][0]&&p<priceBands[i][1]}).length
 for(let b of $('mkRail').children){let on=+b.dataset.room===room;if(on&&b.getAttribute('aria-checked')==='false'){let r=$('mkRail');r.scrollTo({left:b.offsetLeft-(r.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}b.setAttribute('aria-checked',on)}
 // one tile for each kind, with a picture of it; they stay as they are while only the choice changes
 let box=$('kinds'),many=room&&kinds.length>1
 if(box.dataset.room!==String(room)){box.dataset.room=room;box.classList.remove('all');box.innerHTML=many?['ทั้งหมด',...kinds].map(k=>{let v=goods.find(v=>v.room===room&&v.kind===k);return '<button type="button" data-kind="'+esc(k)+'"><span>'+(v?thumb(v):svg(roomIcons[0]))+'</span><div><b>'+k+'</b><small>'+(v?count(k):goods.filter(v=>v.room===room).length)+' แบบ</small></div></button>'}).join('')+(kinds.length>7?'<button type="button" class="kindMore" data-more="kinds"><span>'+svg('M5 12h.01M12 12h.01M19 12h.01')+'</span><div><b>ดูทั้งหมด</b></div></button>':''):''}
 box.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind))
 $('mkBar').classList.toggle('bare',!many);$('kindHead').innerHTML=many?'เลือกประเภท<small>'+kinds.length+' ประเภทใน'+rooms[room]+'</small>':'';app.querySelector('.market').classList.toggle('inRoom',!!room);$('mkBack').querySelector('b').textContent=room?rooms[room]:''
 if(typing)$('priceCard').querySelectorAll('[data-band] small').forEach((e,i)=>e.textContent=n(i))
 else $('priceCard').innerHTML=priceBands.map(([,,t],i)=>'<button type="button" class="tick" role="checkbox" aria-checked="'+market.bands.has(i)+'" data-band="'+i+'"><i></i>'+t+'<small>'+n(i)+'</small></button>').join('')+'<div class="priceOwn"><label>ต่ำสุด<input id="priceLow" type="number" inputmode="numeric" min="0" step="500" placeholder="0" value="'+market.low+'"></label><span>–</span><label>สูงสุด<input id="priceHigh" type="number" inputmode="numeric" min="0" step="500" placeholder="ไม่จำกัด" value="'+market.high+'"></label></div><button type="button" class="cta" data-done>ดู '+list.length+' แบบ</button>'
 let done=$('priceCard').querySelector('[data-done]');if(done)done.textContent='ดู '+list.length+' แบบ'
 {let all=base0=>base0.filter(v=>(!room||v.room===room)&&(kind==='ทั้งหมด'||v.kind===kind)),n={};for(let v of all(goods)){let k=mannerOf(v);if(k)n[k]=(n[k]||0)+1}
  $('mannerCard').innerHTML='<button type="button" role="radio" data-manner="" aria-checked="'+!market.manner+'"><b>ทุกสไตล์</b><span>ดูทุกแบบ</span></button>'+manners.map(([k,t])=>'<button type="button" role="radio" data-manner="'+k+'" aria-checked="'+(market.manner===k)+'"'+(n[k]?'':' disabled')+'><b>'+k+'<small>'+(n[k]||0)+'</small></b><span>'+t+'</span></button>').join('');$('mannerBtn').classList.toggle('set',!!market.manner);$('mannerBtn').querySelector('span').textContent=market.manner||'สไตล์'}
 $('priceBtn').classList.toggle('set',!!(market.bands.size||market.low||market.high));$('likedBtn').setAttribute('aria-pressed',market.liked);$('likedBtn').querySelector('i').textContent=likes.size||''
 let off=[room&&['room',rooms[room]],kind!=='ทั้งหมด'&&['kind',kind],market.manner&&['manner',market.manner+' · '+mannerSay.get(market.manner)],...[...market.bands].sort().map(i=>['band'+i,priceBands[i][2]]),(market.low||market.high)&&['own','฿'+(+market.low||0).toLocaleString('th-TH')+(market.high?' – '+(+market.high).toLocaleString('th-TH'):' ขึ้นไป')],chosen&&['tone',chosen.name,chosen],market.ask.trim()&&['ask','“'+market.ask.trim()+'”'],market.liked&&['liked','แบบที่ชอบ']].filter(Boolean)
 $('picked').innerHTML=off.map(([k,t,p])=>'<button type="button" data-off="'+k+'" aria-label="เอาตัวกรอง '+esc(t)+' ออก">'+(p?'<i class="'+(p.kind==='stain'?'grain':'')+'" style="background-color:'+p.hex+'"></i>':'')+esc(t)+svg('M7 7l10 10M17 7 7 17')+'</button>').join('')
 $('clearFilter').hidden=off.length<2;$('total').innerHTML='<b>'+list.length.toLocaleString('th-TH')+'</b> แบบ'
 $('sortBtn').querySelector('span').textContent=shopSorts.find(s=>s[0]===market.sort)[1];$('sortMenu').innerHTML=shopSorts.map(([k,n])=>'<button type="button" role="radio" data-sort="'+k+'" aria-checked="'+(market.sort===k)+'">'+n+svg('M5 12.500l4.500 4.500L19 7.500')+'</button>').join('')
}
const markTones=box=>box.querySelectorAll('.toneGrid [data-tone]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tone===market.tone))
function siftClick(e){
 let b=e.target.closest('button');if(!b)return;let d=b.dataset
 if(d.tone!==undefined){setShopTone(d.tone);return}
 if(d.fam!==undefined){market.fam=+d.fam;return toneBoard()}
 if(d.done!==undefined)return market.shut()
 if(d.more==='kinds')return $('kinds').classList.add('all')
 if(d.more==='tones'){market.tonesOpen=!market.tonesOpen;market.fam=!chosenTone()?0:chosenTone().kind==='stain'?9:chosenTone().family;let on=market.tonesOpen;market.tonesOpen=false;market.shut();market.tonesOpen=on;return toneBoard()}
 if(d.band!==undefined)market.bands.has(+d.band)?market.bands.delete(+d.band):market.bands.add(+d.band)
 if(d.room!==undefined){room=+d.room;kind='ทั้งหมด'}
 if(d.manner!==undefined){market.manner=d.manner;market.shut()}
 if(d.kind!==undefined){kind=d.kind;$('kinds').classList.remove('all')}
 filter()
}
// every model on the page changes colour, one after the other from the top left
function setShopTone(hex){
 market.tone=hex;market.own.clear();toneBoard();if(market.sort==='low'||market.sort==='high'||market.bands.size||market.low||market.high||!market.list)return filter(Math.max(24,market.n))
 sift(waresOf(),market.list);let cards=[...$('grid').children].filter(c=>c.dataset?.id),seen=cards.filter(c=>c.querySelector('wood-object')?.seen)
 for(let c of cards)if(!seen.includes(c))dressWare(c)
 let run=market.wave=(market.wave||0)+1;seen.forEach((c,i)=>setTimeout(()=>{if(run===market.wave&&c.isConnected)dressWare(c,true)},i*38))
}
// ---- one product
const wareMini=['900','914','T104','175','117'].map(c=>paints.find(p=>p.code===c)).filter(Boolean)
function ware(v){
 let hex=toneAt(v.id),like=likes.has(v.id)
 return '<article class="ware" data-id="'+v.id+'"><div class="warePic"><a class="wareView" href="'+wareLink(v.id)+'" aria-label="ปรับแต่ง '+v.name+' '+esc(v.kind)+'">'+thumb(inTone(v,hex))+'</a>'+
 '<button type="button" class="like" data-do="like" aria-pressed="'+like+'" aria-label="เก็บ '+v.name+' ไว้ในแบบที่ชอบ">'+svg(shopIcon.heart)+'</button>'+
 '<div class="wareTones" role="group" aria-label="ดูในสีอื่น">'+[null,...wareMini].map(p=>toneDot(p)).join('')+'</div></div>'+
 '<div class="wareInfo"><a href="'+wareLink(v.id)+'" class="wareName"><h3>'+v.name+'</h3><span>'+v.kind+'</span></a><p class="wareSize">'+v.w+' × '+v.d+' × '+v.h+' ซม.</p>'+
 '<div class="wareEnd"><strong>'+money(shopPrice(v))+'</strong><button type="button" class="wareAdd" data-do="add" aria-label="เพิ่ม '+v.name+' ลงตะกร้า" title="เพิ่มลงตะกร้า">'+svg(setIcon.cart)+'</button><a class="wareGo" href="'+wareLink(v.id)+'">ปรับแต่ง'+svg('M5 12h13M13 6.500l5.500 5.500-5.500 5.500')+'</a></div></div></article>'
}
const wareLink=id=>'#design/'+id+(toneAt(id)?'/'+toneAt(id).slice(1):'')
function dressWare(card,pop){
 let id=+card.dataset.id,v=products[id],el=card.querySelector('wood-object'),hex=toneAt(id),spec={...inTone(v,hex),qty:1}
 el.dataset.spec=JSON.stringify(spec);el.item=full(spec);drawnModels.delete(el)
 if(el.seen&&!el.queued){el.queued=true;waiting.push(el);if(waiting.length===1)requestAnimationFrame(drawWaiting)}
 card.querySelectorAll('a').forEach(a=>a.href=wareLink(id));card.querySelector('strong').textContent=money(shopPrice(v));wareMark(card)
 if(pop){let q=card.querySelector('.wareView');q.classList.remove('pop');void q.offsetWidth;q.classList.add('pop')}
}
const wareMark=card=>{let hex=toneAt(+card.dataset.id);card.querySelectorAll('.wareTones [data-tone]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tone===hex))}
function wareClick(e){
 let card=e.target.closest('.ware');if(!card)return;let id=+card.dataset.id,b=e.target.closest('button')
 if(!b){if(e.target.closest('a'))Object.assign(market,{back:true,y:scrollY});return}
 if(b.dataset.tone!==undefined){market.own.set(id,b.dataset.tone);dressWare(card,true);return}
 if(b.dataset.do==='like'){likes.has(id)?likes.delete(id):likes.add(id);b.setAttribute('aria-pressed',likes.has(id));try{localStorage.setItem('tfw.likes',JSON.stringify([...likes]))}catch{}touchSaves(2500);if(market.liked)filter();else sift(waresOf(),market.list);return}
 if(b.dataset.do==='add'){edit=-1;save([...cart,full({...inTone(products[id],toneAt(id)),qty:1})])}
}
