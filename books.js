// The page of the shop (#prices): the price book as tables that can be edited, and the cost sheet of a piece, a basket or an order with
// its cut list and the plan of the boards. Only the account that owns the shop gets the full book (api/book.js); customers' browsers only
// ever receive selling rates. In the preview there is no server: the book comes from a file and changes stay in the browser
const bookDemo=()=>!!window.hatchable?.auth?.note,bookSrc={src:['มีแหล่งอ้างอิง','gOk'],offer:['เรทเสนอ รอยืนยัน','gAsk'],ask:['ต้องสอบถาม','gBad'],temp:['ประเมินชั่วคราว','gBad'],site:['ราคาเดิมบนเว็บ',''],norm:['เกณฑ์เวลา/ปริมาณ',''],shop:['ร้านยืนยันแล้ว','gOk']}
let bookFull=null,bookLog=[],bookEdit=new Map(),bookTab='rates',bookGroup='wood',bookAsk='',bookLack=false,bookLooking=false
const ownRates='tfw.book.1',bookLocal=()=>{try{return JSON.parse(localStorage.getItem(ownRates))||{}}catch{return {}}}
// the file with the changes made in this browser
function bookMine(b){let m=bookLocal();bookFull={...b,id:m.id||b.v||1,at:m.at||b.at,rows:b.rows.map(r=>m.rows?.[r.k]?{...r,v:m.rows[r.k][0],s:m.rows[r.k][1]}:r)};bookLog=m.log||[];return bookFull}
const shopSide=()=>!!bookFull
// asked once after signing in: only the shop gets an answer
async function askBook(){if(bookFull||bookLooking||bookDemo())return bookFull;bookLooking=true;try{let r=await api('book');bookFull={...r.book,id:r.id};bookLog=r.log||[]}catch{}bookLooking=false;return bookFull}
const bookNow=()=>({...bookFull,rows:bookFull.rows.map(r=>bookEdit.has(r.k)?{...r,...bookEdit.get(r.k)}:r)}),bookRow=k=>{let r=bookFull.rows.find(r=>r.k===k);return r&&bookEdit.has(k)?{...r,...bookEdit.get(k)}:r}
// something worked out with another book than the one the customers see
function withBook(b,fn){let was=priceBook;priceBook=ratesOf(b);try{return fn()}finally{priceBook=was}}
async function saveBook(){
 if(!bookEdit.size)return;let bad=[...bookEdit].find(([,e])=>e.v===undefined);if(bad)return notify('มีช่องที่กรอกไม่ถูกต้อง: '+bookRow(bad[0]).n)
 let at=new Date().toISOString()
 if(bookDemo()){let m=bookLocal(),rows={...m.rows};for(let [k,e] of bookEdit)rows[k]=[e.v,e.s];let id=(bookFull.id||1)+1,log=[{id,saved:at,n:bookEdit.size,back:m.rows||{}},...(m.log||[])].slice(0,12);try{localStorage.setItem(ownRates,JSON.stringify({id,at,rows,log}))}catch{return notify('เบราว์เซอร์นี้เก็บข้อมูลไม่ได้')}bookFull={...bookNow(),id,at};bookLog=log}
 else try{let r=await api('book',{rows:[...bookEdit].map(([k,e])=>({k,v:e.v,s:e.s}))});bookFull={...r.book,id:r.id};bookLog=r.log||[]}catch{return notify('บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง')}
 bookEdit.clear();if(bookDemo())setBook(bookFull);else await loadPrices();notify('บันทึกแล้ว ราคาทั้งเว็บคิดจากตารางนี้');booksPage()
}
async function bookBack(id){
 if(bookDemo()){let m=bookLocal(),e=(m.log||[]).find(q=>q.id===id);if(!e)return;let base=await fetch('book.json').then(r=>r.json()),want=new Map(base.rows.map(r=>[r.k,e.back[r.k]||[r.v,r.s]]));for(let r of bookFull.rows){let [v,s]=want.get(r.k);if(v!==r.v||s!==r.s)bookEdit.set(r.k,{v,s})}}
 else try{let r=await api('book?id='+id);for(let q of r.book.rows){let r0=bookFull.rows.find(r=>r.k===q.k);if(r0&&(r0.v!==q.v||r0.s!==q.s))bookEdit.set(q.k,{v:q.v,s:q.s})}}catch{return notify('เปิดรุ่นนี้ไม่ได้')}
 notify(bookEdit.size?'ใส่ค่าเดิมให้แล้ว ตรวจดูแล้วกดบันทึก':'ค่าตรงกับรุ่นนี้อยู่แล้ว');ratesTab()
}
// ---- the page
function booksPage(sub){
 if(!bookFull){
  app.innerHTML='<div class="wrap">กำลังตรวจสอบสิทธิ์ผู้ดูแล…</div>';return void askBook().then(b=>{if(page!=='prices')return;if(b)booksPage(sub);else app.innerHTML='<div class="wrap"><div class="blankPage">'+svg('M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3')+'<h2>หน้านี้สำหรับร้านเท่านั้น</h2><p>เข้าสู่ระบบด้วยบัญชีผู้ดูแลของร้าน</p>'+(user?'':'<button class="cta" type="button" onclick="login(()=>booksPage())">เข้าสู่ระบบ</button>')+'</div></div>'})}
 if(sub)bookTab=sub==='rates'?'rates':'cost'
 app.innerHTML='<div class="wrap booksPage"><div class="pageTop"><h1>ราคาและต้นทุน</h1><div class="pageTabs" role="tablist"><button role="tab" data-book-tab="rates">ตารางราคา</button><button role="tab" data-book-tab="cost">ใบต้นทุน</button></div></div><div id="bookBody"></div></div>'
 let show=()=>{app.querySelectorAll('[data-book-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.bookTab===bookTab));bookTab==='rates'?ratesTab():costTab()}
 app.querySelector('.pageTabs').onclick=e=>{let b=e.target.closest('[data-book-tab]');if(b){bookTab=b.dataset.bookTab;history.replaceState(null,'','#prices/'+bookTab);show()}}
 show()
}
const bookNum=v=>v==null?'':String(+(+v).toFixed(4)),bookBadge=r=>{let [t,c]=bookSrc[r.s]||['',''];return '<button type="button" class="bkSrc '+c+'" data-sure="'+r.k+'" title="'+(r.s==='shop'?'ร้านยืนยันค่านี้แล้ว':'กดเพื่อยืนยันว่าใช้ค่านี้')+'">'+t+'</button>'}
const bookInput=(r,label)=>'<input inputmode="decimal" data-rate="'+r.k+'" value="'+bookNum(r.v)+'" placeholder="สอบถาม" aria-label="'+esc(label||r.n)+'"'+(bookEdit.has(r.k)?' class="new"':'')+'>'
const lacking=r=>/^(temp|ask|offer)$/.test(r.s)
function ratesTab(){
 let box=$('bookBody');if(!box)return;let rows=bookNow().rows,groups=bookFull.groups,lack=rows.filter(lacking).length
 box.innerHTML='<div class="bkGrid"><aside class="bkSide"><label class="bkFind">'+svg('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20')+'<input id="bkFind" type="search" placeholder="ค้นหารายการ" value="'+esc(bookAsk)+'"></label><div class="bkGroups" role="navigation" aria-label="หมวด">'+groups.map(g=>{let n=rows.filter(r=>r.g===g.id&&lacking(r)).length;return '<button type="button" data-group="'+g.id+'" aria-pressed="'+(g.id===bookGroup&&!bookAsk&&!bookLack)+'"><span>'+esc(g.n.replace(/ \(.*$/,''))+'</span>'+(n?'<i title="รอยืนยัน">'+n+'</i>':'')+'</button>'}).join('')+
 '<button type="button" class="lack" data-lack aria-pressed="'+bookLack+'"><span>รอร้านยืนยันทั้งหมด</span><i>'+lack+'</i></button></div><section class="bkTry" id="bkTry" aria-live="polite"></section></aside><div class="bkMain" id="bkMain"></div></div><div class="bkSave" id="bkSave" hidden><span></span><button type="button" class="link" data-drop>ยกเลิก</button><button type="button" class="cta" data-save>บันทึก</button></div>'
 box.onclick=e=>{
  let b=e.target.closest('button');if(!b)return;let d=b.dataset
  if(d.group){bookGroup=d.group;bookAsk='';bookLack=false;ratesTab();let m=$('bkMain').getBoundingClientRect();if(m.top<0||m.top>innerHeight*.6)scrollTo({top:scrollY+m.top-90,behavior:'smooth'})}
  else if(d.lack!==undefined){bookLack=!bookLack;bookAsk='';ratesTab()}
  else if(d.sure){let r=bookRow(d.sure),r0=bookFull.rows.find(q=>q.k===d.sure);if(r.v==null)return notify('ใส่ราคาก่อนยืนยัน');let s=r.s==='shop'?r0.s==='shop'?'offer':r0.s:'shop';if(s===r0.s&&r.v===r0.v)bookEdit.delete(d.sure);else bookEdit.set(d.sure,{v:r.v,s});b.outerHTML=bookBadge(bookRow(d.sure));bookChanged()}
  else if(d.save!==undefined)saveBook();else if(d.drop!==undefined){bookEdit.clear();ratesTab()}
  else if(d.back)bookBack(+d.back)
  else if(d.reset!==undefined){try{localStorage.removeItem(ownRates)}catch{}bookEdit.clear();fetch('book.json').then(r=>r.json()).then(b=>{setBook(bookMine(b));ratesTab();notify('กลับเป็นค่าตั้งต้นแล้ว')})}
 }
 box.oninput=e=>{
  if(e.target.id==='bkFind'){bookAsk=e.target.value;bookLack=false;return rateCards()}
  let k=e.target.dataset.rate;if(!k)return;let r0=bookFull.rows.find(q=>q.k===k),t=e.target.value.replace(/[,\s฿]/g,''),v=t===''?null:Number(t),bad=t!==''&&!Number.isFinite(v)||v<0&&!/^fx\./.test(k)||v===null&&!/^(wood|mel)\./.test(k)
  e.target.toggleAttribute('aria-invalid',bad);if(!bad&&v===r0.v)bookEdit.delete(k);else bookEdit.set(k,{v:bad?undefined:v,s:v===null?'ask':'shop'})
  e.target.classList.toggle('new',bookEdit.has(k));let s=box.querySelector('[data-sure="'+k+'"]');if(s)s.outerHTML=bookBadge(bookRow(k));bookChanged()
 }
 rateCards();bookChanged()
}
const timberTitles=[['rubber','ยางพารา'],['pine','สน'],['hmr','HMR'],['oak','โอ๊ค']]
// boards by thickness, as on the shop's own list
function boardTable(rows){
 let T=[...new Set(rows.filter(r=>/^wood\.(?!teak)/.test(r.k)).map(r=>+r.k.split('.')[2]))].sort((a,b)=>a-b),of=k=>rows.find(r=>r.k===k),cell=(k,n)=>{let r=of(k);return '<td>'+(r?bookInput(r,r.n)+'<i class="dot '+(bookSrc[r.s]?.[1]||'')+'" title="'+(bookSrc[r.s]?.[0]||'')+'"></i>':'<span class="no">–</span>')+'</td>'}
 let teak=rows.filter(r=>/^wood\.teak/.test(r.k))
 return '<table class="bkBoards"><thead><tr><th>หนา</th>'+timberTitles.map(t=>'<th>'+t[1]+'</th>').join('')+'</tr></thead><tbody>'+T.map(t=>'<tr><th>'+t+' <small>มม.</small></th>'+timberTitles.map(([k])=>cell('wood.'+k+'.'+t)).join('')+'</tr>').join('')+'</tbody></table>'+
 '<div class="bkKey"><span><i class="dot gOk"></i>มีแหล่งอ้างอิง/ยืนยันแล้ว</span><span><i class="dot gAsk"></i>เรทเสนอ</span><span><i class="dot gBad"></i>ชั่วคราว ต้องสอบถาม</span></div><h3>ไม้สัก</h3>'+rowList(teak)
}
const rowList=l=>'<div class="bkRows">'+l.map(r=>'<div class="bkRow"><div><b>'+esc(r.n)+'</b>'+(r.t?'<small>'+esc(r.t)+'</small>':'')+'</div>'+bookBadge(r)+'<label>'+bookInput(r)+'<span>'+esc(r.u)+'</span></label></div>').join('')+'</div>'
function rateCards(){
 let rows=bookNow().rows,q=bookAsk.trim().toLowerCase(),hit=r=>bookLack?lacking(r):q?(r.n+' '+(r.t||'')+' '+r.u).toLowerCase().includes(q):r.g===bookGroup,main=$('bkMain')
 app.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===bookGroup&&!q&&!bookLack))
 let html=bookFull.groups.map(g=>{
  let l=rows.filter(r=>r.g===g.id&&hit(r));if(!l.length)return '';let body
  if(g.id==='wood'&&!q&&!bookLack)body=boardTable(l)+'<h3>ขนาดแผ่น</h3>'+rowList(l.filter(r=>!/^wood\./.test(r.k)))
  else if(g.id==='shape'&&!q){let kinds=[...new Set(l.map(r=>r.n.split(' · ')[0]))];body=kinds.map(k=>{let m=l.filter(r=>r.n.split(' · ')[0]===k);return m.length>1?'<details class="bkMore"><summary>'+esc(k)+'<small>'+m.length+' แบบ</small></summary>'+rowList(m.map(r=>({...r,n:r.n.split(' · ')[1]})))+'</details>':rowList(m)}).join('')}
  else body=rowList(l)
  return '<section class="oCard bkCard"><h2>'+esc(g.n)+'</h2>'+(g.t?'<p class="lead">'+esc(g.t)+'</p>':'')+body+'</section>'}).join('')||'<div class="blankPage"><h2>'+(bookLack?'ยืนยันครบทุกรายการแล้ว':'ไม่พบรายการ')+'</h2></div>'
 if(bookGroup==='sys'&&!q&&!bookLack)html+='<section class="oCard bkCard"><h2>ประวัติการแก้ราคา</h2>'+(bookLog.length?'<div class="bkLog">'+bookLog.map(l=>'<div><span><b>ครั้งที่ '+l.id+'</b><small>'+new Date(l.saved).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'})+(l.who?' · '+esc(l.who):'')+(l.n?' · แก้ '+l.n+' รายการ':'')+'</small></span><button type="button" class="link" data-back="'+l.id+'">'+(bookDemo()?'ย้อนก่อนครั้งนี้':'ใช้ค่ารุ่นนี้')+'</button></div>').join('')+'</div>':'<p class="lead">ยังไม่มีการแก้ไข ใช้ฐานราคาตั้งต้น</p>')+(bookDemo()?'<p class="fine">ในพรีวิว ค่าที่แก้จะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น</p><button type="button" class="link" data-reset>กลับเป็นค่าตั้งต้น</button>':'')+'</section>'
 main.innerHTML=html
}
// what the change does to a few pieces, before it is saved
const trySet=[[8,1],[11,1],[15,2],[68,4],[0,1]]
function bookChanged(){
 let n=bookEdit.size,bar=$('bkSave'),box=$('bkTry');if(!bar)return;bar.hidden=!n;bar.querySelector('span').innerHTML='<b>แก้ไว้ '+n+' รายการ</b><small>ยังไม่บันทึก</small>'
 let bad=[...bookEdit.values()].some(e=>e.v===undefined);bar.querySelector('[data-save]').disabled=bad;if(bad)return
 let items=trySet.map(([id,mat])=>{let v=full({id,qty:1});o??=v;return upholstered(v)?v:woodOf(v,mat)}),price=b=>withBook(b,()=>items.map(v=>priceLines(v)?.body)),was=price(bookFull),now=n?price(bookNow()):was
 box.innerHTML='<h3>ผลกับราคาขาย</h3>'+items.map((v,i)=>'<div><span>'+v.kind+'<small>'+(upholstered(v)?'ผ้า':woods[v.mat])+'</small></span><b>'+money(now[i])+(now[i]!==was[i]?'<small class="'+(now[i]>was[i]?'up':'down')+'">'+(now[i]>was[i]?'+':'−')+money(Math.abs(now[i]-was[i]))+'</small>':'')+'</b></div>').join('')
}
// the same piece in another wood, bare as it comes
const woodOf=(v,mat)=>{let was=o;o=v;try{return inWood(mat)}finally{o=was}}
// ---- cutting plan. Boards stand upright, the grain runs along them; parts are only turned where there is no grain to follow
function nest(parts,W,H,kerf){
 let best=null;for(let by of [(a,b)=>b.l*b.w-a.l*a.w,(a,b)=>b.l-a.l||b.w-a.w,(a,b)=>b.w-a.w||b.l-a.l]){
  let sheets=[];for(let p of [...parts].sort(by)){
   let hit=null;for(let ways=p.turn?[[p.w,p.l],[p.l,p.w]]:[[p.w,p.l]],s=0;s<sheets.length&&!hit;s++)for(let [w,l] of ways)sheets[s].free.forEach((f,i)=>{if(w<=f.w+.01&&l<=f.l+.01){let k=Math.min(f.w-w,f.l-l);if(!hit||k<hit.k)hit={k,s,i,w,l}}})
   if(!hit){let turn=p.turn&&(p.w>W||p.l>H);sheets.push({free:[{x:0,y:0,w:W,l:H}],items:[]});hit={s:sheets.length-1,i:0,w:turn?p.l:p.w,l:turn?p.w:p.l}}
   let S=sheets[hit.s],f=S.free.splice(hit.i,1)[0],rw=f.w-hit.w-kerf,rl=f.l-hit.l-kerf;S.items.push({x:f.x,y:f.y,w:hit.w,l:hit.l,p})
   // the cut that leaves the larger piece whole
   if(rw*f.l>=rl*f.w){if(rw>2)S.free.push({x:f.x+hit.w+kerf,y:f.y,w:rw,l:f.l});if(rl>2)S.free.push({x:f.x,y:f.y+hit.l+kerf,w:hit.w,l:rl})}
   else{if(rl>2)S.free.push({x:f.x,y:f.y+hit.l+kerf,w:f.w,l:rl});if(rw>2)S.free.push({x:f.x+hit.w+kerf,y:f.y,w:rw,l:hit.l})}
  }
  let last=sheets.at(-1)?.items.reduce((s,q)=>s+q.w*q.l,0)||0;if(!best||sheets.length<best.n||sheets.length===best.n&&last<best.last)best={n:sheets.length,last,sheets}
 }
 return best.sheets
}
// every board that has to be cut for these pieces: [{k board, name, w, l (mm), n, turn}], legs of solid teak apart
function cutsOf(v){
 let raw=[],tk=timberKeys[v.mat||0],rows=new Map(),solid=new Map();takeOff({...v,fr:undefined,add:[],qty:1},raw)
 for(let c of raw){
  let S=skinOf(v,c.look),set=S.film==='mel'?'mel.hmr':'wood.'+tk,t=Math.max(1,Math.round(c.t*1000)),w=Math.round(c.w*1000),l=Math.round(c.l*1000),[W,H]=sheetSize(set).map(x=>x*10)
  if(c.stick&&tk==='teak'&&!S.film){let id=c.name+t+w+l;solid.has(id)?solid.get(id).n++:solid.set(id,{name:c.name,t,w,l,n:1});continue}
  let b=c.stick?{T:stickFor(set).T,n:Math.max(1,Math.ceil((t-1)/stickFor(set).T))}:boardFor(set,t),turn=!!S.none||S.fin==='fin.solid'||S.fin==='fin.gloss',nl=1,nw=1
  if(l>H||w>W){if(!(turn&&l<=W&&w<=H)){nl=Math.ceil(l/H);nw=Math.ceil(w/W)}}
  let id=[c.name,set,b.T,t,w,l].join('|'),q=rows.get(id);if(q)q.n++;else rows.set(id,{name:c.name,k:set+'.'+b.T,T:b.T,t,w,l,n:1,ply:b.n,nw,nl,turn,edge:S.film?S.film==='mel'||!c.stick:false,bent:c.bent})
 }
 return {rows:[...rows.values()].sort((a,b)=>b.T-a.T||b.l*b.w-a.l*a.w),solid:[...solid.values()]}
}
function planOfCuts(list,kerf){
 let by=new Map();list.forEach(({cuts,qty,tag},at)=>{for(let r of cuts.rows)for(let i=0;i<r.n*r.ply*r.nw*r.nl*qty;i++)(by.get(r.k)||by.set(r.k,[]).get(r.k)).push({w:Math.ceil(r.w/r.nw),l:Math.ceil(r.l/r.nl),turn:r.turn,name:r.name,no:r.no,at})})
 return new Map([...by].sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true})).map(([k,l])=>{let [W,H]=sheetSize(k.slice(0,k.lastIndexOf('.'))).map(x=>x*10);return [k,{W,H,sheets:nest(l,W,H,kerf),area:l.reduce((s,p)=>s+p.w*p.l,0)}]}))
}
// ---- the cost sheet
let costOf={from:'piece',list:[],nest:false,charge:{},cad:true},costRun=0
function costFor(v){costOf={...costOf,from:'piece',list:[{...v,qty:1}],charge:{},name:''};bookTab='cost';location.hash='prices/cost'}
function costTab(){
 let box=$('bookBody');if(!costOf.list.length){let v=cart[0]||full({id:8});costOf.list=[{...v}]}
 box.innerHTML='<div class="csPick oCard"><div class="csFrom"><label class="bkFind">'+svg('M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20')+'<input id="csFind" type="search" placeholder="เลือกแบบอื่น พิมพ์ชื่อหรือประเภท" autocomplete="off"></label>'+(cart.length?'<button type="button" class="pillBtn" data-cs="cart">ทั้งตะกร้า '+cart.length+' รายการ</button>':'')+'</div><div class="csHits" id="csHits" hidden></div><div id="csItems" class="csItems"></div></div><div id="csBody"></div>'
 let find=$('csFind'),hits=$('csHits');find.oninput=()=>{let q=find.value.trim().toLowerCase(),l=q?goods.filter(v=>(v.name+' '+v.kind).toLowerCase().includes(q)).slice(0,8):[];hits.hidden=!l.length;hits.innerHTML=l.map(v=>'<button type="button" data-id="'+v.id+'"><b>'+v.name+'</b><small>'+v.kind+' '+v.w+' × '+v.d+' × '+v.h+'</small></button>').join('')}
 hits.onclick=e=>{let b=e.target.closest('[data-id]');if(b){costOf.list=[full({id:+b.dataset.id,qty:1})];costOf.charge={};costOf.name='';costTab()}}
 box.onclick=e=>{let b=e.target.closest('[data-cs]');if(!b)return;let k=b.dataset.cs;if(k==='cart'){costOf.list=cart.map(v=>({...v}));costOf.charge={};costOf.name='';costTab()}if(k==='mat'){costOf.list=costOf.list.map(v=>upholstered(v)?v:woodOf(v,+b.dataset.m));costOf.charge={};costDraw()}if(k==='nest'){costOf.nest=b.dataset.on==='1';costDraw()}if(k==='print')window.print();if(k==='csv')cutCsv()}
 costDraw()
}
const boardTitle=k=>{let r=bookFull.rows.find(r=>r.k===k);return r?r.n:k},lineUnit={wood:'แผ่น',fin:'ตร.ม.',skin:'',sys:''},qtyText=n=>+n.toFixed(n<10?2:1)+''
async function costDraw(){
 let me=++costRun,body=$('csBody'),items=$('csItems'),list=costOf.list,one=list.length===1?list[0]:null
 items.innerHTML=list.map(v=>'<div class="csItem"><div class="tiny">'+thumb(v)+'</div><div><b>'+esc(products[v.id].name)+(v.qty>1?' × '+v.qty:'')+'</b><small>'+esc(v.kind)+' · '+spec(v)+'</small></div></div>').join('')+(one&&!upholstered(one)?'<div class="csMats" role="radiogroup" aria-label="วัสดุ">'+[1,2,0,6,4].map(m=>'<button type="button" role="radio" data-cs="mat" data-m="'+m+'" aria-checked="'+((one.mat||0)===m)+'">'+woods[m]+'</button>').join('')+'</div>':'')
 if(!body.innerHTML)body.innerHTML='<p class="lead csWait">กำลังถอดขนาดชิ้นส่วนจากโมเดล 3D…</p>'
 try{await Promise.all(list.map(v=>bring(v)))}catch{return notify('โหลดโมเดลไม่ได้ กรุณาลองอีกครั้ง')}
 if(me!==costRun||!body.isConnected)return
 withBook(bookNow(),()=>{
  let cuts=list.map((v,at)=>({cuts:cutsOf(v),qty:v.qty||1,at})),no=0;for(let c of cuts)for(let r of c.cuts.rows)r.no=++no;let plan=planOfCuts(cuts,rate('n.kerf')),est=list.map(v=>priceLines(v)),sums=new Map(),sheets={},need={}
  if(est.some(q=>!q))return body.innerHTML='<p class="lead">ยังคิดราคาชิ้นนี้ไม่ได้</p>'
  est.forEach((q,i)=>{for(let k in q.sheets)need[k]=(need[k]||0)+q.sheets[k]*(list[i].qty||1)});for(let [k,p] of plan)sheets[k]=costOf.charge[k]??p.sheets.length
  // lines of all pieces together; with the plan the boards are those really opened
  est.forEach((q,i)=>{for(let l of q.lines){let e=sums.get(l.k)||sums.set(l.k,{...l,q:0,v:0}).get(l.k);e.q+=l.q*(list[i].qty||1);e.v+=l.v*(list[i].qty||1)}})
  if(costOf.nest)for(let [k,l] of sums)if(l.g==='wood'&&sheets[k]!=null){l.q=sheets[k];l.v=sheets[k]*l.r}
  let pct=rate('sys.overpct'),lines=[...sums.values()];if(pct){let sub=lines.filter(l=>l.k!=='sys.overpct').reduce((s,l)=>s+l.v,0),p=sums.get('sys.overpct');if(p)p.v=sub*pct/100}
  let total=lines.reduce((s,l)=>s+l.v,0),profit=rate('sys.profit'),least=rateHas('sys.profitmin')?rate('sys.profitmin'):0,step=rate('sys.round')||1,adds=est.reduce((s,q,i)=>s+q.adds*(list[i].qty||1),0),sale=Math.round(total*profit/step+1e-7)*step,web=est.reduce((s,q,i)=>s+(q.body+q.adds)*(list[i].qty||1),0),fee=rate('sys.fee'),soft=lines.filter(l=>lacking(bookRow(l.k)||{})),groups=bookFull.groups.filter(g=>lines.some(l=>l.g===g.id))
  let big=(t,v,c='')=>'<div class="'+c+'"><small>'+t+'</small><b>'+v+'</b></div>'
  body.innerHTML='<div class="csGrid"><section class="oCard csSum"><div class="csBig">'+big('ต้นทุนรวม',money(total))+big('กำไร ×'+profit,money(sale-total))+big('ราคาขาย',money(sale+adds),'main')+'</div><p class="csNote">มาร์จิน '+(sale?((sale-total)/sale*100).toFixed(1):0)+'% ของราคาขายงานไม้'+(adds?' · รวมฟังก์ชันและลายหน้าบาน '+money(adds)+' (ราคาขาย)':'')+(fee?' · ขายผ่านแพลตฟอร์มที่หัก '+fee+'% ตั้งราคา '+money(Math.ceil((sale+adds)/(1-fee/100)/step)*step):'')+' · ยังไม่รวมขนส่งและติดตั้ง</p>'+(least&&least<profit?'<p class="csLeast"><span>ลดให้ลูกค้าได้ถึง<small>เหลือกำไร '+Math.round((least-1)*100)+'% ของต้นทุน เห็นเฉพาะร้าน</small></span><b>'+money(Math.ceil(total*least/step-1e-7)*step+adds)+'</b></p>':'')+
  '<div class="csMode" role="radiogroup" aria-label="วิธีคิดไม้"><button type="button" role="radio" data-cs="nest" data-on="0" aria-checked="'+!costOf.nest+'"><b>เผื่อเศษ '+(rate('n.waste')*100).toFixed(1).replace('.0','')+'%</b><small>ประเมินเบื้องต้น ตรงกับราคาบนเว็บ</small></button><button type="button" role="radio" data-cs="nest" data-on="1" aria-checked="'+costOf.nest+'"><b>แผ่นจริงจากผังตัด</b><small>ใช้ก่อนยืนยันราคา ไม่คิดเผื่อเศษซ้ำ</small></button></div>'+(costOf.nest&&sale+adds!==web?'<p class="csNote">ราคาบนเว็บที่ลูกค้าเห็น '+money(web)+'</p>':'')+
  groups.map(g=>{let l=lines.filter(q=>q.g===g.id);return '<div class="csPart"><h3>'+esc(g.id==='sys'?'โสหุ้ย':g.n.replace(/ \(.*$/,''))+'<b>'+money(l.reduce((s,q)=>s+q.v,0))+'</b></h3>'+l.map(q=>{let r=bookRow(q.k)||{n:q.k,u:''},u=/คน\/ชม/.test(r.u)?'ชม.':(r.u.split('/')[1]||'').replace(/ .*/,'');return '<div class="csLine"><span>'+esc(r.n)+(lacking(r)?'<i class="dot '+bookSrc[r.s][1]+'" title="'+bookSrc[r.s][0]+'"></i>':'')+'</span><small>'+qtyText(q.q)+' '+esc(u)+' × '+(+q.r.toFixed(2)).toLocaleString('th-TH')+'</small><b>'+Math.round(q.v).toLocaleString('th-TH')+'</b></div>'}).join('')+'</div>'}).join('')+(soft.length?'<p class="csNote">มี '+soft.length+' รายการที่ยังรอร้านยืนยันเรท รวม '+money(soft.reduce((s,l)=>s+l.v,0))+' ของต้นทุน</p>':'')+'</section>'+
  '<div class="csRight"><section class="oCard csCuts"><div class="csHead"><h2>รายการตัดไม้</h2><div><button type="button" class="pillBtn" data-cs="csv">ดาวน์โหลด CSV</button><button type="button" class="pillBtn" data-cs="print">พิมพ์</button></div></div>'+cutTable(cuts,list)+'</section>'+
  '<section class="oCard csPlan"><h2>ผังตัดบนแผ่นจริง</h2><p class="lead">วางเสี้ยนตามความยาวแผ่น เผื่อรอยเลื่อย '+rate('n.kerf')+' มม.'+(costOf.nest?' แก้จำนวนแผ่นที่คิดเงินได้ถ้าเศษเหลือเก็บไว้ใช้ต่อ':'')+'</p>'+[...plan].map(([k,p])=>'<div class="csBoard"><h3>'+esc(boardTitle(k))+'<small>'+p.sheets.length+' แผ่น · ใช้พื้นที่ '+Math.round(p.area/(p.W*p.H*p.sheets.length)*100)+'%'+(need[k]!=null?' · ประเมินไว้ '+qtyText(need[k])+' แผ่น':'')+'</small></h3>'+(costOf.nest?'<label class="csCharge">คิดเงิน <input type="number" min="0" step="0.25" value="'+sheets[k]+'" data-charge="'+k+'"> แผ่น</label>':'')+'<div class="csSheets">'+p.sheets.map(s=>sheetArt(s,p)).join('')+'</div></div>').join('')+'</section></div></div>'
  body.onchange=e=>{let k=e.target.dataset.charge;if(k){let n=+e.target.value;if(Number.isFinite(n)&&n>=0)costOf.charge[k]=n;else delete costOf.charge[k];costDraw()}};costOf.cuts=cuts
 })
}
const cutSize=(r,c='×')=>r.t+' '+c+' '+r.w+' '+c+' '+r.l
function cutTable(cuts,list){
 return cuts.map((c,i)=>(list.length>1?'<h3>'+esc(products[list[i].id].name)+(c.qty>1?' × '+c.qty:'')+'</h3>':'')+'<div class="cutRows"><div class="cutRow head"><span>#</span><span>ชิ้นส่วน</span><span>หนา × กว้าง × ยาว (มม.)</span><span>จำนวน</span></div>'+c.cuts.rows.map(r=>'<div class="cutRow"><span>'+r.no+'</span><span><b>'+esc(r.name)+'</b><small>'+esc(boardTitle(r.k))+(r.ply>1?' ประกบ '+r.ply+' ชั้น':'')+(r.nw*r.nl>1?' ต่อ '+r.nw*r.nl+' แผ่น':'')+' · '+(r.turn?'หมุนได้':'เสี้ยนตามยาว')+(r.bent?' · ชิ้นเอียงหรือโค้ง เผื่อตกแต่ง':'')+'</small></span><span>'+cutSize(r)+'</span><span>'+r.n+'</span></div>').join('')+c.cuts.solid.map(r=>'<div class="cutRow"><span>ท่อน</span><span><b>'+esc(r.name)+'</b><small>สักแปรรูป คิดตามขนาดท่อน · เสี้ยนตามยาว</small></span><span>'+cutSize(r)+'</span><span>'+r.n+'</span></div>').join('')+'</div>').join('')
}
function sheetArt(s,p){
 let k=.1,W=p.W*k,H=p.H*k,used=s.items.reduce((a,q)=>a+q.w*q.l,0)/(p.W*p.H)
 return '<figure><svg viewBox="-1 -1 '+(W+2)+' '+(H+2)+'" role="img" aria-label="ผังตัด '+s.items.length+' ชิ้น"><rect width="'+W+'" height="'+H+'" class="bd"/>'+s.items.map(q=>{let w=q.w*k,h=q.l*k,f=Math.min(11,w*.55,h*.5);return '<g><rect x="'+(q.x*k).toFixed(1)+'" y="'+(q.y*k).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'"><title>'+esc(q.p.no+' '+q.p.name+' '+q.p.w+' × '+q.p.l)+' มม.</title></rect>'+(f>3?'<text x="'+((q.x+q.w/2)*k).toFixed(1)+'" y="'+((q.y+q.l/2)*k+f*.35).toFixed(1)+'" font-size="'+f.toFixed(1)+'">'+q.p.no+'</text>':'')+'</g>'}).join('')+'</svg><figcaption>'+Math.round(used*100)+'%</figcaption></figure>'
}
function cutCsv(){
 let out=[['ชิ้นงาน','ลำดับ','ชิ้นส่วน','แผ่นไม้','หนา (มม.)','กว้าง (มม.)','ยาวตามเสี้ยน (มม.)','จำนวนต่อชุด','จำนวนชุด','ประกบ (ชั้น)','หมายเหตุ']]
 costOf.cuts.forEach((c,i)=>{let n=products[costOf.list[i].id].name;for(let r of c.cuts.rows)out.push([n,r.no,r.name,boardTitle(r.k),r.t,r.w,r.l,r.n,c.qty,r.ply,[r.turn?'หมุนได้':'',r.nw*r.nl>1?'ต่อ '+r.nw*r.nl+' แผ่น':'',r.bent?'ชิ้นเอียงหรือโค้ง':''].filter(Boolean).join(' ')]);for(let r of c.cuts.solid)out.push([n,'',r.name,'สักแปรรูป',r.t,r.w,r.l,r.n,c.qty,1,'ท่อนไม้จริง'])})
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='cut-list-'+costOf.list.map(v=>products[v.id].name).slice(0,3).join('-')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
