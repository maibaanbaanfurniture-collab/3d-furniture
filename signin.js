// The sign-in page: a full page over whatever was open, so a half-finished piece or room is still there afterwards. There are
// no passwords. A six digit code goes to the e-mail address, and the first sign-in also creates the account (Hatchable auth).
const signShots=[['signin-1.webp','เริ่มแต่งบ้านของคุณ','ออกแบบเฟอร์นิเจอร์ไม้ ปรับขนาด วัสดุ และสีได้เอง เห็นราคาทันที'],['signin-2.webp','ลองวางในห้องก่อนตัดสินใจ','จัดห้อง 3 มิติขนาดเท่าห้องจริง แล้วกลับมาแก้ต่อได้ทุกเครื่อง'],['signin-3.webp','ส่งแบบให้ร้านได้ในที่เดียว','เก็บแบบที่ชอบ ขอใบเสนอราคา และดูประวัติคำขอย้อนหลัง']]
const signPath='./photos/'
let signTimer=0,signTick=0
function login(next=account){if(!window.hatchable?.auth){notify('พรีวิว GitHub Pages ใช้งานได้ในโหมดผู้เยี่ยมชมเท่านั้น');return}
 let old=$('signin');old?.remove();clearInterval(signTimer);clearInterval(signTick)
 let box=document.createElement('dialog'),email='',mode='in',busyNow=false,wait=0,A=window.hatchable?.auth
 box.id='signin';box.setAttribute('aria-labelledby','signTitle');document.body.append(box)
 box.innerHTML='<div class="signCard"><section class="signForm"><div class="signTop"><button type="button" class="signBack" aria-label="กลับ">'+svg('M20 12H5M11 6l-6 6 6 6')+'</button><button type="button" class="signSwap"></button></div><div class="signBody"></div></section>'+
 '<section class="signShow" aria-hidden="true">'+signShots.map(([f],i)=>'<div class="shot'+(i?'':' on')+'" data-src="'+signPath+f+'"></div>').join('')+'<div class="signWords">'+signShots.map(([,a,b],i)=>'<div class="'+(i?'':'on')+'"><b>'+a+'</b><p>'+b+'</p></div>').join('')+'</div><div class="signDots">'+signShots.map((s,i)=>'<i class="'+(i?'':'on')+'"></i>').join('')+'</div></section></div>'
 let body=box.querySelector('.signBody'),swap=box.querySelector('.signSwap'),say=(s,good)=>{let m=body.querySelector('.signMsg');if(m){m.textContent=s||'';m.classList.toggle('good',!!good)}}
 // pictures: the first at once, the others while it is on show
 let shots=[...box.querySelectorAll('.shot')],load=i=>{let s=shots[i];if(s.dataset.src){s.style.backgroundImage='url("'+s.dataset.src+'")';delete s.dataset.src}},at=0
 load(0);let turn=i=>{at=i;load(i);load((i+1)%shots.length);for(let l of [shots,box.querySelectorAll('.signWords>div'),box.querySelectorAll('.signDots i')])l.forEach((e,k)=>e.classList.toggle('on',k===i))}
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)signTimer=setInterval(()=>turn((at+1)%shots.length),6500)
 async function run(button,text,fn){
  if(busyNow)return;busyNow=true;let was=button.innerHTML;button.classList.add('busy');button.innerHTML='<i class="spin"></i>'+text;say('')
  try{await fn()}finally{busyNow=false;if(button.isConnected){button.classList.remove('busy');button.innerHTML=was}}
 }
 function first(){
  clearInterval(signTick);let up=mode==='up';swap.hidden=false;swap.textContent=up?'เข้าสู่ระบบ':'สมัครสมาชิก';swap.onclick=()=>{email=$('email').value.trim();mode=up?'in':'up';first()}
  body.innerHTML='<h1 id="signTitle">'+(up?'สมัครสมาชิก':'เข้าสู่ระบบ')+'</h1><p class="signLead">'+(up?'กรอกอีเมลเพียงช่องเดียว บัญชีจะพร้อมใช้ทันทีที่ยืนยันรหัส':'ยินดีต้อนรับ กรอกอีเมลเพื่อรับรหัสเข้าบัญชีของคุณ')+'</p>'+
  '<form id="login" novalidate><label for="email">อีเมล</label><div class="signField">'+svg('M3 6h18v12H3zM3.500 6.500L12 13l8.500-6.500')+'<input id="email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="name@example.com" value="'+esc(email)+'"></div><p class="signMsg" role="alert"></p><button class="signGo">'+(up?'สร้างบัญชี':'รับรหัสยืนยัน')+'</button></form>'+
  '<ul class="signPerks"><li>'+svg('M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5zM12 15v2')+'ไม่ต้องตั้งหรือจำรหัสผ่าน</li><li>'+svg('M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4')+'สินค้าในตะกร้ายังอยู่ครบ</li></ul><div class="signOr"><span>หรือ</span></div><button type="button" class="signSkip">ดูต่อโดยไม่เข้าสู่ระบบ</button>'
  body.querySelector('.signSkip').onclick=shut
  $('login').onsubmit=e=>{e.preventDefault();let q=$('email');email=q.value.trim();if(!email||!q.checkValidity()){q.setAttribute('aria-invalid','true');q.focus();return say(email?'อีเมลไม่ถูกต้อง ตัวอย่างที่ใช้ได้ name@example.com':'กรอกอีเมลก่อนนะครับ')}
   run(body.querySelector('.signGo'),'กำลังส่งรหัส',async()=>{try{await A.startLogin({email});wait=30;second()}catch{say('ส่งรหัสไม่สำเร็จ ตรวจอีเมลหรืออินเทอร์เน็ตแล้วลองอีกครั้ง')}})}
  $('email').oninput=e=>{e.target.removeAttribute('aria-invalid');say('')}
  if(matchMedia('(pointer:fine)').matches)$('email').focus()
 }
 function second(){
  swap.hidden=true
  body.innerHTML='<h1 id="signTitle">กรอกรหัส 6 หลัก</h1><p class="signLead">ส่งไปที่ <b>'+esc(email)+'</b><br>หากไม่พบ ลองดูในกล่องสแปม</p><form id="verify" novalidate><div class="signCode"><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="รหัส 6 หลัก">'+'<span></span>'.repeat(6)+'</div><p class="signMsg" role="alert"></p><button class="signGo" disabled>เข้าสู่ระบบ</button></form><div class="signMore"><button type="button" id="again"></button><button type="button" id="other">เปลี่ยนอีเมล</button></div>'
  if(A?.note)say(A.note,true)
  let code=$('code'),cells=[...body.querySelectorAll('.signCode span')],go=body.querySelector('.signGo'),again=$('again')
  let draw=()=>{let v=code.value;cells.forEach((c,i)=>{c.textContent=v[i]||'';c.classList.toggle('at',document.activeElement===code&&i===Math.min(5,v.length));c.classList.toggle('has',i<v.length)});go.disabled=v.length<6}
  let left=()=>{again.disabled=wait>0;again.textContent=wait>0?'ขอรหัสใหม่ได้ใน '+wait+' วินาที':'ขอรหัสใหม่'};left();clearInterval(signTick);signTick=setInterval(()=>{if(!again.isConnected)return clearInterval(signTick);if(wait>0){wait--;left()}},1000)
  code.oninput=()=>{code.value=code.value.replace(/\D/g,'').slice(0,6);say('');body.querySelector('.signCode').classList.remove('bad');draw();if(code.value.length===6)$('verify').requestSubmit()}
  code.onfocus=code.onblur=code.onkeyup=draw
  $('other').onclick=first
  again.onclick=()=>run(again,'กำลังส่ง',async()=>{try{await A.startLogin({email});wait=30;say('ส่งรหัสใหม่แล้ว',true)}catch{say('ส่งรหัสไม่สำเร็จ ลองอีกครั้ง')}}).then(left)
  $('verify').onsubmit=e=>{e.preventDefault();if(code.value.length<6)return
   run(go,'กำลังตรวจรหัส',async()=>{
    let r;try{r=await A.verifyCode({email,code:code.value})}catch(x){if(!box.open)return;code.value='';body.querySelector('.signCode').classList.add('bad');say(A?.note||'รหัสไม่ถูกต้องหรือหมดอายุ ลองอีกครั้งหรือขอรหัสใหม่');code.focus();return}
    user=r.user;if($('roomDock'))cancelPlan();chosen=null
    try{plans=await api('rooms');if($('intro'))refreshIntro();await sync();await mergeGuest()}catch{notify('เข้าสู่ระบบแล้ว แต่โหลดข้อมูลบางส่วนไม่สำเร็จ ลองรีเฟรชหน้า')}
    third()
   }).then(()=>{if(code.isConnected)draw()})}
  code.focus();draw()
 }
 function third(){swap.hidden=true;box.querySelector('.signBack').hidden=true;body.innerHTML='<div class="signDone">'+svg('M5 12.500l4.500 4.500L19 7.500')+'</div><h1 id="signTitle">ยินดีต้อนรับ</h1><p class="signLead">เข้าสู่ระบบด้วย '+esc(user.email||email)+' แล้ว</p>';setTimeout(()=>{if(!box.open)return;shut();next()},1100)}
 // the browser's back button closes the page as well
 function shut(){if(box.open)box.close()}
 let gone=()=>{shut()};addEventListener('popstate',gone)
 box.addEventListener('close',()=>{clearInterval(signTimer);clearInterval(signTick);removeEventListener('popstate',gone);box.remove();if(history.state?.signin)history.back()})
 box.querySelector('.signBack').onclick=()=>$('verify')?first():shut()
 first();if(panel.open)panel.close();if(!history.state?.signin)history.pushState({signin:1},'');box.showModal()
}
