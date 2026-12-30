// Ordering: where it goes, what that costs, and what has been ordered. Delivery: 10 baht a kilometre, the first 10 km are free,
// 1,000 baht at most in Bangkok and its five neighbours, 5,000 baht at most anywhere else in the world. The kilometres are those of the way by road (map.js, api/road.js).
// api/cart.js works out the same fee again and keeps its own answer: change both together.
const shipRule={free:10,rate:10,near:1000,far:5000,road:1.3} // road: roads are about this much longer than the straight line
const kmBetween=(a,b,c,d)=>{let r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))}
let shipWay=null // {at, km, exact, line} of the pin that was asked for last, once its way is known
const shipWayOf=at=>shipWay&&at&&shipWay.at.join()===at.join()?shipWay:null
function shipFee(lat,lng){
 let w=shipWayOf([lat,lng]),km=Math.round(w?w.km:kmBetween(...shop.at,lat,lng)*shipRule.road),near=!!places&&inRing(places.nearRing,lng,lat),cap=near?shipRule.near:shipRule.far,raw=Math.max(0,km-shipRule.free)*shipRule.rate
 return {km,near,cap,raw,fee:Math.min(cap,raw),ready:!!w,exact:!!w?.exact,land:w?w.land:true}
}
// asks for the way to the pin; the numbers follow when it is there
function findWay(){
 let at=ship.at;if(!at)return;if(shipWayOf(at)){shipMap?.way(shipWay);return}
 roadTo(at).then(w=>w||{km:kmBetween(...shop.at,...at)*shipRule.road,none:true},()=>({km:kmBetween(...shop.at,...at)*shipRule.road})).then(w=>{if(ship.at?.join()!==at.join())return;shipWay={...w,at,land:!w.none};if(page!=='order')return;shipMap?.way(shipWay);orderSum()})
}
let ship={name:'',phone:'',country:'TH',address:'',district:'',province:'',zip:'',note:'',at:null},orderTab='new',orderDone=null
try{Object.assign(ship,JSON.parse(sessionStorage.getItem('tfw.ship')||'{}'))}catch{}
const keepShip=()=>{try{sessionStorage.setItem('tfw.ship',JSON.stringify(ship))}catch{}}
const countryName=c=>places?.world.find(w=>w.code===c)?.name||(c==='TH'?'ไทย':c)
const mapsLink=at=>'https://www.google.com/maps/search/?api=1&query='+at.map(n=>(+n).toFixed(6)).join(',')
const baht0=n=>n?money(n):'ฟรี'
// a link from Google Maps, or two numbers
function readPoint(t){
 let m=/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(t)||/@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(t)||/[?&](?:q|query|ll)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/i.exec(t)||/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(t);if(!m)return null
 let a=+m[1],b=+m[2];return Math.abs(a)<=85&&Math.abs(b)<=180?[a,b]:null
}
function findPlaces(q){
 q=q.trim().toLowerCase().replace(/^(อำเภอ|เขต|จังหวัด|อ\.|จ\.)\s*/,'');if(!places||q.length<2)return []
 let hit=(t,s)=>{t=t.toLowerCase();return t.startsWith(s)?0:t.includes(s)?1:9},out=[],words=q.split(/\s+/)
 for(let p of places.provinces){let s=Math.min(hit(p.name,q),hit(p.en,q));if(s<9)out.push([s,p.name,'จังหวัด',p.lat,p.lng,10,{country:'TH',province:p.name,district:'',zip:''}])}
 for(let d of places.districts){let bkk=d.province.name==='กรุงเทพมหานคร',s=words.length>1?words.every(w=>hit(d.name,w)<9||hit(d.province.name,w)<9)?1:9:Math.min(hit(d.name,q),hit(d.en,q),d.zip.startsWith(q)?0:9);if(s<9)out.push([s+.2,d.name,(bkk?'เขต · ':'อำเภอ · ')+d.province.name+' '+d.zip,d.lat,d.lng,13,{country:'TH',province:d.province.name,district:d.name,zip:d.zip}])}
 for(let w of places.world){let s=Math.min(hit(w.name,q),hit(w.en,q));if(s<9)out.push([s+.4,w.name,'ประเทศ',w.lat,w.lng,6,{country:w.code,province:'',district:'',zip:''}])}
 return out.sort((a,b)=>a[0]-b[0]||a[1].length-b[1].length).slice(0,7)
}
const orderSteps=['ส่งคำสั่งซื้อแล้ว','ร้านตรวจสอบและยืนยันราคา','ดำเนินการแล้ว']
function orderPage(){
 app.innerHTML='<div class="wrap orderPage"><div class="pageTop"><h1>คำสั่งซื้อ</h1><div class="pageTabs" role="tablist"><button role="tab" data-order-tab="new">สั่งซื้อ</button><button role="tab" data-order-tab="old">คำสั่งซื้อของฉัน'+(orders.length?' <i>'+orders.length+'</i>':'')+'</button></div></div><div id="orderBody"></div></div>'
 app.querySelector('.pageTabs').onclick=e=>{let b=e.target.closest('[data-order-tab]');if(b){orderTab=b.dataset.orderTab;orderDone=null;show()}}
 let show=()=>{app.querySelectorAll('[data-order-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.orderTab===orderTab));$('orderBody').className=orderDone?'':orderTab;orderDone?orderThanks():orderTab==='old'?orderList():cart.length?orderForm():orderEmpty()}
 show();loadPlaces().then(()=>{if(page==='order'&&$('shipSum'))orderSum()},()=>{})
}
function orderEmpty(){$('orderBody').innerHTML='<div class="blankPage">'+svg('M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4')+'<h2>ตะกร้ายังว่าง</h2><p>เลือกเฟอร์นิเจอร์ที่ชอบ ปรับขนาดและสี แล้วกลับมาสั่งซื้อที่หน้านี้</p><a class="cta" href="#design">เลือกเฟอร์นิเจอร์</a></div>'}
function orderThanks(){$('orderBody').innerHTML='<div class="blankPage done">'+svg('M5 12.500l4.500 4.500L19 7.500')+'<h2>ร้านได้รับคำสั่งซื้อแล้ว</h2><p>เลขอ้างอิง <b>#'+esc(orderDone.slice(0,8))+'</b><br>ร้านจะติดต่อกลับเพื่อยืนยันราคา ค่าจัดส่ง และวันส่ง ก่อนเริ่มผลิต</p><button class="cta" type="button" onclick="orderDone=null;orderTab=\'old\';orderPage()">ดูคำสั่งซื้อของฉัน</button></div>'}
function orderList(){
 if(!user)return $('orderBody').innerHTML='<div class="blankPage">'+svg('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0')+'<h2>เข้าสู่ระบบเพื่อดูคำสั่งซื้อ</h2><p>คำสั่งซื้อทั้งหมดเก็บไว้ในบัญชีของคุณ</p><button class="cta" type="button" onclick="login(()=>orderPage())">เข้าสู่ระบบ</button></div>'
 $('orderBody').innerHTML=orders.length?'<div class="orderCards">'+orders.map(orderCard).join('')+'</div>':'<div class="blankPage">'+svg('M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6')+'<h2>ยังไม่มีคำสั่งซื้อ</h2><p>เมื่อส่งคำสั่งซื้อแล้ว จะติดตามสถานะได้ที่นี่</p><a class="cta" href="#design">เลือกเฟอร์นิเจอร์</a></div>'
}
function orderCard(v){
 let at=v.status==='done'?2:1,s=v.ship,n=v.items.reduce((a,i)=>a+i.qty,0)
 return '<article class="orderCard"><div class="orderHead"><b>#'+esc(v.id.slice(0,8))+'</b><span>'+new Date(v.submitted).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'})+'</span></div><ol class="orderWay">'+orderSteps.map((t,i)=>'<li class="'+(i<at?'past':i===at?'now':'')+'">'+t+'</li>').join('')+'</ol>'+
 '<ul class="orderItems">'+v.items.map(i=>'<li><div class="tiny">'+thumb(full(i))+'</div><div><b>'+esc(products[i.id].name)+'</b> × '+i.qty+'<small>'+spec(full(i))+'</small></div></li>').join('')+'</ul>'+
 '<div class="orderFoot"><div><small>'+n+' ชิ้น'+(v.coupon?' · คูปอง '+esc(v.coupon):'')+'</small>'+(s?'<small>'+esc([s.address,s.district,s.province,s.zip,s.country!=='TH'?countryName(s.country):''].filter(Boolean).join(' '))+'</small>':'')+'</div>'+(s?'<p>ค่าจัดส่งประมาณ <b>'+baht0(s.fee)+'</b></p>':'')+'</div></article>'
}
let shipMap=null
function orderForm(){
 let field=(k,label,more='',tag='input')=>'<label class="fld '+k+'"><span>'+label+'</span>'+(tag==='input'?'<input data-ship="'+k+'" value="'+esc(ship[k])+'" '+more+'>':'<textarea data-ship="'+k+'" '+more+'>'+esc(ship[k])+'</textarea>')+'</label>'
 $('orderBody').innerHTML='<form id="orderForm" class="orderGrid" novalidate><div class="orderMain">'+
 '<section class="oCard"><h2><i>1</i>จุดจัดส่ง</h2><p class="lead">ค้นหาพื้นที่ แล้วแตะหรือลากหมุดไปที่บ้าน ค่าจัดส่งคำนวณให้ทันที</p><div class="shipFind"><div class="findBox">'+svg('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20')+'<input id="shipFind" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="shipHits" aria-label="ค้นหาพื้นที่จัดส่ง" placeholder="อำเภอ จังหวัด รหัสไปรษณีย์ ประเทศ หรือวางลิงก์ Google Maps"><div id="shipHits" role="listbox" hidden></div></div><button type="button" id="shipHere">'+svg('M12 3v3M12 18v3M3 12h3M18 12h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z')+'<span>ตำแหน่งของฉัน</span></button></div><div id="shipMap"></div><div id="shipSum" role="status"></div></section>'+
 '<section class="oCard"><h2><i>2</i>ที่อยู่ผู้รับ</h2><div class="flds">'+field('name','ชื่อผู้รับ','autocomplete="name" maxlength="80" required')+field('phone','เบอร์โทร','type="tel" inputmode="tel" autocomplete="tel" maxlength="24" required')+field('address','บ้านเลขที่ หมู่บ้าน ถนน','rows="2" autocomplete="street-address" maxlength="300" required','textarea')+field('district','อำเภอ / เขต / เมือง','autocomplete="address-level2" maxlength="80"')+field('province','จังหวัด / รัฐ','autocomplete="address-level1" maxlength="80"')+field('zip','รหัสไปรษณีย์','autocomplete="postal-code" maxlength="12"')+'<label class="fld country"><span>ประเทศ</span><select data-ship="country"><option value="'+esc(ship.country)+'">'+esc(countryName(ship.country))+'</option></select></label>'+field('note','หมายเหตุถึงร้าน (ถ้ามี)','rows="2" maxlength="400" placeholder="เช่น ขึ้นลิฟต์ได้ ซอยแคบ ช่วงเวลาที่สะดวก"','textarea')+'</div></section>'+
 '<section class="oCard"><h2><i>3</i>รายการสินค้า</h2><div id="orderItems"></div></section></div>'+
 '<aside class="orderSide"><section class="oCard" id="orderBill"></section></aside></form>'
 shipMap=mapBox($('shipMap'),{shop:shop.at,pin:ship.at,zoom:ship.at?14:9.3,pick:(a,b)=>setPin([a,b]),note:()=>ship.at?shipFee(...ship.at).km.toLocaleString('th-TH')+' กม.':''})
 let find=$('shipFind'),hits=$('shipHits'),list=[],on=-1,close=()=>{hits.hidden=true;find.setAttribute('aria-expanded',false);on=-1},mark=()=>hits.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-selected',i===on))
 let choose=q=>{close();find.value=q[1];setPin([q[3],q[4]],q[6],q[5])}
 find.oninput=()=>{let p=readPoint(find.value);if(p){close();return setPin(p,null,17)}if(/maps\.app\.goo\.gl|goo\.gl\/maps/.test(find.value))return hint('ลิงก์แบบย่ออ่านพิกัดไม่ได้ เปิดลิงก์แล้วคัดลอกที่อยู่เต็มจากแถบเบราว์เซอร์ หรือแตะปักหมุดบนแผนที่')
  list=findPlaces(find.value);on=-1;hits.innerHTML=list.map((q,i)=>'<button type="button" role="option" data-hit="'+i+'">'+svg('M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z')+'<span><b>'+esc(q[1])+'</b><small>'+esc(q[2])+'</small></span></button>').join('')||(find.value.trim().length>1&&places?'<p>ไม่พบพื้นที่นี้ ลองชื่ออำเภอหรือจังหวัด</p>':'');hits.hidden=!hits.innerHTML;find.setAttribute('aria-expanded',!hits.hidden)}
 find.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();on=(on+(e.key==='ArrowDown'?1:-1)+list.length)%(list.length||1);mark()}else if(e.key==='Enter'){e.preventDefault();if(list.length&&!hits.hidden)choose(list[Math.max(0,on)])}else if(e.key==='Escape')close()}
 hits.onclick=e=>{let b=e.target.closest('[data-hit]');if(b)choose(list[+b.dataset.hit])};find.onblur=()=>setTimeout(()=>{if(!hits.contains(document.activeElement))close()},150)
 $('shipHere').onclick=()=>{if(!navigator.geolocation)return hint('อุปกรณ์นี้ไม่บอกตำแหน่ง แตะปักหมุดบนแผนที่ได้เลย');navigator.geolocation.getCurrentPosition(p=>setPin([p.coords.latitude,p.coords.longitude],null,17),()=>hint('ยังไม่ได้รับอนุญาตให้ใช้ตำแหน่ง แตะปักหมุดบนแผนที่ได้เลย'),{timeout:9000})}
 let form=$('orderForm');form.oninput=form.onchange=e=>{let k=e.target.dataset.ship;if(!k)return;ship[k]=e.target.value;if(k!=='note')ship['own_'+k]=true;e.target.closest('.fld').classList.remove('bad');keepShip()}
 form.onsubmit=e=>{e.preventDefault();sendOrder()};loadPlaces().then(()=>{let s=form.querySelector('select');if(!s||!s.isConnected)return;s.innerHTML=[...places.world].sort((a,b)=>(a.code==='TH'?-1:b.code==='TH'?1:0)||a.name.localeCompare(b.name,'th')).map(w=>'<option value="'+w.code+'"'+(w.code===ship.country?' selected':'')+'>'+esc(w.name)+'</option>').join('')},()=>{})
 findWay();orderItems();orderSum()
}
const hint=t=>{let s=$('shipSum');if(s){let p=s.querySelector('.tell')||s.appendChild(Object.assign(document.createElement('p'),{className:'tell'}));p.textContent=t}}
// the pin decides the fee; the fields that the customer has not written are filled in from it
function setPin(at,know,zoom){
 ship.at=at.map(n=>Math.round(n*1e6)/1e6);let q=know||placeAt(...at)
 for(let k of ['district','province','zip','country'])if(q[k]!==undefined&&(!ship['own_'+k]||k==='country'||know)){ship[k]=q[k]||'';let e=document.querySelector('[data-ship='+k+']');if(e){e.value=ship[k];e.closest('.fld').classList.remove('bad')}}
 keepShip();if(zoom)shipMap?.set(ship.at,zoom);findWay();orderSum()
}
function orderSum(){
 let s=$('shipSum');if(!s)return;let q=ship.at&&shipFee(...ship.at)
 s.innerHTML=q&&!q.ready?'<p class="shipAsk wait"><i></i>กำลังหาเส้นทางรถจากร้าน</p>':q?'<div class="shipLine"><div><small>'+(q.land?q.exact?'ระยะทางตามถนนจริง':'ระยะทางตามถนน (ประมาณ)':'ระยะทางโดยประมาณ')+'</small><b>'+q.km.toLocaleString('th-TH')+' กม.</b></div><div><small>'+(ship.country!=='TH'?countryName(ship.country):q.near?'กรุงเทพฯ และปริมณฑล':'ต่างจังหวัด')+'</small><b>ไม่เกิน '+money(q.cap)+'</b></div><div class="big"><small>ค่าจัดส่ง</small><b>'+baht0(q.fee)+'</b></div></div><button type="button" class="seeAll" onclick="shipMap.both()">ดูเส้นทางจากร้าน</button><a class="seeAll" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+shop.at.join()+'&destination='+ship.at.join()+'">เทียบเส้นทางใน Google Maps</a>':'<p class="shipAsk">'+svg('M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z')+'แตะแผนที่เพื่อปักหมุดจุดส่ง ส่งฟรี '+shipRule.free+' กม. แรก</p>'
 shipMap?.redraw();orderBill()
}
function orderItems(){
 let box=$('orderItems');if(!box)return
 box.innerHTML=cart.map((v,i)=>'<div class="orderRow"><div class="tiny">'+thumb(v)+'</div><div class="what"><b>'+esc(products[v.id].name)+'</b><small>'+spec(v)+'</small><button type="button" class="link" onclick="revise('+i+')">แก้ไขแบบ</button></div><div class="much"><span class="qty"><button type="button" aria-label="ลดจำนวน" onclick="orderQty('+i+',-1)">−</button>'+v.qty+'<button type="button" aria-label="เพิ่มจำนวน" onclick="orderQty('+i+',1)">+</button></span><b>'+money(cost(v)*v.qty)+'</b></div></div>').join('')
}
function orderQty(i,n){
 let next=cart.map(v=>({...v}));if(next[i].qty+n<1)next.splice(i,1);else next[i].qty=Math.min(99,next[i].qty+n)
 let done=()=>{if(page!=='order')return;if(!cart.length)return orderPage();orderItems();orderBill()}
 if(!user){cart=next;try{localStorage.setItem(guestKey,JSON.stringify(cart))}catch{}countCart();return done()}
 safe(async()=>{await sync({items:next});done()})
}
function orderBill(){
 let box=$('orderBill');if(!box)return;let all=cartTotal(),c=couponOn(),off=c?couponWorth(c).off:0,q0=ship.at&&shipFee(...ship.at),q=q0?.ready?q0:null,n=cart.reduce((a,v)=>a+v.qty,0),kept=couponBag.map(couponBy).filter(c=>c&&!couponOver(c)),line=(a,b,k='')=>'<div class="billLine '+k+'"><span>'+a+'</span><b>'+b+'</b></div>'
 box.innerHTML='<h2>สรุปยอด</h2>'+line('สินค้า '+n+' ชิ้น',money(all))+line('ค่าจัดส่ง'+(q?' · '+q.km.toLocaleString('th-TH')+' กม.':''),q?baht0(q.fee):q0?'กำลังคำนวณ':'ปักหมุดก่อน',q?'':'wait')+(off?line('ส่วนลด '+esc(c.name),'−'+money(off),'less'):'')+
 '<div class="billCoupon"><div><b>คูปอง</b><a class="link" href="#coupon">'+(kept.length?'ดูทั้งหมด':'เลือกคูปอง')+'</a></div>'+kept.map(k=>{let w=couponWorth(k),on=c===k;return '<button type="button" role="checkbox" aria-checked="'+on+'"'+(w.why?' disabled':'')+' onclick="useCoupon(\''+(on?'':k.code)+'\');orderBill()"><i></i><span>'+esc(k.name)+(k.sample?' (ตัวอย่าง)':'')+'<small>'+(w.why||'ลด '+money(w.off))+'</small></span></button>'}).join('')+'</div>'+
 '<div class="billTotal"><span>รวมโดยประมาณ</span><b>'+money(all-off+(q?q.fee:0))+'</b></div><button class="cta" id="orderSend">ส่งคำสั่งซื้อ</button><p id="orderTell" role="alert"></p><p class="fine">ยังไม่มีการชำระเงินในขั้นนี้ ร้านจะติดต่อยืนยันราคาและค่าจัดส่งจริงก่อนเริ่มผลิต</p>'
}
function sendOrder(){
 let bad=[];if(!ship.at)bad.push(['shipMap','ปักหมุดจุดจัดส่งบนแผนที่ก่อน']);else if(!shipWayOf(ship.at))bad.push(['shipMap','รอหาเส้นทางสักครู่ แล้วกดอีกครั้ง']);for(let [k,t] of [['name','ใส่ชื่อผู้รับ'],['phone','ใส่เบอร์โทรที่ติดต่อได้'],['address','ใส่บ้านเลขที่และถนน']]){let v=ship[k].trim();if(!v||k==='phone'&&v.replace(/\D/g,'').length<8){bad.push([k,t]);document.querySelector('[data-ship='+k+']').closest('.fld').classList.add('bad')}}
 if(bad.length){$('orderTell').textContent=bad[0][1];let e=$(bad[0][0])||document.querySelector('[data-ship='+bad[0][0]+']');e.scrollIntoView({block:'center',behavior:'smooth'});if(e.matches('input,textarea'))e.focus({preventScroll:true});return}
 if(!user)return login(()=>{location.hash='order';if(page==='order')orderPage();notify('ตรวจรายการแล้วกดส่งคำสั่งซื้อได้เลย')})
 let [lat,lng]=ship.at,data={lat,lng,km:Math.round(shipWay.km)};for(let k of ['name','phone','country','address','district','province','zip','note'])data[k]=String(ship[k]||'').trim()
 if(user){$('orderTell').textContent='เว็บนี้ยังไม่เปิดรับคำสั่งซื้อออนไลน์';return}
 let b=$('orderSend');b.disabled=true;safe(async()=>{try{await sync({items:cart});await sync({items:cart,send:true,ship:data,...(couponOn()?{coupon:couponOn().code}:{})});useCoupon('');edit=-1;orderDone=orders[0].id;orderPage();scrollTo(0,0)}finally{if(b.isConnected)b.disabled=false}})
}
