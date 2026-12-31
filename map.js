// A small map of its own: it moves, zooms and takes a pin. Its ground is a satellite picture:
//  - with a key of ArcGIS Location Platform (api/road.js): Esri World Imagery, sharp enough to see the roofs
//  - without one: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0, 10 m a pixel)
//  - while that is on its way, or when it cannot be reached: a drawn map from our own files, sharp at every size
// Names and borders are from places.json (OpenGISData-Thailand, CC BY 4.0, and Natural Earth, public domain); coast, towns, water and
// district borders from mapland.json, subdistricts from mapmore.json (the same two sources). Made smaller by tools/geo.
const mercX=lng=>(lng+180)/360,mercY=lat=>{let s=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);return .5-Math.log((1+s)/(1-s))/(4*Math.PI)},mercLat=y=>Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI
let places=null,placesAsked=null
// ---- the way by road. With the key api/road.js answers with the real way; without it the main roads in roads.json are followed
// (Natural Earth, public domain; within a few per cent of the real distance between towns, coarse inside a city).
let mapKey=null,mapKeyAsked=null,roadNet=null
const loadMapKey=()=>mapKeyAsked??=fetch('/api/road').then(r=>r.ok?r.json():null).then(j=>{mapKey=j&&typeof j.tiles==='string'&&j.tiles||'';return j}).catch(()=>{mapKey='';return null})
const loadRoads=()=>roadNet??=fetch('roads.json?v=120').then(r=>{if(!r.ok)throw Error('roads');return r.json()}).then(j=>{
 let to=Array.from({length:j.n},()=>[]),E=j.e.map(([a,b,km,l],i)=>{let x=0,y=0,p=[];for(let k=0;k<l.length;k+=2)p.push([(y+=l[k+1])/1000,(x+=l[k])/1000]);let e={a,b,km,p};to[a].push(e);to[b].push(e);let s=0;e.s=p.map((q,i)=>i?s+=kmBetween(...p[i-1],...q):0);e.f=km/(s||1);return e});return {n:j.n,to,E}}).catch(e=>{roadNet=null;throw e})
