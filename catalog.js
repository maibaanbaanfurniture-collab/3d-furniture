// The furniture catalogue: filters on the left, products on the right. A colour chosen here is put on every model of the page,
// the prices follow, and a design that is opened starts in that colour. Only colours of the shop's card (paints.js) are offered.
const market={ask:'',bands:new Set(),low:'',high:'',sort:'best',tone:'',liked:false,own:new Map(),kindsOpen:false,tonesOpen:false,fam:0,y:0,n:24}
const shopTones=['900','148','175','180','157','914','T103','T105','T104','T108','T102','T111','124','151','104','111','117','101','139','1127'].map(c=>paints.find(p=>p.code===c)).filter(Boolean)
const priceBands=[[0,2000,'ต่ำกว่า ฿2,000'],[2000,5000,'฿2,000 – 5,000'],[5000,10000,'฿5,000 – 10,000'],[10000,20000,'฿10,000 – 20,000'],[20000,1e9,'มากกว่า ฿20,000']]
const shopSorts=[['best','แนะนำ'],['low','ราคาน้อยไปมาก'],['high','ราคามากไปน้อย'],['small','ขนาดเล็กไปใหญ่'],['name','ชื่อ A–Z']]
let likes=new Set();try{likes=new Set(JSON.parse(localStorage.getItem('tfw.likes')||'[]'))}catch{}
// the colour is for the timber. Upholstery gets a shade of the card that goes with it and is never the same: quiet neutrals beside
// strong colours, a cooler or deeper shade beside pale and golden ones
const clothPairs=['4012T',['157','106'],'4015P','1306',['180','4015P'],['1306','4015P'],['1325','4015P'],['4015P','4012T']].map(l=>[l].flat().map(c=>paints.find(p=>p.code===c).hex))
function clothFor(hex){let l=clothPairs[familyOf(hex)],dark=lumOf(hex)<(familyOf(hex)===6?105:120),c=l[dark?l.length-1:0];return c!==hex?c:clothPairs[hex===clothPairs[2][0]?0:2][0]}
// the timber parts an upholstered design really has
const timberMemo={},timberOf=p=>timberMemo[p.id]??=[...new Set((meshes[p.name]||[]).map(m=>partKey(p.id,m)?.split(':')[0]))].filter(k=>k&&!isFabric(k)&&!/^(metal|handle)$/.test(k))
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
const priceIn=new Map(),shopPrice=v=>{let k=v.id+toneAt(v.id);if(!priceIn.has(k))priceIn.set(k,cost(full({...inTone(v,toneAt(v.id)),qty:1})));return priceIn.get(k)}
const toneName2=h=>{let p=h&&paintOf(h);return p?p.name:'สีเดิมของแบบ'}
const toneDot=(p,extra='')=>'<button type="button" class="tone'+(p?p.kind==='stain'?' grain':'':' asis')+(p&&!bright(p.hex)?' dark':'')+'" data-tone="'+(p?p.hex:'')+'" title="'+(p?p.name+' '+p.code:'สีเดิมของแบบ')+'" aria-label="'+(p?p.name+' รหัส '+p.code:'สีเดิมของแบบ')+'"'+(p?' style="background-color:'+p.hex+'"':'')+extra+'></button>'
const shopIcon={filter:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.500v5M6 14.500v5',heart:'M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20z',sort:'M7 4.500v15M3.500 16L7 19.500 10.500 16M17 19.500v-15M13.500 8L17 4.500 20.500 8',down:'M6 9.500l6 6 6-6',size:'M4 8V4h4M20 16v4h-4M4 4l16 16'}
function catalog(){
 swatchArt()
 app.innerHTML='<div class="shop"><aside class="sift" id="sift" aria-label="ตัวกรองสินค้า"><div class="siftHead"><b>'+svg(shopIcon.filter)+'ตัวกรอง</b><button class="link" id="clearFilter" onclick="clearFilters()">ล้างทั้งหมด</button><button class="siftShut" aria-label="ปิดตัวกรอง" onclick="openSift(false)">'+svg('M6 6l12 12M18 6 6 18')+'</button></div><div class="siftBody" id="siftBody"></div><div class="siftFoot"><button class="cta" onclick="openSift(false)" id="siftDone"></button></div></aside><div class="siftShade" onclick="openSift(false)"></div>'+
 '<section class="wares"><div class="waresHead"><div><h1>ออกแบบเฟอร์นิเจอร์</h1><p id="total" role="status"></p></div><label class="find">'+svg('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20')+'<input id="search" type="search" placeholder="ค้นหาชื่อหรือประเภท เช่น โซฟา ตู้" aria-label="ค้นหาสินค้า" value="'+esc(market.ask)+'"></label></div>'+
 '<div class="waresBar"><button class="siftOpen" onclick="openSift(true)">'+svg(shopIcon.filter)+'ตัวกรอง<i id="siftCount" hidden></i></button><div class="picks" id="picked"></div><div class="sortBox"><button id="sortBtn" aria-haspopup="true" aria-expanded="false">'+svg(shopIcon.sort)+'<span></span>'+svg(shopIcon.down)+'</button><div class="sortMenu" id="sortMenu" role="radiogroup" aria-label="เรียงสินค้า" hidden></div></div></div><div class="goods" id="grid"></div></section></div>'
 $('search').oninput=e=>{market.ask=e.target.value;filter()}
 let menu=$('sortMenu'),btn=$('sortBtn'),shut=()=>{menu.hidden=true;btn.setAttribute('aria-expanded',false)}
 btn.onclick=()=>{menu.hidden=!menu.hidden;btn.setAttribute('aria-expanded',!menu.hidden);if(!menu.hidden)menu.querySelector('[aria-checked=true]')?.focus()}
 menu.onclick=e=>{let b=e.target.closest('[data-sort]');if(b){market.sort=b.dataset.sort;shut();filter()}}
 app.querySelector('.shop').addEventListener('pointerdown',e=>{if(!e.target.closest('.sortBox'))shut()});app.querySelector('.shop').onkeydown=e=>{if(e.key==='Escape'){shut();openSift(false)}}
 $('picked').onclick=e=>{let b=e.target.closest('[data-off]');if(!b)return;let k=b.dataset.off;if(k==='room'){room=0;kind='ทั้งหมด'}if(k==='kind')kind='ทั้งหมด';if(k==='ask'){market.ask='';$('search').value=''}if(k==='liked')market.liked=false;if(k==='own')market.low=market.high='';if(k==='tone')return setShopTone('');if(k.startsWith('band'))market.bands.delete(+k.slice(4));filter()}
 let box=$('siftBody');box.onclick=siftClick;box.oninput=e=>{if(/^price(Low|High)$/.test(e.target.id)){market.low=$('priceLow').value;market.high=$('priceHigh').value;clearTimeout(market.wait);market.wait=setTimeout(()=>{if($('grid'))filter(24,true)},350)}}
 let grid=$('grid');grid.onclick=wareClick
 // the page comes back to where it was left
 let y=market.back?market.y:0,n=market.back?market.n:24;market.back=false;filter(n);if(y)requestAnimationFrame(()=>scrollTo(0,y))
}
function openSift(on){document.querySelector('.shop')?.classList.toggle('sifting',on);document.body.style.overflow=on?'hidden':''}
function clearFilters(){Object.assign(market,{ask:'',low:'',high:'',liked:false});market.bands.clear();room=0;kind='ทั้งหมด';if($('search'))$('search').value='';market.tone='';market.own.clear();filter()}
const waresOf=()=>{ // everything but the price and the colour
 let q=market.ask.trim().toLowerCase();return goods.filter(v=>(!room||v.room===room)&&(kind==='ทั้งหมด'||v.kind===kind)&&(!market.liked||likes.has(v.id))&&(!q||(v.name+' '+v.kind+' '+rooms[v.room]).toLowerCase().includes(q)))}
function filter(first=24,typing=false){
 let base=waresOf(),low=+market.low||0,high=+market.high||1e9,fits=v=>{let p=shopPrice(v);return p>=low&&p<=high&&(!market.bands.size||[...market.bands].some(i=>p>=priceBands[i][0]&&p<priceBands[i][1]))}
 let list=base.filter(fits),size=v=>v.w*v.d*v.h
 if(market.sort==='low')list.sort((a,b)=>shopPrice(a)-shopPrice(b));if(market.sort==='high')list.sort((a,b)=>shopPrice(b)-shopPrice(a));if(market.sort==='small')list.sort((a,b)=>size(a)-size(b));if(market.sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name))
 sift(base,list,typing);market.list=list
 let grid=$('grid');market.eye?.();market.n=24
 if(list.length)growList(grid,list,ware,()=>market.n=grid.children.length,first)
 else grid.innerHTML='<div class="empty"><h3>'+(market.liked&&!likes.size?'ยังไม่มีแบบที่ชอบ':'ไม่พบแบบที่ตรงกับตัวกรอง')+'</h3><p class="sub">'+(market.liked&&!likes.size?'กดรูปหัวใจบนการ์ดเพื่อเก็บแบบไว้ดูภายหลัง':'ลองขยายช่วงราคา เปลี่ยนหมวด หรือดูแบบทั้งหมด')+'</p><button class="cta" onclick="clearFilters()">ดูแบบทั้งหมด</button></div>'
}
// ---- the panel
function sift(base,list,typing){
 let box=$('siftBody'),top=box.scrollTop,focus=document.activeElement?.id,kinds=[...new Set(goods.filter(v=>!room||v.room===room).map(v=>v.kind))],count=k=>goods.filter(v=>(!room||v.room===room)&&v.kind===k).length
 let n=i=>base.filter(v=>{let p=shopPrice(v);return p>=priceBands[i][0]&&p<priceBands[i][1]}).length,chosen=market.tone&&paintOf(market.tone),all=market.tonesOpen?paints.filter(p=>(market.fam===9?p.kind==='stain':p.kind==='solid'&&p.family===market.fam)):shopTones
 let cut=market.kindsOpen||kinds.length<=9?kinds:kinds.slice(0,8);if(kind!=='ทั้งหมด'&&!cut.includes(kind))cut=[...cut,kind]
 // while a price is typed the panel itself stays as it is
 if(typing)box.querySelectorAll('[data-band] small').forEach((e,i)=>e.textContent=n(i))
 else box.innerHTML='<section class="siftTone"><h2>สีไม้ <small>เปลี่ยนทุกโมเดลในหน้านี้ เบาะจะเลือกสีที่เข้ากันให้</small></h2><div class="toneNow">'+toneDot(chosen||null)+'<span><b>'+toneName2(market.tone)+'</b><small>'+(chosen?'รหัส '+chosen.code+(chosen.kind==='stain'?' · โชว์ลายไม้':''):'ตามที่ออกแบบไว้')+'</small></span>'+(chosen||market.own.size?'<button type="button" class="link" data-tone="">คืนสีเดิม</button>':'')+'</div>'+
 (market.tonesOpen?'<div class="toneFams" role="radiogroup" aria-label="กลุ่มสี">'+[...families.map((f,i)=>[i,f]),[9,'สีย้อมไม้']].filter(([i])=>i===9||paints.some(p=>p.kind==='solid'&&p.family===i)).map(([i,f])=>'<button type="button" role="radio" data-fam="'+i+'" aria-checked="'+(market.fam===i)+'" aria-label="'+f+'" title="'+f+'"><i class="'+(i===9?'grain':'')+'" style="background-color:'+(i===9?'#793d1e':famDots[i])+'"></i></button>').join('')+'</div>':'')+
 '<div class="toneGrid'+(market.tonesOpen?' all':'')+'">'+(market.tonesOpen?'':toneDot(null))+all.map(p=>toneDot(p)).join('')+'</div><button type="button" class="siftMore" data-more="tones">'+(market.tonesOpen?'ย่อ เหลือสียอดนิยม':'ดูครบ '+paints.length+' สี')+'</button></section>'+
 '<section><h2>หมวด</h2><div class="siftRooms" role="radiogroup" aria-label="หมวดห้อง">'+roomOrder.map(i=>'<button type="button" role="radio" data-room="'+i+'" aria-checked="'+(room===i)+'" title="'+rooms[i]+' '+(i?goods.filter(v=>v.room===i).length:goods.length)+' แบบ">'+svg(roomIcons[i]||roomIcons[0])+'<span>'+rooms[i]+'</span></button>').join('')+'</div></section>'+
 (room&&kinds.length>1?'<section><h2>ประเภท</h2><div class="siftKinds" id="kinds">'+['ทั้งหมด',...cut].map(k=>'<button type="button" aria-pressed="'+(kind===k)+'" data-kind="'+esc(k)+'">'+k+(k==='ทั้งหมด'?'':' <small>'+count(k)+'</small>')+'</button>').join('')+'</div>'+(kinds.length>cut.length||market.kindsOpen&&kinds.length>9?'<button type="button" class="siftMore" data-more="kinds">'+(market.kindsOpen?'ย่อรายการ':'ดูอีก '+(kinds.length-cut.length)+' ประเภท')+'</button>':'')+'</section>':'')+
 '<section><h2>ราคา</h2>'+priceBands.map(([,,t],i)=>'<button type="button" class="tick" role="checkbox" aria-checked="'+market.bands.has(i)+'" data-band="'+i+'"><i></i>'+t+'<small>'+n(i)+'</small></button>').join('')+'<div class="priceOwn"><label>ต่ำสุด<input id="priceLow" type="number" inputmode="numeric" min="0" step="500" placeholder="0" value="'+market.low+'"></label><span>–</span><label>สูงสุด<input id="priceHigh" type="number" inputmode="numeric" min="0" step="500" placeholder="ไม่จำกัด" value="'+market.high+'"></label></div></section>'+
 '<section><button type="button" class="tick" role="checkbox" aria-checked="'+market.liked+'" data-liked><i></i>เฉพาะแบบที่ชอบ<small>'+likes.size+'</small></button></section>'
 box.scrollTop=top;if(focus&&box.contains($(focus)))$(focus).focus()
 markTones(box)
 let off=[room&&['room',rooms[room]],kind!=='ทั้งหมด'&&['kind',kind],...[...market.bands].sort().map(i=>['band'+i,priceBands[i][2]]),(market.low||market.high)&&['own','฿'+(+market.low||0).toLocaleString('th-TH')+(market.high?' – '+(+market.high).toLocaleString('th-TH'):' ขึ้นไป')],chosen&&['tone',chosen.name,chosen],market.ask.trim()&&['ask','“'+market.ask.trim()+'”'],market.liked&&['liked','แบบที่ชอบ']].filter(Boolean)
 $('picked').innerHTML=off.map(([k,t,p])=>'<button type="button" data-off="'+k+'" aria-label="เอาตัวกรอง '+esc(t)+' ออก">'+(p?'<i class="'+(p.kind==='stain'?'grain':'')+'" style="background-color:'+p.hex+'"></i>':'')+esc(t)+svg('M7 7l10 10M17 7 7 17')+'</button>').join('')
 $('clearFilter').hidden=!off.length;$('siftCount').hidden=!off.length;$('siftCount').textContent=off.length;$('siftDone').textContent='ดู '+list.length+' แบบ'
 $('total').innerHTML='<b>'+list.length.toLocaleString('th-TH')+' แบบ</b>'+(chosen?' ไม้สี '+chosen.name:' ปรับขนาด วัสดุ และสีได้ทุกแบบ')
 $('sortBtn').querySelector('span').textContent=shopSorts.find(s=>s[0]===market.sort)[1];$('sortMenu').innerHTML=shopSorts.map(([k,n])=>'<button type="button" role="radio" data-sort="'+k+'" aria-checked="'+(market.sort===k)+'">'+n+svg('M5 12.500l4.500 4.500L19 7.500')+'</button>').join('')
}
const markTones=box=>box.querySelectorAll('.toneGrid [data-tone]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tone===market.tone))
function siftClick(e){
 let b=e.target.closest('button');if(!b)return;let d=b.dataset
 if(d.tone!==undefined){setShopTone(d.tone);return}
 if(d.fam!==undefined){market.fam=+d.fam;return sift(waresOf(),market.list)}
 if(d.more==='tones'){market.tonesOpen=!market.tonesOpen;market.fam=!chosenTone()?0:chosenTone().kind==='stain'?9:chosenTone().family;return sift(waresOf(),market.list)}
 if(d.more==='kinds'){market.kindsOpen=!market.kindsOpen;return sift(waresOf(),market.list)}
 if(d.band!==undefined)market.bands.has(+d.band)?market.bands.delete(+d.band):market.bands.add(+d.band)
 if(d.room!==undefined){room=+d.room;kind='ทั้งหมด';market.kindsOpen=false}
 if(d.kind!==undefined)kind=d.kind
 if(d.liked!==undefined)market.liked=!market.liked
 filter()
}
// every model on the page changes colour, one after the other from the top left
function setShopTone(hex){
 market.tone=hex;market.own.clear();if(market.sort==='low'||market.sort==='high'||market.bands.size||market.low||market.high||!market.list)return filter(Math.max(24,market.n))
 sift(waresOf(),market.list);let cards=[...$('grid').children].filter(c=>c.dataset?.id),seen=cards.filter(c=>c.querySelector('wood-object')?.seen)
 for(let c of cards)if(!seen.includes(c))dressWare(c)
 let run=market.wave=(market.wave||0)+1;seen.forEach((c,i)=>setTimeout(()=>{if(run===market.wave&&c.isConnected)dressWare(c,true)},i*38))
}
// ---- one product
const wareMini=['900','914','T104','175','117'].map(c=>paints.find(p=>p.code===c)).filter(Boolean)
function ware(v){
 let hex=toneAt(v.id),like=likes.has(v.id)
 return '<article class="ware" data-id="'+v.id+'"><a class="wareView" href="'+wareLink(v.id)+'" aria-label="ปรับแต่ง '+v.name+' '+esc(v.kind)+'">'+thumb(inTone(v,hex))+'<span class="wareRoom">'+rooms[v.room]+'</span></a>'+
 '<button type="button" class="like" data-do="like" aria-pressed="'+like+'" aria-label="เก็บ '+v.name+' ไว้ในแบบที่ชอบ">'+svg(shopIcon.heart)+'</button>'+
 '<div class="wareInfo"><a href="'+wareLink(v.id)+'" class="wareName"><h3>'+v.name+'</h3><span>'+v.kind+'</span></a><p class="wareSize">'+svg(shopIcon.size)+v.w+' × '+v.d+' × '+v.h+' ซม.</p>'+
 '<div class="wareTones" role="group" aria-label="ดูในสีอื่น">'+[null,...wareMini].map(p=>toneDot(p)).join('')+'<a href="'+wareLink(v.id)+'" title="ดูครบ '+paints.length+' สี">+'+(paints.length-wareMini.length)+'</a></div>'+
 '<div class="warePrice"><small>เริ่มต้น</small><strong>'+money(shopPrice(v))+'</strong></div><div class="wareDo"><a class="wareGo" href="'+wareLink(v.id)+'">'+svg(setIcon.look)+'ปรับแต่ง</a><button type="button" class="wareAdd" data-do="add" aria-label="เพิ่ม '+v.name+' ลงตะกร้า" title="เพิ่มลงตะกร้า">'+svg(setIcon.cart)+'</button></div></div></article>'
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
 if(b.dataset.do==='like'){likes.has(id)?likes.delete(id):likes.add(id);b.setAttribute('aria-pressed',likes.has(id));try{localStorage.setItem('tfw.likes',JSON.stringify([...likes]))}catch{}if(market.liked)filter();else sift(waresOf(),market.list);return}
 if(b.dataset.do==='add'){edit=-1;save([...cart,full({...inTone(products[id],toneAt(id)),qty:1})])}
}
