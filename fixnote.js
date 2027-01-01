// The note about something that cannot be made: a card beside the model, a line from it to the very spot, green and red marks where
// fittings would go, and a green frame round the nearest place that works. check.js says what is wrong and knows the way out.
let fixHover=null,fixAsk=null,fixAside=new Set(),fixDrawn='',fixPassed='',fixWait=0
const fixId=e=>e.id+e.kind,fixArt='M12 3.500 22 20H2zM12 10v4.500M12 17.300v.01'
// the issue whose card is open: that of the chosen part, else the one that was asked for
function fixActive(list){let id=siz?sizeId():stage?.chosen>=0?'leaf|add:'+stage.chosen:null;return list.find(e=>e.id===id&&!fixAside.has(fixId(e)))||list.find(e=>fixId(e)===fixAsk)||null}
function drawFix(cam,lift,W,H,pad){
 let layer=$('fixLayer');if(!layer)return;let busy=!!stage?.dragging,list=isProp(o)||isWindow(o)||isDecor(o)?[]:fixList(o),e=fixActive(list),svg_=layer.firstChild,card=$('fixCard'),phone=matchMedia('(max-width:760px)').matches,de=siz?$('dimEdit'):$('fxCard'),V=new T.Vector3(),at=p=>{V.set(p[0],p[1]+lift,p[2]).project(cam);return [(V.x+1)/2*W,(1-V.y)/2*H]}
 $('viewer')?.classList.toggle('faulty',!!(siz&&list.some(x=>x.id===sizeId())));let f1=x=>x.toFixed(1),path=l=>'M'+l.map(p=>at(p).map(f1).join(' ')).join('L')+'Z',cube=b=>[[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]].map(q=>'M'+q.map(i=>at([b[i&1],b[2+(i>>1&1)],b[4+(i>>2)]]).map(f1).join(' ')).join('L')).join(''),face=(x0,x1,y0,y1,z)=>path([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]]),html=''
 // where two of them are over each other
 for(let x of list)if(x.area){let s=x.area,c=[[s.u0,s.y0],[s.u1,s.y0],[s.u1,s.y1],[s.u0,s.y1]].map(([u,y])=>faceAt(s.f,u,y,s.at+.018));html+='<path class="fBad" d="'+path(c)+'"/>'}
 // the part under the mouse
 if(siz&&fixHover&&!busy&&fixHover!==sizeId()){let k=fixHover,q=k.startsWith('leaf|')?leavesOf(o).find(q=>'leaf|'+q.key===k):looseItems(o).find(q=>'pc|'+q.id===k);if(q)html+='<path class="fHover" d="'+(q.key?face(q.x0,q.x1,q.y0,q.y1,q.z+.004):cube(q.box))+'"/>'}
 let way=e&&!busy?wayOut.get(fixSig(o)+e.id+e.kind):null
 if(e&&!busy&&way===undefined&&!fixWait)fixWait=setTimeout(()=>{fixWait=0;let l=fixList(o),n=fixActive(l);if(n&&!stage?.dragging)fixFor(o,n);fixDrawn='';stage?.redraw?.()},40)
 if(way){if(way.frame)html+='<path class="fGood" d="'+face(...way.frame.slice(0,4),way.frame[4]+.006)+'"/>';if(way.cube)html+='<path class="fGood" d="'+cube(way.cube)+'"/>'}
 let marks=(siz||e)&&(e||busy&&list.find(x=>x.id===sizeId()))?.marks
 if(marks)for(let m of marks){let [x,y]=at(m).map(f1);html+='<g class="'+(m[3]?'fOk':'fNo')+'" transform="translate('+x+' '+y+')"><circle r="8.500"/><path d="'+(m[3]?'M-3.500 .3-.8 3 3.800-2.600':'M-3-3 3 3M3-3-3 3')+'"/></g>'}
 // the others wait as small signs that can be tapped
 let pins=layer.children[1],show=busy?[]:list.filter(x=>x!==e);while(pins.children.length>show.length)pins.lastChild.remove();show.forEach((x,i)=>{let b=pins.children[i];if(!b){b=document.createElement('button');b.type='button';b.innerHTML=svg(fixArt);pins.append(b)}let [X,Y]=at(x.p);b.className=x.soft?'soft':'';b.setAttribute('aria-label',(x.q.label||x.q.name||'')+' '+x.title+' แตะเพื่อดู');b.onclick=()=>fixShow(x);b.style.transform='translate(-50%,-50%) translate('+f1(Math.max(18,Math.min(W-18,X)))+'px,'+f1(Math.max(18,Math.min(H-18,Y)))+'px)'})
 // on a phone the card is the head of the sheet with the arrows, so the model stays in sight
 let dock=!!(e&&!busy&&phone&&de&&!de.hidden);for(let x of [$('dimEdit'),$('fxCard')])x?.classList.toggle('asked',dock&&x===de);card.classList.toggle('dock',dock);let home=dock?document.body:$('viewer');if(card.parentNode!==home)home.append(card)
 if(!e||busy){card.hidden=true;fixDrawn=''}
 else{
  let sig=fixSig(o)+fixId(e)+(way===undefined?'…':way?'1':'0');if(fixDrawn!==sig){fixDrawn=sig;card.className='fixCard'+(e.soft?' soft':'')+(dock?' dock':'');card.innerHTML='<header>'+svg(fixArt)+'<b>'+esc(e.title)+'</b><button type="button" class="fixShut" aria-label="ปิดกล่องนี้ไว้ก่อน">'+svg('M6 6l12 12M18 6 6 18')+'</button></header><p>'+esc(e.why)+'</p><p class="need">'+svg('M5 12.500l4.500 4.500L19 7.500')+esc(e.need)+'</p>'+(way===null?'<p class="none">ในขนาดนี้ไม่มีที่ว่างที่ทำได้ ลองย่อชิ้นนี้หรือย้ายชิ้นอื่นก่อน</p>':'<button type="button" class="fixGo"'+(way?'':' disabled')+'><b>'+(way?.name||'ปรับให้ผลิตได้')+'</b><small>'+(way?esc(way.say):'กำลังหาที่ที่ทำได้')+'</small></button>');card.querySelector('.fixShut').onclick=()=>{fixAside.add(fixId(e));fixAsk=null;stage?.redraw?.()};let go=card.querySelector('.fixGo');if(go)go.onclick=()=>fixApply(e)}
  card.hidden=false
  // beside the part, where there is room, never on top of it and never under the size card
  let q=e.q,b=q.key&&!q.off?[q.x0,q.x1,q.y0,q.y1,q.z,q.z]:q.box&&e.kind!=='tip'?q.box:[e.p[0]-.1,e.p[0]+.1,e.p[1],e.p[1]+.1,e.p[2],e.p[2]],c=[0,1,2,3,4,5,6,7].map(i=>at([b[i&1],b[2+(i>>1&1)],b[4+(i>>2)]])),R=[Math.min(...c.map(p=>p[0])),Math.min(...c.map(p=>p[1])),Math.max(...c.map(p=>p[0])),Math.max(...c.map(p=>p[1]))],host=$('viewer').getBoundingClientRect(),low=H-(phone?52:78),area=[phone?8:16,phone?6:66,phone||!siz?W-(phone?8:16):W-372,low-6],w=card.offsetWidth,h=card.offsetHeight,P=at(e.p)
  let hit=(x,y,r)=>Math.max(0,Math.min(x+w,r[2])-Math.max(x,r[0]))*Math.max(0,Math.min(y+h,r[3])-Math.max(y,r[1])),fc=$('fxCard'),own=fc&&!fc.hidden&&fc.offsetWidth?(r=>[r.left-host.left,r.top-host.top,r.right-host.left,r.bottom-host.top])(fc.getBoundingClientRect()):null,good=way?.frame||way?.cube?(()=>{let g=way.cube||[...way.frame,way.frame[4]],l=[0,1,2,3].map(i=>at([g[i&1],g[2+(i>>1)],g[5]]));return [Math.min(...l.map(p=>p[0])),Math.min(...l.map(p=>p[1])),Math.max(...l.map(p=>p[0])),Math.max(...l.map(p=>p[1]))]})():null,fit=(x,a,z)=>Math.max(a,Math.min(Math.max(a,z),x)),best=null
  for(let [x,y,like] of [[R[2]+34,P[1]-h/2,0],[R[0]-34-w,P[1]-h/2,0],[P[0]-w/2,R[3]+30,4],[P[0]-w/2,R[1]-30-h,4],[area[0],area[1],10],[area[2]-w,area[1],10],[area[0],area[3]-h,10],[area[2]-w,area[3]-h,10]]){x=fit(x,area[0],area[2]-w);y=fit(y,area[1],area[3]-h);let n=hit(x,y,R)/20+(own?hit(x,y,own)/12:0)+(good?hit(x,y,good)/60:0)+like+Math.hypot(x+w/2-P[0],y+h/2-P[1])*.02;if(!best||n<best[0])best=[n,x,y]}
  let [,x,y]=best;for(let m of e.marks||[])if(!m[3]){let p=at(m),far=p=>Math.hypot(x+w/2-p[0],y+h/2-p[1]);if(e.marks.some(k=>k!==m&&!k[3])&&far(p)<far(P))P=p}if(dock){de.style.setProperty('--fixH',h+'px');let top=de.getBoundingClientRect().top;x=8;y=top+7;card.style.transform='translate('+f1(x)+'px,'+f1(y)+'px)';y=top-host.top}else card.style.transform='translate('+f1(x)+'px,'+f1(y)+'px)'
  let ex=P[0]<x?x:P[0]>x+w?x+w:P[0],ey=P[1]<y?y:P[1]>y+h?y+h:fit(P[1],y+18,y+h-18);if(dock){ex=fit(P[0],30,W-30);ey=y}else if(ex===P[0]&&ey===P[1])ey=Math.abs(P[1]-y)<Math.abs(P[1]-y-h)?y:y+h;let side=!dock&&ex!==P[0]&&(P[0]<x||P[0]>x+w),mx=side?(ex+P[0])/2:ex,my=side?ey:(ey+P[1])/2,d='M'+f1(ex)+' '+f1(ey)+(side?'L'+f1(mx)+' '+f1(my):'')+'L'+P.map(f1).join(' ');html+='<path class="fHalo" d="'+d+'"/><path class="fLine" d="'+d+'"/><g transform="translate('+P.map(f1).join(' ')+')">'+(e.marks?'':'<circle class="fDot" r="5"/>')+'<circle class="fRing" r="11"/></g>'}
 if(svg_.last!==html){svg_.last=html;svg_.innerHTML=html}
}
// puts the way out on the piece
function fixApply(e){
 let f=fixFor(o,e);if(!f)return;for(let k in f.change)if(f.change[k]===undefined)delete o[k];else o[k]=f.change[k];fixAsk=null;let id=e.id==='all'?null:e.id,fx=e.front?.add;if(fx!=null){if(f.drop)stage?.select?.(-1);settings();if(!f.drop)stage?.select?.(fx);return notify((f.name||'ปรับให้ผลิตได้')+'แล้ว กดย้อนกลับได้')}settings();if(siz){if(id&&sizeNow())sizeForm();else if(!sizeNow())closeSize()}notify((f.name||'ปรับให้ผลิตได้')+'แล้ว กดย้อนกลับได้')
}
// what was put in place by itself goes straight to where it can be built
function fixFresh(){let i=o.add.length-1,e=fxTypes[o.add[i]?.t]?.zone&&fixList(o).find(e=>e.front?.add===i&&!e.soft),f=e&&fixFor(o,e);if(f&&!f.drop)fixApply(e)}
// opens the card of one issue and takes its part in hand
function fixShow(e){fixAside.delete(fixId(e));fixAsk=fixId(e);let fx=e.front?.add;if(fx!=null){if(siz)closeSize();if(stage?.chosen!==fx)stage?.select?.(fx)}else if(e.id!=='all'&&sizeId()!==e.id){if(stage?.chosen>=0)stage.select(-1);openSize(e.id,'move')}stage?.front?.();stage?.redraw?.()}
function fixNext(){let l=fixList(o);if(l.length)fixShow(l[(l.findIndex(e=>fixId(e)===fixAsk)+1)%l.length])}
// above the price: how many things have to be looked at
const fixBar=()=>{let l=isProp(o)||isWindow(o)||isDecor(o)?[]:fixList(o);return l.length?'<div class="fixRow"><button type="button" class="fixBar" onclick="fixNext()">'+svg(fixArt)+'<span><b>มี '+l.length+' จุดที่ยังผลิตไม่ได้</b><small>'+esc(l[0].title)+'</small></span></button>'+(l.some(e=>!e.soft)?'<button type="button" class="fixEach" onclick="fixAll()">ปรับให้ทั้งหมด</button>':'')+'</div>':''}
// into the cart: once it is said that something is open; a second time it goes, and the shop finds a remark with the order
function fixGate(go){let l=isProp(o)||isWindow(o)||isDecor(o)?[]:fixList(o).filter(e=>!e.soft),k=l.length&&fixSig(o);if(k&&fixPassed!==k){fixPassed=k;fixShow(l[0]);return notify('ยังมีจุดที่ผลิตไม่ได้ กดอีกครั้งเพื่อส่งให้ร้านช่วยดู')}go()}
