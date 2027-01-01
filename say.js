// What a person or a pet has to say stands in a small speech bubble at its own head, not in a message somewhere on the page.
// head() gives the place of the head in the world, or nothing while the speaker cannot be seen; the words then come as a message.
function speaker(scene,head,host,over=()=>0){
 let el=null,timer=0
 const shut=()=>{clearTimeout(timer);el?.remove();el=null}
 function place(){
  if(!el)return;let p=head(),cam=scene.userData.cam||scene.userData.walkCam,c=$('space'),room=host();if(!p||!cam||!c||!room)return void(el.style.visibility='hidden')
  let q=p.clone().project(cam),a=c.getBoundingClientRect(),b=room.getBoundingClientRect(),w=el.offsetWidth/2+10,x=(1+q.x)*a.width/2+a.left-b.left,y=(1-q.y)*a.height/2+a.top-b.top-over(),to=Math.max(w,Math.min(b.width-w,x)),top=el.offsetHeight+62
  el.style.visibility=q.z>1||x<-20||x>b.width+20?'hidden':'';el.style.transform='translate('+to.toFixed(1)+'px,'+Math.max(top,y).toFixed(1)+'px)';el.style.setProperty('--tail',Math.max(-w+26,Math.min(w-26,x-to)).toFixed(1)+'px')
 }
 function say(text,ms=2800){
  if(!text)return;if(!head()||!host()){if(typeof notify==='function')notify(text);return}
  shut();el=document.createElement('div');el.className='saying';el.setAttribute('role','status');el.innerHTML='<p></p>';el.firstChild.textContent=text;host().append(el);place();timer=setTimeout(()=>{if(!el)return;el.classList.add('bye');timer=setTimeout(shut,180)},ms)
 }
 return {say,place,shut,get on(){return !!el}}
}
// the few words for what does not work
const sayings={way:'มีของขวางทาง',bed:'เตียงเล็กไป',edge:'ริมเตียงเต็มแล้ว',seat:'ที่นั่งเต็มแล้ว',sofa:'โซฟาไม่ว่าง',onSeat:'มีของวางบนที่นั่ง',onBed:'มีของวางบนเตียง',high:'สูงไป เอื้อมไม่ถึง',far:'เอื้อมไม่ถึง',kids:'อันนี้ของเด็กนะ',call:'เดี๋ยวเรียกให้นะ',came:'มาแล้ว',wait:'รอแป๊บนะ',busy:'ขอใช้ก่อนนะ',
 rack:'ขอราวตากผ้าก่อน',rackFar:'เดินไปราวไม่ถึง',basket:'ขอตะกร้าผ้าก่อน',washer:'ขอเครื่องซักผ้าก่อน',rackFull:'ราวเต็มแล้ว เก็บผ้าก่อนนะ',washing:'รอซักเสร็จก่อนนะ',washerFar:'เดินไปเครื่องซักไม่ถึง',washed:'ซักเสร็จแล้ว ไปตากกัน',washedOnly:'ซักเสร็จแล้ว',hung:'ตากเสร็จแล้ว',folded:'เก็บผ้าเสร็จแล้ว',
 cup:'ขอแก้วก่อน',fruit:'ผลไม้หมดแล้ว',water:'ต้นไม้สูงไป รดไม่ถึง',can:'ขอบัวรดน้ำก่อน'}
const petSay=(kind,text)=>(kind==='dog'?'โฮ่ง! ':'เหมียว ')+text
// news of the room, told by whoever stands nearest to it
function tellRoom(scene,text,it){
 let p=it?.root.getWorldPosition(new T.Vector3()),l=(scene.userData.person?.crew.list||[]).filter(o=>o.shown),far=o=>{let q=o.spot();return p?Math.hypot(q.x-p.x,q.z-p.z):0};l.sort((a,b)=>far(a)-far(b));if(l[0])l[0].say(text);else if(typeof notify==='function')notify(text)
}
