// The size card: one part at a time. First what (the whole piece, a door, a drawer, a shelf space), then which one, then which
// distance; a single number with − and + changes it. The model shows only that part and that distance.
let siz=null // {tab:'all'|'door'|'drawer'|'cell'|'piece', id, f, m:'size'|'move'|'cut'}
const sizeTabs={all:'ทั้งชิ้น',door:'บาน',drawer:'ลิ้นชัก',cell:'ช่อง-ชั้น',piece:'ชิ้นส่วน'}
const sizeModes={size:['ขนาด','M4 8V4h4M20 16v4h-4M4 4l16 16'],move:['ย้าย','M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3'],cut:['ลบ','M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13']},copyArt='M9 9h11v11H9zM15 9V4H4v11h5'
const modesOf=(tab,q)=>tab==='all'?['size']:tab==='piece'?['move','cut']:tab==='cell'&&(!planOf(o)||q.i==='base')?['size']:['size','move','cut']
const sizeId=()=>siz&&(siz.tab==='piece'?'pc|'+siz.id:/^(door|drawer)$/.test(siz.tab)?'leaf|'+siz.id:siz.id)
const sizeFields={w:'กว้าง',h:'สูง',l:'ห่างขอบซ้าย',r:'ห่างขอบขวา',b:'ห่างพื้น',t:'ห่างขอบบน',hx:'มือจับ ห่างขอบบาน',hy:'มือจับ สูงจากพื้น'}
// everything that can be changed on its own
function sizeParts(v){
 let W=v.w/200,H=v.h/100,no=q=>+q.label.match(/\d+/)?.[0]||0,L=leavesOf(v).sort((a,b)=>no(a)-no(b)),R=nameParts(v,partRows(v)),cell=[],seen=false
 if(R.x.length>1)for(let q of R.x)cell.push({id:'x'+q.i,name:q.name+' กว้าง',axis:'x',i:q.i,len:q.b-q.a,rect:[q.a,q.b,0,H]})
 for(let c of R.y)for(let q of [...c.list].reverse()){if(c.list.length<2&&q.i!=='base'||q.i==='base'&&seen)continue;if(q.i==='base')seen=true
  cell.push({id:'y'+c.col+'_'+q.i,name:(R.y.length>1&&q.i!=='base'&&R.x.length>1?'ช่อง '+(c.col+1)+' · ':'')+q.name+q.word,axis:'y',col:c.col,i:q.i,len:q.b-q.a,rect:[...(c.at&&q.i!=='base'?[Math.max(-W,c.at[0]),Math.min(W,c.at[1])]:[-W,W]),q.a,q.b]})}
 return {all:[['w','กว้าง'],['d',onWall(v)?'หนา':isBed(v)?'ยาว':'ลึก'],['h','สูง']].map(([id,name])=>({id,name,big:1,len:v[id]/100})),door:L.filter(q=>q.type==='door'),drawer:L.filter(q=>q.type==='drawer'),cell,piece:looseItems(v)}
}
const sizeNow=(P=sizeParts(o))=>siz&&P[siz.tab].find(q=>(q.key||q.id)===siz.id)
function openSize(id,m){ // 'w' | 'leaf|door:0' | 'x0' | 'y0_1' | 'tab:door'; nothing: the first door, drawer or space
 let P=sizeParts(o),tab,want=id?.startsWith('tab:')?id.slice(4):null,key=id?.startsWith('leaf|')?id.slice(5):id?.startsWith('pc|')?id.slice(3):id
 if(!id)want=['door','drawer','cell','piece','all'].find(k=>P[k].some(q=>q.add==null));tab=want||Object.keys(P).find(k=>P[k].some(q=>(q.key||q.id)===key)&&(k==='piece')===!!id.startsWith('pc|'));if(!tab||!P[tab].length)return
 let q=want?P[tab].find(q=>q.add==null)||P[tab][0]:P[tab].find(q=>(q.key||q.id)===key);if(q.add!=null){closeSize();return stage?.select(q.add)}
 let was=siz;if(!was&&matchMedia('(max-width:760px)').matches&&scrollY>40)scrollTo({top:0,behavior:'smooth'});stage?.select(-1);if(!lineMode)setLines(1);let f=was?.tab===tab&&was.f||'w';siz={tab,id:q.key||q.id,f:q.key&&leafSize(o,q)[f]==null?'w':f};let ms=modesOf(tab,q);siz.m=[m,was?.m].find(k=>ms.includes(k))||ms[0];lineEdit=q.key||tab==='piece'?null:{q,scope:lineEdit?.scope||'keep'}
 $('viewer')?.classList.add('sizing');document.body.classList.add('sizing');if(tab!=='all'&&tab!=='piece')stage?.front?.();sizeForm();lineButtons();stage?.redraw?.()
}
function closeSize(){if(!siz)return;siz=lineEdit=null;$('viewer')?.classList.remove('sizing');document.body.classList.remove('sizing');let e=$('dimEdit');if(e){e.hidden=true;e.innerHTML=''}lineButtons();stage?.redraw?.()}
function sizeForm(){
 let P=sizeParts(o),q=sizeNow(P),e=$('dimEdit');if(!e||!q)return closeSize();overAll(e)
 let leaf=!!q.key,radio=(attr,on,html,cls='')=>'<button type="button" role="radio" '+attr+' aria-checked="'+on+'"'+(cls?' class="'+cls+'"':'')+'>'+html+'</button>',s=leaf&&leafSize(o,q)
 let tabs=Object.keys(P).filter(k=>P[k].length),items=leaf?'<div class="szRow szNo" role="radiogroup" aria-label="'+sizeTabs[siz.tab]+'ชิ้นไหน">'+P[siz.tab].map((p,i)=>radio('data-size="leaf|'+p.key+'" aria-label="'+p.label+'"',p.key===q.key,p.label.match(/\d+/)?.[0]||i+1,p.type)).join('')+'</div>':''
 let picks=leaf?Object.keys(sizeFields).filter(f=>s[f]!=null).map(f=>radio('data-field="'+f+'"',siz.f===f,'<span>'+sizeFields[f]+'</span><b></b>')):siz.tab==='piece'?[]:P[siz.tab].map(p=>radio('data-size="'+p.id+'" data-len="'+p.id+'"',p.id===q.id,'<span>'+p.name+'</span><b></b>'))
 let modes=modesOf(siz.tab,q),m=siz.m,kind=sizeTabs[siz.tab],name=leaf?q.label:q.name,film=m==='move'?'move':m==='cut'?'cut':siz.tab==='all'?'all':siz.tab==='cell'?'cell':'size';if(siz.tab==='piece')film='piece'
 let pick='<div class="szRow szPick '+siz.tab+'" role="radiogroup" aria-label="ปรับระยะไหน">'+picks.join('')+'</div>',key=(k,n,d)=>'<button type="button" data-go="'+k+'" aria-label="'+n+'">'+svg(d)+'<span>'+n+'</span></button>'
 let side=[key('left','ซ้าย','M19 12H5M11 6l-6 6 6 6'),key('right','ขวา','M5 12h14M13 6l6 6-6 6')],high=[key('up','ขึ้น','M12 19V5M6 11l6-6 6 6'),key('down','ลง','M12 5v14M6 13l6 6 6-6')]
 let swap=leaf&&!isCopy(q.key)&&[...leafBase(leafList(o))].filter(([k,b])=>b.type===q.type&&!b.slant&&k!==q.key&&!isCopy(k)).map(([k])=>{let p=P[siz.tab].find(p=>p.key===k);return {k,t:p?p.label.match(/\d+/)?.[0]||'1':'ว่าง',n:p?p.label:'ช่องที่ว่างอยู่'}}).sort((a,b)=>(+a.t||99)-(+b.t||99))
 let nav=siz.tab==='piece'?'<div class="szNav"><button type="button" data-step1="-1" aria-label="ชิ้นก่อนหน้า">'+svg('M15 6l-6 6 6 6')+'</button><div><b>'+q.name+'</b><small>'+q.note+' ซม.</small></div><button type="button" data-step1="1" aria-label="ชิ้นถัดไป">'+svg('M9 6l6 6-6 6')+'</button></div>':''
 let ways=siz.tab==='piece'?[...side,...high,key('back','ไปหลัง','M12 19 5 8h14z'),key('front','มาหน้า','M12 5l7 11H5z')]:siz.tab==='cell'?q.axis==='x'?side:high:[...side,...high]
 let main=m==='size'?(siz.tab==='piece'?'':pick)+'<div class="deRow"><button type="button" data-by="-1" aria-label="ลด 1 เซนติเมตร">−</button><label><input id="deNum" type="number" inputmode="decimal" step="any" min="0" max="500"><span>ซม.</span></label><button type="button" data-by="1" aria-label="เพิ่ม 1 เซนติเมตร">+</button></div>':
 m==='move'?(siz.tab==='cell'?pick:'')+nav+'<div class="szPad">'+ways.join('')+'</div>'+(siz.tab==='cell'?'<p class="szSay">สลับที่กับช่องข้าง ๆ พร้อมบานหรือลิ้นชักในช่อง</p>':'<p class="szSay">ลากบนโมเดล หรือกดลูกศรทีละ 1 ซม. · แตะชิ้นอื่นบนโมเดลเพื่อเลือก</p>')+
  (swap?.length?'<div class="szSwap"><span>สลับที่กับ</span><div class="szRow szNo">'+swap.map(x=>'<button type="button" class="'+siz.tab+(x.t==='ว่าง'?' void':'')+'" data-swap="'+x.k+'" aria-label="สลับที่กับ'+x.n+'">'+x.t+'</button>').join('')+'</div></div>':''):
 (siz.tab==='cell'?pick:'')+nav+'<button type="button" class="szCut" data-cut="1">'+svg(sizeModes.cut[1])+'<span>ลบ'+(siz.tab==='cell'?'ช่อง '+name.replace(/ (กว้าง|สูง)$/,'').replace(/^ช่อง/,'').trim():name)+'<small>'+(siz.tab==='cell'?'ช่องข้าง ๆ กว้างหรือสูงขึ้นแทน':leaf?'ช่องนี้จะเปิดโล่ง':'เอาชิ้นนี้ออกจากโมเดล')+'</small></span></button>'+
  (leaf&&(q.hand||isGone(o,'hand:'+q.key))?'<button type="button" class="szCut soft" data-cut="hand">'+svg('M8 5v14M16 5v14M8 12h8')+'<span>'+(q.hand?'ลบแค่มือจับ':'ใส่มือจับกลับ')+'</span></button>':'')
 e.innerHTML='<div class="szTop"><div class="szTabs" role="tablist" aria-label="ปรับส่วนไหน">'+tabs.map(k=>'<button type="button" role="tab" data-size="tab:'+k+'" aria-selected="'+(k===siz.tab)+'">'+(k==='door'||k==='drawer'?'<i class="'+k+'"></i>':'')+sizeTabs[k]+'</button>').join('')+'</div><button type="button" class="deShut" aria-label="ปิด">'+svg('M6 6l12 12M18 6 6 18')+'</button></div>'+items+
 '<div class="szMode">'+(modes.length>1?'<div role="radiogroup" aria-label="ทำอะไรกับส่วนนี้">'+modes.map(k=>radio('data-mode="'+k+'"',k===m,svg(sizeModes[k][1])+sizeModes[k][0])).join('')+(siz.tab==='all'||siz.tab==='cell'&&(!planOf(o)||q.i==='base')?'':'<button type="button" data-copy="1" data-tip="copy">'+svg(copyArt)+'คัดลอก</button>')+'</div>':'<b>'+(siz.tab==='all'?'ขนาดทั้งชิ้น':'ขนาด')+'</b>')+tipDot(film)+'</div>'+main+
 '<p class="deBad" role="alert" hidden></p>'+
 (siz.tab==='cell'&&m==='size'?'<div class="szScope"><div class="deScope" role="radiogroup" aria-label="ขนาดรวม">'+[['keep','ขนาดรวมเท่าเดิม'],['grow','ขนาดรวมเปลี่ยนตาม'],['all','ทุกส่วนตามสัดส่วน']].map(([k,n])=>radio('data-all="'+k+'"',lineEdit.scope===k,n)).join('')+'</div>'+tipDot('scope')+'</div>':'')+
 (siz.tab==='all'?'<label class="szAll"><span>แสดงขนาดทุกส่วนพร้อมกัน</span><input type="checkbox" role="switch" id="szAll"'+(lineMode===2?' checked':'')+'></label>':'')+
 '<div class="szBack" hidden></div>'
 e.dataset.gone='';e.dataset.sig=sizeSig(P)
 e.hidden=false;let num=$('deNum'),bad=e.querySelector('.deBad')
 e.onsubmit=ev=>{ev.preventDefault();num?.blur()};if(num){num.onchange=()=>sizeSet1(+num.value);num.onfocus=()=>num.select()}
 e.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Escape')closeSize()};e.querySelector('.deShut').onclick=closeSize
 e.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>openSize(b.dataset.size));e.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{siz.f=b.dataset.field;sizeForm();stage?.redraw?.()})
 e.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{lineEdit.scope=b.dataset.all;e.querySelectorAll('[data-all]').forEach(q=>q.setAttribute('aria-checked',q===b))})
 if($('szAll'))$('szAll').onchange=ev=>setLines(ev.target.checked?2:1)
