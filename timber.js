// What a piece is made of. The material is chosen first and shown as it really looks; what can be done to its surface follows from it:
// solid timber stays natural under a clear coat, or is painted or sprayed; a moisture resistant board (HMR) is covered with laminate or
// melamine, or stays as it is: green, and cheaper. The pictures are drawn by tools/pbr/timbers.py; the order is that of woods (models.js)
// hex is also the name of the natural colour in everything that customers have saved, so it stays even when a picture is drawn anew.
// full: a complete set (tools/pbr/rubberwood.py): 2 m x 2 m, colour, relief and gloss, 2K for everybody and 4K on a computer; tone: its mean colour
const realWoods=[{key:'oak',hex:'#c7a171'},{key:'rubberwood',hex:'#dcbd93',tone:'#d5b195',full:true,deep:.14,rough:.608},{key:'pine',hex:'#e2c08c'},null,{key:'hmr',hex:'#93ad82'},null,{key:'teak',hex:'#aa7440'}]
// 5 was glued pine. The shop no longer offers it: what was saved in it counts as solid pine (tidyItem in paints.js turns it over)
const woodOrder=[4,2,1,0,6],woodTile={4:0,2:1,1:3,0:4,6:5},woodWords=['เสี้ยนยาว ลายชัด','ต่อชิ้นสลับ สีครีมเบจ','ลายวงปี มีตาไม้','วัสดุเดิมของชิ้นนี้','แผ่นทนชื้น สีเขียว','ลายวงปี มีตาไม้','น้ำตาลทอง ลายเข้ม']
const isBoard=v=>v.mat===4,woodByHex=new Map(realWoods.flatMap((w,i)=>w?[[w.hex,i]]:[]).concat([['#dfbd8a',2]]))
// the material whose own surface is seen, undefined when it is covered or has the tone of the catalogue
const realWood=l=>l.surface===0||l.surface===5?woodByHex.get(String(l.color).toLowerCase()):undefined
const woodHex=i=>i===3?colors[3]:realWoods[i===5?2:i||0].hex
const rawLook=(v,finish=0)=>isBoard(v)?{surface:5,color:woodHex(4),finish:0}:{surface:0,color:woodHex(v.mat),finish}
// which surfaces go with it: 0 natural, 4 painted, 1 sprayed, 2 laminate, 3 melamine, 5 uncovered board
const skinsFor=(v,{metal,plinth}={})=>metal?[4,1]:isBoard(v)?[2,3,5]:plinth?[4,1]:[0,4,1]
// ---- the pictures. Each one is fetched when something is made of it; until then the plain colour stands in
const woodPics={}
function woodPic(i){
 let w=realWoods[i];return woodPics[i]??=(()=>{
  let plain=hex=>{let c=document.createElement('canvas');c.width=c.height=4;let x=c.getContext('2d');x.fillStyle=hex;x.fillRect(0,0,4,4);return c}
  let make=(c,colour)=>{let t=new T.Texture(c);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.5,w.full?.25:.5);if(colour)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(gfx.top?8:4,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t}
  let p={ok:false,map:renderer&&make(plain(w.tone||w.hex),true),normal:renderer&&make(plain('#8080ff')),mask:w.full&&renderer&&make(plain('#ff9b00'))},small=matchMedia('(max-width:760px)').matches
  let get=async(n,t,whole)=>{let im=new Image();im.src=txPath+n+'.webp'+modelsV;await im.decode();let c=im;if(!whole&&(small||gfx.small)){c=document.createElement('canvas');c.width=im.width/2;c.height=im.height/2;let x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height)}t.dispose();t.image=c;t.needsUpdate=true}
  p.ready=(renderer?Promise.all([get(w.key,p.map,gfx.top>0&&!gfx.soft),get(w.key+'-n',p.normal),...(w.full?[get(w.key+'-m',p.mask)]:[])]):Promise.resolve()).then(()=>{p.ok=true}).catch(e=>{console.warn('timber',e);p.ok=true})
  // 4K, on a computer with a graphics card, once the piece is on show. The colour comes as a picture, relief and gloss packed for the card
  let begun=false;p.finer=async()=>{
   if(!w.full||begun||!p.ok||gfx.level<2||small||gfx.soft&&!gfx.pack)return false;begun=true
   try{await get(w.key+'-4k',p.map,true);let {k}=await modelTools(),l=await Promise.all([[p.normal,'-n'],[p.mask,'-m']].map(async([t,n])=>[t,await k._createTexture(await txFile(w.key+n+'@4k'))]))
    for(let [t,q] of l){t.dispose();t.isCompressedTexture=true;t.source=q.source;t.mipmaps=q.mipmaps;t.format=q.format;t.type=q.type;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=false;t.needsUpdate=true}p.size='4K';return true}catch(e){console.info('4K timber not used:',e?.message||e);return p.size==='4K'}}
  return p})()
}
function woodMat(i,finish=0,k=1){
 let board=i===4,f=board?0:finish,key=['real',i,f,k].join();if(materials.has(key))return materials.get(key)
 let w=realWoods[i],p=woodPic(i),d=board?.35:[.8,.95,.28][f]*(w.deep||1),m=madeOf({color:shadeOf('#ffffff',k),map:p.map,normalMap:p.normal,normalScale:new T.Vector2(d,-d),side:T.DoubleSide,...(w.full?{roughnessMap:p.mask,aoMap:p.mask}:{}),roughness:board?.95:w.full?[.56,.80,.16][f]/w.rough:[.50,.90,.14][f],metalness:0,envMap:shine(),envMapIntensity:board?.6:1},board?{}:{fibre:true});materials.set(key,m);return m
}
// what has to be here before something can be drawn (models.js)
const woodsIn=s=>[...woodByHex].filter(([hex])=>s.includes(hex)).map(([,i])=>i),woodsHere=s=>!renderer||woodsIn(s).every(i=>woodPic(i).ok),woodsCome=s=>renderer?woodsIn(s).map(i=>woodPic(i).ready):[]
// the finest pictures of what a piece is made of; then() once they are there
const woodsFiner=(v,then)=>{if(renderer)for(let i of woodsIn(JSON.stringify(v)))woodPic(i).ready.then(()=>woodPic(i).finer()).then(ok=>ok&&then())}
// for buttons: one of six tiles; big: a wide piece of the real thing
const woodCss=i=>{let n=woodTile[i]??1;return 'background-color:'+woodHex(i)+';background-image:url('+txPath+'timbers-2.webp'+modelsV+');background-size:300% 200%;background-position:'+n%3*50+'% '+Math.floor(n/3)*100+'%'},woodFace=i=>'background-color:'+woodHex(i)+';background-image:url('+txPath+realWoods[i].key+'.webp'+modelsV+');background-size:'+(i===4?560:880)+'px auto;background-position:22% 34%'
