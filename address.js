// The address on the order page: province, district, tambon and postcode. Each is a list that can be searched and that only offers what
// lies inside the one before it. The pin on the map fills them in; what is changed here afterwards leaves the pin where it is.
// tambon.json: {province: {district: [[tambon, postcode, …], …]}}, tamshape.json: their outlines (tools/geo/tambon.py)
let tambons=null,tambonsAsked=null,tamShapes=null,tamAsked=null
const loadTambons=()=>tambonsAsked??=fetch('tambon.json?v=130').then(r=>{if(!r.ok)throw Error('tambon');return r.json()}).then(v=>tambons=v).catch(e=>{tambonsAsked=null;throw e})
// rings stay as they came, steps of 1/2000 degree, until a pin falls into the box around them
const loadShapes=()=>tamAsked??=Promise.all([loadTambons(),fetch('tamshape.json?v=130').then(r=>{if(!r.ok)throw Error('shape');return r.json()})]).then(([t,l])=>{let ps=Object.keys(t);return tamShapes=l.map(([p,d,n,...rings])=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let r of rings){let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 let P=ps[p],D=Object.keys(t[P])[d];return {province:P,district:D,tambon:n<0?null:t[P][D][n],rings,box:[x0,x1,y0,y1]}})}).catch(e=>{tamAsked=null;throw e})
const zipsOf=l=>[...new Set(l.flatMap(t=>t.slice(1)))]
function areaAt(lat,lng){
 if(!tamShapes)return null;let X=lng*2000,Y=lat*2000,near=null,far=30 // 30: about 1.6 km off the coast or in a gap between two outlines
 for(let s of tamShapes){let [x0,x1,y0,y1]=s.box;if(X<x0-far||X>x1+far||Y<y0-far||Y>y1+far)continue
  let hit=false;for(let r of s.rings){let x=0,y=0,pts=[];for(let i=0;i<r.length;i+=2)pts.push([x+=r[i],y+=r[i+1]]);for(let i=0,j=pts.length-1;i<pts.length;j=i++){let [a,b]=pts[i],[c,d]=pts[j];if(b>Y!==d>Y&&X<(c-a)*(Y-b)/(d-b)+a)hit=!hit;let dx=c-a,dy=d-b,k=Math.max(0,Math.min(1,((X-a)*dx+(Y-b)*dy)/(dx*dx+dy*dy||1))),e=Math.hypot(X-a-k*dx,Y-b-k*dy);if(e<far&&(!near||e<near.e))near={e,s}}}
  if(hit){near={s};break}}
 if(!near)return null;if(near.e&&places&&placeAt(lat,lng).country!=='TH')return null;let {province,district,tambon}=near.s,z=tambon?[tambon[1]]:zipsOf(tambons[province][district]);return {country:'TH',province,district,tambon:tambon?.[0]||'',zip:z.length===1?z[0]:''}
}
const isBkk=p=>p==='กรุงเทพมหานคร',inThai=()=>ship.country==='TH'
// as it is written on a parcel
const addressLine=s=>{if(s.country&&s.country!=='TH')return [s.address,s.tambon,s.district,s.province,s.zip,countryName(s.country)].filter(Boolean).join(' ');let b=isBkk(s.province),pre=(w,t)=>!t?'':RegExp('^('+w+')').test(t)?t:w+t;return [s.address,pre(b?'แขวง':'ต.',s.tambon),pre(b?'เขต':'อ.',s.district),b?s.province:pre('จ.',s.province),s.zip].filter(Boolean).join(' ')}
// ---- what a list offers: {v, note, set: what else becomes known}
const areaFields=['province','district','tambon','zip'],shortName=t=>String(t||'').trim().toLowerCase().replace(/^(จังหวัด|จ\.|อำเภอ|อ\.|เขต|ตำบล|ต\.|แขวง)\s*/,'').replace(/\s+/g,'')
function areaRows(k,typed){
 if(!tambons)return [];let q=shortName(typed),{province:p,district:d,tambon:t}=ship,D=tambons[p],T=D?.[d],out=[],add=(v,note,set)=>out.push({v,note,set})
 if(k==='province')for(let n in tambons)add(n,places?.provinces.find(x=>x.name===n)?.en||'',{province:n})
 if(k==='district'){if(D)for(let n in D)add(n,'',{province:p,district:n});else for(let P in tambons)for(let n in tambons[P])add(n,P,{province:P,district:n})}
 if(k==='tambon'){let each=(P,N,note)=>{for(let x of tambons[P][N])add(x[0],note,{province:P,district:N,tambon:x[0],zip:x[1]})};if(T)each(p,d,'');else if(D)for(let N in D)each(p,N,N);else if(q.length>1)for(let P in tambons)for(let N in tambons[P])each(P,N,N+' · '+P)}
 if(k==='zip'){
  let by=new Map(),see=(z,name,set)=>{let e=by.get(z);if(!e)by.set(z,e={names:new Set(),set});else if(JSON.stringify(e.set)!==JSON.stringify(set))e.set={};e.names.add(name)}
  if(T){let own=T.find(x=>x[0]===t);for(let z of own?.slice(1)||[])see(z,t,{});for(let x of T)for(let z of x.slice(1))see(z,x[0],{})}
  else if(D)for(let N in D)for(let x of D[N])for(let z of x.slice(1))see(z,N,{province:p,district:N});else if(/^\d{2,}/.test(q))for(let P in tambons)for(let N in tambons[P])for(let x of tambons[P][N])for(let z of x.slice(1))if(z.startsWith(q))see(z,N+' '+P,{province:P,district:N})
  for(let [z,e] of by){let l=[...e.names];add(z,l.slice(0,3).join(', ')+(l.length>3?' และอื่น ๆ':''),{...e.set,zip:z})}
  if(/^\d{5}$/.test(q)&&!by.has(q))add(q,'ใช้รหัสนี้',{zip:q})}
 if(!q)return out;let rank=r=>{let a=shortName(r.v),b=shortName(r.note);return a===q?0:a.startsWith(q)?1:a.includes(q)?2:k!=='zip'&&b.includes(q)?3:9};return out.map(r=>[rank(r),r]).filter(r=>r[0]<9).sort((a,b)=>a[0]-b[0]).map(r=>r[1])
}
function chooseArea(k,row){
 let was={...ship};Object.assign(ship,row.set);if(k==='zip')ship.zip=row.v
 if(k==='province'&&was.province!==ship.province)Object.assign(ship,{district:'',tambon:'',zip:''})
 if(k==='district'&&(was.district!==ship.district||was.province!==ship.province)){ship.tambon='';let z=zipsOf(tambons[ship.province][ship.district]);ship.zip=z.length===1?z[0]:''}
 areaShow()
}
// the fields as they are now, and whether they still agree with the pin
function areaShow(){
 for(let k of areaFields){let e=document.querySelector('#shipWho [data-area='+k+'],#shipWho [data-ship='+k+']');if(e){if(e.value!==ship[k])e.value=ship[k]||'';if(!shipBad(k))e.closest('.fld').classList.remove('bad')}}
 let n=$('areaNote');if(n){let w=pinAway();n.innerHTML=w?'<p class="shipAsk">'+svg('M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z')+'<span>หมุดยังอยู่ที่ '+esc(w)+' ค่าส่งคิดจากหมุด</span><button type="button" class="link" id="areaPin">ใช้ที่อยู่ตามหมุด</button></p>':ship.from?'<p class="areaFrom">'+svg('M5 12.500l4.500 4.500L19 7.500')+'เติมจากหมุดให้แล้ว แก้ไขได้ หมุดจะอยู่ที่เดิม</p>':'';if($('areaPin'))$('areaPin').onclick=()=>{ship.from='';fromPin()}}
 keepShip()
}
// the pin stands somewhere else than the address says: where that is
const pinArea=()=>ship.at&&(areaAt(...ship.at)||places&&placeAt(...ship.at)||null)
function pinAway(){let q=byShop()&&pinArea();if(!q)return '';let other=k=>q[k]&&String(ship[k]||'').trim()&&q[k]!==String(ship[k]).trim();return q.country!==ship.country?countryName(q.country):inThai()&&['province','district','tambon'].some(other)?[q.tambon,q.district,q.province].filter(Boolean).join(' '):''}
// what the map says becomes the address, once for every place the pin is put on
function fromPin(){
 let q=pinArea();if(!q)return;let id=[q.country,q.province,q.district,q.tambon].join('|');if(id===ship.from)return areaShow()
 let thai=inThai();ship.from=id;ship.country=q.country;for(let k of areaFields)ship[k]=q[k]||'';keepShip();if(thai!==inThai()||$('shipCountry')?.value!==ship.country)drawWho();else areaShow()
}
// ---- the list under a field
const areaLabel={province:'จังหวัด',district:'อำเภอ / เขต',tambon:'ตำบล / แขวง',zip:'รหัสไปรษณีย์'},areaHold={province:'เลือกหรือค้นหา',district:'เลือกหรือค้นหา',tambon:'เลือกหรือค้นหา',zip:'5 หลัก'}
const areaField=k=>'<label class="fld pick '+k+'" data-tell="'+shipMust[k]+'"><span>'+areaLabel[k]+mustStar+'</span><div class="pickBox"><input data-area="'+k+'" value="'+esc(ship[k])+'" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="pick-'+k+'" autocomplete="off" autocorrect="off" spellcheck="false" required placeholder="'+areaHold[k]+'"'+(k==='zip'?' inputmode="numeric" maxlength="5"':'')+'>'+svg('M6 9l6 6 6-6')+'<div id="pick-'+k+'" class="areaList" role="listbox" aria-label="'+areaLabel[k]+'" hidden></div></div></label>'
function areaWire(box){
 let open=null,rows=[],on=-1
 const mark=()=>{open?.list.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-selected',i===on);if(i===on)b.scrollIntoView({block:'nearest'})})}
 const close=()=>{if(!open)return;open.list.hidden=true;open.input.setAttribute('aria-expanded',false);open=null;on=-1}
 const show=(input,typed)=>{
  let k=input.dataset.area,list=box.querySelector('#pick-'+k);if(open&&open.input!==input)close();open={input,list,k};rows=areaRows(k,typed);on=typed?0:rows.findIndex(r=>r.v===ship[k]);let more=rows.length-80
  list.innerHTML=!tambons?'<p>กำลังโหลดรายชื่อ…</p>':rows.length?rows.slice(0,80).map((r,i)=>'<button type="button" tabindex="-1" role="option" data-row="'+i+'"><b>'+esc(r.v)+'</b>'+(r.note?'<small>'+esc(r.note)+'</small>':'')+'</button>').join('')+(more>0?'<p>อีก '+more+' รายการ พิมพ์เพื่อค้นหา</p>':''):'<p>'+(k==='tambon'&&!ship.province&&shortName(typed).length<2?'เลือกอำเภอก่อน หรือพิมพ์ชื่อตำบล':k==='zip'&&!ship.province&&!typed?'เลือกจังหวัดก่อน หรือพิมพ์รหัส':'ไม่พบชื่อนี้')+'</p>'
  list.hidden=false;input.setAttribute('aria-expanded',true);list.scrollTop=0;mark()}
 const take=i=>{let r=rows[i],k=open?.k,e=open?.input;if(!r)return;close();chooseArea(k,r);e.value=ship[k]}
 for(let e of box.querySelectorAll('[data-area]')){
  let k=e.dataset.area,typed=false
  e.onfocus=()=>{typed=false;show(e,'');if(matchMedia('(pointer:coarse)').matches)setTimeout(()=>{if(open?.input===e)e.closest('.fld').scrollIntoView({block:'start',behavior:'smooth'})},260);else e.select()}
  e.onclick=()=>{if(open?.input!==e)show(e,typed?e.value:'')}
  e.oninput=ev=>{ev.stopPropagation();typed=true;if(k==='zip')e.value=e.value.replace(/\D/g,'').slice(0,5);show(e,e.value)}
  e.onchange=ev=>ev.stopPropagation()
  e.onkeydown=ev=>{if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();if(open?.input!==e)return show(e,'');let n=Math.min(80,rows.length);if(n){on=(on+(ev.key==='ArrowDown'?1:-1)+n)%n;mark()}}else if(ev.key==='Enter'){ev.preventDefault();if(open?.input===e&&on>=0)take(on)}else if(ev.key==='Escape'&&open){ev.stopPropagation();close();e.value=ship[k]||''}}
  // what was typed out in full counts, anything else goes back to what was chosen
  e.onblur=()=>setTimeout(()=>{if(document.activeElement===e)return;if(typed&&e.value.trim()!==(ship[k]||'')){let l=areaRows(k,e.value),hit=l.filter(r=>shortName(r.v)===shortName(e.value));if(hit.length===1)chooseArea(k,hit[0]);else e.value=ship[k]||''}typed=false;if(open?.input===e)close()},130)
 }
 box.querySelectorAll('.areaList').forEach(l=>{l.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()};l.onclick=e=>{e.preventDefault();let b=e.target.closest('[data-row]');if(b)take(+b.dataset.row)}})
 loadTambons().then(()=>{if(open)show(open.input,'')},()=>{})
}