e.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{siz.m=b.dataset.mode;sizeForm();stage?.redraw?.()})
 e.querySelectorAll('[data-step1]').forEach(b=>b.onclick=()=>{let l=P.piece,i=l.findIndex(p=>p.id===siz.id);openSize('pc|'+l[(i+ +b.dataset.step1+l.length)%l.length].id)})
 e.querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>sizeDo(swapLeaves(o,siz.id,b.dataset.swap)))
 let twin=e.querySelector('[data-copy]');if(twin)twin.onclick=sizeCopy
 e.querySelectorAll('[data-cut]').forEach(b=>b.onclick=()=>sizeCut(b.dataset.cut==='hand'))
 // held down it goes on
 e.querySelectorAll('[data-by],[data-go]').forEach(b=>{let hold,go=()=>b.dataset.go?sizeMove(b.dataset.go):sizeSet1(Math.round((sizeValue()+ +b.dataset.by)*10)/10),quit=()=>{clearTimeout(hold);removeEventListener('pointerup',quit);removeEventListener('pointercancel',quit)};b.onpointerdown=ev=>{if(ev.button)return;let on=()=>{if(b.isConnected&&go())hold=setTimeout(on,130)};go();hold=setTimeout(on,420);addEventListener('pointerup',quit);addEventListener('pointercancel',quit)};b.onclick=ev=>{if(ev.detail===0)go()};b.oncontextmenu=ev=>ev.preventDefault()})
 sizeSync();for(let r of e.querySelectorAll('.szRow,.szTabs')){let on=r.querySelector('[aria-checked=true],[aria-selected=true]');if(on)r.scrollLeft=on.offsetLeft-r.clientWidth/2+on.offsetWidth/2}
}
// puts a change on the piece, or says why it cannot be
function sizeDo(r){
 let bad=$('dimEdit')?.querySelector('.deBad'),ok=typeof r!=='string';if(bad){bad.hidden=ok;bad.textContent=ok?'':r}if(!ok)return false
 for(let k in r)if(r[k]===undefined)delete o[k];else o[k]=r[k];settings();return true
}
// one more of the chosen part, put where it can really be mounted
function sizeCopy(){
 let q=sizeNow();if(!q||siz.tab==='all')return
 if(siz.tab==='cell'){let r=copyCell(o,q.axis,q.col,q.i);if(typeof r==='string')return sizeDo(r);sizeDo(r.change);openSize(q.axis==='x'?'x'+r.at:'y'+q.col+'_'+r.at);return notify('คัดลอกช่องแล้ว ขนาดรวมเพิ่มขึ้นตาม')}
 let r=copyPart(o,siz.id);if(typeof r==='string')return sizeDo(r);let name=q.key?q.label:q.name;sizeDo(r.change);openSize(r.id,'move');notify('คัดลอก'+gapWord(name)+'แล้ว ลากไปวางได้เลย')
}
const wayOf={left:[-1,0,0],right:[1,0,0],up:[0,1,0],down:[0,-1,0],front:[0,0,1],back:[0,0,-1]}
function sizeMove(way){
 let q=sizeNow();if(!q)return false;let [x,y,z]=wayOf[way]
 if(siz.tab==='cell'){let r=planDo(o,q.axis,q.col,q.i,way);if(typeof r==='string')return sizeDo(r);sizeDo(r.change);openSize(q.axis==='x'?'x'+r.at:'y'+q.col+'_'+r.at);return false}
 return sizeDo(q.key?moveLeaf(o,q.key,x,y):moveLoose(o,q.id,[q.off[0]+x,q.off[1]+y,q.off[2]+z]))
}
function sizeCut(hand){
 let q=sizeNow();if(!q||siz.tab==='all'||!modesOf(siz.tab,q).includes('cut'))return
 if(siz.tab==='cell'){let r=planDo(o,q.axis,q.col,q.i,'cut');if(typeof r==='string')return sizeDo(r);sizeDo(r.change);openSize((q.axis==='x'?'x'+r.at:'y'+q.col+'_'+r.at));if(!siz||!sizeNow())closeSize();return}
 if(q.key){let k=(hand?'hand:':'')+q.key,{[k]:was,...pc}=o.pc||{};if(hand&&was===0)return sizeDo({pc:noEmpty(pc)});if(!hand)for(let i=(o.add||[]).length-1;i>=0;i--)if(o.add[i]?.on===q.key){let s=siz;stage?.remove(i);siz=s}
  if(hand)return sizeDo({pc:{...pc,[k]:0}});let l=sizeParts(o),rest=l[siz.tab].filter(p=>p.key!==q.key&&p.add==null)[0];sizeAfter(rest?'leaf|'+rest.key:null,()=>sizeDo(isCopy(k)?dropCopy(o,k):{pc:{...pc,[k]:0}}),q.label);return}
 let l=looseItems(o),i=l.findIndex(p=>p.id===q.id);if(l.length<2)return sizeDo('เหลือชิ้นเดียวแล้ว');let next=l[i+1]||l[i-1],{[q.id]:_,...pc}=looseFits(o,leafList(o))?o.pc:keepLeaves(o);sizeAfter('pc|'+next.id,()=>sizeDo(isCopy(q.id,o)?dropCopy(o,q.id):{pc:{...pc,[q.id]:0,'#':loose(leafList(o)).length}}),q.name)
}
// something is gone: the card goes on with the part beside it
function sizeAfter(id,go,name){let m=siz.m,next=id?.startsWith('pc|')?{tab:'piece',id:id.slice(3)}:id?{tab:siz.tab,id:id.slice(5)}:null;if(next)Object.assign(siz,next);else siz=null;go();if(next)sizeForm();else{siz={};closeSize();openSize('tab:piece')}notify('ลบ '+name+' แล้ว กดย้อนกลับหรือใส่กลับได้')}
function sizeBack(what){
 let q=sizeNow(),pc={...o.pc};if(what==='this'){if(q.key){let sw=o.sw&&{...o.sw},lf={...o.lf};delete lf[q.key];if(sw?.[q.key]){let home=Object.keys(sw).find(k=>sw[k]===q.key),mine=sw[q.key];if(home){sw[home]=mine;if(sw[home]===home)delete sw[home];delete lf[home]}delete sw[q.key]}return sizeDo({lf:noEmpty(lf),sw:sw&&noEmpty(sw)})}delete pc[q.id]}
 else for(let k of what==='all'?goneOf(o):goneOf(o).slice(-1))delete pc[k]
 if(Object.keys(pc).every(k=>k==='#'))pc={};sizeDo({pc:noEmpty(pc)});sizeForm()
}
// dragging the chosen part over the model: gives back what to do for every new place of the pointer, and at the end (null)
function sizeGrab(cam,ray,lift){
 let q=sizeNow(),was=copyOf(),leaf=!!q.key,turn=!leaf&&Math.abs(cam.position.x)>Math.abs(cam.position.z)*1.4,at=leaf?q.z:turn?(q.box[0]+q.box[1])/2:(q.box[4]+q.box[5])/2,n=turn?new T.Vector3(1,0,0):new T.Vector3(0,0,1),hit=r=>{let d=r.direction.dot(n);if(Math.abs(d)<.05)return null;let t=(at-r.origin.dot(n))/d;return t>0?r.at(t,new T.Vector3()):null},from=hit(ray),over=null
 let back=()=>{let w=JSON.parse(was);for(let k of ['lf','sw','pc'])if(w[k]===undefined)delete o[k];else o[k]=w[k]}
 return (r,cancel)=>{
  if(!r){if(cancel)back();else if(over){back();let s=swapLeaves(o,siz.id,over.key);if(typeof s!=='string')for(let k in s)if(s[k]===undefined)delete o[k];else o[k]=s[k]}return}
  let p=hit(r);if(!p||!from)return '';let d=p.clone().sub(from).multiplyScalar(100).round();back();over=leaf&&!isCopy(q.key)?leavesOf(o).find(e=>e.key!==q.key&&e.type===q.type&&!isCopy(e.key)&&!e.off&&!e.slant&&p.x>e.x0&&p.x<e.x1&&p.y-lift>e.y0&&p.y-lift<e.y1):null;if(over)return 'ปล่อยเพื่อสลับที่กับ'+over.label
  let s=leaf?moveLeaf(o,q.key,d.x,d.y):moveLoose(o,q.id,[q.off[0]+d.x,q.off[1]+d.y,q.off[2]+d.z]);if(typeof s==='string')return leaf?'ลากไปทับ'+sizeTabs[siz.tab]+'อื่นเพื่อสลับที่':s;for(let k in s)if(s[k]===undefined)delete o[k];else o[k]=s[k]
  let bad=fixList(o).find(e=>e.id===sizeId());if(bad)return bad.title
  return [d.x&&(d.x>0?'ขวา ':'ซ้าย ')+Math.abs(d.x),d.y&&(d.y>0?'ขึ้น ':'ลง ')+Math.abs(d.y),d.z&&(d.z>0?'หน้า ':'หลัง ')+Math.abs(d.z)].filter(Boolean).join(' · ')+' ซม.'}
}
const sizeValue=()=>{let q=sizeNow();return !q?0:+cmTag(q.key?leafSize(o,q)[siz.f]/100:q.len)}
const sizeSig=P=>/^(door|drawer)$/.test(siz.tab)?P[siz.tab].map(p=>p.key+p.label).join():''
// the ray passes the chosen part closely: a thin board is easy to miss with a finger
function sizeNear(ray,lift){let q=sizeNow();if(!q)return false;let b=q.key?[q.x0,q.x1,q.y0,q.y1,q.z-.02,q.z]:q.box;return !!b&&ray.intersectsBox(new T.Box3(new T.Vector3(b[0]-.03,b[2]-.03+lift,b[4]-.03),new T.Vector3(b[1]+.03,b[3]+.03+lift,b[5]+.03)))}
// what can be put back; only this line is drawn again, so a button that is held down stays where it is
function sizeBacks(e,q){
 let gone=goneOf(o).length,leaf=!!q.key,moved=isCopy(leaf?q.key:q.id||'',o)?false:leaf?o.lf?.[q.key]||o.sw?.[q.key]:siz.tab==='piece'&&q.off.some(Boolean),now=gone+(moved?'m':'')+siz.id;if(e.dataset.gone===now)return;e.dataset.gone=now
 let box=e.querySelector('.szBack');box.hidden=!gone&&!moved;box.innerHTML=(moved?'<button type="button" data-back="this">คืนค่า'+(leaf?q.label:'ชิ้นนี้')+'</button>':'')+(gone?'<button type="button" data-back="last">ใส่ชิ้นที่ลบล่าสุดกลับ</button>'+(gone>1?'<button type="button" data-back="all">ใส่กลับทั้งหมด '+gone+'</button>':''):'')
 box.querySelectorAll('button').forEach(b=>b.onclick=()=>sizeBack(b.dataset.back))
}
// the numbers follow whatever changes the piece: the panel, undo, or the card itself
function sizeSync(){
 if(!siz)return;let P=sizeParts(o),q=sizeNow(P),e=$('dimEdit');if(!q||!e)return closeSize();let put=(b,t)=>{if(b&&b.textContent!==t)b.textContent=t},n=$('deNum'),s=q.key&&leafSize(o,q)
 if(e.dataset.sig!==sizeSig(P))return sizeForm()
 sizeBacks(e,q)
 if(siz.tab==='piece')return
 if(s)for(let f in sizeFields)put(e.querySelector('[data-field="'+f+'"] b'),s[f]==null?'':cmTag(s[f]/100));else{for(let p of P[siz.tab])put(e.querySelector('[data-len="'+p.id+'"] b'),cmTag(p.len));lineEdit.q=q}
 let t=cmTag(s?s[siz.f]/100:q.len);if(n&&document.activeElement!==n&&n.value!==t)n.value=t;if(n)n.setAttribute('aria-label',(s?q.label+' '+sizeFields[siz.f]:q.name)+' เซนติเมตร');if($('szAll'))$('szAll').checked=lineMode===2
}
// true = it could be done
function sizeSet1(cm){
 let q=sizeNow(),n=$('deNum'),bad=$('dimEdit')?.querySelector('.deBad');if(!q)return false;let ok
 if(!q.key)ok=applyLine(cm)
 else{let r=!isFinite(cm)||n?.value===''?'ใส่ตัวเลขเป็นเซนติเมตร':leafTo(o,q.key,siz.f,cm);ok=typeof r!=='string';bad.hidden=ok;bad.textContent=ok?'':r;if(ok){for(let k in r)if(r[k]===undefined)delete o[k];else o[k]=r[k];settings()}}
 n=$('deNum');if(n){n.value=sizeValue();n.toggleAttribute('aria-invalid',!ok)}return ok
}
// the chosen part with a frame round it, and the one distance that is being changed
function sizeLines(v,out){
 let P=sizeParts(v),q=sizeNow(P);if(!q)return out;let leaf=!!q.key;if(siz.tab!=='cell'&&siz.m!=='size'&&!stage?.dragging)for(let e of [...P.door,...P.drawer])if(!e.off&&e.key!==q.key){let c=[(e.x0+e.x1)/2,(e.y0+e.y1)/2,e.z+.02];out.push({id:'leaf|'+e.key,A:c,B:c,o:[0,0,0],name:e.label,big:0,inner:true,chip:e,dot:true})}
 if(siz.tab==='piece'){out.cube=q.box;return out}let [x0,x1,y0,y1]=leaf?[q.x0,q.x1,q.y0,q.y1]:q.rect,Z=(leaf?q.z:v.d/200)+.02,W=v.w/200,H=v.h/100,mx=(x0+x1)/2,my=(y0+y1)/2,f=leaf?siz.f:q.axis==='x'?'w':'h',[hx,hy]=leaf&&q.hand||[mx,my]
 out.frame=[[x0,y0,Z],[x1,y0,Z],[x1,y1,Z],[x0,y1,Z]]
 let [A,B]={w:[[x0,my,Z],[x1,my,Z]],h:[[mx,y0,Z],[mx,y1,Z]],l:[[-W,my,Z],[x0,my,Z]],r:[[x1,my,Z],[W,my,Z]],b:[[mx,0,Z],[mx,y0,Z]],t:[[mx,y1,Z],[mx,H,Z]],hx:[[x0,hy,Z+.02],[hx,hy,Z+.02]],hy:[[hx,0,Z+.02],[hx,hy,Z+.02]]}[f]
 if(siz.m==='size')out.push({id:'now',A,B,o:[0,0,0],name:leaf?q.label+' '+sizeFields[f]:q.name,big:0,now:true});return out
}
// in the settings: one button for each kind of part
function partsCard(){
 let P=sizeParts(o),sum={door:'ขนาด ย้าย สลับที่ ลบ',drawer:'ขนาด ย้าย สลับที่ ลบ',cell:'ความกว้างช่อง ความสูงชั้น ฐาน',piece:'ย้ายหรือลบแผ่นไม้ ขา ทีละชิ้น'},list=['door','drawer','cell','piece'].filter(k=>P[k].length)
 return list.length?'<fieldset class="pcard partSizes"><legend>'+svg('M3 8h18v8H3zM7 8v4M11 8v3M15 8v4M19 8v3')+'ปรับทีละส่วน'+tipDot('lines')+'</legend><div>'+list.map(k=>'<button type="button" id="part-'+k+'" onclick="openSize(\'tab:'+k+'\')"><span>'+sizeTabs[k]+'<small>'+sum[k]+'</small></span><b>'+P[k].length+'</b>'+svg('M9 6l6 6-6 6')+'</button>').join('')+'</div></fieldset>':''
}
document.addEventListener('click',e=>{let b=e.target.closest?.('#dimLayer button');if(!b)return;b.line.now?$('deNum')?.focus():openSize(b.dataset.line)})
// on a phone the card lies over everything, at the foot of the screen
const overAll=e=>{if(matchMedia('(max-width:760px)').matches){if(e.parentNode!==document.body)document.body.append(e)}else if(e.parentNode!==$('viewer'))$('viewer').append(e)}
