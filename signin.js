const signShots=[['signin-1.webp','เริ่มแต่งบ้านของคุณ','ออกแบบเฟอร์นิเจอร์ไม้ ปรับขนาด วัสดุ และสีได้เอง เห็นราคาทันที'],['signin-2.webp','ลองวางในห้องก่อนตัดสินใจ','จัดห้อง 3 มิติขนาดเท่าห้องจริง แล้วกลับมาแก้ต่อในเครื่องนี้'],['signin-3.webp','ลองออกแบบก่อนตัดสินใจ','เลือกขนาด วัสดุ และลายไม้ให้เหมาะกับห้องของคุณ']]
const signPath='./photos/'
let signTimer=0,signTick=0
const googleMark='<svg class="gMark" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285f4" d="M45.100 24.500c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800a10.100 10.100 0 0 1-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34a853" d="M24 46c5.900 0 10.900-2 14.500-5.400l-7.100-5.500c-2 1.300-4.500 2.100-7.400 2.100-5.700 0-10.500-3.800-12.300-9H4.400v5.700A22 22 0 0 0 24 46z"/><path fill="#fbbc05" d="M11.700 28.200a13.200 13.200 0 0 1 0-8.400v-5.700H4.400a22 22 0 0 0 0 19.800z"/><path fill="#ea4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 0 0 4.400 14.100l7.300 5.700c1.800-5.200 6.600-9 12.300-9z"/></svg>'
function login(next=account){
 if(!storeFirebaseConfig)return notify('ระบบบัญชียังไม่เปิดให้บริการ')
 let old=$('signin');old?.remove();clearInterval(signTimer);clearInterval(signTick)
 let box=document.createElement('dialog'),email=textOf('tfw.lastEmail')||'',mode='in',busyNow=false,A=null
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
  const up=mode==='up'
  swap.textContent=up?'เข้าสู่ระบบ':'สมัครสมาชิก'
  swap.onclick=()=>{if(!busyNow){email=$('email').value.trim();mode=up?'in':'up';first()}}
  body.innerHTML='<h1 id="signTitle">'+(up?'สมัครสมาชิก':'เข้าสู่ระบบ')+'</h1><p class="signLead">ห้องและตะกร้าเก็บแยกตามบัญชีในเครื่องนี้</p>'+
   '<button type="button" class="signGoogle">'+googleMark+'ดำเนินการด้วย Google</button><div class="signOr top"><span>หรือใช้อีเมล</span></div>'+
   '<form id="login"><label for="email">อีเมล</label><div class="signField"><input style="padding-left:16px" id="email" type="email" autocomplete="username" required placeholder="name@example.com" value="'+esc(email)+'"></div>'+
   '<label style="margin-top:12px" for="pass">รหัสผ่าน</label><div class="signField"><input style="padding-left:16px" id="pass" type="password" required autocomplete="'+(up?'new':'current')+'-password" '+(up?'minlength="8" placeholder="อย่างน้อย 8 ตัวอักษร"':'')+'></div>'+
   (up?'':'<button type="button" class="link" id="forgot">ลืมรหัสผ่าน?</button>')+
   '<p class="signMsg" role="alert"></p><button class="signGo">'+(up?'สมัครและยืนยันอีเมล':'เข้าสู่ระบบ')+'</button></form><button type="button" class="signSkip">ดูต่อโดยไม่เข้าสู่ระบบ</button>'
  body.querySelector('.signSkip').onclick=shut
  const G=body.querySelector('.signGoogle'),go=body.querySelector('.signGo')
  G.disabled=go.disabled=!A
  if(!A)storeAuth().then(a=>{A=a;G.disabled=go.disabled=false}).catch(()=>say('โหลดระบบบัญชีไม่ได้ กรุณาปิดแล้วลองใหม่'))
  G.onclick=()=>submit(G,()=>A.google())
  $('login').onsubmit=e=>{e.preventDefault();email=$('email').value.trim();submit(go,()=>A.password(email,$('pass').value,up))}
  if(!up)$('forgot').onclick=()=>{
   if(!$('email').reportValidity()||!A)return
   run($('forgot'),'กำลังส่ง',async()=>{try{await A.reset($('email').value.trim());say('หากมีบัญชีนี้ โปรดตรวจลิงก์เปลี่ยนรหัสผ่านในอีเมล',true)}catch(e){say(authMessage(e))}})
  }
 }
 function submit(b,action){
  run(b,'กำลังตรวจสอบ',async()=>{
   let profile
   try{profile=await action()}catch(e){say(authMessage(e));return}
   if(!profile){if(box.open){mode='in';first();say('ส่งลิงก์ยืนยันแล้ว เปิดลิงก์ในอีเมลแล้วกลับมาเข้าสู่ระบบ',true)}return}
   if(!box.open){location.reload();return}
   user=profile;plans=[];cart=[];orders=[];edit=-1
   if($('roomDock'))cancelPlan()
   try{await enterAccount()}catch{countCart();notify('โหลดข้อมูลในเครื่องไม่สำเร็จ')}
   if($('intro')){refreshIntro();if(location.hash==='#myrooms')roomList()}else if($('grid'))catalog()
   if(box.open)third()
  })
 }
 function third(){swap.disabled=true;swap.hidden=true;box.querySelector('.signBack').hidden=true;body.innerHTML='<div class="signDone">'+svg('M5 12.500l4.500 4.500L19 7.500')+'</div><h1 id="signTitle">ยินดีต้อนรับ</h1><p class="signLead">เข้าสู่ระบบด้วย '+esc(user.email||email)+' แล้ว</p>';setTimeout(()=>{if(!box.open)return;shut();next()},1100)}
 // the browser's back button closes the page as well
 function shut(){if(box.open)box.close()}
 let gone=()=>{shut()};addEventListener('popstate',gone)
 box.addEventListener('close',()=>{clearInterval(signTimer);clearInterval(signTick);removeEventListener('popstate',gone);box.remove();if(history.state?.signin)history.back()})
 box.querySelector('.signBack').onclick=shut
 first();if(panel.open)panel.close();if(!history.state?.signin)history.pushState({signin:1},'');box.showModal()
}

