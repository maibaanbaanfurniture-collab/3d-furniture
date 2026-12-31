// Refrigerators for the set dressing, from a minibar to a four-door one, a drinks cooler and a chest freezer. Drawn here like the
// air conditioners (aircon.js), in metres: x across, y up from the floor, z towards the room with the middle of the depth at 0.
const fridgeKinds={
 // doors: [left, bottom, right, top] as shares of the front, then the side the handle is on, and the kind of handle
 fridge_mini:{w:.45,d:.47,h:.50,doors:[[0,0,1,1,1,'grip']]},
 fridge_one_s:{w:.48,d:.52,h:.86,doors:[[0,0,1,1,1,'grip']]},
 fridge_one:{w:.55,d:.58,h:1.25,doors:[[0,.20,1,1,1,'bar'],[0,0,1,.20,0,'pull']]},
 fridge_two_s:{w:.55,d:.59,h:1.45,doors:[[0,.70,1,1,1,'grip'],[0,0,1,.70,1,'grip']]},
 fridge_two:{w:.60,d:.67,h:1.68,doors:[[0,.70,1,1,1,'bar'],[0,0,1,.70,1,'bar']],show:[.5,.95]},
 fridge_two_l:{w:.70,d:.72,h:1.78,doors:[[0,.69,1,1,1,'bar'],[0,0,1,.69,1,'bar']],show:[.5,.95]},
 fridge_low:{w:.60,d:.66,h:1.86,doors:[[0,.36,1,1,1,'bar'],[0,0,1,.36,1,'bar']],show:[.5,.95]},
 fridge_side:{w:.91,d:.72,h:1.78,doors:[[0,0,.44,1,1,'bar'],[.44,0,1,1,-1,'bar']],water:[.22,.60]},
 fridge_four:{w:.91,d:.74,h:1.79,doors:[[0,.42,.5,1,1,'bar'],[.5,.42,1,1,-1,'bar'],[0,.21,1,.42,0,'pull'],[0,0,1,.21,0,'pull']],show:[.25,.80]},
 fridge_glass:{w:.60,d:.60,h:1.85,glass:1},
 freezer_chest:{w:.94,d:.56,h:.85,chest:1}
}
// the edges of door i on the front and the middle of its handle
function doorEdges(q,i){let {w:W,h:H}=q,y0=.034,span=H-y0,gap=.0035,[a,b,c,d,side,grip]=q.doors[i],l=-W/2+a*W+(a?gap:0),r=-W/2+c*W-(c<1?gap:0),lo=y0+b*span+(b?gap:0),hi=y0+d*span-(d<1?gap:0),len,x,y
 if(grip==='bar'){let big=hi-lo>.8;len=Math.min(big?.62:.30,(hi-lo)*.72);x=side>0?r-.045:l+.045;y=big?(b>.05?lo+.09+len/2:hi-.10-len/2):b>.5?lo+.05+len/2:hi-.05-len/2;if(big&&b<.02&&d>.98)y=1.0}
 else if(grip==='pull'){y=hi-.045;x=(l+r)/2;len=Math.min(.62,(r-l)*.72)}else{x=side>0?r-.018:l+.018;len=Math.min(.17,(hi-lo)*.3);y=b>.5?lo+.03+len/2:hi-.05-len/2}
 return {l,r,lo,hi,side,grip,x,y,len}}
