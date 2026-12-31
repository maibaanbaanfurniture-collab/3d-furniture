// Coupons. The shop writes its real ones into this list and the page, the basket and the request fill themselves in.
// {code:'WELCOME10', name:'ลูกค้าใหม่', percent:10 (or baht:500), min:5000, most:1500, until:'2027-03-31', room:1, note:'...'}
//   code A-Z 0-9 -, 3 to 20 long · min: smallest total · most: largest discount for a percentage · room: only that room's furniture
// The shop always checks the coupon again before it confirms the price; nothing is paid on this site.
const coupons=[]
// shown in the preview only, to see what the page looks like
const couponSamples=[{code:'SAMPLE-10',name:'ส่วนลดทั้งร้าน',percent:10,min:5000,most:2000,note:'ใช้ได้กับเฟอร์นิเจอร์ทุกหมวด'},{code:'SAMPLE-500',name:'ลดค่าชุดห้องนอน',baht:500,min:15000,room:1,note:'เฉพาะแบบในหมวดห้องนอน'},{code:'SAMPLE-DIY',name:'สายประกอบเอง',percent:5,min:0,most:300,room:7,note:'เฉพาะแบบในหมวด DIY'}].map(c=>({...c,sample:true}))
const couponList=()=>coupons.length?coupons:window.hatchable?.auth?.note?couponSamples:[]
const couponOver=c=>c.until&&new Date(c.until+'T23:59:59+07:00')<new Date()
let couponBag=[],couponPick='';try{let v=JSON.parse(localStorage.getItem('tfw.coupons')||'{}');couponBag=Array.isArray(v.bag)?v.bag:[];couponPick=v.pick||''}catch{}
const keepCoupons=()=>{try{localStorage.setItem('tfw.coupons',JSON.stringify({bag:couponBag,pick:couponPick}))}catch{}touchSaves(2500)}
const couponBy=code=>couponList().find(c=>c.code===code)
const cartTotal=()=>cart.reduce((n,v)=>n+cost(v)*v.qty,0)
// how much a coupon takes off this basket, or what is still missing
function couponWorth(c){
 let sum=cart.filter(v=>!c.room||products[v.id].room===c.room).reduce((n,v)=>n+cost(v)*v.qty,0)
 if(couponOver(c))return {why:'หมดอายุแล้ว'}
 if(!sum)return {why:cart.length?'ในตะกร้ายังไม่มีสินค้าหมวด'+rooms[c.room]:'ตะกร้ายังว่าง'}
 if(sum<(c.min||0))return {why:'เพิ่มอีก '+money(c.min-sum)+' เพื่อใช้คูปองนี้'}
 return {off:Math.min(sum,c.baht||Math.min(Math.round(sum*c.percent/100),c.most||1e9))}
}
const couponOn=()=>{let c=couponPick&&couponBy(couponPick);return c&&couponWorth(c).off?c:null}
function useCoupon(code){couponPick=code;if(code&&!couponBag.includes(code))couponBag.push(code);keepCoupons()}
const couponGives=c=>c.baht?money(c.baht):c.percent+'%'
const couponTerms=c=>[c.min?'ขั้นต่ำ '+money(c.min):'ไม่มีขั้นต่ำ',c.percent&&c.most?'ลดสูงสุด '+money(c.most):'',c.room?'หมวด'+rooms[c.room]:'',c.until?'ถึง '+new Date(c.until+'T12:00:00+07:00').toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'2-digit'}):''].filter(Boolean)
// ---- the page
function couponPage(){
 let list=couponList(),ticket='M3 7h18v3.500a1.700 1.700 0 0 0 0 3.400V17H3v-3.100a1.700 1.700 0 0 0 0-3.400zM14.500 7v2M14.500 11v2M14.500 15v2'
 app.innerHTML='<div class="wrap couponPage"><div class="couponTop"><div><h1>คูปองส่วนลด</h1><p>เก็บไว้ก่อน แล้วเลือกใช้ตอนสั่งซื้อ</p></div><form id="couponForm" novalidate><label for="couponCode">มีรหัสจากร้าน</label><div><input id="couponCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="กรอกรหัสคูปอง"><button>เก็บคูปอง</button></div><p role="status" id="couponMsg"></p></form></div>'+
 '<div class="couponBar"><div class="pageTabs couponTabs" role="tablist"><button role="tab" data-tab="all" aria-selected="true">ทั้งหมด</button><button role="tab" data-tab="mine" aria-selected="false">ที่เก็บไว้ <i></i></button></div>'+(list.some(c=>c.sample)?'<p class="couponSample">คูปองในหน้านี้เป็นตัวอย่าง จะเปลี่ยนเป็นของจริงเมื่อร้านกำหนด</p>':'')+'</div><div class="couponGrid" id="couponGrid"></div></div>'
 let tab='all',grid=$('couponGrid'),mine=()=>list.filter(c=>couponBag.includes(c.code))
 function show(){
  let l=tab==='mine'?mine():list;app.querySelector('.couponTabs i').textContent=mine().length
  app.querySelectorAll('.couponTabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab))
  grid.innerHTML=l.map(c=>{let have=couponBag.includes(c.code),over=couponOver(c),on=couponPick===c.code
   return '<article class="pass'+(over?' over':on?' on':have?' have':'')+'"><div class="passTop"><p class="passOff"><small>ลด</small><b>'+couponGives(c)+'</b></p><h2>'+esc(c.name)+'</h2><p>'+esc(c.note||'')+'</p></div><div class="passCut" aria-hidden="true"></div><div class="passEnd"><ul>'+couponTerms(c).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><div><code>'+esc(c.code)+'</code>'+(over?'<span>หมดอายุแล้ว</span>':'<button type="button" data-code="'+esc(c.code)+'">'+(on?'เลือกใช้อยู่':have?'ใช้คูปองนี้':'เก็บคูปอง')+'</button>')+'</div></div></article>'}).join('')||
  '<div class="blankPage">'+svg(ticket)+'<h2>'+(tab==='mine'?'ยังไม่ได้เก็บคูปอง':'ตอนนี้ยังไม่มีคูปอง')+'</h2><p>'+(tab==='mine'?'กด “เก็บคูปอง” ที่ใบที่อยากใช้ หรือกรอกรหัสที่ได้จากร้าน':'เมื่อร้านออกคูปองใหม่จะขึ้นที่หน้านี้')+'</p><a class="cta" href="#design">ไปเลือกเฟอร์นิเจอร์</a></div>'
 }
 app.querySelector('.couponTabs').onclick=e=>{let b=e.target.closest('button');if(b){tab=b.dataset.tab;show()}}
 grid.onclick=e=>{let b=e.target.closest('[data-code]');if(!b)return;let code=b.dataset.code
  if(!couponBag.includes(code)){couponBag.push(code);keepCoupons();show();return grid.querySelector('[data-code="'+code+'"]')?.focus()}
  let w=couponWorth(couponBy(code));useCoupon(code);show();basket();if(w.why)notify(w.why)}
 $('couponForm').onsubmit=e=>{e.preventDefault();let code=$('couponCode').value.trim().toUpperCase(),c=couponBy(code),msg=$('couponMsg')
  if(!code)msg.textContent='กรอกรหัสก่อนนะครับ';else if(!c)msg.textContent='ไม่พบรหัสนี้ ตรวจตัวอักษรอีกครั้ง';else if(couponOver(c))msg.textContent='คูปองนี้หมดอายุแล้ว';else{if(!couponBag.includes(code))couponBag.push(code);keepCoupons();$('couponCode').value='';msg.textContent='เก็บ '+c.name+' แล้ว';tab='mine';show()}}
 show()
}
// ---- the end of the basket: the coupons that were kept, and what is left to pay
function basketSum(){
 let all=cartTotal(),c=couponOn(),off=c?couponWorth(c).off:0,kept=couponBag.map(couponBy).filter(c=>c&&!couponOver(c))
 return '<div class="cartCoupon section"><div class="row"><b>คูปอง</b><a class="link" href="#coupon" onclick="panel.close()">'+(kept.length?'ดูคูปองทั้งหมด':'เลือกคูปอง')+'</a></div>'+kept.map(k=>{let w=couponWorth(k),on=c===k;return '<button type="button" role="checkbox" aria-checked="'+on+'"'+(w.why?' disabled':'')+' onclick="useCoupon(\''+(on?'':k.code)+'\');basket()"><i></i><span><b>'+esc(k.name)+(k.sample?' (ตัวอย่าง)':'')+'</b><small>'+(w.why||'ลด '+money(w.off))+'</small></span></button>'}).join('')+'</div>'+
 (off?'<div class="row"><span>ราคาสินค้า</span><span>'+money(all)+'</span></div><div class="row"><span>ส่วนลด '+esc(c.name)+'</span><span class="less">−'+money(off)+'</span></div>':'')+'<div class="row section"><b>รวมโดยประมาณ</b><h2>'+money(all-off)+'</h2></div>'
}