function mainRoads(net,A,B){
 // the places on nearby roads where the way may begin or end
 let gates=P=>{let out=[],c=Math.cos(P[0]*Math.PI/180);for(let e of net.E){let best=null;for(let i=1;i<e.p.length;i++){let [y0,x0]=e.p[i-1],[y1,x1]=e.p[i],dx=(x1-x0)*c,dy=y1-y0,t=Math.max(0,Math.min(1,((P[1]-x0)*c*dx+(P[0]-y0)*dy)/(dx*dx+dy*dy||1))),q=[y0+dy*t,x0+(x1-x0)*t],d=Math.hypot(q[0]-P[0],(q[1]-P[1])*c)*111.2;if(!best||d<best.d)best={e,d,q,i,at:(e.s[i-1]+(e.s[i]-e.s[i-1])*t)*e.f}}out.push(best)}out.sort((a,b)=>a.d-b.d);return out.filter(g=>g.d<out[0].d*1.7+4).slice(0,14)}
 let ga=gates(A),gb=gates(B),off=1.35;if(ga[0].d>90||gb[0].d>90)return null
 let D=new Float64Array(net.n).fill(1e9),from=new Array(net.n),open=[],push=(n,d,f)=>{if(d<D[n]){D[n]=d;from[n]=f;let i=open.push([d,n])-1;while(i){let p=i-1>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}}},pop=()=>{let r=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){let k=2*i+1;if(k>=open.length)break;if(k+1<open.length&&open[k+1][0]<open[k][0])k++;if(open[i][0]<=open[k][0])break;[open[i],open[k]]=[open[k],open[i]];i=k}}return r}
 for(let g of ga){push(g.e.a,g.d*off+g.at,{g});push(g.e.b,g.d*off+g.e.km-g.at,{g})}
 while(open.length){let [d,n]=pop();if(d>D[n])continue;for(let e of net.to[n]){let m=e.a===n?e.b:e.a;push(m,d+e.km,{e,n})}}
 let best=null;for(let g of gb){for(let g0 of ga)if(g0.e===g.e){let km=g0.d*off+Math.abs(g0.at-g.at)+g.d*off;if(!best||km<best.km)best={km,g,same:g0}}for(let [n,r] of [[g.e.a,g.at],[g.e.b,g.e.km-g.at]]){let km=D[n]+r+g.d*off;if(!best||km<best.km)best={km,g,n}}}
 if(!best||best.km>1e8)return null
 let part=(e,x,y)=>{let l=e.p.filter((q,i)=>e.s[i]*e.f>Math.min(x,y)&&e.s[i]*e.f<Math.max(x,y));return x>y?l.reverse():l},tail,line=[],g=best.g
 if(best.same)line=[best.same.q,...part(g.e,best.same.at,g.at),g.q];else{tail=[...part(g.e,best.n===g.e.a?0:g.e.km,g.at),g.q];if(best.n===g.e.a)tail.unshift(g.e.p[0]);let n=best.n;for(;;){let f=from[n];if(f.g){line=[f.g.q,...part(f.g.e,f.g.at,n===f.g.e.a?0:f.g.e.km),n===f.g.e.a?f.g.e.p[0]:f.g.e.p.at(-1),...line,...tail];break}line=[...(f.e.b===n?f.e.p:[...f.e.p].reverse()),...line];n=f.n}}
 return {km:best.km,line}
}
const roadMemo=new Map()
// {km, line:[[lat,lng]…], exact}: exact is false when only the main roads were followed; null: no way by road
function roadTo(at){
 let k=at.map(n=>n.toFixed(4)).join(),old=roadMemo.get(k);if(old)return old
 let p=(async()=>{let air=kmBetween(...shop.at,...at);await loadMapKey()
  if(mapKeyAsked&&(await mapKeyAsked)?.route)try{let r=await fetch('/api/road?lat='+at[0]+'&lng='+at[1]);if(r.ok){let j=await r.json();if(j.km>0&&Array.isArray(j.line))return {km:j.km,line:j.line,exact:true}}}catch{}
  let q=mainRoads(await loadRoads(),shop.at,at);if(!q)return null
  q.km=Math.max(q.km,air*1.12);if(q.km>air*2.4+6)return {km:air*1.35,line:null,exact:false} // the main roads lead too far around for so short a way
  return {...q,exact:false}})()
 roadMemo.set(k,p);p.catch(()=>roadMemo.delete(k));return p
}
const loadPlaces=()=>placesAsked??=fetch('places.json?v=120').then(r=>{if(!r.ok)throw Error('places');return r.json()}).then(v=>{let path=(rings,k)=>{let p=new Path2D();for(let r of rings){let a=0,b=0,far=false;for(let i=0;i<r.length;i+=2){far=Math.abs(r[i])>180*k;a+=r[i];b+=r[i+1];p[i&&!far?'lineTo':'moveTo'](mercX(a/k),mercY(b/k))}}return p}
 let one=(rings,k)=>rings.map(r=>{let a=0,b=0,o=[];for(let i=0;i<r.length;i+=2)o.push([(a+=r[i])/k,(b+=r[i+1])/k]);return o})
 v.world=v.w.map(w=>({name:w[0],en:w[1],code:w[2],lat:w[3],lng:w[4],path:path(w[5],100),rings:one(w[5],100)}));v.provinces=v.p.map(p=>({name:p[0],en:p[1],lat:p[2],lng:p[3],path:path(p[4],1000),rings:one(p[4],1000)}))
 v.districts=v.d.map(d=>({name:d[0],en:d[1],province:v.provinces[d[2]],lat:d[3],lng:d[4],zip:d[5]}));v.nearRing=one([v.n],1000)[0];v.nearPath=path([v.n],1000);return places=v}).catch(e=>{placesAsked=null;throw e})