// people open the largest door; of two alike, the right one
const bigDoor=q=>q.doors.reduce((m,p,i)=>{let s=([a,b,c,d])=>(c-a)*(d-b);return s(p)>=s(q.doors[m])?i:m},0)
function fridgeLeaf(q){
 let {w:W,d:D,h:H}=q,front=D/2-.028,z0=front-.052
 if(q.chest)return {pivot:[0,H-.05,-D/2+.02],axis:'x',far:-1.15,grip:[0,H-.045,D/2+.01]}
 if(q.glass)return {pivot:[-W/2,0,z0+.01],axis:'y',far:-1.8,grip:[W/2-.018,1.02,front+.026]}
 let e=doorEdges(q,bigDoor(q));return {...e,pivot:[e.side>0?e.l:e.r,0,z0],axis:'y',far:e.side>0?-1.8:1.8,grip:[e.x,Math.min(e.y,1.15),front+.024]}
}
// any other door of it: swings like the large one, or runs out like a drawer
function fridgeDoor(q,i){let e=doorEdges(q,i),{d:D}=q,front=D/2-.028,z0=front-.052;return e.side?{...e,pivot:[e.side>0?e.l:e.r,0,z0],axis:'y',far:e.side>0?-1.8:1.8,grip:[e.x,e.y,front+.024]}:{...e,bin:1,pivot:[0,0,0],axis:'z',far:Math.min(.36,D*.52),grip:[e.x,e.y,front+.024]}}
// where the bottle stands that people take: in front on the shelf nearest to the height y
function fridgeBottle(q,y){
 let {w:W,d:D,h:H}=q,back=-D/2,z0=D/2-.080;if(q.glass){let low=.16,step=(H-.16-low)/5,i=Math.max(0,Math.min(4,Math.round((y-low)/step)));return [0,low+step*i+.005,z0-.075,i]}
 let s=fridgeLeaf(q),t=.036,x0=Math.max(s.l+.014,-W/2+t),x1=Math.min(s.r-.014,W/2-t),y0=Math.max(s.lo+.012,.022+t),y1=Math.min(s.hi-.012,H-t),base=y0+.006;if(y1-y0>.7)base+=.18;let n=Math.max(1,Math.round((y1-base)/.29)),gap=(y1-base)/n,i=Math.max(0,Math.min(n-1,Math.round((y-base)/gap)))
 return [(x0+x1)/2,base+gap*i+.005,z0-.062]
}
// what is seen once the door is open: a white case, glass shelves, a light, and food. The lid of a chest shows its boxes
function fridgeInside(q,s,add){
 let {w:W,d:D,h:H}=q,back=-D/2,z0=D/2-.028-.052,white=coolMat('case',{color:'#f4f6f6',roughness:.6}),lit=coolMat('lit',{color:'#ffffff',emissive:'#f3fbff',emissiveIntensity:.8}),glass=partMat('#cfe0e2','glassjar'),foot=.022
 let lathe=(l,x,y,z,m,n=14)=>{let g=new T.LatheGeometry(l.map(p=>new T.Vector2(...p)),n);g.translate(x,y,z);add(crease(g),m)},ball=(r,x,y,z,c)=>{let g=new T.SphereGeometry(r,14,10);g.translate(x,y,z);add(g,partMat(c,'plain'))}
 if(q.chest){
  let e=.05,t=H-.075;add(bars([[-W/2+e/2,(foot+t)/2,0,e,t-foot,D-.02,.006],[W/2-e/2,(foot+t)/2,0,e,t-foot,D-.02,.006],[0,(foot+t)/2,D/2-.02-e/2,W-2*e,t-foot,e,.004],[0,(foot+t)/2,back+e/2,W-2*e,t-foot,e,.004]]),'skin')
  let fy=H-.42;add(bars([[0,fy,0,W-2*e,.01,D-2*e-.02,.001]]),white);add(bars([[-W/2+e+.004,(fy+t)/2,0,.006,t-fy,D-2*e,.001],[W/2-e-.004,(fy+t)/2,0,.006,t-fy,D-2*e,.001],[0,(fy+t)/2,back+e+.004,W-2*e,t-fy,.006,.001],[0,(fy+t)/2,D/2-.024-e,W-2*e,t-fy,.006,.001]]),white)
  let cols=['#e9a23b','#c8402f','#8fb7c9','#f3cdbf','#5f8f55'];for(let k=0;k<5;k++){let l=[];for(let i=0;i<4;i++)for(let j=0;j<2;j++)for(let n=0;n<2;n++)if((i*2+j+n*3)%5===k)l.push([(i-1.5)*.195,fy+.05+n*.095,(j-.5)*.19,.17,.085,.16,.006]);if(l.length)add(bars(l),partMat(cols[k],'plain'))}
  add(bars([[0,H-.066,0,W-.10,.006,D-.12,.001]]),white,true);return
 }
 let t=.036,Y1=H,box=[];for(let x of [-W/2+t/2,W/2-t/2])box.push([x,(foot+H)/2,(back+z0)/2,t,H-foot,z0-back,.004]);box.push([0,H-t/2,(back+z0)/2,W-2*t,t,z0-back,.002],[0,foot+t/2,(back+z0)/2,W-2*t,t,z0-back,.002],[0,(foot+H)/2,back+.012,W-2*t,H-foot-2*t,.024,.001]);add(bars(box),'skin')
 let x0=Math.max(s.l+.014,-W/2+t),x1=Math.min(s.r-.014,W/2-t),y0=Math.max(s.lo+.012,foot+t),y1=Math.min(s.hi-.012,H-t),cx=(x0+x1)/2,cw=x1-x0,cy=(y0+y1)/2,ch=y1-y0,cz=(back+.03+z0)/2,cd=z0-back-.03
 add(bars([[x0+.003,cy,cz,.006,ch,cd,.001],[x1-.003,cy,cz,.006,ch,cd,.001],[cx,y0+.003,cz,cw,.006,cd,.001],[cx,y1-.003,cz,cw,.006,cd,.001],[cx,cy,back+.03,cw,ch,.006,.001]]),white)
 let rim=[];if(s.l>-W/2+.02)rim.push([s.l,cy,cz,.03,ch,cd,.002]);if(s.r<W/2-.02)rim.push([s.r,cy,cz,.03,ch,cd,.002]);if(s.lo>.08)rim.push([0,s.lo,cz,W-2*t,.03,cd,.002]);if(s.hi<H-.03)rim.push([0,s.hi,cz,W-2*t,.03,cd,.002]);if(rim.length)add(bars(rim),white)
 if(s.bin){ // an open box behind the front, with something in it; it comes out with the front
  let w=cw-.03,h=ch*.62,l=cd-.05,y=y0+.012,z=z0-.004-l/2,e=.006;add(bars([[cx,y,z,w,e,l,.001],[cx-w/2,y+h/2,z,e,h,l,.001],[cx+w/2,y+h/2,z,e,h,l,.001],[cx,y+h/2,z-l/2,w,h,e,.001]]),white,true)
  let cols=['#e9a23b','#8fb7c9','#5f8f55','#f3cdbf'];for(let i=0;i<4;i++)add(bars([[cx+(i-1.5)*w*.235,y+.004+h*.36,z+(i%2?.05:-.03),w*.2,h*.7,l*.42,.005]]),partMat(cols[i],'plain'),true);return}
 add(bars([[cx,y1-.014,z0-.10,cw*.6,.010,.03,.002]]),lit)
 // a drawer for greens at the bottom, shelves above it
 let base=y0+.006,big=ch>.7;if(big){add(bars([[cx,base+.085,cz+.01,cw-.03,.15,cd-.05,.006]]),glass);for(let i=0;i<5;i++)ball(.038,cx+(i-2)*cw*.17,base+.055,cz+.05*(i%2?1:-1),['#7ea04a','#c8402f','#e9a23b','#7ea04a','#b5402f'][i]);base+=.18}
 let n=Math.max(1,Math.round((y1-base)/.29)),gap=(y1-base)/n;if(big)add(bars([[cx,base,cz,cw-.012,.007,cd-.03,.001]]),glass);for(let i=1;i<n;i++)add(bars([[cx,base+gap*i,cz,cw-.012,.007,cd-.03,.001]]),glass)
 let bottle=(x,y,z,c,k=1)=>lathe([[0,0],[.027,0],[.028,.12*k],[.012,.16*k],[.012,.19*k],[0,.19*k]],x,y,z,partMat(c,'ceramic')),jar=(x,y,z,c)=>{lathe([[0,0],[.034,0],[.034,.07],[0,.07]],x,y,z,partMat(c,'ceramic'));lathe([[.035,.07],[.035,.086],[0,.086]],x,y,z,partMat('#c9a24a','metal'))}
 for(let i=0;i<n;i++){let y=base+gap*i+.005,k=Math.min(1,(gap-.03)/.2),X=u=>cx+(u-.5)*(cw-.08),Z=cz+cd*.12
  if(i%3===0){add(bars([[X(.12),y+.075*k,Z,.07,.15*k,.07,.004]]),partMat('#f7f3ea','plain'));add(bars([[X(.12),y+.10*k,Z+.0355,.066,.035,.001,.0003]]),partMat('#2f6fb0','plain'));bottle(X(.36),y,Z,'#5f8f55',k);bottle(X(.53),y,Z-.03,'#e9a23b',k);jar(X(.80),y,Z,'#a9433a')}
  if(i%3===1){add(bars([[X(.28),y+.025,Z,Math.min(.2,cw*.4),.05,.15,.006]]),partMat('#e7dac4','plain'));for(let e=0;e<4;e++)ball(.022,X(.28)+(e%2?.035:-.035),y+.058,Z+(e<2?.035:-.035),'#e2b98f');lathe([[0,0],[.075,0],[.08,.012],[0,.012]],X(.75),y,Z,partMat('#f4f6f6','ceramic'),22);lathe([[0,.012],[.06,.012],[.06,.06],[0,.06]],X(.75),y,Z,partMat('#f3cdbf','plain'),22);ball(.012,X(.75),y+.07,Z,'#c8402f')}
  if(i%3===2){jar(X(.16),y,Z,'#7ea04a');jar(X(.36),y,Z-.02,'#e9a23b');bottle(X(.62),y,Z,'#c8402f',k);bottle(X(.84),y,Z,'#7fb7c9',k)}}
 // the back of the door: a white liner with two trays of bottles
 let dz=z0-.003;add(bars([[(s.l+s.r)/2,(s.lo+s.hi)/2,dz,s.r-s.l-.05,s.hi-s.lo-.05,.008,.002]]),white,true);let m=ch>.7?3:1;for(let i=0;i<m;i++){let y=s.lo+.07+i*(s.hi-s.lo-.12)/m;add(bars([[(s.l+s.r)/2,y,dz-.045,s.r-s.l-.07,.012,.085,.002],[(s.l+s.r)/2,y+.035,dz-.086,s.r-s.l-.07,.05,.005,.001]]),white,true)
  for(let j=0;j<3;j++){let g=new T.LatheGeometry([[0,0],[.024,0],[.025,.11],[.011,.145],[.011,.17],[0,.17]].map(p=>new T.Vector2(...p)),12);g.translate((s.l+s.r)/2+(j-1)*(s.r-s.l)*.24,y+.007,dz-.046);add(crease(g),partMat(['#5f8f55','#e8e4da','#a9433a','#e9a23b','#7fb7c9'][(i*2+j)%5],'ceramic'),true)}}
}
function fridgeMaker(q){return (add,skin)=>{
 let {w:W,d:D,h:H}=q,thick=.052,foot=.022,back=-D/2,front=D/2-.028,dark=coolMat('seal',{color:'#33383a',roughness:.8}),steel=partMat('#aeb4b7','metal')
 // a plate standing upright with softened edges, its face at z
 let plate=(x0,y0,x1,y1,z,t,r=.012,soft=.005)=>{let g=new T.ExtrudeGeometry(new T.Shape(rounded([[x0,y0,r],[x1,y0,r],[x1,y1,r],[x0,y1,r]]).map(p=>new T.Vector2(...p))),{depth:t-2*soft,bevelEnabled:true,bevelThickness:soft,bevelSize:soft,bevelOffset:-soft,bevelSegments:3});g.translate(0,0,z-t+soft);return crease(g)}
 let box=(y0,y1,z0,z1,m,r=.012,use)=>{let g=upright(W-.004,z1-z0,r,y0,y1,.004);g.translate(0,0,(z0+z1)/2);add(g,m,use)}
 add(bars([-1,1].flatMap(a=>[-1,1].map(b=>[a*(W/2-.05),foot/2,b*(D/2-.08),.036,foot,.036,.003]))),dark)
 if(q.chest){
  // a deep box with a lid on hinges, a grip and a vent low at the side
  box(foot,H-.075,back,D/2-.02,skin,.03,'shut');add(bars([[0,H-.070,-.01,W-.03,.012,D-.05,.002]]),dark,'shut');box(H-.063,H,back,D/2,skin,.03,'leaf')
  add(bars([[0,H-.052,D/2+.006,.17,.022,.018,.005]]),steel,'leaf');add(bars(Array.from({length:9},(_,i)=>[W/2-.14,.09+i*.014,D/2-.0195,.16,.006,.003,.001])),dark)
  let dot=new T.CircleGeometry(.004,16);dot.translate(-W/2+.09,.13,D/2-.018);add(dot,coolMat('dot',{color:'#38d67c',emissive:'#38d67c',emissiveIntensity:.9}));return
 }
 let face=front,z0=front-thick
 if(q.glass){
  // an open case with lit shelves and bottles, behind a framed glass door
  let e=.035,top=H-.16,low=.16,white=coolMat('case',{color:'#f4f6f6',roughness:.6}),lit=coolMat('lit',{color:'#ffffff',emissive:'#f3fbff',emissiveIntensity:.8})
  add(bars([[-W/2+e/2,(foot+H)/2,(back+z0)/2,e,H-foot,z0-back,.004],[W/2-e/2,(foot+H)/2,(back+z0)/2,e,H-foot,z0-back,.004],[0,(foot+H)/2,back+.015,W-2*e,H-foot,.03,.002],[0,(foot+low)/2,(back+z0)/2,W-2*e,low-foot,z0-back,.002],[0,(top+H)/2,(back+z0)/2,W-2*e,H-top,z0-back,.002]]),skin)
  add(bars([[0,(low+top)/2,back+.034,W-2*e,top-low,.004,.0005],[0,low+.002,(back+z0)/2,W-2*e,.004,z0-back-.02,.0005]]),white);add(bars([-1,1].map(s=>[s*(W/2-e-.008),(low+top)/2,z0-.02,.012,top-low-.03,.014,.003])),lit)
  let n=5,step=(top-low)/n,tints=['#c8402f','#e9a23b','#3f8f55','#2f6fb0','#e8e4da'];for(let i=1;i<n;i++)add(bars([[0,low+step*i,(back+z0)/2+.005,W-2*e-.01,.008,z0-back-.07,.001]]),steel)
  for(let k=0;k<5;k++){let l=[];for(let i=0;i<n;i++)for(let j=0;j<7;j++){if((i*3+j)%5!==k)continue;for(let b of [0,1,2]){if(j===3&&!b)continue;let tall=(i%2?.20:.13),r=.027,g=new T.LatheGeometry([[0,0],[r,0],[r,tall*.62],[r*.8,tall*.72],[i%2?.011:r*.8,tall*(i%2?.86:.94)],[i%2?.011:r*.7,tall],[0,tall]].map(p=>new T.Vector2(...p)),14);g.translate((j-3)*.068,low+step*i+.005,z0-.075-b*.075);l.push(g)}}for(let g of l)add(crease(g),partMat(tints[k],'ceramic'))}
  add(plate(-W/2,H-.145,W/2,H,face,thick-.004),skin);add(plate(-W/2,foot+.02,W/2,.135,face,thick-.004),skin);add(bars(Array.from({length:4},(_,i)=>[0,.07+i*.014,face+.0005,W-.12,.006,.003,.001])),dark)
  let a=.145,b=H-.153,f=.032;add(bars([[-W/2+f/2,(a+b)/2,face-.02,f,b-a,.036,.004],[W/2-f/2,(a+b)/2,face-.02,f,b-a,.036,.004],[0,a+f/2,face-.02,W-2*f,f,.036,.004],[0,b-f/2,face-.02,W-2*f,f,.036,.004]]),dark,'leaf')
  let glass=new T.PlaneGeometry(W-2*f,b-a-2*f);glass.translate(0,(a+b)/2,face-.014);add(glass,pane(),'leaf');add(bars([[W/2-.018,1.02,face+.022,.016,.42,.014,.005],[W/2-.018,.85,face+.008,.014,.018,.022,.002],[W/2-.018,1.19,face+.008,.014,.018,.022,.002]]),steel,'leaf')
  let show=new T.PlaneGeometry(.07,.035);show.translate(W/2-.09,H-.07,face+.0006);add(show,coolFigures(true));return
 }
 box(foot,H,back,z0-.006,skin,.012,'shut');add(bars([[0,(foot+.02+H-.012)/2,z0-.003,W-.03,H-foot-.032,.010,.001]]),dark,'shut')
 let y0=foot+.012,span=H-y0,main=bigDoor(q),tag=i=>i===main?'leaf':i<0?undefined:'leaf'+i,of=(x,y)=>tag(q.doors.findIndex((_,i)=>{let e=doorEdges(q,i);return x>=e.l&&x<=e.r&&y>=e.lo&&y<=e.hi}))
 q.doors.forEach((_,i)=>{
  let {l,r,lo,hi,side,grip,x,y,len}=doorEdges(q,i),use=tag(i);add(plate(l,lo,r,hi,face,thick),skin,use)
  if(grip==='bar')add(bars([[x,y,face+.024,.016,len,.012,.005],[x,y-len/2+.03,face+.009,.014,.02,.022,.002],[x,y+len/2-.03,face+.009,.014,.02,.022,.002]]),steel,use)
  else if(grip==='pull')add(bars([[x,y,face+.024,len,.016,.012,.005],...[-1,1].map(s=>[x+s*(len/2-.03),y,face+.009,.02,.014,.022,.002])]),steel,use)
  else{add(bars([[x,y,face+.001,.016,len,.005,.002]]),dark,use);add(bars([[x-side*.012,y,face+.004,.008,len+.01,.010,.003]]),steel,use)}
 })
 // hinge caps, the vent at the bottom, a badge
 add(bars([-1,1].map(s=>[s*(W/2-.05),H+.002,face-.045,.06,.008,.05,.002])),dark);add(bars([[0,foot+.004,z0-.01,W-.05,.016,.012,.002]]),dark)
 if(q.show){let g=new T.PlaneGeometry(.066,.033);g.translate(-W/2+q.show[0]*W,y0+q.show[1]*span,face+.0008);add(g,coolFigures(true),of(-W/2+q.show[0]*W,y0+q.show[1]*span))}
 if(q.water){let x=-W/2+q.water[0]*W,y=y0+q.water[1]*span,use=of(x,y);add(plate(x-.095,y-.17,x+.095,y+.17,face+.003,.01,.014,.002),coolMat('tap',{color:'#23282a',roughness:.35}),use);add(plate(x-.075,y-.15,x+.075,y+.05,face+.0042,.004,.012,.001),coolMat('well',{color:'#0f1213',roughness:.7}),use);add(bars([[x,y+.035,face+.012,.05,.026,.022,.004],[x,y-.143,face+.012,.13,.008,.026,.002]]),steel,use);let g=new T.PlaneGeometry(.07,.035);g.translate(x,y+.11,face+.0036);add(g,coolFigures(true),use)}
}}
for(let k in fridgeKinds)coolMakers[k]=fridgeMaker(fridgeKinds[k])
