// About the shop, told with photographs. What is still empty here is simply left out of the page, so it completes itself as the
// shop fills it in. at: where the shop is (its pin on Google Maps); facebook: full link of the page, its posts then show by themselves;
// works: pieces the shop has made, newest first: {img:'/photos/works/1.webp', title:'ตู้โชว์ไม้สัก', link:'https://facebook.com/…'}
const shop={name:'TFW Furniture',place:'ร้านไม้ บ้านบ้าน',at:[13.8916754,100.7035292],map:'https://maps.app.goo.gl/uvSZBE7dW6mQg4UN9',facebook:'',address:'',phone:'',line:'',email:'',hours:'',works:[]}
const aboutPhotos='photos/'
const aboutCalm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function about(){
 let icon={pin:'M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',tel:'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z',chat:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',mail:'M3 6h18v12H3zM3 7l9 6 9-6'}
 let line=(i,label,html)=>html?'<div class="factLine">'+svg(icon[i])+'<div><small>'+label+'</small>'+html+'</div></div>':''
 let facts=line('pin','ที่ตั้งร้าน','<b>'+esc(shop.place)+'</b>'+(shop.address?'<p>'+esc(shop.address)+'</p>':''))+line('tel','โทร',shop.phone&&'<a href="tel:'+esc(shop.phone.replace(/[^\d+]/g,''))+'">'+esc(shop.phone)+'</a>')+line('chat','LINE',shop.line&&'<a href="https://line.me/R/ti/p/'+encodeURIComponent(shop.line)+'" target="_blank" rel="noopener">'+esc(shop.line)+'</a>')+line('mail','อีเมล',shop.email&&'<a href="mailto:'+esc(shop.email)+'">'+esc(shop.email)+'</a>')+line('clock','เวลาเปิด',shop.hours&&'<p>'+esc(shop.hours)+'</p>')
 let works=shop.works.slice(0,7),n=v=>v.toLocaleString('th-TH'),pic=k=>aboutPhotos+'about/'+k+'.webp'
 // a heading whose words come to light one after the other while it is scrolled past
 let words=t=>{let cut=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('th',{granularity:'word'}).segment(t)].map(q=>q.segment):[t];return cut.map(w=>/^\s+$/.test(w)?' ':'<span>'+w+'</span>').join('')}
 app.innerHTML='<div class="aboutPage">'+
 '<section class="abHero" data-k="hero"><div class="abFrame"><img src="'+aboutPhotos+'signin-2.webp" alt="ห้องนั่งเล่นที่ตกแต่งด้วยไม้" fetchpriority="high"></div><div class="abHeroText"><div class="abTitle"><h1><span><i>ไม้ชิ้นเดียวกัน</i></span><span><i>ไม่มีบ้านไหนเหมือนกัน</i></span></h1><p class="abRule"><span>สั่งทำได้ตามขนาดจริง ทุกเซนติเมตร</span></p></div><div class="abActs"><a class="cta" href="#design">เริ่มออกแบบ</a><a class="abGlass" href="#guide">ดูวิธีใช้งาน</a></div></div></section>'+
 '<section class="abStory wrap"><figure class="abPic rv unveil"><img src="'+aboutPhotos+'signin-1.webp" alt="ตู้ไม้เข้าผนังสองข้างโซฟา" loading="lazy"></figure><div><h2 class="abLit" data-k="lit">'+words('เราเชื่อว่าของในบ้าน')+'<br>'+words('ควรทำมาเพื่อบ้านหลังนั้น')+'</h2><p class="rv">ตู้ที่ชนฝ้าพอดี โต๊ะที่ลอดหน้าต่างได้ ชั้นที่เข้ามุมใต้บันได งานแบบนี้หาซื้อสำเร็จรูปยาก เราจึงให้คุณปรับแบบเองบนจอ เห็นในห้องขนาดจริง แล้วช่างของร้านทำตามแบบนั้น</p></div></section>'+
 '<section class="abPlay" id="abPlay"><div class="abPlayIn"><div class="abStage"><canvas id="abPiece" role="img" aria-label="ตู้เสื้อผ้า 3 มิติ เปลี่ยนตามตัวเลือก"></canvas><canvas class="abVeil" aria-hidden="true"></canvas><p class="abRead"><b id="abSize"></b><span>ราคาประเมิน <b id="abCost"></b></span></p></div><div class="abSteps"><h2 class="rv">ตู้ใบเดียว<br>ปรับได้ทุกส่วน</h2>'+
 [['กว้างเท่าผนังของคุณ','พิมพ์ขนาดเป็นเซนติเมตร ตู้เปลี่ยนตามทันที ไม่ต้องเลือกจากไซซ์สำเร็จรูป','w',[[160,'160 ซม.'],[200,'200 ซม.'],[240,'240 ซม.']]],
  ['เปลี่ยนหน้าบาน เปลี่ยนทั้งห้อง','มีลายหน้าบานให้เลือก '+frontKinds.length+' ลาย ใช้ทั้งตู้หรือเฉพาะบานเดียวก็ได้','fr',[['flute','ลอนถี่'],['cane','หวายสาน'],['grid','กระจกช่อง'],['frame','กรอบบาน']]],
  ['ไม้และสีที่เข้ากับบ้าน','เลือกวัสดุก่อน แล้วเลือกจาก '+paints.length+' สีในการ์ดสีของร้าน','tone',aboutTones().map(([h,t])=>[h,t])],
  ['ข้างในก็เป็นของคุณ','ย้ายชั้น ใส่ลิ้นชัก เพิ่มราวแขวน ตามของที่จะเก็บจริง','open',[[1,'เปิดตู้'],[0,'ปิดตู้']]]].map(([a,b,k,list],i)=>'<div class="abStep" data-step="'+i+'"><h3>'+a+'</h3><p>'+b+'</p><div class="abPick'+(k==='tone'?' dots':'')+'" role="group" aria-label="'+a+'">'+list.map(([v,t])=>'<button type="button" data-set="'+k+'" data-v="'+(v??'')+'" aria-pressed="false"'+(k==='tone'?' aria-label="'+t+'" title="'+t+'"><i style="background-color:'+(v||'#c99f74')+'"'+(v&&paintOf(v)?.kind!=='stain'?'':' class="grain"')+'></i>':'>'+t)+'</button>').join('')+'</div>'+(i===3?'<a class="abMore" href="#design/8" id="abGo">ออกแบบตู้ใบนี้ต่อ</a>':'')+'</div>').join('')+'</div></div></section>'+
 '<section class="abWay" data-k="wide"><div class="wrap"><h2 class="rv">จากไอเดียถึงหน้าบ้าน</h2><ol class="rv draw">'+[['เลือกและปรับแบบ','ขนาด สี ลายหน้าบาน และฟังก์ชัน จากแบบตั้งต้น '+n(goods.length)+' แบบ','make','หน้าปรับแต่งตู้เสื้อผ้าบนมือถือ'],['ลองในห้องจริง','สร้างห้องตามขนาดบ้าน วางของ แล้วเดินชมข้างใน','room','ห้องนั่งเล่นที่จัดในระบบ'],['ร้านยืนยัน','ตรวจแบบและราคากับคุณก่อนเริ่มทุกครั้ง','plan','แบบ 2 มิติพร้อมขนาด'],['ทำและจัดส่ง','ส่งฟรี '+shipRule.free+' กม. แรก และส่งได้ทั่วประเทศ','home','ตู้เสื้อผ้าในห้องนอน']].map(([a,b,k,alt],i)=>'<li style="--i:'+i+'"><figure><img src="'+pic(k)+'" alt="'+alt+'" loading="lazy"></figure><h3>'+a+'</h3><p>'+b+'</p></li>').join('')+'</ol></div></section>'+
 (works.length||shop.facebook?'<section class="abWorks wrap"><div class="abHead rv"><h2>ผลงานจากร้าน</h2>'+(shop.facebook?'<a class="abMore" href="'+esc(shop.facebook)+'" target="_blank" rel="noopener">ดูทั้งหมดในเพจ</a>':'')+'</div><div class="abPosts'+(shop.facebook?' live':'')+'">'+(shop.facebook?'<iframe title="โพสต์ล่าสุดจากเพจ" loading="lazy" src="https://www.facebook.com/plugins/page.php?href='+encodeURIComponent(shop.facebook)+'&tabs=timeline&width=500&height=640&small_header=true&adapt_container_width=true&hide_cover=true&show_facepile=false&locale=th_TH" allow="encrypted-media; picture-in-picture; web-share"></iframe>':'')+
 works.map((w,i)=>{let t=w.link?'a':'div';return '<'+t+' class="abPost rv pop" style="--i:'+i%4+'"'+(w.link?' href="'+esc(w.link)+'" target="_blank" rel="noopener"':'')+'><img src="'+esc(w.img)+'" alt="'+esc(w.title||'ผลงานของร้าน')+'" loading="lazy">'+(w.title?'<b>'+esc(w.title)+'</b>':'')+'</'+t+'>'}).join('')+'</div></section>':'')+
 '<section class="abWhere wrap"><div class="whereMap rv unveil" id="aboutMap"></div><div class="abCard rv"><h2>แวะมาคุยกันที่ร้าน</h2>'+facts+'<a class="cta" href="'+esc(shop.map)+'" target="_blank" rel="noopener">นำทางด้วย Google Maps</a><div class="abFare" role="img" aria-label="ส่งฟรี '+shipRule.free+' กิโลเมตรแรก หลังจากนั้น '+shipRule.rate+' บาทต่อกิโลเมตร"><div><b>ส่งฟรี</b><small>'+shipRule.free+' กม. แรก</small></div><div><b>'+shipRule.rate+' บาท / กม.</b><small>หลังจากนั้น</small></div></div><dl><div><dt>กรุงเทพฯ และปริมณฑล</dt><dd>ไม่เกิน '+money(shipRule.near)+'</dd></div><div><dt>ต่างจังหวัดและทั่วโลก</dt><dd>ไม่เกิน '+money(shipRule.far)+'</dd></div></dl></div></section>'+
 '<section class="abEnd" data-k="wide"><img src="'+aboutPhotos+'signin-3.webp" alt="ห้องนอนพร้อมชั้นหนังสือเข้ามุม" loading="lazy"><div class="abEndText"><h2 class="rv">ห้องของคุณ<br>อยากให้เป็นแบบไหน</h2><div class="abActs rv"><a class="cta" href="#home">เริ่มจากห้องของคุณ</a></div></div></section></div>'
 let root=app.firstElementChild;mapBox($('aboutMap'),{shop:shop.at,zoom:mapKey?16:7});aboutMotion(root);aboutPiece($('abPlay'));pageIn()
}
// wood as it is, a stain and three paints: all from the card of the shop
const aboutTones=()=>[[null,'ไม้ยางพารา'],['#4e3218','ย้อมสีโอ๊คเข้ม'],[nearestPaint('#bfc8b3',true).hex,'พ่นสีเขียวเทา'],[nearestPaint('#4b5e5d',true).hex,'พ่นสีเขียวเข้ม'],[nearestPaint('#fbfbf8',true).hex,'พ่นสีขาว']]
// what the visitor made of the cupboard goes along to the designer
let madeHere=null
// A page comes in softly, once, when it is opened from another one; going on within it does not play it again
let pageShown=''
function pageIn(){if(pageShown===page)return;pageShown=page;if(aboutCalm())return;let b=document.body;b.classList.add('enter');requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>b.classList.remove('enter'),1500)))} // counted from the first picture: a big room takes a while to build
// what comes up the first time it is reached (.rv) and what follows the scrolling (data-k: --k from 0 to 1)
function aboutMotion(root){
 if(aboutCalm()||typeof IntersectionObserver!=='function')return
 root.classList.add('moves')
 // what is still closed (.unveil) has no size to look for: the part it stands in tells
 let eye=new IntersectionObserver(l=>{for(let q of l)if(q.isIntersecting){let e=q.target;if(e.matches('.rv:not(.unveil)'))e.classList.add('in');for(let u of e.querySelectorAll(':scope>.unveil'))u.classList.add('in');eye.unobserve(e)}},{rootMargin:'0px 0px -14% 0px',threshold:.1});root.querySelectorAll('.rv').forEach(e=>eye.observe(e.matches('.unveil')?e.parentElement:e))
 let wait=0,ease=t=>t*t*(3-2*t),fit=(a,b,v)=>Math.max(0,Math.min(1,(v-a)/(b-a))),list=[...root.querySelectorAll('[data-k]')].map(e=>({e,k:-1,way:e.dataset.k,bits:e.dataset.k==='lit'?[...e.querySelectorAll('span')]:null}))
 let run=()=>{wait=0;if(!root.isConnected){removeEventListener('scroll',ask);removeEventListener('resize',ask);eye.disconnect();return}
  let vh=innerHeight;if(scrollY+vh>document.documentElement.scrollHeight-60)root.lastElementChild.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));for(let q of list){let r=q.e.getBoundingClientRect();if(r.bottom<-80||r.top>vh+80)continue
   let k=q.way==='hero'?fit(0,r.height*.85,-r.top):q.way==='lit'?fit(vh*.86,vh*.34,r.top+r.height*.3):ease(fit(vh,vh*.3,r.top));if(Math.abs(k-q.k)<.002)continue;q.k=k
   if(q.bits)q.bits.forEach((b,i)=>b.classList.toggle('on',k*(q.bits.length+1)>i+.6));else q.e.style.setProperty('--k',k.toFixed(3))}},ask=()=>{wait||=requestAnimationFrame(run)}
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);run()
}
// One cupboard that changes while the visitor reads on: the same model, sizes and prices as in the designer
function aboutPiece(box){
 let c=$('abPiece'),veil=box.querySelector('.abVeil'),base=products[8],calm=aboutCalm(),steps=[...box.querySelectorAll('.abStep')]
 let now={w:140,h:205,d:60,open:0,fr:null,tone:null},want={...now},own={w:200,h:230,fr:'flute',tone:aboutTones()[2][0],open:1},met=new Set(),step=-1
 let specOf=q=>{let v={...(q.tone?inTone(base,q.tone):base),w:Math.round(q.w),h:Math.round(q.h),d:q.d};if(q.fr)v.fr={door:q.fr};return full(v)}
 let scene=null,cam=new T.PerspectiveCamera(19,1,.2,90),hold=new T.Group(),body=null,extras=null,movers=[],made={w:1,h:1},price=0,seen=false,frame=0,last=0,slow=0,yaw=.86,toYaw=.86,lines=0
 const ease=t=>t*t*(3-2*t)
 function build(){
  let v=specOf(now),t0=performance.now();hold.clear();body=furniture(showcase(v),true);hold.add(calmGlow(body));movers=nameMovers(body.userData.movers||[]).filter(m=>m.type==='door'||m.type==='drawer');made={w:now.w,h:now.h};extras=null;swing();slow=performance.now()-t0
 }
 function swing(){
  if(now.open>.02&&!extras){let v=specOf(now);extras=new T.Group();for(let g of examples(v)){g.position.y+=body.userData.lift||0;extras.add(g)}hold.add(extras)}
  if(extras)extras.visible=now.open>.02;setExamples(body,specOf(now),now.open>.02);movers.forEach((m,i)=>m.set(ease(Math.max(0,Math.min(1,now.open*1.35-i*.1)))))
 }
 // width and height, as the designer writes them: thin lines that end in a tick, with the figure on a dark tag
 function measures(g,W,H,k){
  let p=(x,y,z)=>{let q=new T.Vector3(x,y,z).project(cam);return [(q.x+1)/2*W,(1-q.y)/2*H]},w=now.w/200,h=now.h/100,d=now.d/200,s=W/(c.clientWidth||W);g.save();g.globalAlpha=k;g.strokeStyle='#ff6a2b';g.lineWidth=1.6*s;g.font='600 '+Math.round(13*s)+'px "IBM Plex Sans Thai",sans-serif';g.textAlign='center';g.textBaseline='middle'
  for(let [a,b,t] of [[p(-w,0,d+.16),p(w,0,d+.16),'กว้าง '+Math.round(now.w)+' ซม.'],[p(-w-.16,0,d),p(-w-.16,h,d),'สูง '+Math.round(now.h)+' ซม.']]){let l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*6*s,ny=(b[0]-a[0])/l*6*s,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2
   g.beginPath();g.moveTo(...a);g.lineTo(...b);for(let q of [a,b]){g.moveTo(q[0]-nx,q[1]-ny);g.lineTo(q[0]+nx,q[1]+ny)}g.stroke();let tw=g.measureText(t).width+20*s,th=27*s;g.fillStyle='#171412';g.beginPath();g.roundRect(mx-tw/2,my-th/2,tw,th,8*s);g.fill();g.fillStyle='#fff';g.fillText(t,mx,my+s)}
  g.restore()
 }
 function draw(){
  let r=Math.min(devicePixelRatio,2),W=Math.round(c.clientWidth*r),H=Math.round(c.clientHeight*r);if(W<20||H<20||!body)return
  cam.aspect=W/H;let half=Math.tan(cam.fov*Math.PI/360),far=Math.max(3.02/2/half,2.78/2/half/cam.aspect)*1.02,p=.2,mid=1.1;cam.position.set(Math.sin(yaw)*Math.cos(p)*far,mid+Math.sin(p)*far,Math.cos(yaw)*Math.cos(p)*far);cam.lookAt(0,mid-.02,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  hold.scale.set(now.w/made.w,now.h/made.h,1);render3(c,scene,cam,W,H);if(lines>.02)measures(c.getContext('2d'),W,H,lines)
 }
 const near=(a,b,k,e)=>Math.abs(a-b)<e?b:a+(b-a)*k
 function tick(t){
  frame=0;if(!box.isConnected||!seen||!scene)return;let dt=Math.min(.05,(t-last)/1000||.016);last=t;let q=calm?1:1-Math.exp(-dt*6)
  let w=near(now.w,want.w,q,.3),h=near(now.h,want.h,q,.3),still=w===want.w&&h===want.h,grew=w!==now.w||h!==now.h;now.w=w;now.h=h
  if(grew||made.w!==now.w||made.h!==now.h)if(still||slow<9&&Math.abs(now.w-made.w)+Math.abs(now.h-made.h)>3)build()
  if(now.open!==want.open){now.open=calm?want.open:Math.max(0,Math.min(1,now.open+Math.sign(want.open-now.open)*dt*1.15));if(Math.abs(now.open-want.open)<.02)now.open=want.open;swing()}
  yaw=near(yaw,toYaw,calm?1:1-Math.exp(-dt*5),.002);let on=step<1?1:0;lines=near(lines,on,calm?1:1-Math.exp(-dt*7),.02)
  let goal=cost(specOf(want));price=price?near(price,goal,calm?1:1-Math.exp(-dt*8),6):goal;$('abSize').textContent=Math.round(now.w)+' × '+now.d+' × '+Math.round(now.h)+' ซม.';$('abCost').textContent=money(price===goal?goal:Math.round(price/10)*10)
  draw();if(!still||now.open!==want.open||yaw!==toYaw||lines!==on||price!==goal)ask()
 }
 let ask=()=>{if(!frame&&seen&&scene)frame=requestAnimationFrame(tick)}
 // another front or colour: the old picture melts into the new one
 function change(p){
  let melt='fr' in p&&p.fr!==now.fr||'tone' in p&&p.tone!==now.tone;Object.assign(want,p)
  if(melt&&scene){if(!calm){veil.width=c.width;veil.height=c.height;veil.getContext('2d').drawImage(c,0,0);veil.getAnimations().forEach(a=>a.cancel());veil.animate([{opacity:1},{opacity:0}],{duration:620,easing:'ease-out'})}now.fr=want.fr;now.tone=want.tone;build();finer()}
  marks();ask()
 }
 let finer=()=>woodsFiner(specOf(now),()=>{if(box.isConnected){ask()}})
 function marks(){for(let b of box.querySelectorAll('[data-set]')){let k=b.dataset.set,v=b.dataset.v;b.setAttribute('aria-pressed',String((k==='w'||k==='open')?Number(v)===want[k]:(v||null)===want[k]))}}
 box.onclick=e=>{let b=e.target.closest('[data-set]');if(!b)return;let k=b.dataset.set,v=b.dataset.v;v=k==='w'||k==='open'?Number(v):v||null;if(k==='w')own.h=v===160?215:v===200?230:240;own[k]=v;met.add(k);change(k==='w'?{w:v,h:own.h}:{[k]:v})}
 // the step that is being read makes its change the first time it is reached; what the visitor picks stays
 function reach(i){if(i===step)return;step=i;steps.forEach((s,j)=>s.classList.toggle('now',j===i));let k=['w','fr','tone','open'][i],p={};for(let q of ['w','fr','tone','open'].slice(0,i+1))if(!met.has(q)){met.add(q);if(q==='w')Object.assign(p,{w:own.w,h:own.h});else p[q]=own[q]}if(met.has('open')&&k!=='open')p.open=0;else if(k==='open')p.open=own.open;change(p)}
 let eye=new IntersectionObserver(l=>{for(let q of l)if(q.isIntersecting)reach(+q.target.dataset.step)},{rootMargin:matchMedia('(max-width:900px)').matches?'-66% 0px -24%':'-46% 0px -46%'});steps.forEach(s=>eye.observe(s))
 let view=new IntersectionObserver(l=>{seen=l.at(-1).isIntersecting;if(seen)ask()},{rootMargin:'60px'});view.observe(c)
 let turn=()=>{if(!box.isConnected){removeEventListener('scroll',turn);eye.disconnect();view.disconnect();size.disconnect();return}let r=box.getBoundingClientRect(),k=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight||1)));toYaw=.78-.46*k;if(Math.abs(toYaw-yaw)>.004)ask()},size=new ResizeObserver(ask);size.observe(c);addEventListener('scroll',turn,{passive:true})
 $('abGo').onclick=()=>{madeHere=specOf(want)}
 marks();Promise.resolve(here(base)&&Object.hasOwn(meshes,'Props')?0:bring(base,'Props')).then(()=>{if(!box.isConnected)return;scene=new T.Scene();let key=lights(scene,false);key.position.set(-2.7,9,3.6);let floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.2}));floor.rotation.x=-Math.PI/2;floor.position.y=-.002;floor.receiveShadow=true;scene.add(floor,hold);build();c.classList.add('ready');finer();turn();ask()}).catch(e=>console.warn('about',e))
}