const inRing=(r,x,y)=>{let on=false;for(let i=0,j=r.length-1;i<r.length;j=i++){let [a,b]=r[i],[c,d]=r[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)on=!on}return on}
// what lies at a place: the country, and in Thailand the province and the nearest district
function placeAt(lat,lng){
 if(!places)return {};let p=places.provinces.find(p=>p.rings.some(r=>inRing(r,lng,lat))),k=Math.cos(lat*Math.PI/180),far=d=>Math.hypot(d.lat-lat,(d.lng-lng)*k)
 if(p){let d=places.districts.filter(d=>d.province===p).sort((a,b)=>far(a)-far(b))[0];return {country:'TH',province:p.name,district:d?.name,zip:d?.zip}}
 let w=places.world.find(w=>w.rings.some(r=>inRing(r,lng,lat)));if(!w){w=[...places.world].sort((a,b)=>far(a)-far(b))[0];let q=[...places.provinces].sort((a,b)=>far(a)-far(b))[0];if(q&&far(q)<far(w)&&far(q)<.8)return {country:'TH',province:q.name}}return {country:w?.code}
}
// ---- the drawn ground. Lines are kept in squares of one degree so that only what is in view is drawn, and are counted from the
// middle of Thailand so that they stay exact when they are blown up
const midX=mercX(101),midY=mercY(13)
let landMap=null,landAsked=null,moreMap=null,moreAsked=null
function inSquares(list,k,closed){
 let all=new Map();for(let r of list){let a=0,b=0,p=[],x0=9,x1=-9,y0=9,y1=-9;for(let i=0;i<r.length;i+=2){let x=mercX((a+=r[i])/k)-midX,y=mercY((b+=r[i+1])/k)-midY;p.push(x,y);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  let id=closed?'':Math.round((x0+x1)*180)+'_'+Math.round((y0+y1)*180),q=all.get(id);if(!q)all.set(id,q={path:new Path2D(),x0:9,x1:-9,y0:9,y1:-9});q.x0=Math.min(q.x0,x0);q.x1=Math.max(q.x1,x1);q.y0=Math.min(q.y0,y0);q.y1=Math.max(q.y1,y1);for(let i=0;i<p.length;i+=2)q.path[i?'lineTo':'moveTo'](p[i],p[i+1]);if(closed)q.path.closePath()}
 return [...all.values()]
}
const loadLand=()=>landAsked??=fetch('mapland.json?v=120').then(r=>{if(!r.ok)throw Error('land');return r.json()}).then(v=>landMap={land:inSquares(v.land,1000,true),prov:inSquares(v.prov,1000),urban:inSquares(v.urban,1000,true),lakes:inSquares(v.lakes,1000,true),rivers:inSquares(v.rivers,1000),dist:inSquares(v.dist,1000),roads:null}).then(m=>loadRoads().then(j=>{m.roads=inSquares(j.E.map(e=>{let l=[],a=0,b=0;for(let [y,x] of e.p){x=Math.round(x*1000);y=Math.round(y*1000);l.push(x-a,y-b);a=x;b=y}return l}),1000)},()=>{})).catch(e=>{landAsked=null;throw e})
const loadMore=()=>moreAsked??=fetch('mapmore.json?v=120').then(r=>{if(!r.ok)throw Error('more');return r.json()}).then(v=>moreMap={sub:inSquares(v.sub,2000),names:v.names.map(([name,lat,lng])=>({name,x:mercX(lng),y:mercY(lat)}))}).catch(e=>{moreAsked=null;throw e})
// box: the element. shop: [lat,lng]; pin: [lat,lng] or null; pick(lat,lng): the customer set the pin; still: only to look at
function mapBox(box,{shop,pin=null,zoom=10,at=null,pick=null,note=null,still=false}){
 let c=document.createElement('canvas'),g=c.getContext('2d'),[lat,lng]=at||pin||shop,X=mercX(lng),Y=mercY(lat),Z=zoom,W=1,H=1,D=1,frame=0,alive=true,tiles=new Map(),tilesOff=false,misses=0,way=null,sat=null
 c.tabIndex=0;c.setAttribute('role','application');c.setAttribute('aria-label',pick?'แผนที่ แตะเพื่อปักหมุด ลากเพื่อเลื่อน ลูกศรเพื่อเลื่อน กด Enter เพื่อปักหมุดกลางแผนที่':'แผนที่ร้าน')
 box.classList.add('mapView');box.classList.toggle('still',still);if(still)c.tabIndex=-1;box.innerHTML='<div class="mapTools"><button type="button" aria-label="ซูมเข้า" data-z="1">+</button><button type="button" aria-label="ซูมออก" data-z="-1">−</button><button type="button" aria-label="ไปที่ร้าน" title="ไปที่ร้าน" data-z="shop">'+svg('M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6')+'</button></div><small class="mapFrom"></small>';box.prepend(c)
 let from=box.querySelector('.mapFrom'),unit=()=>256*2**Z,sx=x=>(x-X)*unit()+W/2,sy=y=>(y-Y)*unit()+H/2,draw=()=>{if(!frame&&alive)frame=requestAnimationFrame(paint)}
 function tile(z,x,y){
  let k=z+'/'+x+'/'+y,t=tiles.get(k);if(t||tilesOff)return t
  t=new Image();t.referrerPolicy='strict-origin-when-cross-origin';t.decoding='async';t.onload=()=>{t.ready=true;misses=0;draw()};t.onerror=()=>{t.bad=true;if(++misses>3&&![...tiles.values()].some(t=>t.ready)){tilesOff=true;draw()}};t.src=sat.url(z,x,y);tiles.set(k,t);if(tiles.size>260)tiles.delete(tiles.keys().next().value);return t
 }
 function paint(){
  frame=0;if(!box.isConnected){alive=false;ro.disconnect();return}
  let U=unit(),wrap=[-1,0,1].filter(n=>sx(n+1)>0&&sx(n)<W),want=0,list=[]
  // the pieces of the satellite picture that are here already
  if(sat&&!tilesOff){let z=Math.max(0,Math.min(sat.most,Math.round(Z+(D>1.4?.6:0)))),n=2**z,s=U/n;for(let i=Math.floor((X-W/2/U)*n);i*s<X*U+W/2;i++)for(let j=Math.max(0,Math.floor((Y-H/2/U)*n));j<n&&j*s<Y*U+H/2;j++){let a=(i%n+n)%n,t=tile(z,a,j),dx=i*s-X*U+W/2,dy=j*s-Y*U+H/2;want++;if(t?.ready){list.push([t,dx,dy,s+.6,s+.6]);continue}
    for(let u=1;u<6&&u<=z;u++){let p=tiles.get((z-u)+'/'+(a>>u)+'/'+(j>>u));if(p?.ready){let f=2**u,w=p.naturalWidth/f;list.push([p,(a%f)*w,(j%f)*w,w,w,dx,dy,s+.6,s+.6]);break}}}}
  let shown=list.length,photo=shown*2>want;g.setTransform(D,0,0,D,0,0);g.imageSmoothingQuality='high';if(shown<want||!want)ground(U,wrap);for(let q of list)g.drawImage(...q)
  if(places)for(let n of wrap){
   g.setTransform(D*U,0,0,D*U,D*(W/2-(X-n)*U),D*(H/2-Y*U));g.lineJoin='round'
   if(Z<9&&(photo||!landMap||Z<5))for(let w of places.world){g.strokeStyle=photo?'#ffffff73':'#b3a693';g.lineWidth=1/U;g.stroke(w.path)}
   if(Z>4.6){if(Z<(photo?12:18))if(photo||!landMap)for(let p of places.provinces){g.strokeStyle=photo?'#ffffff59':'#b9ab98';g.lineWidth=1/U;g.stroke(p.path)}if(pick&&Z<12){g.fillStyle=photo?'#ff6a2b1f':'#ff6a2b0f';g.fill(places.nearPath);g.strokeStyle=photo?'#ff9a6bcc':'#f0703ac9';g.lineWidth=1.6/U;g.setLineDash([6/U,5/U]);g.stroke(places.nearPath);g.setLineDash([])}}
  }
  g.setTransform(D,0,0,D,0,0)
  if(places&&(Z<14||!photo)){ // names, as long as they do not run into each other
   let used=[],name=(t,x,y,size,col,bold)=>{if(x<-40||y<-10||x>W+40||y>H+10)return;g.font=(bold?600:500)+' '+size+'px "IBM Plex Sans Thai",sans-serif';let w=g.measureText(t).width/2+5,h=size*.8;if(used.some(u=>Math.abs(u[0]-x)<u[2]+w&&Math.abs(u[1]-y)<u[3]+h))return;used.push([x,y,w,h]);g.textAlign='center';g.textBaseline='middle';g.lineWidth=3.2;g.lineJoin='round';g.strokeStyle=photo?'#0c1410b8':'#fdfbf7eb';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)},ink=photo?'#fff':'#2a241e'
   if(Z<5.4)for(let w of [...places.world].sort((a,b)=>b.rings[0].length-a.rings[0].length))for(let n of wrap)name(w.name,sx(mercX(w.lng)+n),sy(mercY(w.lat)),12,ink)
   else if(Z<12.5)for(let p of places.provinces)name(p.name,sx(mercX(p.lng)),sy(mercY(p.lat)),Z>8?14:12.5,ink,true)
   if(Z>8.4)for(let d of places.districts){let x=sx(mercX(d.lng)),y=sy(mercY(d.lat));if(x<0||y<0||x>W||y>H)continue;g.fillStyle=photo?'#ffffffb3':'#8b7d6c';g.beginPath();g.arc(x,y,2,0,7);g.fill();name(d.name,x,y-11,Z>11.5?13.5:12,photo?'#ffffffe6':'#51483e',Z>11.5)}
   if(!photo&&Z>11.2&&moreMap)for(let q of moreMap.names){let x=sx(q.x),y=sy(q.y);if(x>0&&y>0&&x<W&&y<H)name(q.name,x,y,11.5,'#7a6e60')}
  }
  let text=(photo?sat.by:'แผนที่ Natural Earth')+(places&&(Z<14||!photo)?' · เขต OpenGISData-Thailand':'')+(photo&&way&&!way.exact&&way.line?' · ถนน Natural Earth':'');if(from.last!==text)from.last=from.innerHTML=text
  let a=[sx(mercX(shop[1])),sy(mercY(shop[0]))]
  if(pin){let b=[sx(mercX(pin[1])),sy(mercY(pin[0]))]
   if(way?.line){let l=way.line.map(([p,q])=>[sx(mercX(q)),sy(mercY(p))]),run=l=>{g.beginPath();l.forEach((q,i)=>g[i?'lineTo':'moveTo'](...q))};g.lineCap=g.lineJoin='round'
    if(!way.exact){g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([1,7]);run([a,l[0]]);g.stroke();run([l[l.length-1],b]);g.stroke();g.setLineDash([])}
    run(l);g.strokeStyle='#fff';g.lineWidth=8;g.stroke();g.strokeStyle='#ff6a2b';g.lineWidth=5;g.stroke()
    let t=note?.(),m=l.filter(q=>q[0]>60&&q[0]<W-90&&q[1]>30&&q[1]<H-40),q=m[Math.floor(m.length/2)];if(t&&q&&Math.hypot(b[0]-a[0],b[1]-a[1])>110){g.font='600 13px "IBM Plex Sans Thai",sans-serif';let w=g.measureText(t).width+22;g.fillStyle='#171412';g.beginPath();g.roundRect(q[0]-w/2,q[1]-14,w,28,14);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,q[0],q[1]+.5)}}
   drop(b,'#ff6a2b','#fff')}
  drop(a,'#171412','#ff6a2b',true)
 }
 // land, water, towns and roads in the colours of the site
 function ground(U,wrap){
  let m=landMap,sea='#c8dce4';g.fillStyle=sea;g.fillRect(0,0,W,H);if(!m)loadLand().then(draw,()=>{});else if(m.roads&&Z>11&&!moreMap)loadMore().then(draw,()=>{})
  let px=n=>n/U,see=q=>q.x1>X-midX-W/2/U&&q.x0<X-midX+W/2/U&&q.y1>Y-midY-H/2/U&&q.y0<Y-midY+H/2/U,x0=mercX(91.5),x1=mercX(111),y0=mercY(25),y1=mercY(.5)
  if(places)for(let n of wrap){ // the world, coarse, around the part that is drawn finely
   g.save();if(m){g.beginPath();g.rect(0,0,W,H);g.rect(sx(x0+n),sy(y0),(x1-x0)*U,(y1-y0)*U);g.clip('evenodd')}g.setTransform(D*U,0,0,D*U,D*(W/2-(X-n)*U),D*(H/2-Y*U));g.fillStyle='#f4f0e9';for(let w of places.world)g.fill(w.path);g.restore()}
  if(!m)return
  g.setTransform(D*U,0,0,D*U,D*(W/2-(X-midX)*U),D*(H/2-(Y-midY)*U));g.lineJoin=g.lineCap='round'
  let fill=(l,c)=>{g.fillStyle=c;for(let q of l)if(see(q))g.fill(q.path,'evenodd')},line=(l,c,w)=>{g.strokeStyle=c;g.lineWidth=px(w);for(let q of l)if(see(q))g.stroke(q.path)},at=(a,b)=>Math.max(0,Math.min(1,(Z-a)/(b-a)))
  fill(m.land,'#f4f0e9');if(Z>6)fill(m.urban,'#e9e1d5');if(moreMap&&Z>11.2)line(moreMap.sub,'#e0d7ca',.9);if(Z>8.3)line(m.dist,Z>11.2?'#cdc1b0':'#ddd3c5',Z>11.2?1.3:1);if(Z>4.6)line(m.prov,'#b3a48f',Z>9?1.6:1.1)
  if(Z>5.4)line(m.rivers,sea,.8+3.4*at(6,13));fill(m.lakes,sea);if(m.roads&&Z>6.8){let w=.9+7*at(6,15)**1.4;line(m.roads,'#d3c5b2',w+1.5);line(m.roads,'#fff',w)}
  g.setTransform(D,0,0,D,0,0)
 }
 function drop([x,y],col,dot,home){g.save();g.translate(x,y);g.fillStyle='#00000026';g.beginPath();g.ellipse(0,1,8,3.4,0,0,7);g.fill();g.fillStyle=col;g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-4,-9,-15,-14,-15,-25);g.arc(0,-25,15,Math.PI,0);g.bezierCurveTo(15,-14,4,-9,0,0);g.stroke();g.fill();g.fillStyle=dot;if(home){g.beginPath();g.moveTo(-7,-25);g.lineTo(0,-32);g.lineTo(7,-25);g.lineTo(5,-25);g.lineTo(5,-18.500);g.lineTo(-5,-18.500);g.lineTo(-5,-25);g.fill()}else{g.beginPath();g.arc(0,-25,5.5,0,7);g.fill()}g.restore()}
 let limit=()=>{Z=Math.max(1.2,Math.min(18,Z));Y=Math.max(.05,Math.min(.95,Y));X=(X%1+1)%1},zoomAt=(d,x=W/2,y=H/2)=>{let u=unit(),mx=X+(x-W/2)/u,my=Y+(y-H/2)/u;Z+=d;limit();u=unit();X=mx-(x-W/2)/u;Y=my-(y-H/2)/u;limit();draw()}
 let glide=null,go=(la,ln,z=Z)=>{let f=[X,Y,Z],t=[mercX(ln),mercY(la),z],t0=performance.now(),me=glide={};if(matchMedia('(prefers-reduced-motion: reduce)').matches){[X,Y,Z]=t;return draw()}let far=Math.hypot(t[0]-f[0],t[1]-f[1])*256*2**Math.min(f[2],z),dip=Math.max(0,Math.log2(far/700)),step=n=>{if(glide!==me||!alive)return;let k=Math.min(1,(n-t0)/(dip>1?1100:520)),e=k*k*(3-2*k);X=f[0]+(t[0]-f[0])*e;Y=f[1]+(t[1]-f[1])*e;Z=f[2]+(t[2]-f[2])*e-Math.sin(k*Math.PI)*Math.min(dip,5)*.8;draw();if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
 let place=(x,y)=>{let u=unit();way=null;pin=[mercLat(Y+(y-H/2)/u),((X+(x-W/2)/u)%1+1)%1*360-180];draw();pick?.(...pin)}
 let fingers=new Map(),moved=0,spread=0,held=false;const local=e=>{let r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 c.onpointerdown=e=>{if(e.button)return;glide=null;c.setPointerCapture(e.pointerId);let p=local(e);fingers.set(e.pointerId,p);if(fingers.size===1){moved=0;held=!!pin&&!!pick&&Math.hypot(sx(mercX(pin[1]))-p[0],sy(mercY(pin[0]))-22-p[1])<24}else{held=false;let [a,b]=[...fingers.values()];spread=Math.hypot(a[0]-b[0],a[1]-b[1])}}
 c.onpointermove=e=>{let o=fingers.get(e.pointerId);if(!o)return;let p=local(e);fingers.set(e.pointerId,p);if(fingers.size>1){let [a,b]=[...fingers.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=99;zoomAt(Math.log2(n/spread),(a[0]+b[0])/2,(a[1]+b[1])/2);spread=n;return}moved+=Math.hypot(p[0]-o[0],p[1]-o[1]);if(moved<5)return;if(held){let u=unit();way=null;pin=[mercLat(Y+(p[1]+4-H/2)/u),(X+(p[0]-W/2)/u)*360-180];return draw()}let u=unit();X-=(p[0]-o[0])/u;Y-=(p[1]-o[1])/u;limit();draw()}
 c.onpointerup=e=>{let p=fingers.get(e.pointerId);fingers.delete(e.pointerId);if(!p||fingers.size)return;if(held&&moved>=5)return pick(...pin);if(moved<6&&pick)place(...p)};c.onpointercancel=e=>fingers.delete(e.pointerId)
 c.addEventListener('wheel',e=>{e.preventDefault();glide=null;zoomAt(-Math.max(-60,Math.min(60,e.deltaY))/170,...local(e))},{passive:false})
 c.onkeydown=e=>{let k={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]}[e.key];if(k){e.preventDefault();X+=k[0]/unit();Y+=k[1]/unit();limit();draw()}else if(e.key==='+'||e.key==='=')zoomAt(1);else if(e.key==='-')zoomAt(-1);else if(e.key==='Enter'&&pick)place(W/2,H/2)}
 box.querySelector('.mapTools').onclick=e=>{let z=e.target.closest('[data-z]')?.dataset.z;if(!z)return;if(z==='shop')go(...shop,Math.max(12,Z));else{let f=0,n=+z,t=()=>{f++;zoomAt(n/8);if(f<8)requestAnimationFrame(t)};glide=null;t()}}
 let ro=new ResizeObserver(()=>{W=box.clientWidth;H=box.clientHeight;D=Math.min(3,devicePixelRatio||1);c.width=W*D;c.height=H*D;draw()});ro.observe(box);loadPlaces().then(draw,()=>{});loadMapKey().then(()=>{let k=mapKey;sat=k?{most:19,by:'Powered by Esri · Esri, Maxar, Earthstar Geographics, GIS User Community',url:(z,x,y)=>'https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/'+z+'/'+y+'/'+x+'?token='+encodeURIComponent(k)}:{most:14,by:'<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by <a href="https://eox.at" target="_blank" rel="noopener">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2016 &amp; 2017)',url:(z,x,y)=>'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/'+z+'/'+y+'/'+x+'.jpg'};draw()});document.fonts?.ready.then(draw)
 return {go,way(w){way=w;draw()},set(p,z){pin=p;way=null;if(p)go(p[0],p[1],z||Math.max(Z,12));draw()},both(){if(!pin)return;let l=[shop,pin,...(way?.line||[])],x=l.map(q=>mercX(q[1])),y=l.map(q=>mercY(q[0])),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y),z=Math.max(1.2,Math.min(15,Math.log2(Math.min((W-130)/256/Math.max(x1-x0,1e-9),(H-130)/256/Math.max(y1-y0,1e-9)))));go(mercLat((y0+y1)/2-16/256/2**z),(x0+x1)/2*360-180,z)},redraw:draw}
}
