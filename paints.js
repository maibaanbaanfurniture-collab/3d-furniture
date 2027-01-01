// The only colours a customer can order: the Nippon Paint "Wood & Metal" card, category by category, in the order of the
// card, with the names and codes printed on it. The shades were measured on the scan of the card (white 900 and black 914 have
// no swatch there). Every colour has its own hex value, so an item only stores the hex. The same list is checked in api/cart.js.
// One entry is  name|code|hex|1  where 1 marks the shades the card calls premium colours.
const paintBook=[
 {key:'classic',name:'Classic Colours',th:'เฉดสีสวยยอดนิยม',kind:'solid',list:'Ash Gray|180|d8ddcb;Pearl White|142|ffffff;Swandown|149|fffef9;Creamy White|148|feffef;Marble|171|fffbdb;'+
  'Haze Gray|196|dde3c9;Lavender White|143|fdfeff;Off White|140|feffe0;Magnolia|175|fff3dd;Rustic|110|8a3318|1;'+
  'Hino Gray|173|bfc8b3;Bronze|138|939f9d;Paris Green|139|caefc4;Sugar Cane|181|fff8c4;Teak|112|592e1b|1;'+
  'Gray|157|b4bbb3;Rockey Blue|101|96d9f6;Tropicana|199|7bb524|1;Sandy|177|fff5c7;Red Oxide|126|4b1f15|1;'+
  'Blue Gray|106|8da1a0;Neptune|186|0f7baa;Phthalocyanine Green|120|038c70;Canary|124|ffd302|1;Cocoa Brown|155|211715;'+
  'Heron Gray|114|4b5e5d;Regal Blue|117|025484;Grass Green|111|094e1e|1;Buttercup Yellow|151|fdb604|1;Vivid Red|104|bb0102|1;'+
  'White|900|fcfcfa;Black|914|161514'},
 {key:'inspire',name:'Inspiration Colours',th:'สีสันสร้างได้ตามจินตนาการ',kind:'solid',list:'Cupid|147|fffff7;Light Approach|OW25 1P|fffde4;Gardenia|OW15 1P|fffff6;Spring White|116|fefff7;Mint Scent|OW17 1P|fffffd;'+
  'Iced Ginger|OW39 2P|fff8eb;Perfumed Powder|6011P|fffbd6;Eggshell|OW19 2P|fefff1;Primrose White|141|fffef7;Honeydew|150|f0fddf;'+
  'Sweet Dream|1502|ffeddf;Peach|G002|ffedba;Golden Sand|1319|f4d18d;Flaxen|3031P|fffdd1;Ice Blue|G671|d0f2c0;'+
  'Floating Petal|5131P|f8b8b9;Sunset|G207|ffc175;Honey Cream|1405|f4b766;Crocus Yellow|7022T|fee543;Jasmine Leaf|1102T|a3e990;'+
  'Cotillion Red|263A|b40909;Sunrise|195|eb6c03;Barbary Gold|1329|b77914;Sun Flower|1505|f6d901;Aquarius|G566|68ac19;'+
  'Signal Red|198|94020c;Scarlet Light|108|f02403;Speedy Yellow|103|fda501;Golden Dome|7033D|ffd403;Spring Green|G588|3f7943;'+
  'Raspberry Red|133|560713;Rockies Red|184A|893a1c;Tigerstripe|214A|dc6418;Golden Wonder|211A|dba112;Machine Green|121|4f6f46;'+
  'Fire Princess|7103D|ff5c3c;Aztec|5083D|c66437;Orange|1127|f87d04;Maple|1366|f5d36b;Mango|1327|609f48;'+
  'Jute|1367|ebb68a;Copper Tone|1320|df834f;Natural Oak|4052T|d2b37c;Straw Cream|1134|f2db98;Calm Green|1131|bfd690;'+
  'Sakura|1143|f9d7ba;Caramel Cream|5051P|ffd69e;Classic Silk|5011P|fcecb8;Ivory|1130|fff7c4;Light Lichen|3084T|ccdb7c;'+
  'Sweet White|146|eafffc;Bluebell White|145|f5fdff;Demure|6181P|f7f2f9;Gray Dew|OW24 2P|f9faf2;Delight Grey|G019|f2f3e3;'+
  'Flowing Green|3131P|caefdd;Blue Haze|154|c6e0e1;Secret|1503|e3c4c9;Crushed Rock|4015P|e0dbcd;Venus|1406|cfd7cc;'+
  'Turquoise|1401|49cec3;Cerulean|7244T|64bce4;Chata Phlox|5161P|e6cae0;Graystone|4012T|c5beab;Mist Grey|G118|c0cdb1;'+
  'Lake Blue|119|63bcc0;Honey Blue|1142|3b9190;Purple Heather|5184T|b8abd7;Polished Leather|4083D|8a5d3b;Smokey Wings|4244T|8d9985;'+
  'Lush Green|64A|007237;Liberty Blue|281A|005ba1;Celebration|1504|c5a1ce;Mahogany|1136|4a3016;Slate|1325|7e9082;'+
  'Emerald|1509|025332;Wira Blue|1471|0d346b;Purple Comet|233A|6f476a;Expresso|151A|41392c;Black Night|164A|21312e;'+
  'Spruce|1510|0c3015;Nocturne|118|0f102f;Passionate|1506|911c37;Brown Velvet|1324|413f2b;Silhouette Gray|4223D|5b6463;'+
  'Aqua Fantasy|G587|009599;Paradise Blue|1365|0085aa;Frosted Rose|5132T|dd9398;Bedford|134A|684e31;Lavender Grey|1307|adb5aa;'+
  'Empress|1508|06ba9b;Parade Blue|G303|75bbde;Worn Blue Cloth|5241P|a7c7de;Arrow Wood|1201|8e9480;Stiletto Gray|4241P|d2dcd1;'+
  'Ice Green|169|80d6b7;Sky Delight|G301|b9eaf8;Moonless|2242P|cee2e9;Ash Grey|1306|ece5d2;Folkstone|4245P|c0c8b9'},
 {key:'stain',name:'Popular Colours',th:'สีย้อมไม้ Timber Finish โชว์ลายไม้',kind:'stain',list:'Golden Pine|T103|dc6710;Rust|T105|c05815;Rosewood|T108|af3b18;Teak|T104|793d1e;'+
  'Mahogany|T102|5d3119;Redwood|T107|783b1a;Beech|T106|7e401b;Oak|T111|4e3218'}
]
const paintByHex=new Map(),paints=paintBook.flatMap(b=>b.list=b.list.split(';').map(s=>{let [name,code,hex,pre]=s.split('|'),p={name,code,hex:'#'+hex,book:b.key,kind:b.kind,pre:!!pre};paintByHex.set(p.hex,p);return p}))
const paintOf=c=>paintByHex.get(String(c).toLowerCase())
// film of the dried paint as named on the card; stain has one film only
const films=['เหลือบเงา','ด้านเรียบหรู','เงางามสูง'],stainFilm='กึ่งเงา'
const isPaint=v=>v.surface===1||v.surface===4,isStain=v=>isPaint(v)&&paintOf(v.color)?.kind==='stain',isSolid=v=>isPaint(v)&&!isStain(v)
const rgbOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),shadeOf=(h,k)=>'#'+rgbOf(h).map(x=>Math.max(0,Math.min(255,Math.round(x*k))).toString(16).padStart(2,'0')).join('')
function nearestPaint(hex,solid){let a=rgbOf(hex),best=null,m=1e9;for(let p of paints){if(solid&&p.kind!=='solid')continue;let b=rgbOf(p.hex),d=2*(a[0]-b[0])**2+4*(a[1]-b[1])**2+3*(a[2]-b[2])**2;if(d<m){m=d;best=p}}return best}
// colour families, to find a shade by its everyday name
const families=['ขาว–ครีม','เหลือง–ส้ม','แดง–ชมพู','ม่วง','ฟ้า–น้ำเงิน','เขียว','น้ำตาล','เทา–ดำ']
function familyOf(hex){
 let [r,g,b]=rgbOf(hex).map(x=>x/255),M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,c=M-m,h=c?(M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4)*60:0
 if(l>.90&&c<.18)return 0;if(c<.10||l<.13)return l>.86?0:7
 if(h<12||h>=335)return l<.20?6:2;if(h<48){if(l<.42||c<.35&&l<.72)return 6;return l>.86?0:h<18?2:1}
 if(h<68)return l>.88?0:l<.25?6:1;if(h<170)return 5;if(h<255)return 4;return 3
}
for(let p of paints)p.family=familyOf(p.hex)
// ---- looks. Every part of a piece may have its own surface: {surface,color,finish,panel}, kept in v.tint by part name;
// without one it follows the whole piece (v itself), or keeps the colour it was designed with (handles, padding, inside)
const upholstered=v=>{let p=products[v.id];return p.type==='sofa'||p.type==='pouf'||!!p.soft},seatWood='#8f5f3b',keepsOwn=/^(handle|metal|inner|tray|plinth|pad)$/,isFabric=k=>/^(cushion|seat|rest|pad)/.test(k)
const partNames={all:'ทั้งชิ้น',frame:'โครง',leg:'ขา',top:'ท็อป',board:'แผ่นชั้น',door:'บานประตู',drawer:'หน้าลิ้นชัก',tray:'ตัวลิ้นชัก',handle:'มือจับ',inner:'ภายในตู้',plinth:'ฐานตู้',slat:'ระแนงหลัง',head:'หัวเตียง',pad:'บุหัวเตียง',cushion:'ตัวโซฟา',seat:'เบาะนั่ง',rest:'เบาะพิง',metal:'โครงเหล็ก'}
const partLabels={0:{all:'ผ้าทั้งตัว',frame:'โครงไม้'},1:{all:'ผ้าทั้งตัว',frame:'โครงไม้',cushion:'ฐานเบาะ',seat:'เบาะบน'},3:{top:'หน้าโต๊ะ',frame:'ชั้นล่าง'},8:{metal:'ราวแขวน',top:'แผ่นบน'},9:{top:'แผ่นบน'},11:{top:'หน้าโต๊ะ',frame:'คานใต้โต๊ะ'},13:{top:'หน้าโต๊ะ',frame:'กล่องลิ้นชัก'},14:{top:'แผ่นนั่ง',frame:'คาน'},15:{frame:'เสา'}}
// the same words for the designs of the pattern book, by the way they are made
const craftLabels={slope:{top:'แผ่นบนลาดเอียง',frame:'ตัวตู้',board:'แผ่นชั้น',slat:'แผงหลัง',pad:'เบาะ'},table:{top:'หน้าโต๊ะ',frame:'คานใต้โต๊ะ',board:'แผ่นชั้น',slat:'แผงหลังชั้น'},cabinet:{top:'แผ่นบน',frame:'ตัวตู้',slat:'แผงหลัง',metal:'ส่วนที่เป็นเหล็ก'},rack:{frame:'เสาและแผ่นข้าง',slat:'แผงหลัง',metal:'โครงเหล็ก'},chair:{top:'แผ่นนั่ง',frame:'โครง',slat:'ซี่พนัก',pad:'เบาะ'},sofa:{all:'ผ้าทั้งตัว',frame:'โครงไม้'},pouf:{all:'ผ้าทั้งตัว',frame:'โครงไม้',cushion:'ฐานเบาะ',seat:'เบาะบน'},crate:{top:'ฝา',frame:'แผ่นข้าง',leg:'เสามุมและขา',board:'พื้นกล่อง',slat:'ระแนงเลื้อย'},stand:{top:'แผ่นบน',frame:'โครง',slat:'ซี่ไม้',board:'แผ่นชั้น',leg:'ขา',hook:'ขอแขวน',pad:'เบาะ',metal:'ส่วนที่เป็นโลหะ'}}
const partName=(v,k)=>{let [a]=k.split(':');return partLabels[products[v.id].like!=null&&products[v.id].room===1?products[v.id].like:v.id]?.[a]||craftLabels[products[v.id].make?.f]?.[a]||(isWindow(v)&&(a==='frame'?'วงกบ':a==='door'&&!isDoor(v)?'บานหน้าต่าง':''))||(isDecor(v)&&a==='metal'?'ตะขอ':'')||partNames[a]}
function lookFor(v,key){
 let t=v.tint||{},k=key.split(':')[0];if(t[key])return t[key];if(t[k])return t[k]
 // the inside of a cabinet and the boxes of its drawers are of the same board or timber
 if(keepsOwn.test(k))return /^(inner|tray)$/.test(k)&&!upholstered(v)&&!isProp(v)&&(isBoard(v)||realWood(v)!=null)?{surface:v.surface,color:v.color,finish:v.finish||0,...(v.panel?{panel:v.panel}:{})}:null
 return upholstered(v)&&!isFabric(k)?{surface:isBoard(v)?5:0,color:naturalOf(v),finish:0}:v
}
// natural wood has no paint: its colour is that of the timber
const naturalOf=(v,base=products[v.id])=>v.mat===base.mat?upholstered(v)?seatWood:base.color:woodHex(v.mat)
const lookText=(v,look,key='all')=>{
 if(isFabric(key)||key==='all'&&upholstered(v)){let p=look&&paintOf(look.color);return p?'ผ้าสี '+p.name+' '+p.code:'ผ้าสีเดิมของแบบ'}
 if(!look)return 'สีเดิมของแบบ'
 if(isPaint(look)){let p=paintOf(look.color);return skins[look.surface]+' '+(p?p.name+' '+p.code+(p.kind==='stain'?' (โชว์ลายไม้ ':' ('):'(')+(p?.kind==='stain'?stainFilm:films[look.finish])+')'}
 if(look.surface===5)return 'ไม่ปิดผิว สีเขียวของแผ่น HMR'
 return (ppFor(look)?skins[look.surface]+' '+ppSpec(look):look.surface>1?skins[look.surface]+' (ยังไม่เลือกลาย)':realWood(look)===undefined?'ย้อมสีตามแบบ':'สีไม้ธรรมชาติ')+' เคลือบ'+coats[look.finish||0]
}
// one line about colours for the cart, the quote and the drawing
function lookLines(v){
 let out=[[partName(v,'all'),lookText(v,v)]],t=v.tint||{};for(let k in t){let n=/:(\d+)$/.exec(k)?.[1];out.push([partName(v,k)+(n==null?'':' '+(+n+1)),lookText(v,t[k],k)])}
 ;(v.add||[]).forEach((a,i)=>a.c&&out.push([fxTypes[a.t].name+' ('+(i+1)+')',lookText(v,a.c,'frame')]));return out
}
// brings anything made before the colour card existed (or edited by hand) back to colours that can be ordered
function tidyLook(l,v,{metal=false,fabric=false,base}={}){
 let q={...l};if(q.panel&&!ppFor(q))delete q.panel
 if(fabric){q.surface=0;delete q.panel;if(q.color.toLowerCase()!==base?.toLowerCase()&&paintOf(q.color)?.kind!=='solid')q.color=nearestPaint(q.color,true).hex;return q}
 if(metal&&!isPaint(q))q.surface=1
 if(isPaint(q)){let p=paintOf(q.color);if(!p||metal&&p.kind!=='solid')q.color=nearestPaint(q.color,metal||q.surface===1).hex}
 else if(q.surface===5||q.surface===0&&isBoard(v)){Object.assign(q,rawLook(v));delete q.panel} // a board has no timber to show, and timber is no board
 else if(q.surface===0&&q.color.toLowerCase()!==base?.toLowerCase()&&q.color!==naturalOf(v)&&realWood(q)!==(v.mat||0)){
  // the free tones of before are the real timber now
  if(realWood(q)!=null||colors.slice(0,6).includes(q.color))q.color=woodHex(v.mat);else{q.surface=4;q.color=nearestPaint(q.color).hex}}
 return q
}
function tidyItem(v,base=products[v.id]){
 if(isProp(v))return v
 if(v.mat===5){v=JSON.parse(JSON.stringify(v).replaceAll('#dfbd8a',woodHex(2)));v.mat=2} // glued pine is no longer made
 let q=tidyLook(v,v,{fabric:upholstered(v),base:base.color});if(v.surface!==q.surface||v.color!==q.color||v.panel!==q.panel){v={...v,...q};if(!q.panel)delete v.panel}
 if(v.tint){let t={};for(let k in v.tint)t[k]=tidyLook(v.tint[k],v,{metal:/^(handle|metal)/.test(k),fabric:isFabric(k)});v={...v,tint:t}}
 return v
}
