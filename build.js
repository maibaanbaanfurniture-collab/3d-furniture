// What else belongs to the shell of a room: tiles on the walls, columns and the skirting board, and the part of the room
// form where they are chosen. v.tile={p:pattern,c:colour,h:height m (0 = to the top),s:[sides],k:{side:colour},m:[patches {s:side,a,b,y0,y1,c}]}; v.posts=[{x,z,w,d,c,at}] metres
// from the back left corner; v.skirt=0 without. Rooms saved before may still hold v.beams: those are no longer drawn.
const tileKinds=[['อิฐสลับ',.6],['ซ้อนตรง',.6],['แนวตั้ง',.6],['ก้างปลา',.4],['หกเหลี่ยม',.6],['โมเสก',.3],['แผ่น 30×60',1.2],['หินอ่อน',1.2],['เกล็ดปลา',.4]]
const tileTones=['#f4f2ec','#e4d9c6','#cfd6d2','#a9c0b4','#6f8f86','#8fb0c4','#34506a','#c98a6b','#d9a9a0','#8b8780','#3a3937','#1f1f20'],tileHighs=[[1.2,'ครึ่งผนัง'],[2.1,'สูง 2.1 ม.'],[0,'เต็มผนัง']]
const tileOk=t=>t===undefined||!!t&&typeof t==='object'&&Number.isInteger(t.p)&&t.p>=0&&t.p<tileKinds.length&&/^#[a-f0-9]{6}$/i.test(t.c)&&typeof t.h==='number'&&t.h>=0&&t.h<=6&&(t.s===undefined||Array.isArray(t.s)&&t.s.length<=60&&t.s.every(k=>/^[BLFR]\d{1,2}$/.test(k)))&&(t.k===undefined||!!t.k&&typeof t.k==='object'&&!Array.isArray(t.k)&&Object.keys(t.k).length<=60&&Object.entries(t.k).every(([k,c])=>/^[BLFR]\d{1,2}$/.test(k)&&/^#[a-f0-9]{6}$/i.test(c)))&&(t.m===undefined||Array.isArray(t.m)&&t.m.length<=30&&t.m.every(q=>q&&/^[BLFR]\d{1,2}$/.test(q.s)&&['a','b','y0','y1'].every(k=>numIn(q[k],0,100))&&q.b>q.a&&q.y1>q.y0&&/^#[a-f0-9]{6}$/i.test(q.c)&&(q.p===undefined||Number.isInteger(q.p)&&q.p>=0&&q.p<tileKinds.length)))
const numIn=(x,a,b)=>typeof x==='number'&&x>=a&&x<=b,toneOk=c=>c===undefined||/^(#[a-f0-9]{6}|wood|raw)$/i.test(c)
const postsOk=l=>l===undefined||Array.isArray(l)&&l.length<=12&&l.every(p=>p&&numIn(p.x,0,100)&&numIn(p.z,0,100)&&numIn(p.w,.05,3)&&numIn(p.d,.05,3)&&toneOk(p.c)&&(p.at===undefined||/^[0-2][0-2]$/.test(p.at)))
const shellOk=v=>tileOk(v.tile)&&postsOk(v.posts)&&(v.skirt===undefined||v.skirt===0)
const shellSig=v=>[v.tile,v.posts,v.skirt]
const m2=x=>Math.round(x*1000)/1000
// is there floor in this corner of the plan? A room with a piece cut away has places without
const postFits=(v,at,w=.25,d=.25)=>roomShape({w:v.w,d:v.d,cuts:v.cuts}).inside((v.w-w)*(at[0]/2-.5),(v.d-d)*(at[1]/2-.5))
// columns that were put against a side stay there when the room changes its size
function seatShell(v){
 for(let p of v.posts||[]){p.w=Math.min(p.w,v.w);p.d=Math.min(p.d,v.d);if(p.at){let [a,b]=p.at;p.x=m2(p.w/2+(v.w-p.w)*a/2);p.z=m2(p.d/2+(v.d-p.d)*b/2)}p.x=m2(Math.max(p.w/2,Math.min(v.w-p.w/2,p.x)));p.z=m2(Math.max(p.d/2,Math.min(v.d-p.d/2,p.z)))}
}
// ---- one repeat of a tile pattern, in metres; wraps in both directions
const tileArt=new Map()
function tileCanvas(p,color,px=640){
 let key=[p,color,px].join();if(tileArt.has(key))return tileArt.get(key)
 let M=tileKinds[p][1],W=M,H=p===4?.6*Math.sqrt(3)/1.5:M,c=document.createElement('canvas');c.width=px;c.height=Math.round(px*H/W);let g=c.getContext('2d'),s=px/W,seed=17,rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 let base=new T.Color(color).getHSL({},T.SRGBColorSpace),dark=base.l<.25,hsl=(l,a=1)=>'hsl('+(base.h*360).toFixed(0)+' '+(base.s*100*a).toFixed(0)+'% '+(Math.max(.02,Math.min(.98,base.l+l))*100).toFixed(1)+'%)'
 let grout=dark?hsl(-.07):base.l>.8?'#c9c4ba':hsl(-.16,.6),tone=()=>hsl((rnd()-.5)*(p===7?.02:.055));g.fillStyle=grout;g.fillRect(0,0,c.width,c.height);g.scale(s,s)
 let j=p===5?.0025:p>5&&p<8?.002:.003
 let shine_=(x,y,w,h)=>{let f=g.createLinearGradient(x,y,x,y+h);f.addColorStop(0,'#ffffff26');f.addColorStop(.12,'#ffffff08');f.addColorStop(.9,'#00000000');f.addColorStop(1,'#00000014');g.fillStyle=f;g.fillRect(x,y,w,h)}
 let tile=(x,y,w,h)=>{let t=tone();for(let dx of [0,-W,W])for(let dy of [0,-H,H]){let X=x+dx,Y=y+dy;if(X>=W||Y>=H||X+w<=0||Y+h<=0)continue;g.fillStyle=t;g.fillRect(X+j/2,Y+j/2,w-j,h-j);if(p<7)shine_(X+j/2,Y+j/2,w-j,h-j)}}
 let grid=(w,h,off=0)=>{let nx=Math.round(W/w),ny=Math.round(H/h);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)tile(x*w+(y%2)*off,y*h,w,h)}
 if(p===0)grid(.2,.075,.1);if(p===1)grid(.1,.1);if(p===2)grid(.06,.2);if(p===5)grid(.025,.025);if(p===6)grid(.6,.3)
 if(p===3){let u=.05;for(let i=0;i<8;i++){let x=(8-i)%8;tile(x*u,i*u,4*u,u);tile(((x+4)%8)*u,i*u,u,4*u)}}
 if(p===4){let R=H/6*2/Math.sqrt(3)*1.0,a=W/4,r=a/2,q=a/Math.sqrt(3);c.height=Math.round(px*(q*1.5*4)/W);g.setTransform(1,0,0,1,0,0);g.fillStyle=grout;g.fillRect(0,0,c.width,c.height);g.scale(s,s);H=q*6
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){let t=tone();for(let dx of [0,-W,W])for(let dy of [0,-H,H]){let X=x*a+(y%2)*r+dx,Y=y*q*1.5+dy;g.beginPath();for(let k=0;k<6;k++){let e=k*Math.PI/3+Math.PI/6;g.lineTo(X+Math.cos(e)*(q-j*.6),Y+Math.sin(e)*(q-j*.6))}g.closePath();g.fillStyle=t;g.fill();g.fillStyle='#ffffff10';g.fill()}}}
 if(p===7){grid(.6,1.2);g.save();for(let k=0;k<15;k++){let x=rnd()*W,y=rnd()*H,a=.5+rnd()*.5,pts=[[x,y]];for(let i=0;i<9;i++){a+=(rnd()-.5)*.8;pts.push([x+=Math.cos(a)*.11,y+=Math.sin(a)*.11])}g.lineWidth=.001+rnd()*rnd()*.006;g.strokeStyle=dark?'rgba(255,255,255,'+(.10+rnd()*.25)+')':'rgba(96,92,86,'+(.08+rnd()*.22)+')';g.lineJoin='round';for(let dx of [0,-W,W])for(let dy of [0,-H,H]){g.beginPath();pts.forEach((q,i)=>i?g.quadraticCurveTo(pts[i-1][0]+dx+.02,pts[i-1][1]+dy,q[0]+dx,q[1]+dy):g.moveTo(q[0]+dx,q[1]+dy));g.stroke()}}g.fillStyle=grout;for(let x of [0,.6])g.fillRect(x-j/2,0,j,H);g.fillRect(0,-j/2,W,j);g.fillRect(W-j/2,0,j,H);g.restore()}
 if(p===8){let r=.05;for(let y=9;y>=-2;y--)for(let x=-1;x<5;x++){let X=x*r*2+(y&1)*r,Y=y*r;seed=1+((x+(X<0?4:X>=W?-4:0)+8)%4)*97+((y+8)%8)*991;rnd();let t=tone();g.beginPath();g.arc(X+r,Y,r-j*.4,0,Math.PI);g.lineTo(X+j*.4,Y-r);g.lineTo(X+2*r-j*.4,Y-r);g.closePath();g.fillStyle=grout;g.beginPath();g.arc(X+r,Y,r,0,Math.PI);g.fill();g.fillStyle=t;g.beginPath();g.arc(X+r,Y-j,r-j*.6,0,Math.PI);g.fill();g.fillRect(X+j*.6,Y-r,2*r-j*1.2,r)}}
 c.size=[W,H];tileArt.set(key,c);if(tileArt.size>40)tileArt.delete(tileArt.keys().next().value);return c
}
const tileMats=new Map()
function tileMat(t,here){
 let key=t.p+t.c,k=tileMats.get(key);if(!k){let c=tileCanvas(t.p,t.c),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/c.size[0],1/c.size[1]);map.anisotropy=8;if(t.p===3)map.rotation=Math.PI/4
  let r=reliefOf(map,c.width,c.height,6);r.texture.wrapS=r.texture.wrapT=T.RepeatWrapping;r.texture.repeat.copy(map.repeat);r.texture.rotation=map.rotation;tileMats.set(key,k={map,r});if(tileMats.size>8){let [a,b]=tileMats.entries().next().value;b.map.dispose();b.r.dispose();tileMats.delete(a)}}
 return madeOf({map:k.map,normalMap:k.r.texture,normalScale:new T.Vector2(1,1),roughness:t.p===7?.16:.24,envMap:shine(),envMapIntensity:.8},{room:here})
}
const tiled=(v,w)=>v.tile&&(!v.tile.s||v.tile.s.includes(w.key)),tileOf=(t,key)=>({...t,c:t.k?.[key]||t.c}),patchesOn=(v,w)=>(v.tile?.m||[]).filter(q=>q.s===w.key)
// ---- columns in the room
const shellTones=[[undefined,'เหมือนผนัง'],['wood','ไม้'],['raw','ปูนเปลือย']],postTones=['#ffffff','#f4f0e7','#e2d3bf','#c9b08d','#b98c77','#8a5a3c','#a3432f','#d98f4e','#e3b94f','#98aa95','#5f7a63','#2f5d50','#a8bdce','#5b7f9b','#1f3f63','#8b6b8f','#aaa69f','#74716f','#393a39','#171717']
function shellMat(c,v,here,own){
 let real=tx['wall-n']&&shine();if(c==='wood')return partMat('#9a6a42','wood',0);let col=c==='raw'?'#aaa69f':c||v.wall
 return own(real?madeOf({color:col,roughness:1,roughnessMap:tx['wall-m'],normalMap:tx['wall-n'],normalScale:new T.Vector2(.95,-.95),envMap:shine(),envMapIntensity:.7},{room:here}):new T.MeshStandardMaterial({color:col,roughness:.9}))
}
function drawShell(scene,v,here,own){
 let H=wallHigh(v),X=v.w/2,Z=v.d/2,list=[],add=(boxes,c,cast)=>{if(!boxes.length)return;let m=new T.Mesh(own(blockGeo(boxes)),shellMat(c,v,here,own));m.castShadow=cast;m.receiveShadow=true;m.userData.beam=true;scene.add(m);return m}
 for(let p of v.posts||[]){let x=p.x-X,z=p.z-Z,m=add([[x-p.w/2,x+p.w/2,0,H,z-p.d/2,z+p.d/2]],p.c,true);list.push({m,near:[['R',X-x-p.w/2],['L',x-p.w/2+X],['F',Z-z-p.d/2],['B',z-p.d/2+Z]].filter(q=>q[1]<.35).map(q=>q[0]),post:true})}
 // what stands before a wall that is left out of the picture is cut low or left out with it
 return (az,el)=>{let low=new Set((scene.userData.walls||[]).filter(w=>w.low>.5).map(w=>w.w.k));for(let q of list){let away=!working&&az!=='in'&&az!==null&&el<1.4&&q.near.length>0&&q.near.every(k=>low.has(k)||!wallFaces(k,az,el));q.m.scale.y=away?.38/H:1}}
}
// ---- the form
let shellSel=null,picking=false // ['posts', number]; picking: a colour is being tried out in the system's own picker
const shellIcon={posts:'M9 3h6v18H9zM6 3h12M6 21h12',tile:'M3 4h18v16H3zM3 9.300h18M3 14.700h18M9 4v5.300M15 9.300v5.400M9 14.700V20',skirt:'M3 4v16h18M3 16h18M7 16v4M12 16v4M17 16v4'}
const chipRow=(name,list,now,attr)=>'<div class="shRow" role="radiogroup" aria-label="'+name+'">'+list.map(([k,n,pic])=>'<button type="button" role="radio" aria-checked="'+(k===now)+'" data-'+attr+'="'+(k??'')+'"'+(pic?' class="pic"':'')+'>'+(pic||'')+'<span>'+n+'</span></button>').join('')+'</div>'
const tilePics=new Map(),tilePic=p=>{let c=working?.tile?.c||'#e4d9c6',k=p+c;if(!tilePics.has(k)){let s=tileCanvas(p,c,320),q=document.createElement('canvas');q.width=96;q.height=60;let g=q.getContext('2d'),z=[.5,.5,.5,.75,.5,.6,1,1,.75][p];if(p===3){g.translate(48,30);g.rotate(-Math.PI/4);g.translate(-90,-90)}g.fillStyle=g.createPattern(s,'repeat');g.scale(z,z);g.fillRect(0,0,400,400);tilePics.set(k,q.toDataURL('image/webp',.8));if(tilePics.size>90)tilePics.clear()}return tilePics.get(k)||tilePic(p)}
const shellHTML=()=>'<fieldset class="shBox" id="tileBox"></fieldset><fieldset class="shBox" id="skirtBox"></fieldset><fieldset class="shBox" id="postBox"></fieldset>'
function showShell(){
 let v=working,t=v.tile,A=$('tileBox'),B=$('skirtBox'),C=$('postBox');if(!A)return
 let put=(e,html)=>{if(e.last===html||picking&&e.contains(document.activeElement))return;e.last=html;let hot=e.contains(document.activeElement)&&document.activeElement.id,rows=[...e.querySelectorAll('.shRow')].map(r=>r.scrollLeft);e.innerHTML=html;e.querySelectorAll('.shRow').forEach((r,i)=>r.scrollLeft=rows[i]||0);if(hot&&$(hot))$(hot).focus()}
 put(A,tileCard(v))
 put(B,'<legend>บัวพื้น'+tipDot('skirt')+'</legend>'+chipRow('บัวพื้น',[['1','มีบัว'],['0','ไม่มีบัว']],v.skirt===0?'0':'1','skirt'))
 let sel=shellSel&&v[shellSel[0]]?.[shellSel[1]]?shellSel:null,[kind,at]=sel||[],p=sel&&v[kind][at],num=(id,n,x)=>'<label>'+n+'<span><button type="button" data-num="'+id+':-1" aria-label="ลด'+n+'">−</button><input type="number" id="sh-'+id+'" inputmode="decimal" step="1" value="'+Math.round(x*100)+'"><button type="button" data-num="'+id+':1" aria-label="เพิ่ม'+n+'">+</button></span></label>'
 put(C,'<legend>เสา'+tipDot('post')+'</legend>'+((v.posts?.length)?'<div class="shRow wrap" role="tablist" aria-label="เสาในห้อง">'+v.posts.map((_,i)=>'<button type="button" role="tab" aria-selected="'+(i===at&&!!p)+'" data-pick="posts:'+i+'">เสา '+(i+1)+'</button>').join('')+'<button type="button" class="plus" data-add="posts">'+glyph('M12 5v14M5 12h14')+'เพิ่ม</button></div>':'<button type="button" class="addBig" data-add="posts">'+glyph(shellIcon.posts)+'<span><b>เพิ่มเสา</b><small>เลือกตำแหน่ง ขนาด และสีได้เอง</small></span></button>')+
  (p?'<div class="shOne"><div class="shPlace"><div class="nine" role="radiogroup" aria-label="ตำแหน่งเสา" style="aspect-ratio:'+Math.max(.6,Math.min(1.7,v.w/v.d)).toFixed(2)+'">'+[0,1,2].flatMap(b=>[0,1,2].map(a=>'<button type="button" role="radio" aria-checked="'+(p.at===''+a+b)+'" '+(postFits(v,''+a+b,p.w,p.d)?'':'disabled ')+'data-spot="'+a+b+'" aria-label="'+['หลัง','กลาง','หน้า'][b]+' '+['ซ้าย','กลาง','ขวา'][a]+'"><i></i></button>')).join('')+'</div><small>แตะจุดในผังห้อง<br>ด้านบนคือผนังหลัง</small></div>'+
   '<div class="shNums">'+num('w','กว้าง (ซม.)',p.w)+num('d','ลึก (ซม.)',p.d)+num('x','ห่างซ้าย (ซม.)',p.x-p.w/2)+num('z','ห่างหลัง (ซม.)',p.z-p.d/2)+'</div>'+
   '<div class="postTone"><b>สีเสา</b>'+chipRow('ผิวเสา',shellTones.map(([c,n])=>[c??'same',n]),p.c??'same','shell-tone').replace('shRow','shRow wrap')+'<div class="toneGrid" role="radiogroup" aria-label="สีเสา">'+postTones.map(c=>'<button type="button" role="radio" aria-checked="'+(c===p.c)+'" data-shell-tone="'+c+'" aria-label="สี '+c+'" style="--c:'+c+'"></button>').join('')+'<label class="anyTone'+(/^#/.test(p.c||'')&&!postTones.includes(p.c)?' on':'')+'" style="--c:'+(/^#/.test(p.c||'')?p.c:'#fff')+'"><input type="color" id="postTone" value="'+(/^#/.test(p.c||'')?p.c:'#e2d3bf')+'" aria-label="เลือกสีเสาเอง"><span>เลือกเอง</span></label></div></div>'+
   '<button type="button" class="shDrop" data-drop="1">'+glyph('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13')+'ลบเสา '+(at+1)+'</button></div>':''))
}
// ---- tiles: the whole room, one side, or a patch that is drawn on the side
let tileScope='all',tileSide='',tilePatch=-1
const wallsNow=()=>allSides(working).filter(w=>isWall(working,w))
function paintTile(c){let t=working.tile;if(!t)return
 if(tileScope==='spot'){let q=t.m?.[tilePatch];if(q)q.c=c;else tileInk=c}
 else if(tileScope==='side'){t.k={...t.k,[tileSide]:c};if(t.s&&!t.s.includes(tileSide))t.s=[...t.s,tileSide]}
 else{working.tile={...t,c};delete working.tile.k}}
let tileInk='#c98a6b'
function tileCard(v){
 let t=v.tile,all=allSides(v).filter(w=>isWall(v,w));if(!all.some(w=>w.key===tileSide))tileSide=all[0]?.key||'';let w=all.find(w=>w.key===tileSide),only=!!t?.s&&!t.s.length
 if(!t||!t.m?.[tilePatch]||t.m[tilePatch].s!==tileSide)tilePatch=-1
 let now=!t?'':tileScope==='spot'?t.m?.[tilePatch]?.c||tileInk:tileScope==='side'?t.k?.[tileSide]||t.c:t.c,sides=(attr)=>'<div class="shRow wrap" role="radiogroup" aria-label="เลือกด้าน">'+all.map(q=>{let on=tiled(v,q),c=on?t.k?.[q.key]||t.c:'#0000';return '<button type="button" role="radio" aria-checked="'+(q.key===tileSide)+'" data-'+attr+'="'+q.key+'"><i class="sideDot" style="background:'+c+'"></i>'+q.name+'</button>'}).join('')+'</div>'
 let html='<legend>ผนังกระเบื้อง'+tipDot('tile')+'</legend>'+chipRow('ความสูงกระเบื้อง',[['off','ไม่ปู'],...tileHighs.map(([h,n])=>[String(h),n]),['spot','เฉพาะจุด']],t?only?'spot':String(t.h):'off','tile-high').replace('shRow','shRow wrap');if(!t)return html
 html+=chipRow('ลายกระเบื้อง',tileKinds.map(([n],i)=>[i,n,'<i style="background-image:url('+tilePic(i)+')"></i>']),t.p,'tile-kind')
 html+='<div class="cadSeg tileScope" role="tablist" aria-label="ใช้สีกับ">'+[['all','ทั้งห้อง'],['side','ทีละด้าน'],['spot','เฉพาะจุด']].map(([k,n])=>'<button type="button" role="tab" aria-selected="'+(k===tileScope)+'" aria-checked="'+(k===tileScope)+'" data-tile-scope="'+k+'">'+n+'</button>').join('')+'</div>'
 if(tileScope==='side')html+=sides('tile-at')+(w?'<button type="button" class="tileOn" role="switch" aria-checked="'+tiled(v,w)+'" data-tile-side="'+tileSide+'"><i></i>ปูกระเบื้อง'+w.name+'</button>':'')
 if(tileScope==='spot'&&w){let H=wallHigh(v),k=300/w.len,h=Math.min(190,H*k),y=n=>(1-n/H)*h,x=n=>n*k,list=(t.m||[]).map((q,i)=>[q,i]).filter(([q])=>q.s===tileSide)
  html+=sides('tile-at')+'<svg id="tileWall" viewBox="0 0 300 '+h.toFixed(1)+'" role="application" aria-label="ผนัง'+w.name+' ลากเพื่อวาดจุดที่จะปูสี"><rect width="300" height="'+h.toFixed(1)+'" fill="'+(tiled(v,w)?t.k?.[tileSide]||t.c:wallTone(v,tileSide))+'"/>'+Array.from({length:Math.floor(w.len*2)},(_,i)=>'<path class="gr" d="M'+x((i+1)/2).toFixed(1)+' 0V'+h+'"/>').join('')+Array.from({length:Math.floor(H*2)},(_,i)=>'<path class="gr" d="M0 '+y((i+1)/2).toFixed(1)+'H300"/>').join('')+
   list.map(([q,i])=>'<rect class="pt'+(i===tilePatch?' on':'')+'" data-patch="'+i+'" x="'+x(q.a).toFixed(1)+'" y="'+y(q.y1).toFixed(1)+'" width="'+x(q.b-q.a).toFixed(1)+'" height="'+(y(q.y0)-y(q.y1)).toFixed(1)+'" fill="'+q.c+'"/>').join('')+'</svg><p class="shHint">'+(list.length?'แตะจุดเพื่อเปลี่ยนสีหรือลากย้าย ลากที่ว่างเพื่อเพิ่ม':'ลากบนผนังด้านบนเพื่อวาดจุดที่อยากปูสี หรือเลือกแบบด้านล่าง')+' · '+w.len.toLocaleString('th-TH',{maximumFractionDigits:2})+' × '+H+' ม.</p>'+
   '<div class="shRow wrap">'+[['band','แถบคาดกลาง'],['low','ครึ่งล่าง'],['col','แถบตั้ง'],['panel','กรอบกลางผนัง']].map(([k,n])=>'<button type="button" class="plus" data-patch-new="'+k+'">'+n+'</button>').join('')+(tilePatch>=0?'<button type="button" class="plus gone" data-patch-off="1">ลบจุดนี้</button>':'')+'</div>'}
 return html+'<div class="tones" role="radiogroup" aria-label="สีกระเบื้อง">'+tileTones.map(c=>'<button type="button" role="radio" aria-checked="'+(c===now)+'" class="'+(c===now?'selected':'')+'" data-tile-tone="'+c+'" aria-label="สีกระเบื้อง '+c+'" style="background:'+c+'"></button>').join('')+'<input type="color" id="tileTone" aria-label="กำหนดสีกระเบื้องเอง" value="'+now+'"></div>'
}
// true: done here, only the card changes
function tileClick(d,v,t){
 if(d.tileScope){tileScope=d.tileScope;tilePatch=-1;showShell();return true}if(d.tileAt){tileSide=d.tileAt;tilePatch=-1;sideHot=tileSide;redrawShape();showShell();return true}if(!t)return false
 let w=wallsNow().find(w=>w.key===tileSide),H=wallHigh(v)
 if(d.patchNew&&w){let q={band:[0,w.len,1,1.3],low:[0,w.len,0,Math.min(1.2,H)],col:[w.len/2-.3,w.len/2+.3,0,H],panel:[w.len*.25,w.len*.75,.8,Math.min(H,1.9)]}[d.patchNew];if((t.m||[]).length>=30)return notify('เพิ่มได้ไม่เกิน 30 จุด'),true;v.tile={...t,m:[...(t.m||[]),{s:tileSide,a:m2(Math.max(0,q[0])),b:m2(Math.min(w.len,q[1])),y0:q[2],y1:m2(q[3]),c:tileInk}]};tilePatch=v.tile.m.length-1}
 else if(d.patchOff){v.tile={...t,m:t.m.filter((_,i)=>i!==tilePatch)};if(!v.tile.m.length)delete v.tile.m;tilePatch=-1}else return false
 readPlan();return true
}
// drawing on the picture of the side
document.addEventListener('pointerdown',e=>{
 let map=e.target.closest?.('#tileWall');if(!map||e.button||!working?.tile)return;e.preventDefault();let t=working.tile,w=wallsNow().find(w=>w.key===tileSide),H=wallHigh(working),i=e.target.dataset.patch,box=map.getBoundingClientRect(),snap=n=>Math.round(n*20)/20,at=e=>[Math.max(0,Math.min(w.len,(e.clientX-box.left)/box.width*w.len)),Math.max(0,Math.min(H,(1-(e.clientY-box.top)/box.height)*H))],from=at(e),q,o,made=false
 if(i!==undefined){tilePatch=+i;q=t.m[tilePatch];o={...q}}
 let paint=()=>{let R=map.querySelector('[data-patch="'+tilePatch+'"]');if(!R){R=document.createElementNS('http://www.w3.org/2000/svg','rect');R.setAttribute('class','pt on');R.dataset.patch=tilePatch;R.setAttribute('fill',q.c);map.append(R)}let vb=map.viewBox.baseVal;R.setAttribute('x',q.a/w.len*vb.width);R.setAttribute('width',(q.b-q.a)/w.len*vb.width);R.setAttribute('y',(1-q.y1/H)*vb.height);R.setAttribute('height',(q.y1-q.y0)/H*vb.height)}
 let move=e=>{let [x,y]=at(e);if(o){let dx=Math.max(-o.a,Math.min(w.len-o.b,snap(x-from[0]))),dy=Math.max(-o.y0,Math.min(H-o.y1,snap(y-from[1])));Object.assign(q,{a:m2(o.a+dx),b:m2(o.b+dx),y0:m2(o.y0+dy),y1:m2(o.y1+dy)});return paint()}
  let [a,b]=[from[0],x].sort((m,n)=>m-n).map(snap),[l,h]=[from[1],y].sort((m,n)=>m-n).map(snap);if(b-a<.1||h-l<.1)return;if(!q){if((t.m||[]).length>=30)return;q={s:tileSide,c:tileInk};t.m=[...(t.m||[]),q];tilePatch=t.m.length-1;made=true}Object.assign(q,{a:m2(a),b:m2(Math.min(b,w.len)),y0:m2(l),y1:m2(Math.min(h,H))});paint()}
 let up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!q)tilePatch=-1;$('tileBox').last='';working.tile={...t};readPlan()};addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)
})
function mountShell(){
 shellSel=null;let form=$('planForm');if(!form)return
 form.addEventListener('click',e=>{
  let b=e.target.closest('button'),d=b?.dataset,v=working;if(!d||!b.closest('.shBox')||b.classList.contains('tipDot'))return;let t=v.tile
  if(tileClick(d,v,t))return
  if(d.tileHigh!=null){v.tile=d.tileHigh==='off'?undefined:{p:0,c:'#f4f2ec',...t,h:d.tileHigh==='spot'?0:+d.tileHigh};if(d.tileHigh==='spot'){v.tile.s=[];tileScope='spot'}else if(v.tile?.s&&!v.tile.s.length)delete v.tile.s}
  else if(d.tileKind!=null)v.tile={...t,p:+d.tileKind};else if(d.tileTone)paintTile(d.tileTone)
  else if(d.tileSide!=null){let all=allSides(v).filter(w=>isWall(v,w)).map(w=>w.key),s=t.s?[...t.s]:[];if(d.tileSide==='')s=null;else{s=s.includes(d.tileSide)?s.filter(k=>k!==d.tileSide):[...s,d.tileSide];if(s.length===all.length)s=null}v.tile={...t,s:s||undefined};if(!s)delete v.tile.s}
  else if(d.skirt)v.skirt=d.skirt==='0'?0:undefined
  else if(d.add){let l=v[d.add]=[...(v[d.add]||[])];if(l.length>=12)return notify('เพิ่มได้ไม่เกิน 12');let used=new Set(l.map(p=>p.at));l.push({x:0,z:0,w:.25,d:.25,at:['00','20','02','22','10','01','21','12','11'].find(k=>!used.has(k)&&postFits(v,k))||'11'});shellSel=[d.add,l.length-1]}
  else if(d.pick){let [k,i]=d.pick.split(':');shellSel=shellSel?.[0]===k&&shellSel[1]===+i?null:[k,+i];return showShell()}
  else{let p=shellSel&&v[shellSel[0]]?.[shellSel[1]];if(!p)return
   if(d.spot)p.at=d.spot;else if(d.shellTone)d.shellTone==='same'?delete p.c:p.c=d.shellTone
   else if(d.num){let [k,n]=d.num.split(':');return shellNum(k,Math.round(+$('sh-'+k).value)+ +n*(/^(w|d|h)$/.test(k)?1:5))}
   else if(d.drop){v[shellSel[0]].splice(shellSel[1],1);if(!v[shellSel[0]].length)delete v[shellSel[0]];shellSel=null}}
  readPlan();redrawShape()})
 form.addEventListener('change',e=>{if(e.target.id?.startsWith('sh-'))shellNum(e.target.id.slice(3),+e.target.value)});let later=0;form.addEventListener('change',e=>{if(/^(tileTone|postTone)$/.test(e.target.id)){picking=false;$('postBox').last=$('tileBox').last='';e.target.blur();readPlan()}});form.addEventListener('input',e=>{if(e.target.id==='postTone'){let p=shellSel&&working.posts?.[shellSel[1]];e.stopPropagation();if(!p)return;picking=true;p.c=e.target.value;e.target.parentNode.style.setProperty('--c',p.c);clearTimeout(later);later=setTimeout(()=>working&&$('planForm')&&readPlan(),90)}
  if(e.target.id==='tileTone'){picking=true;paintTile(e.target.value);e.stopPropagation();readPlan()}},true)
}
function shellNum(k,cm){
 let v=working,p=shellSel&&v[shellSel[0]]?.[shellSel[1]];if(!p||!isFinite(cm))return showShell();let x=Math.max(0,cm)/100;$('tileBox')
 if(k==='x'||k==='z'){p[k]=x+p[k==='x'?'w':'d']/2;delete p.at}else{let left=p[k==='w'?'x':'z']-p[k]/2;x=Math.max(.05,Math.min(2,x));p[k]=x;if(!p.at)p[k==='w'?'x':'z']=left+x/2}
 $('postBox').last='';readPlan();redrawShape()
}
