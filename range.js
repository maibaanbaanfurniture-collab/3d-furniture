// The range: fifty more designs in every category. A line is a whole product: size in cm, price, colour and how it is made
// (craft.js draws furniture, windows.js, doors.js and decor.js draw what hangs in or on a wall). Prices are estimates.
// Ids follow the order of this file and are stored in saved rooms and carts: add new lines at the END of the file only.
{
const wood=['#c69867','#dbbd95','#e1c391','#a37350','#8a684e','#855334','#835133','#cb9d6c','#976441','#b98b63','#885339','#b88c65','#bc8754','#be956f','#be8b54','#a37a55','#b68859','#905435','#cdab85','#a8713f','#8a5a38','#c08a55','#9a6a42','#7a4a2c','#8f5f3b','#673b22']
const cloth=['#d8cdbd','#b9b2a4','#8f9488','#6f7560','#a9552f','#c9a878','#7b8a86','#8fa3b5','#4e5a60','#e3d3c4','#b08a78','#5c5148']
// names: two halves of a Japanese word, never the same twice
const first=['Aka','Ao','Asa','Fuji','Hama','Hoshi','Ishi','Iwa','Kawa','Kaze','Kino','Kiri','Kuro','Matsu','Mizu','Naga','Naka','Nishi','Oto','Saka','Shima','Shira','Sugi','Taka','Take','Tani','Tsuki','Uchi','Wata','Yama'],second=['be','da','gi','hara','ki','ko','ma','mi','mo','ne','no','ra','ri','se','to','wa','ya'],used=new Set(products.map(p=>p.name))
let at=0,nameNow=null;const nameNext=()=>{if(nameNow)return nameNow();for(;;){let i=at++,n=first[(i*7)%30]+second[(i+Math.floor(i/510)+Math.floor(i/30))%17];if(!used.has(n)){used.add(n);return n}}}
function put(room,kind,type,rows,extra={}){
 for(let [w,d,h,price,c,make,more] of rows){if(make?.bowl)h+=24;products.push({name:nameNext(),kind,room,w,d,h,price,type,color:typeof c==='string'?c:wood[c],id:products.length,mat:1,finish:0,surface:0,qty:1,...(type==='wall'?{opt:0}:{}),...extra,...(make?{make}:{}),...more})}
}
const T_=(o={})=>({f:'table',...o}),C=(grid,o={})=>({f:'cabinet',grid,...o}),R=(o={})=>({f:'rack',...o}),S=(o={})=>({f:'chair',...o}),F=(o={})=>({f:'sofa',...o}),P=(o={})=>({f:'pouf',...o}),X=(o={})=>({f:'crate',...o}),Q=(kind,o={})=>({f:'stand',kind,...o})
const seat=h=>({seat:h/100}),ex=n=>({ex:n})

// ------------------------------------------------------------------ 1 ห้องนอน
put(1,'เตียง','bed',[[165,210,100,23900,9,null,{like:4,head:4}],[195,210,112,33900,3,null,{like:4,head:7,box:1}],[115,205,100,17900,1,null,{like:4,head:8}],[165,210,110,29900,5,null,{like:4,head:6,box:1}]])
put(1,'เตียง','slat',[[165,215,100,27900,0,null,{like:5,head:5}],[195,215,115,34900,10,null,{like:5,head:7}],[115,205,110,19900,18,null,{like:5,head:1}]])
put(1,'เตียง','draw',[[165,210,100,31900,11,null,{like:6,head:8,box:1}],[195,210,100,35900,20,null,{like:6,head:4,box:1}],[115,205,90,21900,2,null,{like:6,head:2,box:1}]])
put(1,'เตียง','head',[[165,210,105,33900,1,null,{like:7,head:3}],[195,210,110,38900,23,null,{like:7,head:6,box:1}]])
put(1,'ตู้เสื้อผ้า','ward',[
 [120,60,205,19900,0,C('d3/R/R',{base:'taper',bh:.14,front:'flat',pull:'longb'})],[180,60,215,32900,5,C('d|d|d',{base:'plinth',bh:.07,front:'flute',pull:'slot'})],[160,60,210,27900,18,C('1.2:d|1:r3/R/R',{base:'plinth',bh:.07,front:'frame',pull:'knob'})],
 [90,58,200,15900,1,C('d',{base:'taper',front:'cane',pull:'wood'})],[200,60,220,36900,3,C('d3/R|d3/R|d3/R',{base:'none',front:'groove',pull:'longb'})],[140,60,205,24900,10,C('d3/o.5|D',{base:'taper',front:'raised',pull:'bar'})],
 [150,60,210,26900,16,C('s|S',{base:'plinth',bh:.07,front:'flat',pull:'knob'})],[100,55,195,14900,2,C('r3/R/R',{base:'taper',front:'flat',pull:'slot'})],[220,62,225,42900,20,C('d|g|d',{base:'plinth',bh:.07,front:'frame',pull:'long'})],[130,60,205,22900,13,C('D|1.1:r2.4/o.6/R.6/R.6',{base:'sled',bh:.12,front:'line',pull:'longb'})]])
put(1,'ตู้ข้างเตียง','mini',[
 [45,40,52,3900,0,C('R/o1.2',{pull:'knob',bh:.16})],[50,40,55,4500,5,C('R/R',{front:'flute',pull:'slot',bh:.17})],[40,38,60,3500,1,C('D',{front:'cane',pull:'wood',bh:.2})],[55,42,48,4900,10,C('R/R',{base:'plinth',bh:.05,front:'raised',pull:'cup'})],
 [48,40,50,4200,18,C('o/R1.1',{base:'sled',bh:.13,pull:'longb'})],[42,42,56,3700,3,C('R/o1.6',{base:'round',front:'line',pull:'bar',bh:.15})],[60,42,50,5200,13,C('R/R|o1/o1',{base:'taper',pull:'knobb'})],[45,40,58,4300,20,C('o.7/D1.2',{base:'wedge',front:'groove',pull:'wood',bh:.18})]],ex(9))
put(1,'ตู้ลิ้นชัก','cab',[
 [120,45,80,12900,0,C('R/R/R|R/R/R',{pull:'bar',bh:.14})],[90,45,105,11900,5,C('R.7/R/R/R',{front:'flute',pull:'slot',bh:.12})],[60,42,120,9900,1,C('R/R/R/R/R',{pull:'knob',bh:.12})],[150,48,78,16900,10,C('R/R/R|R/R/R|R/R/R',{front:'raised',pull:'cup',base:'plinth',bh:.07})],
 [100,45,85,12500,18,C('R/R/R',{front:'line',pull:'longb',base:'sled',bh:.12})],[80,42,110,10900,3,C('R|R',{pull:'wood',bh:.1,grid:'R.6/R/R/R|R.6/R/R/R'})],[135,45,82,14900,16,C('R/R/R|1.1:D|R/R/R',{front:'frame',pull:'knobb'})]])
put(1,'โต๊ะเครื่องแป้ง','desk',[
 [100,45,76,7900,0,T_({drawers:2,pull:'knob'})],[120,48,76,9900,5,T_({drawers:3,front:'flute',pull:'slot',legs:'wedge'})],[90,42,94,6900,1,T_({top:'soft',drawers:1,legs:'taper',pull:'wood',hutch:.18})],
 [110,45,78,10900,10,T_({side:'r',legs:'square',pull:'cup',front:'raised'})],[130,48,76,11900,18,T_({side:'l',legs:'sled',pull:'longb'})],[80,42,76,6500,3,T_({drawers:1,shelf:.28,legs:'round',pull:'bar'})]])
put(1,'ม้านั่งปลายเตียง','bench',[
 [120,42,46,5900,0,S({sh:.46,back:'none',pad:1,legs:'taper',seat:'soft',fabric:cloth[0]}),seat(46)],[140,40,45,6900,5,S({sh:.45,back:'none',legs:'square',slats:1,stretch:1}),seat(45)],[110,45,47,7500,18,S({sh:.47,back:'none',pad:1,legs:'wedge',fabric:cloth[4],stretch:1}),seat(47)],[130,40,46,8200,3,S({sh:.46,back:'none',legs:'panel',seat:'soft',t:.04}),seat(46)]],ex(14))
put(1,'ราวแขวนผ้า','stand',[[110,45,165,3900,0,Q('rail',{shelf:1})],[90,42,160,3200,18,Q('frame',{shelf:1})],[140,48,170,4900,5,Q('rail',{})]])

// ------------------------------------------------------------------ 2 ห้องนั่งเล่น
put(2,'โซฟา','sofa',[
 [160,85,82,17900,cloth[0],F({n:2,arm:'slim',back:'cushion',base:'leg'}),seat(43)],[210,90,80,25900,cloth[3],F({n:3,arm:'round',back:'cushion',base:'plinth'}),seat(43)],[190,85,78,21900,cloth[1],F({n:2,arm:'wood',back:'cushion',base:'frame',wood:'#8f5f3b'}),seat(42)],
 [230,95,85,29900,cloth[7],F({n:3,arm:'box',back:'tuft',base:'peg'}),seat(44)],[180,88,76,22900,cloth[4],F({n:2,arm:'slim',back:'channel',base:'sled'}),seat(43)],[240,95,72,31900,cloth[9],F({n:3,arm:'none',back:'low',base:'plinth'}),seat(41)],
 [200,85,84,23900,cloth[6],F({n:3,arm:'wood',back:'cushion',base:'leg',wood:'#673b22'}),seat(43)],[150,82,80,15900,cloth[5],F({n:2,arm:'round',back:'tight',base:'peg'}),seat(43)],[260,98,82,36900,cloth[11],F({n:4,arm:'box',back:'cushion',base:'leg'}),seat(43)],[220,92,78,28900,cloth[2],F({n:3,arm:'round',back:'roll',base:'frame',wood:'#c69867'}),seat(43)]])
put(2,'เก้าอี้พักผ่อน','chair',[
 [78,80,82,9900,cloth[0],F({n:1,arm:'wood',back:'cushion',base:'leg'}),{...seat(42),soft:1}],[85,82,78,12900,cloth[3],F({n:1,arm:'round',back:'channel',base:'peg'}),{...seat(42),soft:1}],[72,76,80,8900,cloth[4],F({n:1,arm:'slim',back:'tight',base:'sled'}),{...seat(42),soft:1}],
 [70,74,84,7900,0,S({sh:.40,back:'pad',arm:1,pad:1,legs:'taper',fabric:cloth[1],r:.022}),seat(40)],[74,72,76,8500,5,S({sh:.40,back:'curve',pad:1,legs:'taper',seat:'super',fabric:cloth[9],n:9,r:.022}),seat(40)],[68,76,92,8900,18,S({sh:.40,back:'cane',arm:1,pad:1,legs:'taper',fabric:cloth[5],r:.022}),seat(40)]])
put(2,'สตูล','pouf',[[50,50,42,3900,cloth[4],P({top:'round',legs:'none',ring:1}),seat(42)],[60,60,40,4900,cloth[1],P({top:'round',legs:'taper'}),seat(40)],[60,45,42,4500,cloth[7],P({legs:'taper',tuft:1}),seat(42)],[110,60,40,8900,cloth[0],P({legs:'round',tuft:1,puff:.028}),seat(40)]],ex(1))
put(2,'โต๊ะกลาง','block',[
 [110,60,42,6900,0,T_({top:'super',legs:'taper',t:.028})],[90,90,38,7900,5,T_({top:'round',legs:'flutedrum',t:.03})],[120,65,40,8500,18,T_({top:'soft',legs:'sled',shelf:.42})],[80,80,40,6500,1,T_({top:'round',legs:'three',t:.026,r:.026})],[130,70,38,9900,10,T_({top:'pill',legs:'cone',t:.034})],
 [100,60,45,7900,16,T_({drawers:2,legs:'taper',pull:'knob',shelf:.3})],[120,70,36,8900,3,T_({top:'pebble',legs:'three',t:.034,r:.03})],[110,55,42,6200,13,T_({legs:'steel',t:.032})],[95,95,36,8200,20,T_({top:'hex',legs:'pedestal',t:.03})]],ex(3))
put(2,'โต๊ะข้าง','block',[
 [45,45,52,2900,0,T_({top:'round',legs:'three',t:.022})],[42,42,55,3900,5,T_({top:'round',legs:'pedestal',t:.022})],[50,40,55,3500,18,T_({legs:'taper',shelf:.35,t:.022})],[40,40,50,4200,10,T_({top:'round',legs:'flutedrum',t:.024})],[45,45,58,3200,1,T_({top:'soft',legs:'x',t:.022,r:.016})],[55,35,60,3400,13,T_({legs:'steel',t:.024})]],ex(1))
put(2,'ชั้นวางทีวี','cab',[
 [160,42,50,9900,0,C('D|1.4:R/o|D',{pull:'slot',bh:.15})],[180,42,48,13900,5,C('d|o/o|d',{front:'flute',pull:'slot',bh:.13})],[200,45,45,14900,18,C('R/R|o/R|R/R',{base:'sled',bh:.11,pull:'longb'})],[140,40,52,8900,1,C('d|1.1:o/R',{front:'cane',pull:'wood',bh:.16})],
 [220,45,42,16900,10,C('d|d|d',{base:'plinth',bh:.06,front:'slat',pull:'knobb'})],[150,40,55,9500,3,C('g|o/R',{base:'round',pull:'bar',bh:.14})],[170,42,46,11900,16,C('D|o|o|D',{front:'groove',base:'wedge',pull:'slot',bh:.13})],[190,42,50,13500,20,C('1:D|2:R/R|1:D',{front:'frame',base:'plinth',bh:.06,pull:'cupb'})]])
put(2,'ตู้โชว์','cab',[
 [90,40,180,17900,0,C('g2.2/R.5/d1',{pull:'knob',bh:.12})],[120,42,85,11900,5,C('d|d',{front:'flute',pull:'slot',bh:.15})],[80,38,190,15900,1,C('w3/d',{front:'frame',pull:'knobb',base:'plinth',bh:.07})],[160,45,80,15900,10,C('d|R/R/R|d',{front:'raised',pull:'cup',bh:.14})],
 [100,40,140,13900,18,C('o1/d1.6',{front:'cane',pull:'wood',bh:.18})],[150,40,90,14900,3,C('G|d|G',{front:'line',base:'steel',bh:.14,pull:'longb'})],[70,38,175,12900,16,C('G2/D1',{front:'groove',pull:'slot',bh:.12})]])

// ------------------------------------------------------------------ 3 ห้องครัว
put(3,'โต๊ะอาหาร','table',[
 [120,75,75,9900,0,T_({apron:1,legs:'taper',t:.028,r:.03})],[180,90,75,17900,5,T_({top:'boat',legs:'trestle',t:.036})],[110,110,75,13900,18,T_({top:'round',legs:'pedestal',t:.032})],[200,95,75,21900,10,T_({legs:'square',apron:1,t:.038,r:.036})],[160,85,75,15900,1,T_({top:'soft',legs:'wedge',t:.03,r:.034,inset:.08})],
 [220,100,75,25900,3,T_({top:'super',legs:'cone',t:.036})],[140,80,75,12900,13,T_({legs:'steel',t:.034})],[130,130,75,18900,20,T_({top:'round',legs:'flutedrum',t:.034})],[150,80,75,13900,16,T_({legs:'a',t:.032,r:.024})],[90,90,75,8900,2,T_({top:'round',legs:'taper',t:.026,r:.028,inset:.18})],[170,85,75,16900,8,T_({legs:'x',t:.036,r:.026})]],ex(11))
put(3,'เก้าอี้ทานข้าว','chair',[
 [46,52,82,2900,0,S({back:'slat',legs:'taper'})],[48,53,80,3400,5,S({back:'curve',seat:'super',legs:'taper'})],[45,52,88,3200,18,S({back:'ladder',legs:'square',pad:1,fabric:cloth[0]})],[46,53,84,3600,1,S({back:'cane',legs:'taper'})],[50,55,78,3900,10,S({back:'pad',pad:1,legs:'taper',fabric:cloth[3]})],[45,50,86,3100,3,S({back:'cross',legs:'round'})],
 [48,52,90,3300,16,S({back:'spindle',seat:'super',legs:'turned',stretch:1})],[54,55,82,4500,13,S({back:'slat',arm:1,pad:1,legs:'taper',fabric:cloth[1]})],[44,50,80,2700,2,S({back:'panel',legs:'wedge'})],[56,54,76,4900,20,S({back:'curve',seat:'super',pad:1,legs:'taper',n:11,fabric:cloth[4]})],[46,52,85,3500,8,S({back:'ladder',n:3,legs:'taper',pad:1,fabric:cloth[6]})]],seat(45))
put(3,'สตูลบาร์','chair',[
 [40,40,65,2500,0,S({sh:.65,back:'none',seat:'round',legs:'taper',stretch:1})],[42,42,75,2900,5,S({sh:.75,back:'none',legs:'square',stretch:1,pad:1,fabric:cloth[11]})],[44,48,92,3600,18,S({sh:.65,back:'slat',legs:'taper',stretch:1})],[44,48,100,3900,1,S({sh:.72,back:'cane',legs:'taper',stretch:1})],[46,46,95,4200,10,S({sh:.70,back:'curve',seat:'super',legs:'taper',stretch:1,pad:1,fabric:cloth[0]})],[38,38,62,2300,3,S({sh:.62,back:'none',seat:'round',legs:'round',stretch:1})]].map(r=>[...r,seat(r[5].sh*100)]))
put(3,'ตู้ครัว','cab',[
 [120,60,90,12900,0,C('d|D',{base:'plinth',bh:.09,topT:.03,pull:'longb'})],[180,60,90,21900,5,C('d|R/R/R|d',{base:'plinth',bh:.09,stoneTop:1,topT:.03,front:'frame',pull:'bar'})],[90,60,90,10900,18,C('R/R1.4/R1.4',{base:'plinth',bh:.09,topT:.03,pull:'long'})],[240,62,92,29900,10,C('d|R/R/R|d|D',{base:'plinth',bh:.09,stoneTop:1,topT:.032,front:'raised',pull:'cup'})],
 [150,60,90,17900,1,C('D|o/o|d',{base:'plinth',bh:.09,topT:.03,front:'groove',pull:'slot'})],[100,60,102,11900,3,C('d',{base:'plinth',bh:.09,topT:.03,front:'flute',pull:'slot',backsplash:.12})],[210,62,90,25900,16,C('d|R.6/d|R/R/R',{base:'plinth',bh:.09,stoneTop:1,topT:.03,front:'line',pull:'longb'})]])
put(3,'เกาะกลางครัว','cab',[[140,80,90,19900,0,C('d|R/R/R|d',{base:'plinth',bh:.08,stoneTop:1,topT:.034,over:.02,pull:'longb'})],[160,90,92,25900,5,C('d|o/o|d',{base:'plinth',bh:.08,topT:.04,over:.03,front:'flute',pull:'slot'})],[120,70,90,16900,18,C('R/o2|R/o2',{base:'square',bh:.16,topT:.036,over:.02,pull:'cupb',r:.03})],[180,95,92,29900,23,C('d|R/R/R|R/R/R|d',{base:'plinth',bh:.08,stoneTop:1,topT:.036,over:.03,front:'frame',pull:'knob'})]])
put(3,'ตู้กับข้าว','cab',[[90,45,190,16900,0,C('w1.8/R.4/d1.2',{pull:'knob',bh:.12,front:'frame'})],[80,42,180,13900,1,C('c2/R.5/R.5/R.5',{pull:'wood',bh:.12})],[120,48,205,23900,5,C('d1.6/o.5/d1.2',{base:'plinth',bh:.08,front:'slat',pull:'knobb'})],[60,40,170,9900,18,C('o.8/D2/R.6',{pull:'slot',bh:.12,front:'groove'})],[100,45,200,19900,10,C('g1.6/o.6/R.5/d1.2',{base:'plinth',bh:.08,front:'raised',pull:'cup'})]])
put(3,'ชั้นวางของครัว','shelf',[[90,38,160,6900,0,R({n:4,post:'post'})],[80,35,180,7900,13,R({n:5,post:'steel',back:'x'})],[100,40,150,8900,5,R({n:4,post:'panel',drawers:2,first:.10,pull:'cup'})]])
put(3,'รถเข็นครัว','block',[[70,42,85,5900,0,C('R/o/o',{base:'wheel',bh:.11,pull:'bar',back:false})],[80,45,88,7900,18,C('R/o2|R/o2',{base:'wheel',bh:.11,topT:.03,pull:'cupb'})],[60,40,82,5200,1,C('o/o/o',{base:'wheel',bh:.11,back:false})]])

// ------------------------------------------------------------------ 4 ห้องน้ำ
put(4,'ตู้ใต้อ่าง','sink',[
 [60,48,82,7900,0,C('d',{bowl:1,pull:'knob',bh:.16})],[80,50,82,10900,5,C('d',{bowl:1,front:'flute',pull:'slot',bh:.14})],[100,52,84,13900,18,C('D|R/R|D',{bowl:1,pull:'longb',bh:.15})],[120,52,84,18900,10,C('d|d',{bowl:2,front:'raised',pull:'cup',base:'plinth',bh:.08})],[90,50,82,11900,1,C('c',{bowl:1,pull:'wood',bh:.18})],
 [70,48,80,8900,3,C('R/o1.2',{bowl:1,pull:'bar',base:'square',bh:.10})],[150,55,85,24900,16,C('d|R/R/R|d',{bowl:2,stoneTop:1,front:'frame',pull:'knobb',base:'plinth',bh:.08})],[80,48,82,9900,20,C('s',{bowl:1,pull:'knob',bh:.14})],[110,52,84,15900,13,C('R/R|o/o',{bowl:1,base:'sled',bh:.12,pull:'longb'})],[60,45,80,7200,2,C('o/R',{bowl:1,pull:'slot',base:'round',bh:.14})],
 [140,55,85,22900,8,C('R/R|D|R/R',{bowl:2,stoneTop:1,front:'groove',pull:'slot',bh:.13})],[95,50,84,12900,11,C('d|1:o/o/o',{bowl:1,front:'line',pull:'longb',base:'plinth',bh:.08})],[75,48,82,9500,22,C('D|D',{bowl:1,front:'raised',pull:'cupb',bh:.15})],[130,55,85,20900,23,C('R/R|R/R',{bowl:2,stoneTop:1,front:'flute',pull:'slot',base:'steel',bh:.16})]])
put(4,'ตู้ทรงสูง','ward',[
 [40,35,160,6900,0,C('D1.6/o.6/D1',{pull:'knob',bh:.12})],[45,35,170,7900,5,C('D2/R.4/R.4',{front:'flute',pull:'slot',bh:.12})],[50,38,180,8900,18,C('o1/D2',{pull:'longb',base:'plinth',bh:.07})],[60,38,165,8500,1,C('c2/R.5',{pull:'wood',bh:.14})],[40,32,150,6200,3,C('S2/S1.2',{pull:'knobb',bh:.12})],
 [70,38,175,10900,10,C('g1.4/R.4/d1.2',{front:'raised',pull:'cup',bh:.1})],[45,35,140,5900,13,C('o/o/D1.6',{base:'sled',bh:.12,pull:'slot'})],[55,36,185,9500,16,C('W1.6/D1.2',{front:'frame',pull:'knob',base:'plinth',bh:.07})],[80,40,170,11900,20,C('D|o1/R.5/R.5/D1',{front:'groove',pull:'slot',bh:.12})]])
put(4,'ชั้นวางห้องน้ำ','shelf',[[60,30,90,2900,0,R({n:3,post:'post'})],[45,30,150,3500,18,R({n:5,post:'ladder'})],[70,28,85,3200,13,R({n:3,post:'steel'})],[50,30,120,3900,5,R({n:4,post:'panel',back:'panel'})],[80,32,75,4200,1,R({n:2,post:'post',drawers:0,first:.2})],[40,28,140,3300,3,R({n:5,post:'panel'})],[65,30,160,5200,10,R({n:5,post:'panel',drawers:1,first:.08,pull:'knob'})],[55,30,110,3600,16,R({n:4,post:'steel',back:'x'})]])
put(4,'ตะกร้าผ้า','box',[[45,38,60,2900,0,X({side:'v',lid:1,legs:'round',lh:.05})],[60,40,62,3900,5,X({side:'v',board:.05,lid:1,div:1,legs:'none'})],[40,40,65,2700,18,X({side:'h',lid:1,legs:'taper',lh:.10})],[75,40,58,4500,1,X({side:'p',lid:1,div:1,handle:1})],[50,35,55,3100,3,X({side:'h',board:.055,handle:1})],[42,42,58,3300,10,X({side:'v',board:.07,lid:1,legs:'square',lh:.08})]])
put(4,'สตูลห้องน้ำ','chair',[[40,30,42,1500,0,S({sh:.42,back:'none',slats:1,legs:'square'})],[36,36,44,1700,5,S({sh:.44,back:'none',seat:'round',legs:'taper'})],[50,30,43,2200,18,S({sh:.43,back:'none',slats:1,legs:'x',r:.015})],[42,32,40,1900,1,S({sh:.40,back:'none',legs:'panel',t:.03})],[60,32,45,2900,13,S({sh:.45,back:'none',slats:1,legs:'steel'})],[38,30,46,1800,3,S({sh:.46,back:'none',legs:'wedge',stretch:1})]].map(r=>[...r,seat(r[5].sh*100)]))
put(4,'ราวแขวนผ้า','stand',[[55,35,150,1900,0,Q('ladder',{n:5})],[60,30,95,1700,18,Q('rungs',{n:3})],[70,32,110,2500,5,Q('rungs',{n:4,shelf:1})],[50,30,170,2200,1,Q('ladder',{n:6})],[80,30,90,2300,13,Q('rungs',{n:3,shelf:1})],[45,28,140,1600,3,Q('ladder',{n:4})],[65,34,120,2700,10,Q('rungs',{n:5,shelf:1})]])

// ------------------------------------------------------------------ 5 ห้องทำงาน
put(5,'โต๊ะทำงาน','desk',[
 [120,60,75,7900,0,T_({legs:'taper',drawers:2,pull:'slot'})],[140,70,75,11900,5,T_({side:'r',legs:'square',front:'flute',pull:'slot'})],[160,75,75,14900,18,T_({legs:'steel',t:.034})],[100,55,75,6500,1,T_({legs:'taper',drawers:1,pull:'knob'})],[180,80,75,19900,10,T_({side:'l',legs:'wedge',front:'raised',pull:'cup',t:.032})],[130,60,76,9900,13,T_({legs:'a',t:.03})],
 [150,65,75,12900,16,T_({drawers:3,legs:'sled',pull:'longb'})],[120,60,108,10900,3,T_({drawers:2,legs:'taper',hutch:.32,pull:'wood'})],[140,60,75,9500,2,T_({legs:'panel',shelf:.12,t:.03})],[110,58,75,7900,20,T_({top:'soft',legs:'trestle',t:.03})],[160,70,75,15900,8,T_({side:'r',legs:'steel',pull:'longb'})],[125,60,78,12500,11,T_({drawers:3,legs:'turned',front:'raised',pull:'knobb'})],
 [200,80,75,22900,23,T_({legs:'square',apron:1,t:.04,r:.034})],[90,50,75,5900,9,T_({legs:'round',drawers:1,pull:'bar'})],[140,65,106,13900,22,T_({side:'l',legs:'taper',hutch:.30,pull:'slot'})],[150,75,75,13900,24,T_({top:'boat',legs:'trestle',t:.034})]],ex(13))
put(5,'เก้าอี้ทำงาน','chair',[
 [54,56,84,4500,0,S({sh:.46,back:'slat',arm:1,pad:1,legs:'taper',fabric:cloth[8]})],[56,55,80,4900,5,S({sh:.46,back:'curve',seat:'super',pad:1,n:9,legs:'taper',fabric:cloth[2]})],[52,56,90,4700,18,S({sh:.46,back:'pad',arm:1,pad:1,legs:'sled',fabric:cloth[1]})],[50,54,86,3900,13,S({sh:.46,back:'ladder',pad:1,legs:'steel',fabric:cloth[11]})],
 [55,55,88,5200,10,S({sh:.46,back:'cane',arm:1,pad:1,legs:'taper',fabric:cloth[5]})],[48,53,85,3700,1,S({sh:.46,back:'panel',pad:1,legs:'wedge',fabric:cloth[7]})],[58,56,82,5500,23,S({sh:.46,back:'cross',arm:1,pad:1,legs:'taper',fabric:cloth[0]})]],seat(46))
put(5,'ตู้เอกสาร','cab',[
 [80,42,75,7900,0,C('R/R1.5|D',{pull:'slot',bh:.1})],[45,50,105,7500,5,C('R/R/R',{front:'line',pull:'longb',base:'plinth',bh:.06})],[120,45,80,11900,18,C('d|R/R1.5',{pull:'bar',bh:.12})],[90,42,130,12900,10,C('d1.4/R/R',{front:'raised',pull:'cup',base:'plinth',bh:.07})],[160,45,78,15900,13,C('D|R/R|R/R|D',{base:'steel',bh:.12,pull:'longb'})],
 [100,40,115,10900,1,C('o/o/d1.6',{pull:'wood',bh:.11,front:'cane'})],[70,42,150,11900,3,C('d1.8/R/R/R',{front:'groove',pull:'slot',bh:.1})],[140,45,95,14900,16,C('s|R/R/R|s',{pull:'knob',bh:.12})],[60,45,135,9900,20,C('R/R/R/R',{front:'frame',pull:'cupb',base:'plinth',bh:.07})]])
put(5,'ตู้ลิ้นชักข้างโต๊ะ','mini',[[42,55,60,4500,0,C('R/R/R1.6',{base:'wheel',bh:.08,pull:'slot'})],[45,50,62,5200,5,C('R/R1.6',{base:'wheel',bh:.08,front:'flute',pull:'slot'})]],ex(9))
put(5,'ชั้นหนังสือ','shelf',[
 [80,30,180,6900,0,R({n:6,post:'panel',back:'panel'})],[120,32,180,10900,5,R({n:6,post:'panel',cols:2,back:'panel'})],[90,35,190,7900,13,R({n:6,post:'steel',back:'x'})],[70,40,180,5900,18,R({n:5,post:'ladder'})],[160,32,120,11900,1,R({n:4,post:'panel',cols:3})],[100,34,200,12900,10,R({n:6,post:'panel',cols:2,back:'panel',drawers:2,pull:'cup'})],
 [60,30,150,4500,3,R({n:5,post:'post'})],[110,35,175,9500,16,R({n:5,post:'post',back:'slat'})],[80,36,160,5900,20,R({n:4,post:'a'})],[200,35,205,19900,23,R({n:6,post:'panel',cols:4,back:'panel'})],[140,34,85,7900,11,R({n:3,post:'steel',cols:2})]])
put(5,'โต๊ะประชุม','table',[[200,100,75,24900,0,T_({top:'boat',legs:'trestle',t:.04})],[240,110,75,32900,5,T_({top:'pill',legs:'cone',t:.04})],[120,120,75,15900,18,T_({top:'round',legs:'star',t:.034})],[180,90,75,19900,13,T_({legs:'steel',t:.038})],[220,100,75,28900,10,T_({top:'soft',legs:'panel',t:.04})]])

// ------------------------------------------------------------------ 6 สวน
put(6,'ม้านั่งสนาม','bench',[
 [120,55,82,5900,0,S({sh:.43,back:'slat',slats:1,legs:'square',arm:1,n:9,r:.026}),seat(43)],[150,58,85,7900,5,S({sh:.43,back:'ladder',slats:1,legs:'square',arm:1,n:4,r:.028}),seat(43)],[130,42,45,4900,18,S({sh:.45,back:'none',slats:1,legs:'square',r:.03}),seat(45)],[180,60,88,9900,10,S({sh:.43,back:'cross',slats:1,legs:'square',arm:1,r:.030}),seat(43)],[140,40,44,5500,3,S({sh:.44,back:'none',slats:1,legs:'x',r:.022}),seat(44)],
 [160,58,80,8900,16,S({sh:.42,back:'panel',slats:1,legs:'panel'}),seat(42)],[110,55,84,5700,1,S({sh:.43,back:'spindle',slats:1,legs:'taper',r:.026}),seat(43)],[200,45,45,7500,13,S({sh:.45,back:'none',slats:1,legs:'steel'}),seat(45)],[125,56,86,6900,20,S({sh:.43,back:'slat',slats:1,legs:'wedge',arm:1,n:7,r:.027}),seat(43)],[100,40,42,3900,2,S({sh:.42,back:'none',legs:'panel',t:.045}),seat(42)]])
put(6,'โต๊ะสนาม','table',[
 [140,80,74,8900,0,T_({legs:'a',t:.032,r:.028})],[160,150,74,12900,5,Q('picnic')],[90,90,74,7900,18,T_({top:'round',legs:'star',t:.028})],[180,90,75,13900,10,T_({legs:'x',t:.036,r:.028})],[70,70,72,4900,3,T_({legs:'square',shelf:.3,t:.026,r:.024})],[120,70,74,7500,16,T_({legs:'trestle',t:.03})],[60,60,50,3500,1,T_({top:'round',legs:'three',t:.026,r:.026})],[180,155,76,14900,20,Q('picnic')]])
put(6,'เก้าอี้สนาม','chair',[
 [62,68,90,3900,0,S({sh:.38,back:'slat',slats:1,arm:1,legs:'square',n:5,r:.025}),seat(38)],[58,60,84,3500,5,S({sh:.43,back:'ladder',slats:1,legs:'square',r:.024}),seat(43)],[70,75,82,5900,18,S({sh:.38,back:'pad',arm:1,pad:1,legs:'square',fabric:cloth[0],r:.026}),seat(38)],[60,62,88,4200,10,S({sh:.42,back:'cross',slats:1,arm:1,legs:'taper',r:.026}),seat(42)],[56,58,80,3300,3,S({sh:.43,back:'spindle',slats:1,legs:'round',r:.022}),seat(43)],
 [66,70,95,4900,16,S({sh:.38,back:'panel',slats:1,arm:1,legs:'wedge',r:.028}),seat(38)],[60,60,78,3900,1,S({sh:.42,back:'curve',seat:'super',legs:'taper',n:8}),seat(42)],[45,45,45,1900,13,S({sh:.45,back:'none',slats:1,legs:'x',r:.017}),seat(45)],[64,66,86,4700,20,S({sh:.40,back:'slat',slats:1,arm:1,pad:0,legs:'sled',n:6}),seat(40)]])
put(6,'เตียงอาบแดด','lounger',[[65,195,82,8900,0,Q('lounger')],[70,200,84,10900,5,Q('lounger')],[130,195,82,15900,18,Q('lounger')],[62,185,80,7900,3,Q('lounger')]])
put(6,'กระบะต้นไม้','box',[
 [80,35,40,2500,0,X({side:'h',soil:1})],[120,40,45,3900,5,X({side:'h',soil:1,legs:'square',lh:.08})],[40,40,45,1900,18,X({side:'v',board:.08,soil:1})],[60,35,80,3500,1,X({side:'h',soil:1,legs:'square',lh:.45,board:.09})],[100,40,150,5900,10,X({side:'h',soil:1,trellis:.42})],[50,50,55,2900,3,X({side:'h',soil:1,board:.07,legs:'taper',lh:.12})],
 [140,60,60,6900,13,X({side:'h',soil:1,board:.12})],[70,30,160,4900,16,X({side:'v',soil:1,trellis:.40,board:.08})],[35,35,60,2200,20,X({side:'v',soil:1,board:.05})],[90,45,75,4500,2,X({side:'p',soil:1,legs:'wedge',lh:.42})]])
put(6,'ระแนงไม้เลื้อย','stand',[[90,30,180,3900,0,Q('trellis')],[120,60,210,7900,5,Q('arch')],[150,30,170,4900,18,Q('trellis')],[140,80,220,9900,3,Q('arch')]])
put(6,'ชั้นวางต้นไม้','shelf',[[80,60,70,3500,0,Q('tiers',{n:3})],[100,80,90,4900,5,Q('tiers',{n:4})],[60,35,110,3200,18,R({n:3,post:'a'})],[90,32,130,4500,13,R({n:4,post:'steel'})],[70,45,60,2900,1,Q('tiers',{n:2})]])

// ------------------------------------------------------------------ 7 DIY
put(7,'ชั้นวางของ','shelf',[
 [80,30,90,2500,0,R({n:3,post:'panel'})],[60,30,120,2900,18,R({n:4,post:'post'})],[100,35,150,4500,13,R({n:4,post:'steel'})],[90,40,180,5900,5,R({n:5,post:'post',back:'x'})],[70,35,75,2300,1,R({n:2,post:'panel',first:.12})],[120,35,80,4200,3,R({n:3,post:'panel',cols:3})],[50,30,160,3200,2,R({n:5,post:'panel'})],
 [80,40,170,4900,16,R({n:5,post:'post',lip:1})],[110,38,110,4700,10,R({n:3,post:'panel',cols:2,drawers:2,pull:'slot'})],[65,45,150,3500,20,R({n:4,post:'ladder'})],[75,35,140,3300,8,R({n:4,post:'a'})],[150,40,90,5500,11,R({n:3,post:'steel',cols:2,back:'x'})],[45,45,130,2900,9,R({n:4,post:'post'})],[95,30,200,5200,22,R({n:6,post:'panel',back:'slat'})]])
put(7,'กล่องไม้','box',[[40,30,25,590,0,X({side:'h',handle:1,post:true})],[60,40,30,990,18,X({side:'h',handle:1})],[80,42,45,2500,5,X({side:'v',lid:1,board:.09})],[100,45,48,3500,10,X({side:'p',lid:1,legs:'taper',lh:.08})],[35,35,35,790,1,X({side:'p'})],[50,35,28,1200,3,X({side:'v',board:.06,handle:1})],[90,40,42,2900,16,X({side:'h',lid:1,legs:'wheel',lh:.07,div:1})],[45,30,20,690,2,X({side:'h',board:.09,div:2})]])
put(7,'ชั้นวางรองเท้า','shelf',[[80,30,50,1900,0,R({n:3,post:'panel',first:.06})],[90,32,95,3900,5,R({n:5,post:'panel',first:.06})],[70,30,70,1700,18,R({n:4,post:'post',first:.10})],[100,34,48,4200,10,R({n:3,post:'panel',cols:2,first:.06})],[60,30,110,2500,13,R({n:5,post:'steel',first:.08})],[110,35,45,2900,1,R({n:2,post:'panel',cols:3,first:.10})],[75,28,150,4500,3,R({n:7,post:'panel',back:'panel',first:.06})]])
put(7,'ที่แขวนเสื้อ','stand',[[50,50,175,1900,0,Q('tree',{n:4})],[45,45,170,1700,18,Q('tree',{n:3})],[100,45,160,2500,13,Q('rail',{shelf:1})],[80,40,150,2200,1,Q('frame',{shelf:1})],[55,55,185,2300,5,Q('tree',{n:5})],[120,50,165,2900,3,Q('frame',{})]])
put(7,'โต๊ะช่าง','desk',[[120,60,85,4900,0,T_({legs:'square',shelf:.22,t:.04,r:.034})],[150,65,88,7900,18,T_({legs:'square',shelf:.2,drawers:2,t:.045,r:.036,pull:'cupb'})],[100,55,85,4500,3,T_({legs:'a',t:.036,r:.028})],[140,60,86,8900,5,T_({side:'r',legs:'square',t:.045,r:.034,pull:'barb'})]])
put(7,'บันไดสเต็ป','box',[[42,38,45,1200,0,Q('steps',{n:2})],[45,55,65,1900,18,Q('steps',{n:3})],[40,30,24,790,3,Q('steps',{n:1})]],{seatless:1})
put(7,'บ้านสัตว์เลี้ยง','box',[[60,70,65,2900,0,Q('house')],[80,90,85,4500,5,Q('house')],[50,55,55,2200,18,Q('house')],[100,110,105,6500,3,Q('house')]])
put(7,'ชั้นวางไวน์','shelf',[[50,28,50,1900,0,Q('wine')],[75,28,100,3500,5,Q('wine')],[38,28,75,1700,18,Q('wine')],[100,30,38,2500,10,Q('wine')]])

// ------------------------------------------------------------------ 8 หน้าต่าง: st says how it differs from the design it is based on
const win=(like,rows)=>put(8,products[like].kind,'window',rows.map(([w,h,price,c,st,kind])=>[w,12,h,price,c,null,{like,st,...(kind?{kind}:{})}]))
win(16,[[60,110,4900,0,{one:1},'หน้าต่างบานเปิดเดี่ยว'],[70,120,6900,5,{one:1,leaf:'glass',grid:[2,3]},'หน้าต่างบานเปิดเดี่ยว'],[120,120,10900,18,{leaf:'glass',grid:[1,1]},'หน้าต่างกระจกบานคู่'],[120,130,11900,10,{leaf:'glass',grid:[2,3]},'หน้าต่างกระจกบานคู่'],[140,140,13900,1,{leaf:'glass',grid:[2,4]},'หน้าต่างกระจกบานคู่'],[120,150,13500,3,{leaf:'glass',grid:[1,2],top:.24},'หน้าต่างมีช่องแสงบน'],[130,160,14900,16,{leaf:'panel',top:.26},'หน้าต่างมีช่องแสงบน'],[100,100,7900,20,{leaf:'slat'},'หน้าต่างบานเกล็ดคู่'],[150,120,12900,13,{leaf:'slat',n:2},'หน้าต่างบานเกล็ดคู่'],[80,140,7900,2,{one:1,leaf:'slat'},'หน้าต่างบานเปิดเดี่ยว'],[110,180,16900,8,{leaf:'glass',grid:[2,5],top:.2},'หน้าต่างมีช่องแสงบน'],[90,90,6900,11,{leaf:'glass',grid:[2,2]},'หน้าต่างกระจกบานคู่'],[160,150,16900,23,{leaf:'glass',grid:[3,4]},'หน้าต่างกระจกบานคู่'],[55,80,3900,9,{one:1,leaf:'glass',grid:[1,1]},'หน้าต่างบานเปิดเดี่ยว']])
win(17,[[100,100,6900,0,{brace:'x'}],[120,120,8900,5,{brace:'none'}],[80,110,5900,18,{one:1,brace:'z'}],[130,130,9900,3,{brace:'k'}],[90,90,5900,1,{brace:'line'}],[140,110,8900,10,{brace:'x'}]])
win(18,[[120,120,10900,0,{leaf:'glass',grid:[2,3]}],[100,110,8900,18,{leaf:'glass',grid:[1,1]}],[140,130,12900,5,{leaf:'panel'}],[90,120,8900,1,{leaf:'slat'}],[160,140,15900,13,{leaf:'glass',grid:[3,3]}],[110,110,9500,20,{leaf:'plank',brace:'x'}],[130,150,13900,3,{leaf:'glass',grid:[2,4]}],[120,100,9200,16,{leaf:'plank',brace:'none'}]])
win(19,[[180,140,17900,0,{leaf:'glass',grid:[1,2]}],[240,200,26900,5,{leaf:'glass',grid:[1,4]}],[200,160,20900,18,{leaf:'panel'}],[160,120,13900,1,{leaf:'slat'}],[220,180,24900,13,{leaf:'glass',grid:[2,4]}],[180,200,21900,3,{leaf:'glass',grid:[1,3],top:.18}],[260,210,29900,10,{leaf:'glass',grid:[1,1]}],[200,120,15900,20,{leaf:'plank',brace:'none'}]])
win(20,[[60,120,5900,0,{bays:1}],[90,90,6900,18,{bays:1,blade:.11}],[150,120,10900,5,{bays:3}],[180,140,14900,1,{bays:3,blade:.07}],[120,180,13900,3,{bays:2,blade:.10}],[100,60,5500,13,{bays:2}],[70,160,7900,10,{bays:1,blade:.06}]])
win(21,[[120,120,6900,0,{slat:.035}],[100,140,6900,5,{slat:.055}],[180,160,10900,18,{slat:.045}],[80,100,4900,1,{slat:.03}],[140,180,10500,3,{slat:.06}],[200,120,9900,13,{slat:.05}],[90,160,6900,10,{slat:.04}]])

// ------------------------------------------------------------------ 10 ประตู
const doors=(like,rows)=>put(10,products[like].kind,'door',rows.map(([w,h,price,c,st,kind])=>[w,like===35?12:10,h,price,c,null,{like,st,...(kind?{kind}:{})}]))
doors(32,[[80,200,6900,0,{rows:[1],cols:1}],[90,205,7900,5,{rows:[1,1,1],cols:1}],[90,205,9900,18,{rows:[1,1],cols:2,glass:1}],[85,205,8900,1,{rows:[1,1,1,1],cols:1}],[100,210,12900,10,{rows:[2,1],cols:2,glass:1,grid:[1,3]}],[90,205,8500,3,{rows:[1],cols:3}],[80,205,9500,13,{rows:[1],cols:1,glass:1}],[95,215,13900,20,{rows:[1,1,1],cols:2}],[90,210,11900,16,{rows:[3,1],cols:1,glass:1,grid:[2,4]}],[70,200,5900,2,{rows:[1,1],cols:1}],[90,205,8900,8,{rows:[1,1,1,1,1],cols:1}],[100,220,14900,23,{rows:[1,2],cols:3}],[85,200,7500,9,{rows:[1,2,1],cols:1}],[90,210,12500,22,{rows:[1,1,1,1],cols:1,glass:1}]])
doors(33,[[80,200,8900,0,{split:0}],[90,205,9900,5,{split:.5}],[100,210,11500,18,{split:.3}],[70,200,7900,1,{split:.45}],[90,210,10900,10,{split:.62}],[85,205,9500,3,{split:0,pitch:.055}],[95,215,11900,20,{split:.4,pitch:.032}]])
doors(34,[[140,210,15900,0,{grid:[1,1]}],[160,215,18900,5,{grid:[2,5]}],[180,220,21900,18,{grid:[2,3]}],[150,210,16900,1,{grid:[1,4]}],[200,230,25900,10,{grid:[3,5]}],[160,210,17500,13,{grid:[1,2],kick:.35}],[140,205,15900,3,{grid:[2,4],kick:.30}],[170,215,19900,23,{grid:[1,3]}]])
doors(35,[[180,205,15900,0,{grid:[1,5]}],[240,210,20900,18,{grid:[3,7]}],[320,210,27900,5,{grid:[2,6]}],[200,205,16900,1,{grid:[0,4],kick:0}],[260,215,23900,3,{grid:[1,9],kick:.12}],[280,210,24900,13,{grid:[2,4],kick:.30}],[220,205,18900,10,{grid:[3,3]}]])
doors(36,[[90,205,10900,0,{brace:'x'}],[100,210,12900,5,{brace:'z'}],[110,215,14900,18,{brace:'chevron'}],[100,210,11900,1,{brace:'none'}],[120,220,16900,13,{brace:'glass'}],[95,210,12500,3,{brace:'xx'}],[100,215,13900,10,{brace:'line'}],[130,220,17900,20,{brace:'z',n:9}]])
doors(37,[[150,215,22900,0,{part:.66,slits:2}],[160,220,26900,5,{part:.60,lines:1}],[140,210,21900,18,{part:.70}],[170,225,28900,10,{part:.62,slits:3}],[150,215,23900,3,{part:.66,lines:1,slits:1}],[180,230,31900,23,{part:.58,slits:2}]])

// ------------------------------------------------------------------ 9 ของตกแต่ง
const wall=(like,kind,rows)=>put(9,kind,'wall',rows.map(([w,d,h,price,c,st])=>[w,d,h,price,c,null,{like,st}]))
wall(22,'ระแนงผนัง',[[60,2,240,3500,0,{pitch:.03,gap:.010}],[120,3,240,7900,5,{pitch:.07,gap:.025}],[90,2,200,4500,18,{pitch:.05,gap:.030}],[150,3,240,9900,10,{pitch:.036,gap:.012,wave:1}],[120,2,120,3900,13,{pitch:.045,gap:.015}]])
wall(23,'ระแนงผนัง',[[150,2,60,2500,1,{pitch:.05,gap:.012}],[200,3,120,6900,3,{pitch:.10,gap:.008}],[100,2,240,5500,16,{pitch:.06,gap:.025}]])
wall(25,'กรอบรูป',[[40,3,40,590,0,{}],[60,3,90,1290,5,{thick:1}],[90,3,60,1190,18,{}],[30,3,40,490,1,{}],[100,4,140,2990,10,{thick:1}],[50,3,50,790,13,{thin:1}]])
wall(26,'กรอบรูปชุด',[[100,3,50,1690,3,{layout:[2,1]}],[120,3,80,3290,0,{layout:[3,2]}],[60,3,130,1990,16,{layout:[1,3]}],[160,3,45,2990,20,{layout:[4,1]}]])
wall(27,'ชั้นวางลอย',[[60,15,8,890,0,{}],[100,20,12,1690,5,{lip:1}],[120,22,40,3290,18,{tiers:2}],[90,18,70,3490,10,{tiers:3}],[150,20,10,2290,1,{}]])
wall(28,'ชั้นติดผนัง',[[60,18,60,1890,0,{cells:[1,2]}],[90,20,60,2990,5,{cells:[3,2]}],[120,20,40,3290,18,{cells:[3,1]}],[45,18,90,2290,3,{cells:[1,3]}],[80,22,80,3490,10,{cells:[2,2]}],[100,18,30,2190,13,{cells:[4,1]}]])
wall(29,'กระจก',[[60,4,60,1990,0,{}],[90,4,90,3490,5,{}],[50,4,120,2990,18,{shape:'rect'}],[60,4,150,3990,10,{shape:'arch'}],[80,4,60,2490,1,{shape:'rect'}],[55,4,90,2790,13,{shape:'oval'}],[70,4,170,4590,3,{shape:'rect'}],[60,4,100,3190,20,{shape:'arch'}],[100,4,70,3290,16,{shape:'oval'}]])
wall(30,'ราวแขวน',[[45,8,10,490,0,{}],[100,8,12,990,5,{}],[60,10,20,890,18,{two:1}],[90,16,24,1890,10,{shelf:1}],[120,18,26,2490,1,{shelf:1}],[70,8,14,690,13,{}]])
wall(31,'โคมไฟผนัง',[[14,16,26,1490,0,{shade:'cone'}],[20,20,20,1790,5,{shade:'ball'}],[12,12,45,1990,18,{shade:'tube'}],[24,18,30,1890,10,{shade:'box'}],[18,20,36,2190,1,{shade:'cone'}],[30,16,18,2290,13,{shade:'wide'}]])

// ------------------------------------------------------------------ 11 เด็ก, 12 สัตว์เลี้ยง (drawn by playroom.js)
// kid: only the child may use these. [what it does, where it ends up: x, z, height of the seat, more] in metres; see playWith in actor.js
{let a=['Momo','Chibi','Koro','Pon','Nico','Hina','Kuma','Usa','Riko','Tama'],b=['chi','maru','ta','pi','mi','suke','ka','ra','bi','no'],i=0;for(let x of a)for(let y of b){let n=x+y;if(used.has(n))throw Error(n)}nameNow=()=>{let n=a[(i*3)%10]+b[(i+Math.floor(i/10))%10];i++;used.add(n);return n}}
const Y=(kind,o={})=>({f:'play',kind,...o}),Z=(kind,o={})=>({f:'pet',kind,...o}),K=(act,x=0,z=0,y=.02,o={})=>({kid:{act,x,z,y,...o}})
put(11,'บ้านเด็ก','box',[
 [120,110,150,12900,0,Y('house',{c:0}),K('in',0,-.08)],[150,145,155,17900,5,Y('house',{porch:.42,c:1}),K('in',0,-.30)],[140,120,160,18900,18,Y('house',{roof:'castle',c:3}),K('in',0,-.08)],[115,105,145,11900,1,Y('house',{roof:'shed',c:4,at:-.25}),K('in',-.13,-.08)],
 [120,120,165,4900,0,Y('tepee',{c:2}),K('in',0,-.05,.05)],[130,110,125,5900,9,Y('aframe',{c:0}),K('in',0,-.05,.06)],[110,62,135,6900,16,Y('stall',{c:1})]])
put(11,'รั้วและคอกกั้นเด็ก','stand',[
 [120,30,65,2500,0,Y('fence',{c:0})],[90,24,78,2900,18,Y('fence',{gate:0,flat:1,c:1})],[180,45,68,3900,1,Y('fence',{n:3,zig:1,c:2})],[240,30,72,5900,5,Y('fence',{n:3,gate:1,flat:1,c:3})],
 [150,150,65,8900,0,Y('pen',{mat:1,c:0}),K('in',.12,-.10,.045)],[200,180,68,12900,18,Y('pen',{mat:1,flat:1,c:3}),K('in',.15,-.10,.045)],[165,150,65,9900,1,Y('pen',{sides:6,mat:1,c:4}),K('in',.10,-.05,.045)]])
put(11,'เปลเด็ก','box',[[130,75,95,9900,0,Y('crib',{c:3})],[140,78,100,13900,18,Y('crib',{drawer:1,c:0})],[95,58,82,6900,5,Y('crib',{rock:1,c:4})]])
put(11,'เตียงเด็ก','box',[
 [90,170,72,12900,1,Y('bed',{style:'rail',c:0}),K('lie',0,0,.33)],[100,180,165,17900,0,Y('bed',{style:'house',c:3}),K('lie',0,0,.27,{side:1})],[90,165,32,7900,18,Y('bed',{style:'low',c:1}),K('lie',0,.02,.20)],
 [98,180,62,15900,5,Y('bed',{style:'car',c:4}),K('lie',0,0,.29)],[95,175,78,14900,10,Y('bed',{style:'drawer',c:2}),K('lie',0,0,.45)],[105,180,150,21900,13,Y('bed',{style:'bunk',c:0}),K('lie',0,0,.26,{side:1})]])
put(11,'โต๊ะเด็ก','table',[[80,60,50,2900,0,T_({legs:'round',t:.022,r:.022,top:'soft'})],[75,75,48,3200,18,T_({top:'round',legs:'taper',t:.022,r:.020,inset:.14})],[80,50,60,4500,5,T_({legs:'taper',drawers:2,pull:'wood',t:.02,r:.018})],[90,60,48,4900,1,Y('tray',{c:0})]])
put(11,'โต๊ะพร้อมม้านั่งเด็ก','table',[[90,95,50,5900,16,Q('picnic'),K('sit',0,.40,.44*.5/.74)]])
put(11,'เก้าอี้เด็ก','chair',[
 [32,34,56,1500,0,S({sh:.29,back:'slat',legs:'taper',t:.018,r:.013,n:3}),K('sit',0,-.01,.29)],[34,34,58,1900,18,Y('bearChair',{sh:.29,ears:'bear',c:0}),K('sit',0,-.01,.29)],[34,34,64,1900,1,Y('bearChair',{sh:.29,ears:'bunny',c:4}),K('sit',0,-.01,.29)],
 [70,30,28,1700,5,S({sh:.28,back:'none',legs:'panel',seat:'soft',t:.03}),K('sit',.12,0,.28)],[50,56,95,4900,0,Y('highChair',{c:2})]])
put(11,'โซฟาเด็ก','sofa',[[62,52,50,3900,'#8fa3b5',F({n:1,arm:'round',aw:.11,sh:.26,back:'tight',base:'peg'}),K('sit',0,.04,.27)]])
put(11,'เครื่องเล่น','box',[
 [56,170,98,7900,0,Y('slide',{c:3}),K('slide',0,0,.64)],[100,190,155,15900,18,Y('slide',{house:1,c:1}),K('slide',0,0,.62)],[130,115,150,6900,1,Y('swing'),K('swing',0,0,.32,{py:1.47})],[195,125,170,9900,5,Y('swing',{n:2}),K('swing',-.41,0,.32,{py:1.67})],
 [42,102,80,4900,0,Y('horse',{c:1}),K('ride',0,-.10,.43,{py:1.2})],[34,90,20,2900,16,Y('balance'),K('stand',0,0,.02,{py:1.1})],[80,90,80,4900,18,Y('climb',{c:2})],[110,110,38,5900,5,Y('ballpit',{c:0}),K('in',0,-.12,.15,{over:1,deep:1})],[130,130,24,4900,13,Y('sandbox',{c:1}),K('in',0,-.05,.14,{over:1})]])
put(11,'ชั้นและที่เก็บของเล่น','shelf',[
 [80,34,82,3900,0,Y('bookfront',{c:0})],[100,38,78,5900,18,Y('bins',{c:0})],[80,42,46,3500,1,X({side:'p',lid:1,legs:'round',lh:.05})],[80,46,125,9900,10,C('d3/R',{pull:'wood',bh:.08,front:'groove'})]])
put(11,'ของเล่นบทบาทสมมติ','stand',[[78,36,100,6900,0,Y('kitchen',{c:0})],[60,52,112,2900,18,Y('easel')],[70,38,105,2500,5,Y('pegs',{c:3})]])

put(12,'บ้านสุนัข','box',[
 [62,72,68,3900,0,Z('kennel',{c:0})],[90,78,86,6900,5,Z('kennel',{roof:'flat',deck:1,c:1})],[80,115,80,7900,18,Z('kennel',{porch:.38,bowls:1,c:2})],[135,82,85,9900,10,Z('kennel',{doors:2,c:3})],
 [85,95,82,6500,1,Z('kennel',{roof:'shed',win:1,lift:.10,c:4})],[70,85,72,7500,13,Z('barrel')],[95,85,85,5900,16,Z('wedge')],[110,120,110,12900,3,Z('kennel',{win:1,lift:.08,c:1})],[60,55,52,3500,20,Z('kennel',{roof:'flat',c:5})]])
put(12,'บ้านแมว','box',[
 [42,42,45,2500,0,Z('cube')],[45,42,86,4500,18,Z('cube',{n:2})],[50,45,58,3500,5,Z('cube',{legs:'taper'})],[70,55,105,7900,1,Z('loft')],[58,58,50,4900,16,Z('igloo',{c:1})],[55,50,60,4500,10,Z('kennel',{roof:'shed',lift:.14,c:3})]])
const post_=(x,z,a,b,r)=>['p',x,z,a,b,r]
put(12,'คอนโดแมว','shelf',[
 [50,40,62,2900,0,Z('tower',{plan:[post_(0,0,4,58),['s',0,0,36,36,61,1],['t',.26,0,59,16]]})],
 [60,45,95,4900,18,Z('tower',{plan:[['b',-.18,0,34,36,4,32],post_(.30,0,4,60),['s',.22,0,30,32,61],post_(-.22,0,36,88),['n',-.18,0,36,86],['t',.34,.25,59,14]]})],
 [60,50,130,6900,5,Z('tower',{plan:[post_(-.28,-.2,4,122),post_(.28,-.2,4,84),['b',.0,-.05,40,36,30,32],['s',.24,.05,28,30,86],['n',-.22,-.12,36,121],['h',.20,.24,24,28]]})],
 [70,50,150,8900,1,Z('tower',{plan:[post_(-.32,-.22,4,146),post_(.32,-.22,4,104),post_(-.32,.24,4,46),['s',-.24,0,34,46,47],['b',.22,-.05,36,36,48,32],['s',.22,0,36,40,105],['s',-.26,-.05,32,34,82],['n',-.22,-.12,38,142],['l',.02,.30,4,46,-.18,.30]]})],
 [80,55,175,12900,10,Z('tower',{plan:[post_(-.36,-.26,4,170),post_(.36,-.26,4,140),post_(.36,.26,4,66),post_(-.36,.26,4,40),['b',-.24,0,38,42,4,34],['s',.24,0,38,50,67],['b',.22,-.08,38,36,80,34],['s',-.24,-.02,38,42,98],['h',.0,.22,28,58],['s',.24,-.06,36,36,141],['n',-.24,-.12,38,166],['t',-.10,.10,96,18]]})],
 [55,55,185,9900,13,Z('tower',{plan:[post_(0,0,4,180,.052),['s',.18,.16,32,30,36],['s',-.18,.12,32,30,68],['s',-.10,-.18,34,30,100],['s',.18,-.08,32,30,132],['n',0,0,40,178]]})],
 [100,45,120,10900,16,Z('tower',{plan:[post_(-.42,0,4,112),post_(.42,0,4,86),post_(0,-.2,4,60),['b',-.28,0,38,38,4,34],['b',.26,0,38,38,46,34],['s',-.02,0,34,38,61],['n',-.34,0,34,112],['s',.32,0,34,38,87],['h',.06,.18,24,30]]})],
 [45,45,110,5500,20,Z('tower',{plan:[['b',0,0,42,42,4,34],['b',0,0,42,42,38,34,1],post_(0,-.1,72,98),['n',0,-.02,40,101]]})],
 [120,50,165,16900,3,Z('tower',{plan:[post_(-.44,-.2,4,158),post_(-.15,-.2,4,126),post_(.16,-.2,4,94),post_(.44,-.2,4,62),['s',.40,0,30,44,63],['s',.16,0,34,44,95],['s',-.14,0,34,44,127],['n',-.40,-.05,38,157],['b',-.26,0,42,42,4,36],['h',.02,.12,28,48],['b',.28,0,40,42,4,34],['t',.16,.36,93,20]]})],
 [70,70,205,17900,23,Z('tower',{plan:[post_(-.34,-.34,4,198),post_(.34,-.34,4,168),post_(-.34,.34,4,72),post_(.34,.34,4,104),['b',0,0,52,52,4,36],['s',-.16,.10,38,42,73],['s',.18,.16,38,38,105],['b',.10,-.18,40,36,120,34],['s',.22,-.16,34,38,169],['n',-.20,-.20,40,196],['h',.02,.0,30,60]]})],
 [60,40,75,3900,8,Z('tower',{plan:[post_(-.36,0,4,68),post_(.36,0,4,68),['h',0,0,38,42],['s',0,0,60,38,70]]})],
 [90,60,140,11900,11,Z('tower',{plan:[post_(-.40,-.3,4,134),post_(.40,-.3,4,84),post_(.40,.3,4,44),['b',-.22,-.05,44,44,4,38],['s',.28,.05,38,52,45],['b',.24,-.08,38,36,46,34],['s',-.26,-.05,40,42,85],['s',.24,-.06,38,40,86],['n',-.26,-.12,40,130],['l',.10,.36,4,44,.18,.30]]})]])
put(12,'ที่ลับเล็บแมว','stand',[[36,36,70,1290,0,Z('scratch',{c:1})],[30,62,28,990,18,Z('scratch',{style:'ramp'})],[70,30,30,1490,1,Z('scratch',{style:'wave'})],[44,36,90,1990,5,Z('scratch',{style:'cactus'})]])
put(12,'เตียงสัตว์เลี้ยง','bench',[[70,50,26,2500,0,Z('petbed',{c:0})],[60,60,28,2900,18,Z('petbed',{style:'round',c:1})],[80,55,22,1900,1,Z('petbed',{style:'cot',c:3})],[70,50,85,4900,5,Z('petbed',{style:'bunk',c:2})],[70,70,85,2900,16,Z('petbed',{style:'canopy',c:4})],[85,58,42,4500,10,Z('petbed',{style:'sofa',c:0})],[100,70,28,3500,13,Z('petbed',{c:3})]],{seatless:1})
put(12,'กรงและคอกสัตว์เลี้ยง','box',[[80,58,68,6900,0,Z('crate')],[120,65,75,10900,5,Z('crate',{doors:2,drawer:1})],[160,130,70,7900,18,Z('pen',{flat:1,c:2})],[110,55,100,8900,16,Z('hutch')]])
put(12,'ที่วางชามอาหาร','stand',[[50,26,18,990,0,Z('feeder',{c:3})],[70,28,28,1490,18,Z('feeder',{n:3,c:0})],[60,34,48,3500,5,Z('feeder',{store:1,c:1})],[44,24,38,1190,1,Z('feeder',{c:4})]])
put(12,'บันไดและทางลาด','stand',[[42,60,45,1990,0,Z('steps')],[42,110,42,2290,18,Z('ramp')]])
put(12,'ตู้ของสัตว์เลี้ยง','shelf',[[85,52,58,5900,5,Z('litter',{c:3})],[90,36,125,7900,10,Z('store',{c:1})]])

// ------------------------------------------------------------------ 13 ใต้บันได
{const own=['Kaidan','Nobori','Agari','Takami','Nando','Kakure','Sumika','Kagebo','Katamu','Naname','Sanrei','Toge','Yamaji','Mineta','Okabe','Takane','Kofuji','Hidana','Komichi','Shitada','Danba','Hashigo','Yukata','Kasane','Misaki','Kado','Sumire','Mitsui','Hiraki','Tokiwa','Dandan','Ichida','Kumade','Shikaku','Tanzaku','Orihime','Minamo','Kazura','Hinode','Madoka','Sorami'];nameNow=()=>{let n=own.shift();while(used.has(n))n+='n';used.add(n);return n}}
{const U=(cols,o={})=>({f:'slope',cols,...o}),way={opt:0}
put(13,'ตู้ใต้บันได','cab',[[200,60,165,19900,0,U('D|D|D')],[240,60,195,32900,18,U('P|P|P|P',{front:'flute'})],[180,55,160,18900,5,U('R1|R3|D',{front:'frame',pull:'cup'})],[260,60,215,34900,10,U('R1|D|D|D',{front:'groove',pull:'longb'})],[150,50,140,13900,1,U('D|D',{front:'frame',pull:'knob'})],[220,58,190,25900,3,U('1:o|1:D|1:D|1:D',{pull:'bar'})]],way)
put(13,'ลิ้นชักใต้บันได','cab',[[200,58,170,24900,2,U('R1|R2|R3|R4')],[160,55,150,18900,20,U('R1|R2|R3',{front:'flute'})],[240,60,200,31900,16,U('R1|R2|R3|R5',{front:'frame',pull:'cup'})],[180,60,155,21900,13,U('P|P|P',{front:'groove',pull:'longb'})]],way)
put(13,'ชั้นวางใต้บันได','shelf',[[200,35,170,12900,0,U('o|o|o|o')],[240,40,200,16900,5,U('o|o|o',{bh:.04})],[160,32,150,8900,18,U('o|o',{bh:.04})],[220,45,185,18900,10,U('R1|o|o|D',{pull:'knob'})]],way)
put(13,'ตู้รองเท้าใต้บันได','shelf',[[180,38,160,12900,1,U('S|S|S')],[220,42,190,19900,3,U('S|S|D|D',{front:'groove',pull:'longb'})],[150,38,140,10900,20,U('S|D',{pull:'wood'})]],way)
put(13,'โต๊ะทำงานใต้บันได','shelf',[[220,60,205,19900,2,U('1:R1|1:R2|2.4:K')],[250,60,215,22900,13,U('1:o|1:R3|2.6:K',{pull:'bar'})]],way)
put(13,'ที่นั่งใต้บันได','shelf',[[230,60,205,23900,0,U('1:R1|1:o|2.4:B',{pad:cloth[3]})],[190,58,190,18900,10,U('1:o|2:B',{pad:cloth[7],front:'groove',pull:'longb'})]],way)
put(13,'บ้านสัตว์เลี้ยงใต้บันได','shelf',[[200,58,175,17900,18,U('1:R1|1.6:H|1:D|1:D',{pad:cloth[0]})],[160,55,150,13900,5,U('1:R1|1.4:H|1:R3',{pad:cloth[4],front:'groove',pull:'longb'})]],way)
put(13,'ตู้ไวน์ใต้บันได','shelf',[[200,42,185,19900,23,U('1:D|1:W|1:o|1:D',{pull:'barb'})]],way)
put(13,'ซุ้มเครื่องซักผ้าใต้บันได','shelf',[[220,65,190,17900,1,U('1:R1|1:P|1.7:N',{pull:'bar'})]],way)
// square, triangular and stepped spaces
let form=(f,a=35)=>({opt:0,sl:{f,a,s:0}})
put(13,'ตู้มุมสามเหลี่ยม','cab',[[180,55,130,14900,1,U('D|D|D')],[220,58,160,20900,18,U('R1|R2|D',{front:'groove',pull:'longb'})],[150,40,110,9900,5,U('o|o|D',{pull:'knob'})],[200,55,145,17900,0,U('P|P|P',{front:'flute'})]],form('tri'))
put(13,'ตู้เหลี่ยมใต้บันได','cab',[[160,55,120,13900,0,U('D|D|D',{pull:'bar'})],[200,55,110,16900,13,U('R3|D|D',{front:'frame',pull:'cup'})],[120,50,200,17900,10,U('D|D',{front:'groove',pull:'longb'})],[180,40,140,11900,20,U('o|D|o',{pull:'knob'})]],form('box'))
put(13,'ตู้เหลี่ยมผสมลาด','cab',[[240,60,200,31900,2,U('R1|D|D|D',{pull:'bar'})],[220,58,185,26900,18,U('1:S|1:D|1.8:K')],[200,55,170,22900,16,U('R2|D|D',{front:'frame',pull:'cup'})],[260,60,210,35900,1,U('1:R1|1:R3|1:D|1.4:N',{front:'flute'})]],form('cut',38))
put(13,'ตู้ขั้นบันได','cab',[[200,45,180,21900,5,U('R1|R2|R3|D',{pull:'knob'})],[180,40,160,15900,0,U('o|o|o|o')],[240,50,200,28900,10,U('D|D|D|D',{front:'groove',pull:'longb'})],[160,42,150,15900,13,U('R1|o|D',{pull:'bar'})]],form('step'))}
}
// the design a piece is based on: its own one, or the one it varies
const styleOf=v=>{let p=products[v.id];return p.like!=null?products[p.like].name:p.name},styleBits=v=>products[v.id].st||{}
