// The form where a room is made: five short tabs beside the model instead of one long list. rooms.js keeps what is typed and
// saves it; the parts themselves come from shape.js, sides.js, walls.js, build.js, stairs.js and kindroom.js.
const planTabs=[
 ['size','ขนาด','ชื่อ ประเภท และขนาดจริงของห้อง','M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6M20 9V4h-5M4 15v5h5'],
 ['shape','รูปทรง','ตัดมุมห้อง และเลือกผนังหรือราวทีละด้าน','M4 4h16v9h-7v7H4z'],
 ['wall','ผนัง','สีผนัง กระเบื้อง และบัวพื้น','M5 3h12v6H5zM17 5h3v6h-8v3M10.500 14h3v7h-3z'],
 ['floor','พื้น','วัสดุและสีพื้น','M12 4 21.500 12 12 20 2.500 12zM7.250 8l9.500 8M16.750 8l-9.500 8'],
 ['extra','เสา บันได','เพิ่มเสาและบันไดในห้อง','M4 21V3h5v18M2.500 3h8M2.500 21H14v-4h4v-4h4']]
let planAt='size'
const stepBox=(id,name,v)=>'<div class="sizeOne"><div><label for="'+id+'">'+name+'</label><div class="stepNum"><button type="button" data-step="'+id+':-1" aria-label="ลด'+name+'">−</button><input type="number" id="'+id+'" min="0.1" max="100" step="0.01" required inputmode="decimal" value="'+v+'"><span>ม.</span><button type="button" data-step="'+id+':1" aria-label="เพิ่ม'+name+'">+</button></div></div><input type="range" class="sizeBar" data-for="'+id+'" min="1" max="12" step="0.1" aria-label="เลื่อนปรับ'+name+'"></div>'
// a quick start for a new room: a usual size with colours that go together
const roomStarts=[['ห้องนอน',4,4.5,'#98aa95','#b6875e',0,'M3 18v-7h18v7M3 14h18M6 11V7h12v4'],['ห้องนั่งเล่น',5,4.5,'#e2d3bf','#b6875e',1,'M4 18v-6h16v6M6 12V8h12v4M4 15h16'],['ห้องครัว',3.5,3,'#f6f2ea','#d6ac7c',0,'M4 20V9h16v11M4 13h16M8 9V5h8v4M8 16h2'],['ห้องน้ำ',2.4,2,'#f6f2ea','#e8e4dc',18,'M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM7 12V6a2 2 0 0 1 4 0'],['ห้องทำงาน',3,3,'#a8bdce','#b6875e',0,'M3 11h18M5 11v8M19 11v8M8 11V5h8v6'],['ห้องเด็ก',3.5,3.5,'#e2d3bf','#ebd8ba',0,'M12 4l2.300 4.800 5.200.700-3.800 3.600.9 5.200L12 15.800l-4.600 2.500.9-5.200L4.500 9.500l5.200-.7z']]
const freeName=n=>{let q=n,i=2;while(plans.some(p=>roomKey(p.name)===roomKey(q)))q=n+' '+i++;return q}
function planHTML(v,isNew,parts){
 let next=i=>i<planTabs.length-1?'<button type="button" class="paneNext" data-pane-go="'+planTabs[i+1][0]+'"><span>ถัดไป</span><b>'+planTabs[i+1][1]+'</b>'+glyph('M9 5l7 7-7 7')+'</button>':''
 return '<form id="planForm" novalidate><div class="planRail" role="tablist" aria-label="ขั้นตอน">'+planTabs.map(([k,n,,d])=>'<button type="button" role="tab" id="tab-'+k+'" aria-controls="pane-'+k+'" data-pane-go="'+k+'">'+glyph(d)+'<span>'+n+'</span></button>').join('')+'</div><div class="dockBody">'+
 planTabs.map(([k,n,about],i)=>'<section class="planPane" role="tabpanel" id="pane-'+k+'" aria-labelledby="tab-'+k+'" hidden><div class="paneTop"><h3>'+n+'</h3><p>'+about+'</p></div>'+parts[k]+next(i)+'</section>').join('')+
 '</div><div class="planFoot"><button type="button" id="planNeed" hidden data-pane-go="size"></button><div class="dockFoot"><button type="button" class="outline" onclick="backToList()">กลับ</button><button class="cta" id="savePlan">'+(isNew?'สร้างห้อง':'บันทึกห้อง')+'</button></div></div></form>'
}
const startsHTML=()=>'<fieldset class="startBox"><legend>เริ่มจากแบบสำเร็จ'+tipDot('starts')+'</legend><div class="starts">'+roomStarts.map(([n,w,d,,,,p],i)=>'<button type="button" data-start="'+i+'">'+glyph(p)+'<b>'+n+'</b><small>'+w+' × '+d+'</small></button>').join('')+'</div></fieldset>'
function openPane(k){
 if(!$('planForm')||!planTabs.some(t=>t[0]===k))return;planAt=k
 for(let [q] of planTabs){let on=q===k;$('pane-'+q).hidden=!on;$('tab-'+q).setAttribute('aria-selected',on);$('tab-'+q).tabIndex=on?0:-1}
 $('tab-'+k).scrollIntoView({block:'nearest',inline:'nearest'});let map=$('planMap'),hint=$('mapHint'); // one plan of the room, shown where it is needed
 if(k==='extra')$('mapSpot').append(map,hint);else document.querySelector('.shapes').after(map,hint)
 $('mapSpot').hidden=k!=='extra'||!working.stairs.length;document.querySelector('#planForm .dockBody').scrollTop=0;if(k!=='wall'&&bucket)setBucket(false);redrawShape()
}
function mountPlan(isNew){
 let form=$('planForm'),named=!isNew
 form.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset
  if(d.paneGo){openPane(d.paneGo);if(b.id==='planNeed')$('roomName').focus()}
  else if(d.step){let [id,n]=d.step.split(':'),i=$(id);i.value=Math.round(Math.max(.5,Math.min(100,(+i.value||0)+n*.1))*100)/100;readPlan()}
  else if(d.start){let [n,w,h,wall,floor,pattern]=roomStarts[d.start],v=working;if(!named)$('roomName').value=freeName(n);$('roomw').value=w;$('roomd').value=h;v.wall=wall;v.paint={};$('wall').value=wall;v.pattern=pattern;$('floor').value=floor;toneTouched=true;floorTones();showFloors(floorKinds[pattern][1]);form.querySelectorAll('[data-start]').forEach(q=>q.setAttribute('aria-pressed',q===b));readPlan()}})
 form.addEventListener('input',e=>{let t=e.target;if(t.id==='roomName')named=true;if(t.dataset.for)$(t.dataset.for).value=t.value},true)
 form.querySelector('.planRail').onkeydown=e=>{let s={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!s)return;e.preventDefault();let i=(planTabs.findIndex(t=>t[0]===planAt)+s+planTabs.length)%planTabs.length;openPane(planTabs[i][0]);$('tab-'+planAt).focus()}
 openPane('size')
}
// after every change: the sliders follow the numbers, and the foot says what is still missing
function showPlan(valid){
 for(let r of document.querySelectorAll('#planForm .sizeBar')){let n=+$(r.dataset.for).value;if(document.activeElement!==r)r.value=n;r.style.setProperty('--p',Math.max(0,Math.min(1,(r.value-r.min)/(r.max-r.min)))*100+'%')}
 let need=$('planNeed'),why=!roomKey(working.name)?'ตั้งชื่อห้องก่อนบันทึก':problem(working)||(!valid?'ใส่ขนาดเป็นตัวเลข 0.1–100 ม.':shapeIssue(working)||'');need.hidden=!why;need.textContent=why;need.dataset.paneGo=valid&&roomKey(working.name)&&!problem(working)&&why?'shape':'size'
 $('mapSpot').hidden=planAt!=='extra'||!working.stairs.length
}
