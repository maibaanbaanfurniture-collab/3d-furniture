function mountRoomCamera(scene,viewer,mode,mini){
 const custom=typeof mode==='object',bed=mode==='bedroom',outline=custom?roomShape(mode):null
 const host=mini?$('intro'):$('hero'),take=document.createElement('button')
 take.className='takeRoomPhoto';take.title='ถ่ายห้อง 6 มุมฟรีบนอุปกรณ์นี้';take.setAttribute('aria-label','ถ่ายภาพห้อง')
 take.innerHTML='<svg viewBox="0 0 24 24"><path d="M3.5 6.5h3l2-3h7l2 3h3a1.5 1.5 0 0 1 1.5 1.6v10.4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a1.5 1.5 0 0 1 1.5-1.5Z"/><circle cx="12" cy="13" r="4.1"/></svg><span>ถ่ายภาพห้อง</span>'
 host.append(take)
 const box=document.createElement('dialog')
 box.className='photoLab';box.setAttribute('aria-label','ภาพถ่ายห้อง')
 box.innerHTML='<div class="photoBar"><strong>ภาพถ่ายห้อง</strong><button class="dismiss" aria-label="ปิดภาพตัวอย่าง"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18 18 6"/></svg></button></div>'+
 '<div class="proof"><img hidden alt="ภาพถ่ายห้อง"><div role="status" class="scanState">กำลังจัดมุมกล้อง…</div><button class="step before" aria-label="ภาพก่อนหน้า">‹</button><button class="step after" aria-label="ภาพถัดไป">›</button></div>'+
 '<div class="film"></div><div class="photoBar result"><div><strong class="resolution"></strong><small role="status"></small></div><div class="photoActions"><button class="queueRender" hidden title="บันทึกภาพมุมนี้ใน Hatchable เพื่อสั่งเจนผ่านแชต">ส่งมุมนี้ไปรอ GPT</button><button class="freeAI" hidden>นำภาพเข้าเอง</button><button class="compareRoom" hidden></button><a class="savePhoto" hidden>ดาวน์โหลดทั้งหมด</a></div></div><div class="photoNote queueHint" hidden role="status"></div><div class="photoNote manual" hidden></div>'
 document.body.append(box)
 const get=s=>box.querySelector(s),proof=get('img'),status=get('.scanState'),save=get('.savePhoto'),compare=get('.compareRoom'),note=get('.manual'),film=get('.film')
 const next=()=>new Promise(r=>requestAnimationFrame(r))
 let seq=0,urls=[],album=[],idx=0,ai=true,zipUrl
 function url(blob){let u=URL.createObjectURL(blob);urls.push(u);return u}
 function close(){
  clearTimeout(poll);seq++;scene.userData.capturing=false;take.disabled=false
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[];album=[];film.replaceChildren();proof.removeAttribute('src');save.removeAttribute('href');zipUrl=null
 }
 box.onclose=close;get('.dismiss').onclick=()=>box.close()
 box.onclick=e=>{if(e.target===box){let r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}}
 function overview(){
  let w=custom?mode.w:bed?5.52:6.64,d=custom?mode.d:5.48,h=custom?wallHigh(mode)+.02:bed?3:3.1
  let ext=new T.Box3(new T.Vector3(-w/2-(custom?.12:0),-.21,-d/2-(custom?.12:0)),new T.Vector3(w/2,h,d/2))
  let center=ext.getCenter(new T.Vector3()),side=Math.max(w,d,h),a=custom?Math.atan2(d,w):.756,tilt=custom?.92:.69
  let dir=new T.Vector3(Math.sin(a)*Math.cos(tilt),Math.sin(tilt),Math.cos(a)*Math.cos(tilt))
  let cam=new T.OrthographicCamera(-1,1,1,-1,.01,12*side)
  cam.position.copy(center).addScaledVector(dir,5*side);cam.lookAt(center);cam.updateMatrixWorld()
  let b=ext.applyMatrix4(cam.matrixWorldInverse),size=b.getSize(new T.Vector3()),asp=1.42
  cam.top=Math.max(size.x/asp,size.y)*.537;cam.bottom=-cam.top;cam.right=asp*cam.top;cam.left=-cam.right;cam.updateProjectionMatrix()
  return {cam,asp,isolated:true}
 }
 // rooms that are not a plain rectangle: look for five places with the widest view that differ from each other
 function openViews(){
  let foot=[...(scene.userData.items?.values()||[])].filter(t=>!onWall(t.rec.v)&&!isLoose(t.rec.v)).map(t=>({x:t.rec.x,z:t.rec.z,r:Math.max(t.rec.v.w,t.rec.v.d)/200,h:t.rec.v.h,fx:Math.sin(t.rec.deg*Math.PI/180),fz:Math.cos(t.rec.deg*Math.PI/180)})),glass=[...(scene.userData.items?.values()||[])].filter(t=>isWindow(t.rec.v)).map(t=>t.rec),g=Math.max(.3,Math.sqrt(outline.area/160)),spots=[],cams=[]
  for(let x=-mode.w/2+g/2;x<mode.w/2;x+=g)for(let z=-mode.d/2+g/2;z<mode.d/2;z+=g){if(!outline.inside(x,z,.02))continue;spots.push([x,z,foot.find(f=>Math.hypot(f.x-x,f.z-z)<f.r)]);if(outline.inside(x,z,Math.min(.24,mode.w*.1,mode.d*.1))&&!foot.some(f=>f.h>70&&Math.hypot(f.x-x,f.z-z)<f.r+.25))cams.push([x,z])}
  let sees=(a,b)=>{let n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12);for(let i=1;i<n;i++)if(!outline.inside(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true},list=[]
  for(let c of cams){let seen=spots.filter(q=>sees(c,q)).map(q=>({q,d:Math.hypot(q[0]-c[0],q[1]-c[1]),a:Math.atan2(q[0]-c[0],q[1]-c[1])}));for(let k=0;k<16;k++){let a=k*Math.PI/8-Math.PI,sum=0,x=0,z=0;for(let s of seen){let t=Math.abs(Math.atan2(Math.sin(s.a-a),Math.cos(s.a-a)));if(t>.45||s.d<.5)continue;let f=s.q[2],w=(!f?1:(c[0]-f.x)*f.fx+(c[1]-f.z)*f.fz>.1?3.2:.6)*Math.min(3,s.d);sum+=w;x+=s.q[0]*w;z+=s.q[1]*w}for(let f of foot){let d=Math.hypot(f.x-c[0],f.z-c[1]),t=Math.atan2(f.x-c[0],f.z-c[1])-a;if(f.h>60&&d<f.r+1.1&&Math.cos(t)>.6)sum*=.3}for(let g of glass)if(Math.hypot(g.x-c[0],g.z-c[1])<1.15+g.v.w/250)sum*=.35;if(sum)list.push({c,a,sum,t:[x/sum,z/sum]})}}
  let out=[];while(out.length<5&&list.length){let best=list.reduce((m,s)=>{let k=s.sum*out.reduce((f,o)=>f*(1-.85*Math.exp(-(Math.hypot(o.c[0]-s.c[0],o.c[1]-s.c[1])**2)/1.6-(1-Math.cos(o.a-s.a))*1.6)),1);return !m||k>m.k?{k,s}:m},null).s;out.push(best);list.splice(list.indexOf(best),1)}
  let b=Math.min(1,Math.sqrt(outline.area)*.3);return out.map((s,i)=>[s.c[0],Math.min([1.45,1.3,1.5,1.25,1.4][i],b+.4),s.c[1],s.t[0],b*.82,s.t[1],37])
 }
 function frames(){
 if(outline?.cut){let v=openViews();if(v.length)return v}
 if(custom||scene.userData.edited){
 let w=custom?mode.w:bed?5.2:6.4,d=custom?mode.d:5.2,X=w*.46,Z=d*.46
 let items=scene.children.filter(m=>m.userData.uid).map(m=>m.position)
 let look=(x,z,tx,tz,k,h,f)=>{
 let p=items.slice().sort((a,b)=>Math.hypot(a.x-tx,a.z-tz)-Math.hypot(b.x-tx,b.z-tz)).find(a=>Math.hypot(a.x-x,a.z-z)>Math.min(w,d)*.35)
 let b=Math.min(1.07,Math.min(w,d)*.34)
 return [x,Math.min(h,b+.12*Math.min(w,d)),z,p?p.x*k+tx*(1-k):tx,b,p?p.z*k+tz*(1-k):tz,f]}
 return [look(X,Z,-X*.48,-Z*.48,.1,1.45,35),look(0,Z,0,-Z,.42,1.3,34),look(X,0,-X,0,.45,1.28,34),look(-X,Z,X*.43,-Z*.7,.65,1.49,32),look(X,-Z,-X*.55,Z*.45,.8,1.15,31)]
 }
 return bed?[
 [2.44,1.4,2.55,-.81,.99,-.73,36],
 [-.35,1.29,2.52,-.49,1.03,-2.1,35],
 [2.48,1.17,.46,-2.25,.86,.84,33],
 [1.05,1.38,.99,-.36,1.07,-2.05,29],
 [.54,1.13,-.4,-2.11,.66,1.16,31]
 ]:[
 [0,1.4,3.52,0,.99,-1.6,35],
 [2.4,1.4,2.32,-.48,.95,-1.37,35],
 [-2.36,1.34,2.36,.21,.95,-1.44,35],
 [.42,1.12,1.41,.06,.59,-.69,30],
 [2.7,1.5,.84,-1.15,.96,-1.39,34]
 ]
 }
 function shoot(pose){
 let hidden=[],walls=[],bg=scene.background,cut=!pose
 try{
 scene.userData.renderPhoto=true;scene.background=null;scene.userData.suite?.hide(true);scene.userData.ghosts?.(cut?custom?Math.atan2(mode.d,mode.w):.756:null,custom?.92:.69)
 scene.traverse(m=>{if(m.visible&&(m.isSkinnedMesh||m.userData.resident&&m.material?.transparent||m.userData.exterior||cut&&m.userData.windowBackdrop)){hidden.push(m);m.visible=false}})
 let spec
 if(cut)spec=overview()
 else{
 let [x,y,z,a,b,d,f]=pose,cam=new T.PerspectiveCamera(f,1.5,.012,400)
 cam.position.set(x,y,z);cam.lookAt(a,b,d);cam.updateMatrixWorld();spec={cam,asp:1.5}
 if(custom)scene.userData.world=aroundRoom(mode);let W=custom?mode.w:bed?5.2:6.4,D=custom?mode.d:5.2,H=custom?wallHigh(mode):bed?2.94:3.12
 function add(x,y,z,w,h,d,color){
 let m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);scene.add(m);walls.push(m)}
 let plain=bed?'#655951':'#e1d6c5',wall=key=>custom?wallTone(mode,key):plain
 if(!custom||hasRoof(mode))add(0,H+.02,0,W+.48,.04,D+.48,bed?'#99887c':'#ebdfcd')
 const shut=key=>!custom||sideOf(mode,key)==='wall'
 if(outline?.cut)for(let q of outline.open.filter(q=>shut(q.key)))q.k==='R'?add(q.p+.03,H/2,(q.a+q.b)/2,.06,H,q.b-q.a,wall(q.key)):add((q.a+q.b)/2,H/2,q.p+.03,q.b-q.a,H,.06,wall(q.key))
 else{if(shut('R0'))add(W/2+.04,H/2,0,.06,H,D+.3,wall('R0'))
 if(z<D/2&&shut('F0'))add(0,H/2,D/2+.04,W+.3,H,.06,wall('F0'))}
 }
 let {cam,asp,isolated}=spec,W=Math.min(2040,renderer?.capabilities.maxTextureSize||2040),H=Math.round(W/asp)
 const src=document.createElement('canvas'),photo=document.createElement('canvas')
 photo.width=W;photo.height=H
 render3(src,scene,cam,W,H)
   let ctx=photo.getContext('2d',{alpha:false})
   if(isolated){
    let bg=ctx.createRadialGradient(W*.48,H*.57,H*.1,W*.5,H*.54,W*.68)
    bg.addColorStop(0,'#988277');bg.addColorStop(1,'#292526');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
    ctx.shadowColor='#170e0990';ctx.shadowBlur=W*.022;ctx.shadowOffsetY=H*.019
   }else{ctx.fillStyle='#b6a691';ctx.fillRect(0,0,W,H)}

 ctx.drawImage(src,0,0,W,H);src.width=src.height=1
 finishRoomImage(photo,ctx,isolated)
 return photo
 }finally{scene.userData.world=null;scene.userData.suite?.hide(false);hidden.forEach(m=>m.visible=true);scene.background=bg;scene.userData.renderPhoto=false;walls.forEach(m=>{scene.remove(m);m.geometry.dispose()})}
 }

 let poll,canQueue=false
 const request=get('.queueRender'),hint=get('.queueHint')
 async function renderAPI(body){
 let r=await fetch('./api/room-render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
 }
 function queueUI(){
 let a=album[idx];request.hidden=!canQueue||!a?.key||!!a.real||!!a.job
 hint.hidden=!a?.job||!!a.real
 if(!hint.hidden)hint.textContent='รอคำสั่งในแชต · พิมพ์ “เจนภาพห้อง #'+a.job+' ของ TFW Furniture” ในแชตนี้ เมื่อเสร็จแล้วภาพจะแสดงที่นี่'
 }
 async function pollJobs(id){
 clearTimeout(poll)
 if(id!==seq||!box.open)return
 try{
 let jobs=await renderAPI({action:'list',keys:album.map(a=>a.key)})
 if(id!==seq)return
 canQueue=true;let updated=false
 for(let job of jobs){
 let a=album.find(v=>v.key===job.snapshot);if(!a||a.real)continue
 a.job=job.id
 if(job.ready){
 let result=await renderAPI({action:'preview',key:a.key})
 if(id!==seq)return
 if(result.image){
 let file=new Blob([Uint8Array.from(atob(result.image),x=>x.charCodeAt(0))],{type:'image/png'})
 let real=await decoded(file);if(id!==seq)return
 a.real={file:real.file,url:url(real.file)};updated=true
 }
 }
 }
 queueUI()
 if(updated){ai=true;show(idx);save.hidden=true;await pack(id)}
 }catch(e){if(id===seq&&e.message==='403')canQueue=false}
 if(id===seq&&album.some(a=>a.job&&!a.real))poll=setTimeout(()=>pollJobs(id),12000)
 }
 request.onclick=async()=>{
 let a=album[idx],i=idx,id=seq
 request.disabled=true
 try{
 let bmp=await createImageBitmap(a.file),c=document.createElement('canvas')
 c.width=1120;c.height=Math.round(1120*bmp.height/bmp.width)
 c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close()
 if(seq!==id)return
 let r=await renderAPI({action:'queue',key:a.key,angle:i+1,image:c.toDataURL('image/jpeg',.89).split(',')[1]})
 if(seq!==id)return
 a.job=r.id;queueUI();pollJobs(id)
 }catch{if(seq===id){hint.hidden=false;hint.textContent='ส่งภาพไม่สำเร็จ โปรดลองอีกครั้ง'}}
 finally{request.disabled=false}
 }
 async function queueInit(id){
 let list=album.slice()
 try{for(let a of list){
 let hash=await crypto.subtle.digest('SHA-256',await a.file.arrayBuffer())
 a.key=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')
 }
 if(id===seq)await pollJobs(id)
 }catch{}
 }
 function show(i){
 if(!album.length)return
 idx=(i+album.length)%album.length
 queueUI();let item=album[idx],real=ai&&item.real
 single.href=item.url;single.download='room-0'+(idx+1)+'.png'
 get('.angleName').textContent='มุมที่ '+(idx+1)+' · '+item.name
 feedback.textContent=''
 proof.src=real?item.real.url:item.url;proof.hidden=false;status.hidden=true
 get('.resolution').textContent=(idx+1)+' / 6　'+item.name+' · '+(real?'AI':'3D')
 compare.hidden=!item.real;compare.textContent=real?'ดูต้นแบบ 3D':'ดูภาพสมจริง'
 ;[...film.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===idx)))
 }
 compare.onclick=()=>{ai=!ai;show(idx)}
 get('.before').onclick=()=>show(idx-1);get('.after').onclick=()=>show(idx+1)
 box.onkeydown=e=>{if(e.target.tagName==="TEXTAREA")return;if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)}
 let start=0
 proof.onpointerdown=e=>{start=e.clientX;proof.setPointerCapture(e.pointerId)}
 proof.draggable=false;proof.onpointerup=e=>{let dx=e.clientX-start;if(Math.abs(dx)>36)show(idx+(dx<0?1:-1))}
 async function pack(id){
 let files=[]
 album.forEach((a,i)=>{files.push(['0'+(i+1)+'-model.png',a.file]);if(a.real)files.push(['0'+(i+1)+'-photo.png',a.real.file])})
 let zip=await roomArchive(files);if(id!==seq)return
 if(zipUrl)URL.revokeObjectURL(zipUrl)
 save.href=zipUrl=url(zip);save.download='TFW-Furniture-'+Date.now()+'.zip';save.textContent='ดาวน์โหลด '+files.length+' ภาพ · ZIP';save.hidden=false
 }
 async function decoded(blob){
  let bmp=await createImageBitmap(blob)
  try{
   let c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height
   c.getContext('2d').drawImage(bmp,0,0)
   let file=await new Promise(r=>c.toBlob(r,'image/png'))
   if(!file)throw Error('PNG')
   return {file,width:c.width,height:c.height}
  }finally{bmp.close()}
 }


 const free=get('.freeAI')
 note.innerHTML='<strong class="angleName"></strong><p>แนบภาพมุมนี้ใน ChatGPT แล้ววางคำสั่งเพื่อสร้างภาพสมจริง ใช้โควตาตามบัญชีของคุณ เว็บไม่ส่งภาพอัตโนมัติ</p><div class="freeSteps"><a class="single">บันทึกภาพมุมนี้</a><button class="copyText">คัดลอกคำสั่ง</button><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">เปิด ChatGPT ↗</a><button class="bring">นำภาพกลับมาเทียบ</button></div><input hidden type="file" accept="image/png,image/jpeg,image/webp"><textarea aria-label="คำสั่งสร้างภาพ" readonly hidden></textarea><div class="feedback" role="status"></div>'
 const single=get('.single'),feedback=get('.feedback'),picker=get('input'),field=get('textarea')
 free.onclick=()=>{note.hidden=!note.hidden;free.setAttribute('aria-expanded',String(!note.hidden));if(!note.hidden)note.scrollIntoView({block:'nearest'})}
 field.value='สร้างภาพถ่ายสถาปัตยกรรมที่สมจริงจากภาพห้อง 3D ที่แนบ รักษามุมกล้อง อัตราส่วนภาพ สัดส่วน สี ผังห้อง ตำแหน่งและจำนวนเฟอร์นิเจอร์ทุกชิ้นตามต้นฉบับ เปลี่ยนวัสดุให้เหมือนไม้จริง ผ้าจริง และของใช้จริง ใช้แสงธรรมชาติ เงาสัมผัสและแสงสะท้อนที่สมจริง ไม่เพิ่มหรือลบวัตถุ ห้ามใส่ข้อความ ลายน้ำ หรือกรอบ ส่งเฉพาะภาพถ่าย'
 get('.copyText').onclick=async()=>{try{await navigator.clipboard.writeText(field.value);feedback.textContent='คัดลอกแล้ว · แนบภาพและวางคำสั่งใน ChatGPT'}catch{field.hidden=false;field.focus();field.select();feedback.textContent='เลือกคัดลอกข้อความด้านบน'}}
 get('.bring').onclick=()=>picker.click()
 picker.onchange=async()=>{
 let f=picker.files[0],id=seq,i=idx,item=album[i];picker.value=''
 if(!f||!item)return
 if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>20*1024*1024){feedback.textContent='เลือก PNG, JPG หรือ WebP ขนาดไม่เกิน 20 MB';return}
 get('.bring').disabled=true
 try{
 let result=await decoded(f)
 if(id!==seq)return
 if(item.real)URL.revokeObjectURL(item.real.url)
 item.real={file:result.file,url:url(result.file)};ai=true;show(i)
 save.hidden=true;await pack(id)
 if(id===seq)feedback.textContent='เพิ่มภาพมุมนี้ใน ZIP แล้ว · กดดูต้นแบบ 3D เพื่อเปรียบเทียบ'
 }catch{if(id===seq)feedback.textContent='นำเข้าภาพไม่สำเร็จ ลองเลือกไฟล์อีกครั้ง'}
 finally{get('.bring').disabled=false}
 }
 async function capture(){
 let id=++seq;idx=0;ai=true;canQueue=false;hint.hidden=request.hidden=true
 free.hidden=true;proof.hidden=save.hidden=compare.hidden=note.hidden=true;status.hidden=false;status.textContent='กำลังจัดมุมกล้อง…'
 let info=get('small');info.textContent='';get('.resolution').textContent='ภาพถ่ายห้อง'
 let poses=[...frames(),null],names=custom||scene.userData.edited?['มุมหลัก','ด้านหน้า','ด้านข้าง','มุมเฉียง','มุมย้อน','ผังห้อง']:bed?['มุมหลัก','มุมทำงาน','มุมพักผ่อน','โต๊ะทำงาน','ข้างเตียง','ผังห้อง']:['หน้าตรง','มุมหน้าต่าง','มุมโคมไฟ','โต๊ะกลาง','มุมพักผ่อน','ผังห้อง']
 for(let i=0;i<6;i++){
 let b=document.createElement('button');b.disabled=true;b.textContent='0'+(i+1);b.setAttribute('aria-label',names[i]);b.onclick=()=>show(i);film.append(b)}
 try{
 for(let i=0;i<6;i++){
 info.textContent='กำลังถ่ายภาพ '+(i+1)+' / 6'
 await next();await next();if(seq!==id)return
 let c=shoot(poses[i]),file=await new Promise(r=>c.toBlob(r,'image/png'))
 if(seq!==id)return
 if(!file)throw Error()
 let t=document.createElement('canvas');t.width=216;t.height=144;t.getContext('2d').drawImage(c,0,0,216,144)
 let btn=film.children[i];btn.replaceChildren(t);btn.disabled=false
 album.push({file,width:c.width,height:c.height,url:url(file),name:names[i]});c.width=c.height=1
 if(!i)show(0)
 }
 await pack(id)
 }catch(e){if(id!==seq)return;info.textContent='ถ่ายภาพไม่ครบ กรุณาปิดแล้วลองใหม่';if(album.length)await pack(id);return}
 info.textContent='ถ่ายครบ 6 มุม · ฟรีบนอุปกรณ์นี้'
 free.hidden=false;free.setAttribute('aria-expanded','false');field.hidden=true;queueInit(id)
 }
 take.onclick=()=>{if(box.open||studio?.moving)return;scene.userData.capturing=true;take.disabled=true;box.showModal();capture()}
 return ()=>{close();take.remove();box.remove()}
}
// Contact shadows from neighbouring depths in the software renderer.
function softenRoomCorners(data,z,w,h,cam){
 const a=cam.projectionMatrix.elements,planes=new Float32Array(w*h)
 for(let i=0;i<z.length;i++)planes[i]=z[i]===Infinity?0:cam.isPerspectiveCamera?a[14]/(z[i]+a[10]):(a[14]-z[i])/a[10]
 const scale=w/1400,offsets=[]
 for(let j=0;j<12;j++){
  let r=(j<4?3:j<8?9:22)*scale,t=j*2.4
  offsets.push(Math.round(r*Math.cos(t))+w*Math.round(r*Math.sin(t)))
 }
 let edge=Math.ceil(23*scale)
 for(let y=edge;y<h-edge;y++)for(let i=y*w+edge;i<(y+1)*w-edge;i++){
  let d=planes[i];if(!d)continue
  let shade=0
  for(let j=0;j<offsets.length;j++){
   let da=d-planes[i+offsets[j]],db=d-planes[i-offsets[j]],s=da+db
   if(s>.005&&s<.62)shade+=Math.min(1,s*23)*(1-s/.62)
  }
  let fade=Math.min(1,(Math.min(i%w,w-1-i%w,y,h-1-y)-edge)/edge)
  let f=Math.max(.75,1-shade*.047*fade)
  for(let j=i*4;j<i*4+3;j++)data[j]*=f
 }
}
function finishRoomImage(canvas,ctx,isolated){
 let w=canvas.width,h=canvas.height
 // Extract highlights only, then diffuse a small amount of warm light.
 let small=document.createElement('canvas');small.width=Math.ceil(w/7);small.height=Math.ceil(h/7)
 let c=small.getContext('2d',{willReadFrequently:true});c.drawImage(canvas,0,0,small.width,small.height)
 let hi=c.getImageData(0,0,small.width,small.height),data=hi.data
 for(let i=0;i<data.length;i+=4){
  let amount=Math.max(0,(data[i]*.39+data[i+1]*.5+data[i+2]*.11-165)/90)
  data[i]*=amount;data[i+1]*=amount*.88;data[i+2]*=amount*.76
 }
 c.putImageData(hi,0,0)
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.18
 ctx.filter='blur('+Math.round(w*.012)+'px)';ctx.drawImage(small,0,0,w,h);ctx.restore()
 let grad=ctx.createRadialGradient(w*.5,h*.48,h*.22,w*.5,h*.48,Math.hypot(w,h)*.55)
 grad.addColorStop(0,'#180e0400');grad.addColorStop(.62,'#1b0e0406');grad.addColorStop(1,isolated?'#150b061d':'#150b0636')
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
}

async function roomArchive(files){
let parts=[],central=[],offset=0,total=0
function block(n){let buf=new Uint8Array(n),v=new DataView(buf.buffer);return [buf,(i,x)=>v.setUint16(i,x,true),(i,x)=>v.setUint32(i,x,true)]}
let table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i})
for(let [name,file] of files){
let path=new TextEncoder().encode(name),bytes=new Uint8Array(await file.arrayBuffer()),crc=-1
for(let i=0;i<bytes.length;i++)crc=table[(crc^bytes[i])&255]^(crc>>>8)
let [local,u,w]=block(30);w(0,0x04034b50);u(4,20);u(12,33);w(14,~crc);w(18,bytes.length);w(22,bytes.length);u(26,path.length)
let [entry,s,t]=block(46);t(0,0x02014b50);s(4,20);entry.set(local.subarray(4),6);t(42,offset)
parts.push(local,path,bytes);central.push(entry,path);offset+=30+path.length+bytes.length;total+=46+path.length
}
let [end,s,t]=block(22);t(0,0x06054b50);s(8,files.length);s(10,files.length);t(12,total);t(16,offset)
return new Blob([...parts,...central,end],{type:'application/zip'})
}