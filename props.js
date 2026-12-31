// Set dressing: pillows, lamps, a computer, cups, plants, books, clocks... The shop does not sell these, so they have
// no price, never show in the catalogue and cannot go into the cart. They only dress a room.
// Ids start at 1000 so new products can be added without disturbing saved rooms.
const propRows=[
["blanket","ผ้าห่มคลุม","ผ้า",152,126,7,"#a9552f",{"drape":1}],
["folded","ผ้าห่มพับ","ผ้า",59,39,14,"#7b8a86",{}],
["pillow","หมอนหนุน","ผ้า",66,44,17,"#efe7da",{}],
["cushion","หมอนอิง","ผ้า",45,23,43,"#6f7560",{}],
["rug","พรมกลม","ผ้า",160,160,2,"#d8c9b0",{"floor":1}],
["tablelamp","โคมไฟตั้งโต๊ะ","โคมไฟ",30,30,43,"#a9552f",{}],
["floorlamp","โคมไฟตั้งพื้น","โคมไฟ",42,42,153,"#26221f",{"floor":1}],
["candle","เทียนหอม","โคมไฟ",8,8,9,"#e8dfd0",{}],
["computer","คอมพิวเตอร์","เครื่องใช้ไฟฟ้า",62,38,48,"#26282a",{}],
["laptop","โน้ตบุ๊ก","เครื่องใช้ไฟฟ้า",33,30,22,"#b9bab8",{}],
["speaker","ลำโพง","เครื่องใช้ไฟฟ้า",18,21,30,"#8f5f3b",{}],
["tv","ทีวี","เครื่องใช้ไฟฟ้า",124,21,75,"#232425",{}],
["mug","แก้วกาแฟ","บนโต๊ะ",11,8,9,"#e9e1d3",{}],
["glass","แก้วน้ำ","บนโต๊ะ",7,7,12,"#cfe0e2",{}],
["plates","จานซ้อน","บนโต๊ะ",26,26,5,"#efe7da",{}],
["dining","ชุดจานอาหาร","บนโต๊ะ",44,30,5,"#efe7da",{}],
["teapot","กาน้ำชา","บนโต๊ะ",20,16,19,"#3f4a44",{}],
["fruit","ชามผลไม้","บนโต๊ะ",28,28,15,"#8f5f3b",{}],
["smallplant","กระถางเล็ก","ต้นไม้",18,17,24,"#e9e1d3",{}],
["bigplant","ต้นไม้ใหญ่","ต้นไม้",62,61,128,"#d8cbb8",{}],
["flowers","แจกันดอกไม้","ต้นไม้",19,17,44,"#7b8a86",{}],
["bookrow","หนังสือตั้ง","หนังสือและของโชว์",27,16,24,"#b5633a",{}],
["bookstack","หนังสือซ้อน","หนังสือและของโชว์",26,19,9,"#3f4a44",{}],
["photo","กรอบรูปตั้งโต๊ะ","หนังสือและของโชว์",16,11,21,"#8f5f3b",{}],
["basket","ตะกร้าสาน","หนังสือและของโชว์",36,36,31,"#b9976b",{}],
["deskclock","นาฬิกาตั้งโต๊ะ","หนังสือและของโชว์",17,7,18,"#8f5f3b",{"clock":[0,0.094,0.0325]}],
["wallclock","นาฬิกาแขวน","หนังสือและของโชว์",34,4,34,"#c69867",{"wall":1,"clock":[0,0.17,0.012]}],
["frontwasher","เครื่องซักผ้าฝาหน้า","ซักผ้า",60,60,85,"#eef0ee",{"floor":1,"solid":1}],
["topwasher","เครื่องซักผ้าฝาบน","ซักผ้า",57,57,99,"#eef0ee",{"floor":1,"solid":1}],
["aircon","แอร์ติดผนัง","เครื่องใช้ไฟฟ้า",86,21,30,"#f3f4f2",{"wall":1,"high":1,"cool":1}],
["airtower","แอร์ตั้งพื้น","เครื่องใช้ไฟฟ้า",50,33,178,"#f3f4f2",{"floor":1,"solid":1,"cool":1}],
["fridge_mini","ตู้เย็นมินิบาร์ 1.7 คิว","ตู้เย็น",45,47,50,"#f3f4f2",{"floor":1,"solid":1,"cool":1}],
["fridge_one_s","ตู้เย็น 1 ประตู เล็ก 3 คิว","ตู้เย็น",48,52,86,"#f3f4f2",{"floor":1,"solid":1,"cool":1}],
["fridge_one","ตู้เย็น 1 ประตู 5.5 คิว","ตู้เย็น",55,58,125,"#a9433a",{"floor":1,"solid":1,"cool":1}],
["fridge_two_s","ตู้เย็น 2 ประตู เล็ก 7 คิว","ตู้เย็น",55,59,145,"#dde1e3",{"floor":1,"solid":1,"cool":1}],
["fridge_two","ตู้เย็น 2 ประตู กลาง 12 คิว","ตู้เย็น",60,67,168,"#c9cfd2",{"floor":1,"solid":1,"cool":1}],
["fridge_two_l","ตู้เย็น 2 ประตู ใหญ่ 16 คิว","ตู้เย็น",70,72,178,"#4a4e51",{"floor":1,"solid":1,"cool":1}],
["fridge_low","ตู้เย็นช่องแช่แข็งล่าง 12 คิว","ตู้เย็น",60,66,186,"#efe7da",{"floor":1,"solid":1,"cool":1}],
["fridge_side","ตู้เย็นไซด์บายไซด์ 21 คิว","ตู้เย็น",91,72,178,"#c3cacd",{"floor":1,"solid":1,"cool":1}],
["fridge_four","ตู้เย็น 4 ประตู 21 คิว","ตู้เย็น",91,74,179,"#3a3d40",{"floor":1,"solid":1,"cool":1}],
["fridge_glass","ตู้แช่เครื่องดื่ม 1 ประตูกระจก","ตู้เย็น",60,60,185,"#f3f4f2",{"floor":1,"solid":1,"cool":1}],
["freezer_chest","ตู้แช่แข็งฝาบน 7 คิว","ตู้เย็น",94,56,85,"#f3f4f2",{"floor":1,"solid":1,"cool":1}],
["wateringcan","บัวรดน้ำ","ต้นไม้",15,35,19,"#5f8f86",{"cool":1}],
["stair_wood","บันไดไม้ตรง","บันได",90,390,270,"#a9774a",{"floor":1,"solid":1,"stairs":1}],
["stair_float","บันไดโปร่งแกนเหล็ก","บันได",95,390,270,"#a9774a",{"floor":1,"solid":1,"stairs":1}],
["stair_wall","บันไดลอยติดผนัง","บันได",90,390,270,"#c08a55",{"floor":1,"solid":1,"stairs":1}],
["stair_steel","บันไดเหล็กลอฟต์","บันได",90,390,270,"#a9774a",{"floor":1,"solid":1,"stairs":1}],
["stair_l","บันไดตัว L","บันได",270,270,270,"#a9774a",{"floor":1,"solid":1,"stairs":1}],
["stair_u","บันไดตัว U","บันได",190,280,270,"#9a6a42",{"floor":1,"solid":1,"stairs":1}],
["stair_spiral","บันไดเวียน","บันได",170,170,270,"#a9774a",{"floor":1,"solid":1,"stairs":1}]
]
// Stairs as they are built in Thai housing projects: [name, kind of house, plan, flight width m, going m, colour of the steps, the rest].
// sizes for a storey of 2.70 m; the drawing itself is in stairs.js. first: steps of the first flight of an L
;(()=>{
const oak='#b98b5e',teak='#8f5a34',red='#7a4030',walnut='#5f4331',light='#cda97c',beige='#e3d8c6',grey='#b9b6af',char='#55534f',black='#33312f',marble='#ece8e1',gold='#c9a15c',terrazzo='#c3beb3',cement='#a7a49e',inox='#c6cacc',iron='#2b2a29',white='#f4f1ea',cream='#eadfcb'
const slab=(tex,o)=>({body:'slab',tex,...o}),tile=o=>slab('ceramic',o),stone=o=>slab('stone',o),raw=o=>slab('plain',o),wood=o=>slab('wood',{face:white,...o})
const list=[
 // ทาวน์เฮาส์ : แคบ ชัน ปูนหรือโครงเหล็ก
 ['ปูนขัดมัน ราวเหล็ก',0,'',.85,.25,cement,raw({rail:'bars',cap:teak,face:'#b5b2ab',paint:'#dedad2'})],
 ['กระเบื้องครีม จมูกดำ ราวเหล็ก',0,'',.85,.25,beige,tile({rail:'bars',nose:'#2f2d2b',face:beige,cap:teak})],
 ['หินขัด ราวไม้ลูกกรง',0,'',.88,.255,terrazzo,stone({rail:'baluster',bc:teak,cap:teak,face:terrazzo,paint:cream})],
 ['ไม้แดงบนโครงเหล็ก',0,'',.80,.245,red,{carry:'side',steel:1,rail:'bars',cap:red,rc:'#5a2f26'}],
 ['ตรงระหว่างผนัง ราวจับ',0,'',.85,.25,beige,tile({rail:'wall',second:1,cap:teak,face:beige,nose:'#5b4a3c'})],
 ['พับกลับ กระเบื้อง ราวสเตนเลส',0,'u',.80,.245,beige,tile({rail:'steel',rc:inox,face:beige,gap:.08})],
 ['พับกลับ ขั้นพัด ปูน',0,'uw',.82,.25,cement,raw({rail:'bars',cap:teak,face:'#b5b2ab',gap:.08})],
 ['3 ขั้นแรกแล้วเลี้ยว',0,'l',.85,.25,beige,tile({first:3,rail:'bars',cap:teak,face:beige,nose:'#3a3532'})],
 ['ก่อทึบถึงพื้น',0,'',.85,.25,beige,tile({body:'solid',rail:'half',cap:teak,face:beige})],
 ['มุมห้อง ขั้นพัด',0,'lw',.82,.25,terrazzo,stone({rail:'bars',cap:teak,face:terrazzo})],
 // ทาวน์โฮม
 ['ลามิเนตโอ๊ค ลูกตั้งขาว',1,'',.90,.255,oak,wood({rail:'bars',cap:oak})],
 ['ลามิเนตโอ๊ค ราวกระจก',1,'',.90,.255,oak,wood({rail:'glass',cap:oak})],
 ['3 ขั้นแรกแล้วเลี้ยว โอ๊ค',1,'l',.90,.25,oak,wood({first:3,rail:'bars',cap:oak})],
 ['ขึ้นยาวแล้วเลี้ยว 3 ขั้นบน',1,'l',.90,.25,light,wood({first:11,rail:'bars',cap:light})],
 ['พับกลับ โอ๊ค ราวดำ',1,'u',.88,.25,oak,wood({rail:'bars',cap:oak,gap:.08})],
 ['พับกลับ ขั้นพัด โอ๊ค',1,'uw',.88,.25,light,wood({rail:'bars',cap:light,gap:.08})],
 ['พับกลับ มีผนังกลาง',1,'u',.85,.25,oak,wood({rail:'none',gap:.36})],
 ['ระแนงไม้สูงถึงฝ้า',1,'',.90,.255,oak,wood({rail:'slat',cap:oak})],
 ['กระเบื้องเทา ราวเหล็กดำ',1,'',.90,.255,grey,tile({rail:'wire',cap:walnut,face:grey})],
 ['SPC ลายวอลนัท',1,'',.90,.255,walnut,wood({rail:'bars',cap:walnut,face:'#e9e4da'})],
 ['มุมห้อง ขั้นพัด โอ๊ค',1,'lw',.88,.25,oak,wood({rail:'bars',cap:oak})],
 ['ราวกันตกปูนทึบ',1,'',.92,.255,light,wood({rail:'half',cap:light})],
 // บ้านแฝด
 ['ไม้ยางพารา ลูกกรงขาว',2,'',.95,.26,light,wood({rail:'baluster',cap:light})],
 ['ตัว L ลูกกรงไม้ขาว',2,'l',.95,.26,oak,wood({first:5,rail:'baluster',cap:oak})],
 ['ตัว L ราวกระจก',2,'l',.95,.26,oak,wood({first:7,rail:'glass',cap:oak})],
 ['พับกลับ ชานพักกว้าง',2,'u',.95,.26,teak,wood({rail:'bars',cap:teak,gap:.12})],
 ['พับกลับ แกรนิตเทา',2,'u',.95,.26,char,stone({rail:'steel',rc:inox,face:'#d8d3ca',gap:.12})],
 ['หินขัดเทา ราวสเตนเลส',2,'',.95,.26,terrazzo,stone({rail:'steel',rc:inox,face:terrazzo})],
 ['ตัว L ขั้นพัด ไม้สัก',2,'lw',.92,.26,teak,wood({rail:'baluster',cap:teak})],
 ['ปูนทึบถึงพื้น ลามิเนต',2,'l',.95,.26,oak,wood({first:4,body:'solid',rail:'bars',cap:oak})],
 // บ้านเดี่ยว
 ['ไม้สัก ลูกกรงกลึง',3,'l',1.05,.27,teak,wood({first:6,rail:'baluster',bc:teak,cap:teak,face:teak})],
 ['ไม้สักตรง ลูกกรงขาว',3,'',1.05,.27,teak,wood({rail:'baluster',cap:teak})],
 ['แกรนิตดำ ราวเหล็กดัด',3,'l',1.05,.27,black,stone({first:6,rail:'iron',cap:walnut,face:'#ddd7cc'})],
 ['หินอ่อน ราวกระจก',3,'l',1.10,.27,marble,stone({first:7,rail:'glass',cap:walnut,face:marble})],
 ['พับกลับ โถงกว้าง',3,'u',1.10,.27,oak,wood({rail:'glass',cap:oak,gap:.30})],
 ['พับกลับ เหล็กดัด',3,'u',1.05,.27,teak,wood({rail:'iron',cap:teak,gap:.20})],
 ['ตรง ราวเหล็กดัดห่วง',3,'',1.10,.27,walnut,wood({rail:'iron',cap:walnut})],
 ['ระแนงไม้ชานพัก',3,'l',1.05,.27,oak,wood({first:5,rail:'slat',cap:oak})],
 ['กระเบื้องลายไม้ ราวดำ',3,'l',1.00,.27,light,tile({first:4,rail:'wire',face:light,cap:light})],
 ['พับกลับ แกรนิตโต้ครีม',3,'u',1.05,.27,beige,tile({rail:'steel',rc:inox,face:beige,gap:.16})],
 // คฤหาสน์
 ['โค้งหินอ่อน ราวเหล็กดัดทอง',4,'arc',1.40,.29,marble,stone({grand:1,both:1,rail:'iron',gild:gold,cap:walnut,face:marble})],
 ['โค้งไม้สัก ลูกกรงขาว',4,'arc',1.25,.29,teak,wood({both:1,rail:'baluster',cap:teak})],
 ['โค้งครึ่งวง ราวกระจก',4,'arc180',1.10,.28,marble,stone({both:1,rail:'glass',cap:gold,face:marble})],
 ['โถงแยกสองทาง หินอ่อน',4,'t',1.45,.27,marble,stone({rail:'iron',gild:gold,cap:walnut,face:marble})],
 ['โถงแยกสองทาง ไม้สัก',4,'t',1.45,.27,teak,wood({rail:'baluster',cap:teak})],
 ['ทรงกว้าง หินอ่อน ราวทอง',4,'',1.60,.29,marble,stone({both:1,rail:'gold',rc:gold,face:marble})],
 ['ชานพักใหญ่ แกรนิตดำ ราวทอง',4,'l',1.40,.28,black,stone({first:7,both:1,rail:'gold',rc:gold,face:'#e8e2d6'})],
 ['พับกลับโถงสูง หินอ่อน',4,'u',1.30,.28,marble,stone({rail:'iron',gild:gold,cap:walnut,face:marble,gap:.28})],
 // ลอฟต์โมเดิร์น
 ['ปูนเปลือย ราวกระจก',5,'',1.00,.27,cement,raw({rail:'glass',cap:'#3a3835',face:cement,paint:'#b9b6b0'})],
 ['ปูนเปลือยพับกลับ',5,'u',.95,.26,cement,raw({rail:'wire',cap:'#3a3835',face:cement,paint:'#b9b6b0',gap:.12})],
 ['แกนเหล็กตัว L',5,'l',.95,.265,oak,{first:5,carry:'side',steel:1,rail:'wire',tread:.05}],
 ['บันไดเวียนไม้ ราวขาว',5,'spiral',.80,0,light,{rail:'bars',rc:'#eceae5',cap:light,tread:.05}],
 ['บันไดเวียนเหล็กดำ',5,'spiral',.72,0,'#3d3d3e',{rail:'bars',rc:iron,tex:'metal',tread:.02}]]
list.forEach(([kind,type,plan,fw,g,color,o],i)=>{
 let cm=x=>Math.round(x*20)*5,n=15,w,d;if(o.first!=null){w=fw+(n-1-o.first)*g;d=fw+o.first*g}else if(plan==='lw'){w=fw+7*g;d=fw+5*g}else if(plan==='u'){w=2*fw+(o.gap||.12);d=Math.min(1.1,fw)+7*g}else if(plan==='uw'){w=2*fw+(o.gap||.12);d=fw+5*g}
 else if(plan==='arc'){let R=n*g/1.5708+fw/2+(o.grand?.34:0);w=d=R}else if(plan==='arc180'){let R=n*g/3.1416+fw/2;w=2*R;d=R}else if(plan==='t'){w=5;d=1.3+7*g}else if(plan==='spiral')w=d=fw*2;else{w=fw;d=n*g}
 let {first,...k}=o;propRows.push(['stair_h'+(i+1),kind,'บันได',Math.min(500,cm(w)),Math.min(500,cm(d)),270,color,{floor:1,solid:1,stairs:{type,...(plan?{plan:plan==='arc180'?'arc':plan}:{}),...(plan==='arc180'?{arc:180}:{}),fw,...k}}])
})
})()
// drawn in kits.js. New ones go at the end
propRows.push(
 ["wc_two","ชักโครกสองชิ้น","สุขภัณฑ์",38,68,78,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["wc_one","ชักโครกชิ้นเดียว","สุขภัณฑ์",40,71,70,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["wc_smart","ชักโครกอัตโนมัติ","สุขภัณฑ์",40,68,48,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["wc_wall","ชักโครกแขวนผนัง","สุขภัณฑ์",36,54,40,"#f4f2ec",{"wall":1,"kit":1,"hang":0}],
 ["squat","ส้วมนั่งยอง","สุขภัณฑ์",46,58,24,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["bidet","โถบิเดต์","สุขภัณฑ์",36,56,40,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["urinal","โถปัสสาวะชาย","สุขภัณฑ์",34,32,62,"#f4f2ec",{"wall":1,"kit":1,"hang":0.42}],
 ["basin_ped","อ่างล้างหน้าขาตั้ง","สุขภัณฑ์",56,46,84,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["basin_wall","อ่างล้างหน้าแขวน","สุขภัณฑ์",50,42,18,"#f4f2ec",{"wall":1,"kit":1,"hang":0.68}],
 ["basin_top","อ่างกลมวางเคาน์เตอร์","สุขภัณฑ์",42,42,14,"#f4f2ec",{"kit":1}],
 ["basin_square","อ่างเหลี่ยมวางเคาน์เตอร์","สุขภัณฑ์",50,38,13,"#f4f2ec",{"kit":1}],
 ["tub_free","อ่างอาบน้ำลอยตัว","สุขภัณฑ์",170,78,58,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["tub_box","อ่างอาบน้ำเข้ามุม","สุขภัณฑ์",160,75,56,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["tub_whirl","อ่างจากุซซี่","สุขภัณฑ์",150,150,62,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["shower_set","ฝักบัวเรนชาวเวอร์","สุขภัณฑ์",30,46,120,"#c9ced1",{"wall":1,"kit":1,"hang":0.95}],
 ["shower_box","ตู้อาบน้ำกระจก","สุขภัณฑ์",90,90,205,"#f4f2ec",{"floor":1,"solid":1,"kit":1}],
 ["shower_glass","ฉากกั้นอาบน้ำ","สุขภัณฑ์",100,4,200,"#cfe0e2",{"floor":1,"solid":1,"kit":1}],
 ["spray","สายฉีดชำระ","สุขภัณฑ์",10,8,40,"#c9ced1",{"wall":1,"kit":1,"hang":0.42}],
 ["paper","ที่ใส่กระดาษชำระ","สุขภัณฑ์",16,12,13,"#c9ced1",{"wall":1,"kit":1,"hang":0.66}],
 ["towel_bar","ราวแขวนผ้าเช็ดตัว","สุขภัณฑ์",60,9,52,"#8fa3b5",{"wall":1,"kit":1,"hang":0.85}],
 ["towel_rack","ชั้นวางผ้าเช็ดตัว","สุขภัณฑ์",60,24,24,"#8fa3b5",{"wall":1,"kit":1,"hang":1.5}],
 ["mirror_cab","ตู้กระจกเงา","สุขภัณฑ์",60,14,70,"#b98b63",{"wall":1,"kit":1,"hang":1.2,"lamp":[1,0.5]}],
 ["mirror_led","กระจกมีไฟ","สุขภัณฑ์",60,5,80,"#e4eaec",{"wall":1,"kit":1,"hang":1.15,"lamp":[0.5,0.6]}],
 ["heater","เครื่องทำน้ำอุ่น","สุขภัณฑ์",22,10,36,"#f4f2ec",{"wall":1,"kit":1,"hang":1.45}],
 ["drain","ตะแกรงระบายน้ำ","สุขภัณฑ์",12,12,1,"#c9ced1",{"floor":1,"kit":1}],
 ["bin","ถังขยะเหยียบ","สุขภัณฑ์",22,22,30,"#c9ced1",{"floor":1,"kit":1}],
 ["soap","ขวดปั๊มสบู่","สุขภัณฑ์",7,7,18,"#8fa3b5",{"kit":1}],
 ["brush","แปรงขัดห้องน้ำ","สุขภัณฑ์",10,10,38,"#f4f2ec",{"floor":1,"kit":1}],
 ["lamp_dome","โคมแขวนทรงโดม","โคมไฟ",40,40,95,"#26272a",{"kit":1,"ceil":1,"lamp":[0.1,1.1]}],
 ["lamp_globe","โคมแขวนลูกแก้ว","โคมไฟ",28,28,90,"#b8925a",{"kit":1,"ceil":1,"lamp":[0.1,1]}],
 ["lamp_bulb","หลอดไฟแขวนเปลือย","โคมไฟ",9,9,80,"#b8925a",{"kit":1,"ceil":1,"lamp":[0.1,0.8]}],
 ["lamp_cane","โคมแขวนหวายสาน","โคมไฟ",50,50,95,"#c9a878",{"kit":1,"ceil":1,"lamp":[0.1,1]}],
 ["lamp_line","โคมแขวนเส้นยาว","โคมไฟ",120,10,85,"#26272a",{"kit":1,"ceil":1,"lamp":[0.02,1.2]}],
 ["lamp_ring","โคมแขวนวงแหวน 3 ชั้น","โคมไฟ",70,70,95,"#b8925a",{"kit":1,"ceil":1,"lamp":[0.1,1.3]}],
 ["lamp_arms","โคมช่อ 6 กิ่ง","โคมไฟ",72,72,80,"#b8925a",{"kit":1,"ceil":1,"lamp":[0.3,1.3]}],
 ["lamp_flush","โคมเพดานกลม","โคมไฟ",40,40,10,"#f3f4f2",{"kit":1,"ceil":1,"lamp":[0.1,1.1]}],
 ["lamp_down","ดาวน์ไลต์","โคมไฟ",11,11,4,"#f3f4f2",{"kit":1,"ceil":1,"lamp":[0.1,0.8]}],
 ["lamp_tube","หลอดไฟยาว LED","โคมไฟ",122,6,7,"#f3f4f2",{"kit":1,"ceil":1,"lamp":[0.1,1.2]}],
 ["lamp_track","รางสปอตไลต์","โคมไฟ",110,9,20,"#26272a",{"kit":1,"ceil":1,"lamp":[0.1,1]}],
 ["lamp_fan","พัดลมเพดานมีไฟ","โคมไฟ",120,120,42,"#26272a",{"kit":1,"ceil":1,"lamp":[0.1,1]}],
 ["lamp_wall","ไฟกิ่งโป๊ะผ้า","โคมไฟ",18,20,28,"#b8925a",{"wall":1,"kit":1,"hang":1.55,"lamp":[0.7,0.8]}],
 ["lamp_ball","ไฟกิ่งลูกแก้ว","โคมไฟ",16,20,28,"#26272a",{"wall":1,"kit":1,"hang":1.55,"lamp":[0.7,0.8]}],
 ["lamp_arc","โคมตั้งพื้นทรงโค้ง","โคมไฟ",130,40,200,"#26272a",{"floor":1,"kit":1,"lamp":[0.85,1.2]}],
 ["lamp_tripod","โคมสามขา","โคมไฟ",52,52,150,"#e9e1d3",{"floor":1,"kit":1,"lamp":[0.86,1.2]}],
 ["lamp_desk","โคมอ่านหนังสือ","โคมไฟ",18,44,48,"#a9552f",{"kit":1,"lamp":[0.7,0.7]}],
 ["lamp_lantern","ตะเกียงเทียน","โคมไฟ",17,17,34,"#26272a",{"kit":1,"lamp":[0.5,0.4]}],
 ["bulb_led","หลอดไฟ LED","โคมไฟ",6,6,12,"#f3f4f2",{"kit":1,"lamp":[0.7,0.45]}],
 ["bulb_edison","หลอดไฟวินเทจ","โคมไฟ",7,7,15,"#b8925a",{"kit":1,"lamp":[0.6,0.4]}],
 ["gym_tread","ลู่วิ่งไฟฟ้า","ออกกำลังกาย",80,175,140,"#3a3d40",{"floor":1,"solid":1,"kit":1}],
 ["gym_spin","จักรยานสปินไบค์","ออกกำลังกาย",54,118,122,"#a9433a",{"floor":1,"solid":1,"kit":1}],
 ["gym_elliptic","เครื่องเดินวงรี","ออกกำลังกาย",62,150,160,"#3a3d40",{"floor":1,"solid":1,"kit":1}],
 ["gym_row","เครื่องกรรเชียง","ออกกำลังกาย",60,215,95,"#3a3d40",{"floor":1,"solid":1,"kit":1}],
 ["gym_multi","ชุดโฮมยิม","ออกกำลังกาย",130,170,208,"#3a3d40",{"floor":1,"solid":1,"kit":1}],
 ["gym_rack","แร็คสควอต","ออกกำลังกาย",140,130,215,"#26272a",{"floor":1,"solid":1,"kit":1}],
 ["gym_press","ม้านั่งดันอก + บาร์เบล","ออกกำลังกาย",150,135,112,"#26272a",{"floor":1,"solid":1,"kit":1}],
 ["gym_bench","ม้านั่งยกน้ำหนัก","ออกกำลังกาย",46,118,45,"#26272a",{"floor":1,"solid":1,"kit":1}],
 ["gym_tower","บาร์โหนตัว","ออกกำลังกาย",102,110,215,"#26272a",{"floor":1,"solid":1,"kit":1}],
 ["gym_dumbrack","ชั้นวางดัมบ์เบล","ออกกำลังกาย",110,52,82,"#3a3d40",{"floor":1,"solid":1,"kit":1}],
 ["gym_bag","กระสอบทราย","ออกกำลังกาย",52,52,178,"#a9433a",{"floor":1,"solid":1,"kit":1}],
 ["gym_barbell","บาร์เบล","ออกกำลังกาย",180,45,45,"#a9433a",{"floor":1,"solid":1,"kit":1}],
 ["gym_dumb","ดัมบ์เบลคู่","ออกกำลังกาย",28,32,13,"#4a4e51",{"floor":1,"kit":1}],
 ["gym_kettle","เคตเทิลเบล","ออกกำลังกาย",20,20,27,"#26272a",{"floor":1,"kit":1}],
 ["gym_mat","เสื่อโยคะ","ออกกำลังกาย",61,173,1,"#7b8a86",{"floor":1,"kit":1}],
 ["gym_matroll","เสื่อโยคะม้วน","ออกกำลังกาย",61,13,13,"#a9552f",{"floor":1,"kit":1}],
 ["gym_ball","ลูกบอลโยคะ","ออกกำลังกาย",65,65,62,"#8fa3b5",{"floor":1,"kit":1}],
 ["gym_medball","เมดิซินบอล","ออกกำลังกาย",28,28,28,"#a9552f",{"floor":1,"kit":1}],
 ["gym_roller","โฟมโรลเลอร์","ออกกำลังกาย",45,15,15,"#6f7560",{"floor":1,"kit":1}],
 ["gym_step","สเต็ปแอโรบิก","ออกกำลังกาย",70,30,15,"#3a4c5a",{"floor":1,"kit":1}],
 // laundry (laundry.js): baskets that are carried to the washer, and racks that hold real clothes
 ["bin_plastic","ตะกร้าผ้าพลาสติก","ซักผ้า",58,40,28,"#f1efe9",{"floor":1,"kit":1}],
 ["bin_rope","ตะกร้าผ้าเชือกถัก","ซักผ้า",44,44,34,"#d9c6a3",{"floor":1,"kit":1}],
 ["bin_wire","ตะกร้าผ้าลวดหูไม้","ซักผ้า",46,34,32,"#2b2c2e",{"floor":1,"kit":1}],
 ["bin_canvas","ตะกร้าผ้าแคนวาสทรงสูง","ซักผ้า",40,34,50,"#e6dccb",{"floor":1,"kit":1}],
 ["bin_wicker","ตะกร้าหวายทรงสูง","ซักผ้า",44,34,52,"#b98a55",{"floor":1,"kit":1}],
 ["bin_fold","ตะกร้าผ้าพับแบน","ซักผ้า",56,38,26,"#8fa3a0",{"floor":1,"kit":1}],
 ["dry_x","ราวตากผ้าพับขาไขว้","ซักผ้า",110,56,98,"#f1f1ee",{"floor":1,"solid":1,"kit":1}],
 ["dry_wing","ราวตากผ้าปีกผีเสื้อ","ซักผ้า",164,56,108,"#f1f1ee",{"floor":1,"solid":1,"kit":1}],
 ["dry_rail","ราวแขวนผ้ามีล้อ","ซักผ้า",104,44,158,"#2b2c2e",{"floor":1,"solid":1,"kit":1}],
 ["dry_double","ราวตากผ้าคู่ 2 ระดับ","ซักผ้า",122,56,154,"#c9ced1",{"floor":1,"solid":1,"kit":1}],
 ["dry_tower","ราวตากผ้า 3 ชั้น","ซักผ้า",76,62,152,"#f1f1ee",{"floor":1,"solid":1,"kit":1}],
 ["dry_wood","ราวตากผ้าไม้ทรง A","ซักผ้า",92,58,126,"#b98a55",{"floor":1,"solid":1,"kit":1}],
 ["dry_line","ราวเชือกสองเสา","ซักผ้า",190,54,168,"#c9ced1",{"floor":1,"solid":1,"kit":1}],
 ["dry_spin","ราวตากผ้าร่มหมุน","ซักผ้า",150,150,176,"#c9ced1",{"floor":1,"solid":1,"kit":1}],
 ["dry_wall","ราวตากผ้าติดผนัง","ซักผ้า",90,46,24,"#c9ced1",{"wall":1,"kit":1,"hang":1.52}])
propRows.forEach(([key,kind,group,w,d,h,color,extra],i)=>products[1000+i]={name:key,kind,room:-1,w,d,h,price:0,type:extra.wall?'wall':'prop',color,id:1000+i,mat:0,finish:0,surface:0,qty:1,prop:key,group,...extra})
const isProp=v=>!!products[v.id].prop,isLoose=v=>isProp(v)&&!isDecor(v),goods=products.filter(p=>!p.prop),props=products.filter(p=>p.prop),propGroups=[...new Set(props.map(p=>p.group))]
const screens={computer:[.598,.334,0,.2975,-.1128,0],laptop:[.31,.195,0,.115,-.1385,-.30],tv:[1.22,.676,0,.402,.0141,0]}
function propUnit(v){
 let base=products[v.id],group=new T.Group(),now=new Date()
 if(base.stairs)return stairUnit(v)
 if(base.kit)return kitUnit(v)
 if(base.cool)group.add(coolUnit(v));else for(let {g,col,tex,part} of meshes.Props){
  let [key,hand]=part.split('|');if(key!==base.prop||tex==='screen')continue
  let own=col.toLowerCase()===base.color.toLowerCase(),m=new T.Mesh(g,partMat(own?v.color:col,tex,v.finish))
  m.castShadow=tex!=='glow'&&tex!=='glassjar';m.receiveShadow=!(base.solid&&tex==='ceramic');m.userData.product=v.id;m.userData.tex=tex;m.userData.col=col;if(base.prop==='basket'&&col==='#e8dfd0')m.userData.pile=1
  if(hand){m.position.set(...base.clock);m.rotation.z=-6.28319*(hand==='hour'?(now.getHours()%12+now.getMinutes()/60)/12:now.getMinutes()/60);m.castShadow=false}
  group.add(m)
 }
 if(isWasher(base.prop))realDrum(group,base.prop,v.id)
 let s=screens[base.prop];if(s){let m=new T.Mesh(viewPlane,picture(base.prop==='tv'?5:0,s[0],s[1]));m.scale.set(s[0],s[1],1);m.position.set(s[2],s[3],s[4]);m.rotation.x=s[5];m.userData.product=v.id;m.userData.screen=true;group.add(m)}
 group.scale.set(v.w/base.w,v.h/base.h,v.d/base.d);return group
}
// a blanket takes the shape of whatever it lies on: flat on top, folding over the edges and hanging down
function drapeOver(root,v,under,floorY){
 let w=v.w/100,d=v.d/100,gx=72,gz=60,H=new Float32Array(gx*gz).fill(floorY),inv=root.matrixWorld.clone().invert(),p=new T.Vector3()
 under?.traverse(m=>{
  if(!m.isMesh||!m.visible||m.userData.beam||m.userData.view||m.isSkinnedMesh)return
  let a=m.geometry.attributes.position,idx=m.geometry.index?.array,n=idx?idx.length:a.count,mw=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),V=new Float32Array(a.count*3)
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(mw);V[i*3]=(p.x/w+.5)*(gx-1);V[i*3+1]=p.y;V[i*3+2]=(p.z/d+.5)*(gz-1)}
  for(let t=0;t<n;t+=3){
   let A=(idx?idx[t]:t)*3,B=(idx?idx[t+1]:t+1)*3,C=(idx?idx[t+2]:t+2)*3;if(Math.max(V[A+1],V[B+1],V[C+1])>.3)continue
   let x0=Math.max(0,Math.ceil(Math.min(V[A],V[B],V[C]))),x1=Math.min(gx-1,Math.floor(Math.max(V[A],V[B],V[C]))),z0=Math.max(0,Math.ceil(Math.min(V[A+2],V[B+2],V[C+2]))),z1=Math.min(gz-1,Math.floor(Math.max(V[A+2],V[B+2],V[C+2])))
   if(x0>x1||z0>z1)continue
   let e=(V[B]-V[A])*(V[C+2]-V[A+2])-(V[C]-V[A])*(V[B+2]-V[A+2]);if(Math.abs(e)<1e-9)continue
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){let s=((x-V[A])*(V[C+2]-V[A+2])-(V[C]-V[A])*(z-V[A+2]))/e,q=((V[B]-V[A])*(z-V[A+2])-(x-V[A])*(V[B+2]-V[A+2]))/e;if(s<-.001||q<-.001||s+q>1.001)continue;let y=V[A+1]+s*(V[B+1]-V[A+1])+q*(V[C+1]-V[A+1]);if(y>H[z*gx+x])H[z*gx+x]=y}
  }
 })
 // cloth has some stiffness: widen every top a little, and slope rather than tear at the two ends
 let W1=H;for(let k=0;k<2;k++){let F=W1;W1=F.slice();for(let z=0;z<gz;z++)for(let x=0;x<gx;x++)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){let X=x+a,Z=z+b;if(X>=0&&Z>=0&&X<gx&&Z<gz&&F[Z*gx+X]-.002>W1[z*gx+x])W1[z*gx+x]=F[Z*gx+X]-.002}}
 let dz=d/(gz-1)*4;for(let x=0;x<gx;x++){for(let z=1;z<gz;z++)W1[z*gx+x]=Math.max(W1[z*gx+x],W1[(z-1)*gx+x]-dz);for(let z=gz-2;z>=0;z--)W1[z*gx+x]=Math.max(W1[z*gx+x],W1[(z+1)*gx+x]-dz)}
 let at=(x,z)=>{let a=Math.max(0,Math.min(gx-1.001,(x/w+.5)*(gx-1))),b=Math.max(0,Math.min(gz-1.001,(z/d+.5)*(gz-1))),i=a|0,j=b|0,f=a-i,g=b-j,k=j*gx+i;return (W1[k]*(1-f)+W1[k+1]*f)*(1-g)+(W1[k+gx]*(1-f)+W1[k+gx+1]*f)*g}
 let N=54,M=40,P=new Float32Array((N+1)*(M+1)*3),U=new Float32Array((N+1)*(M+1)*2),I=[],ds=w/N,put=(i,j,x,y,z)=>{let k=j*(N+1)+i;P.set([x,y,z],k*3);U.set([i*ds,j/M*d],k*2)}
 for(let j=0;j<=M;j++){
  let z=(j/M-.5)*d,zz=z+.012*Math.sin(z*3)
  for(let s of [-1,1]){
   let x=0,y=at(0,z)+.017,top=y
   for(let i=0;i<=N/2;i++){
    let hang=Math.max(0,Math.min(1,(top-y-.05)/.18)),fold=hang*(.013+.013*Math.sin(z*21+s)+.007*Math.sin(z*47+2*s))
    put(N/2+s*i,j,s*(x+fold)+.006*Math.sin(z*6),y+(1-hang)*(.004*Math.sin(x*17+z*9)+.003*Math.sin(x*31-z*23)),zz)
    let to=at(s*(x+ds),z)+.017,dy=to-y
    if(dy<-ds*1.2){y=Math.max(to,y-ds*.985);x+=ds*.1}else{dy=Math.max(-ds*.96,Math.min(ds*.96,dy));x+=Math.sqrt(ds*ds-dy*dy);y+=dy}
   }
  }
 }
 for(let r=0;r<2;r++){let Q=P.slice();for(let j=1;j<M;j++)for(let i=0;i<=N;i++)for(let k=0;k<2;k++){let q=(j*(N+1)+i)*3+k;P[q]=Q[q]*.5+(Q[q-(N+1)*3]+Q[q+(N+1)*3])*.25}}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g
}
