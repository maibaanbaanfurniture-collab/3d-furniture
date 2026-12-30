// Floor patterns. A room stores the position in this list, so new ones go at the end and nothing is ever reordered.
// [name, group, colour it looks best in, width in metres shown on its button, smallest sharp scale in pixels per metre, place in the menu]
const floorGroups=['ไม้','กระเบื้อง','หิน ปูน','พรม อื่นๆ','หญ้า']
const floorKinds=[
 ['ไม้แผ่นยาว',0,'#b6875e',2.6],['ไม้ก้างปลา',0,'#b6875e',2.6],['คละโทน',1,'#cfc6b8',2.6],['หินขัด',2,'#d8d0c4',2.6],
 ['ไม้เชฟรอน',0,'#c39a6b',1.9,60],['ปาร์เกต์สาน',0,'#a9744a',1.5,80],['ไม้แผ่นกว้าง',0,'#c9a67c',2.4,30],['ไม้หน้าแคบ',0,'#a06a43',1.3,110],['แวร์ซาย',0,'#b08458',2.0,70],['ไม้เก่าคละสี',0,'#97765a',1.9,50],
 ['หมากรุก',1,'#e6e0d4',2.2,20],['หกเหลี่ยม',1,'#cfc8bd',1.3,40],['ปูสลับ',1,'#c9c1b4',1.9,25],['โมเสก',1,'#9fb6b8',.62,120],['แปดเหลี่ยม',1,'#ebe6dc',1.15,45],['ลายโบราณ',1,'#c7ccc3',.95,60],['เกล็ดปลา',1,'#8fb0ad',.9,70],['ปูทแยง',1,'#d8cfc2',2.2,20],
 ['หินอ่อน',2,'#ebe7e0',2.0,20],['ปูนขัดมัน',2,'#aaa7a1',2.4,12],['หินกาบ',2,'#99948a',2.0,25],['หินชนวน',2,'#5d6062',2.0,25],
 ['พรมขนสั้น',3,'#b9ad9d',1.0,14],['พรมแผ่น',3,'#7f7d7a',1.6,40],['เสื่อทาทามิ',3,'#c9c08c',3.0,60],['ไม้ก๊อก',3,'#c49a6c',.7,60],
 ['สีเดียว 30×30',1,'#eceae5',1.3,40,1.1],['สีเดียว 60×60',1,'#eceae5',2.2,20,1.2],['สีเดียว 60×120',1,'#eceae5',2.7,20,1.3],['สีเดียว หกเหลี่ยม',1,'#eceae5',1.3,40,1.4],
 ['สนามหญ้า',4,'#66893a',.95,60],['หญ้าตัดลาย',4,'#62893a',2.6,30],['หญ้าเทียม',4,'#4f8a38',.8,70],['หญ้าแผ่นหิน',4,'#66893a',2.0,45]]
// floors of one even colour are only darkened next to the walls, never across the whole room
const floorEven=k=>k>25,isGrass=k=>floorKinds[k][1]===4
// the lawns lay their paving on this grid, and the blades (turf.js) leave the same places free: [slab, joint] in metres
const lawnStone=[.6,.14]
const floorOrder=[...floorKinds.keys()].sort((a,b)=>(floorKinds[a][5]??a)-(floorKinds[b][5]??b))

// The same timber the furniture is made of (textures/wood), laid board by board at its real size; every board is cut from another
// place of the plank. s: pixels per metre of the page the board is drawn on
let floorTimber=null
let timberLoad
const timberReady=()=>timberLoad??=(async()=>{
 if(!renderer)return;let i=new Image();i.src=txPath+'wood.webp'+modelsV;await i.decode();let S=gfx.level>1?2048:1024,c=document.createElement('canvas');c.width=c.height=S;let x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,S,S)
 // the file holds plain multipliers; here they become colours to multiply with, the lightest part white
 let d=x.getImageData(0,0,S,S),q=d.data,t=new Uint8ClampedArray(256);for(let k=0;k<256;k++)t[k]=255*Math.min(1,Math.pow(k/255/.96,.4545*1.25));for(let k=0;k<q.length;k+=4){q[k]=t[q[k]];q[k+1]=t[q[k+1]];q[k+2]=t[q[k+2]]}x.putImageData(d,0,0);floorTimber=c
})().catch(e=>console.warn('floor timber',e))
function timber(g,x,y,a,b,s,rand){
 let S=floorTimber.width,w=Math.min(S*.98,a/s*S/2),h=Math.min(S*.9,b/s*S),u=rand()*(S-w),v=rand()*(S-h),fx=rand()<.5?-1:1,fy=rand()<.5?-1:1
 g.save();g.globalCompositeOperation='multiply';g.translate(x+a/2,y+b/2);g.scale(fx,fy);g.imageSmoothingQuality='high';g.drawImage(floorTimber,u,v,w,h,-a/2,-b/2,a,b);g.restore()
}
function paintFloor(canvas,color,kind,s,rand){
 if(canvas.width/s*canvas.height/s>230){ // halls: one 14.4 m square is drawn and laid again and again
  let n=Math.round(14.4*s),c=document.createElement('canvas');c.width=Math.min(n,canvas.width);c.height=Math.min(n,canvas.height);paintFloor(c,color,kind,s,rand)
  let g=canvas.getContext('2d');g.fillStyle=g.createPattern(c,'repeat');g.fillRect(0,0,canvas.width,canvas.height);return}
 const g=canvas.getContext('2d'),W=canvas.width/s,H=canvas.height/s,px=1/s,base=new T.Color(color).getHSL({},T.SRGBColorSpace),PI=Math.PI
 // colours: the chosen one, moved in lightness, saturation and hue
 const hsl=(l=0,k=1,h=0)=>'hsl('+((base.h*360+h+360)%360).toFixed(1)+' '+(Math.min(1,base.s*k)*100).toFixed(1)+'% '+(Math.max(.03,Math.min(.97,base.l+l))*100).toFixed(1)+'%)'
 const other=a=>base.l>.5?hsl(-base.l*a,.8):hsl((1-base.l)*a,.7),dark=a=>'rgba(30,18,10,'+a+')',light=a=>'rgba(255,246,230,'+a+')',r=(a,b)=>a+rand()*(b-a),pick=l=>l[rand()*l.length|0]
 const poly=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()}
 // slow uneven tone over the whole floor
 function cloud(size,d,l){
  let w=Math.max(2,Math.ceil(W/size)+2),h=Math.max(2,Math.ceil(H/size)+2);if(w*h>250000)return
  let c=document.createElement('canvas');c.width=w;c.height=h;let x=c.getContext('2d'),m=x.createImageData(w,h)
  for(let i=0;i<w*h;i++){let v=rand()*2-1,on=v>0;m.data[i*4]=on?255:24;m.data[i*4+1]=on?250:18;m.data[i*4+2]=on?240:14;m.data[i*4+3]=255*Math.abs(v)*(on?l:d)}
  x.putImageData(m,0,0);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,-size*rand(),-size*rand(),w*size,h*size);g.restore()
 }
 // fine grain in pixels, repeated
 function speckle(alpha,n=256,k=1){
  let c=document.createElement('canvas');c.width=c.height=n;let x=c.getContext('2d'),m=x.createImageData(n,n)
  for(let i=0;i<n*n;i++){let v=rand()*2-1;m.data[i*4]=m.data[i*4+1]=m.data[i*4+2]=v>0?255:0;m.data[i*4+3]=255*Math.abs(v)*alpha}
  x.putImageData(m,0,0);g.save();g.setTransform(k,0,0,k,0,0);g.fillStyle=g.createPattern(c,'repeat');g.fillRect(0,0,canvas.width/k,canvas.height/k);g.restore()
 }
 // one board with its length along x
 function board(x,y,a,b,o={}){
  let v=o.vary??.07,joint=o.joint??.0016
  g.save();g.beginPath();g.rect(x,y,a,b);g.clip()
  g.fillStyle=hsl(r(-v,v)+(o.l||0),r(.88,1.06)*(o.k??1),r(-2.4,1.8)+(o.h||0));g.fillRect(x,y,a,b)
  if(floorTimber)timber(g,x,y,a,b,1,rand)
  let slant=r(-.02,.02)*b/.1,n=floorTimber?0:Math.min(26,Math.max(3,Math.round(b*s/3.2)))
  for(let i=0;i<n;i++){ // long fibres, a few of them broad and soft
   let q=y+rand()*b,wide=i%6===0;g.strokeStyle=rand()<.62?dark(r(.05,wide?.09:.2)):light(r(.04,.13));g.lineWidth=wide?b*r(.06,.16):Math.max(px*.55,r(.0008,.0026))
   g.beginPath();g.moveTo(x-.01,q);g.bezierCurveTo(x+a*.35,q+slant+r(-.004,.004),x+a*.7,q-slant+r(-.006,.006),x+a+.01,q+r(-.004,.004));g.stroke()}
  if(!floorTimber&&b>.05&&rand()<(o.figure??.4)){ // pointed arches where the board was cut through the heart
   let c=y+b*r(.35,.65),t=x+a*r(.1,.8),L=Math.min(a*.8,r(.35,.9)),dir=rand()<.5?1:-1;g.lineWidth=Math.max(px*.6,.0018)
   for(let i=1;i<=4;i++){let e=b*.1*i;g.strokeStyle=dark(.17-.02*i);g.beginPath();g.moveTo(t-dir*L*(.5+i*.12),c-e);g.quadraticCurveTo(t+dir*L*(.1+i*.09),c-e*.7,t+dir*L*(.2+i*.1),c);g.quadraticCurveTo(t+dir*L*(.1+i*.09),c+e*.7,t-dir*L*(.5+i*.12),c+e);g.stroke()}}
  if(rand()<(o.knots||0)){let c=x+a*rand(),d=y+b*r(.2,.8),q=r(.006,.014);for(let i=3;i;i--){g.fillStyle=dark(.16);g.beginPath();g.ellipse(c,d,q*i*.8,q*i*.5,0,0,7);g.fill()}}
  g.restore()
  g.lineWidth=Math.max(px*.8,joint);g.strokeStyle=dark(o.gap??.42);g.strokeRect(x,y,a,b)
  g.lineWidth=Math.max(px*.6,.0012);g.strokeStyle=light(.16);g.beginPath();g.moveTo(x+joint*1.5,y+b-joint*1.6);g.lineTo(x+joint*1.5,y+joint*1.6);g.lineTo(x+a-joint*1.5,y+joint*1.6);g.stroke()
 }
 // one tile of any outline: body, faint sheen, thin lit and shaded edges
 function tile(p,fill,o={}){
  poly(p);g.fillStyle=fill;g.fill();let xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
  if(o.sheen!==0){let f=g.createLinearGradient(x0,y0,x1,y1);f.addColorStop(0,light(o.sheen??.13));f.addColorStop(.5,light(0));f.addColorStop(1,dark((o.sheen??.13)*.55));g.fillStyle=f;g.fill()}
  if((x1-x0)*s>9){g.lineWidth=Math.max(px*.8,.0022);g.strokeStyle=dark(.14);g.stroke()}
 }
 const rect=(x,y,a,b)=>[[x,y],[x+a,y],[x+a,y+b],[x,y+b]]
 const fill=c=>{g.fillStyle=c;g.fillRect(-1,-1,W+2,H+2)}
 // every tile exactly the chosen colour: only the joints are drawn, with a hair of light on one side
 const joints=(path,e=.006)=>{let w=Math.max(px*1.3,e);g.lineCap='butt';g.lineJoin='round';g.save();g.translate(w*.7,w*.7);g.lineWidth=w;g.strokeStyle='rgba(255,255,255,'+(base.l>.6?.5:.14)+')';g.beginPath();path();g.stroke();g.restore();g.lineWidth=w;g.strokeStyle=base.l>.3?hsl(-.3*Math.max(.75,base.l),.75):hsl(.26,.6);g.beginPath();path();g.stroke()}
 const grid=(a,b)=>joints(()=>{for(let x=a;x<W;x+=a){g.moveTo(x,0);g.lineTo(x,H)}for(let y=b;y<H;y+=b){g.moveTo(0,y);g.lineTo(W,y)}})
 // turned layouts: run f with the page rotated about its middle, covering every corner
 const turned=(a,f)=>{let R=Math.hypot(W,H)/2;g.save();g.translate(W/2,H/2);g.rotate(a);f(R);g.restore()}
 // blades of grass from above, dark ones first, on a square that repeats without a seam
 function lawn({size=1,vary=1,straw=.05}){
  let q=1.6,n=Math.max(8,Math.round(q*s)),c=document.createElement('canvas');c.width=c.height=n;let x=c.getContext('2d'),k=n/q,wide=Math.max(.0042*size,.75/k);x.fillStyle=hsl(-.20,.95,6);x.fillRect(0,0,n,n);x.scale(k,k);x.lineCap='round'
  let layers=[[-.15,.95,4,.9],[-.07,1,2,1],[.0,1,0,1],[.075,.98,-5,.85],[.15,.9,-10,.42],[.10,.72,-24,straw]]
  for(let [l,m,h,share] of layers){let count=Math.min(20000,1.05*share*q*q/(.034*size*wide));for(let shade=-1;shade<=1;shade++){x.strokeStyle=hsl(l+shade*.028*vary,m,h+shade*4*vary);x.lineWidth=wide*(1+shade*.12);x.beginPath()
   for(let i=0;i<count/3;i++){let a=rand()*q,b=rand()*q,t=rand()*6.283,L=(.018+rand()*.030)*size,u=Math.cos(t)*L,v=Math.sin(t)*L,bend=(rand()-.5)*.6;for(let ox of a<.05?[0,q]:a>q-.05?[0,-q]:[0])for(let oy of b<.05?[0,q]:b>q-.05?[0,-q]:[0]){x.moveTo(a+ox,b+oy);x.quadraticCurveTo(a+ox+u*.5-v*bend,b+oy+v*.5+u*bend,a+ox+u,b+oy+v)}}
   x.stroke()}}
  g.save();g.setTransform(1,0,0,1,0,0);let p=g.createPattern(c,'repeat');g.fillStyle=p;g.fillRect(0,0,canvas.width,canvas.height);g.restore()
 }
 // the grass leans over the edge of a slab
 function tufts(x,y,a){let w=Math.max(px*.8,.004);g.lineCap='round';for(let l of [-.1,0,.09]){g.strokeStyle=hsl(l);g.lineWidth=w;g.beginPath();for(let i=0;i<a*70;i++){let t=rand()*a,L=r(.008,.03),o=r(-.012,.012);for(let [u,v,du,dv] of [[x+t,y-.012,o,L],[x+t,y+a+.012,o,-L],[x-.012,y+t,L,o],[x+a+.012,y+t,-L,o]]){if(rand()<.35)continue;g.moveTo(u,v);g.lineTo(u+du,v+dv)}}g.stroke()}}
 g.save();g.setTransform(s,0,0,s,0,0);fill(color)
 let draw={
 4(){ // chevron
  let c=.46,b=.135;for(let i=0;i*c<W;i++){let down=i%2===0;g.save();g.beginPath();g.rect(i*c,0,c,H);g.clip();g.translate(i*c,0);g.transform(1,down?.9:-.9,0,1,0,down?0:c*.9)
   for(let y=-Math.ceil(c/b)*b;y<H+b;y+=b)board(0,y,c,b,{figure:.12,vary:.06});g.restore()
   g.strokeStyle=dark(.5);g.lineWidth=Math.max(px,.002);g.beginPath();g.moveTo(i*c,0);g.lineTo(i*c,H);g.stroke()}},
 5(){ // woven squares
  let q=.32,n=4;for(let j=0;j*q<H;j++)for(let i=0;i*q<W;i++){g.save();g.translate(i*q,j*q);if((i+j)%2){g.translate(q,0);g.rotate(PI/2)}for(let k=0;k<n;k++)board(0,k*q/n,q,q/n,{figure:.06,vary:.06});g.restore()}},
 6(){let b=.235;for(let j=0;j*b<H;j++)for(let x=-rand()*2.2;x<W;){let a=r(1.7,2.6);board(x,j*b,a,b,{vary:.045,figure:.85,knots:.22,joint:.0022});x+=a}},
 7(){let b=.062;for(let j=0;j*b<H;j++)for(let x=-rand()*.9;x<W;){let a=r(.45,1.15);board(x,j*b,a,b,{vary:.06,figure:.1});x+=a}},
 8(){ // framed panels with a woven diagonal inside
  let q=1,f=.09,e=(q-2*f)/Math.SQRT2/2.5,t=.085;for(let j=0;j*q<H;j++)for(let i=0;i*q<W;i++){g.save();g.translate(i*q,j*q)
   g.save();g.beginPath();g.rect(f,f,q-2*f,q-2*f);g.clip();g.translate(q/2,q/2);g.rotate(PI/4)
   for(let a=-4;a<4;a++)for(let b=-4;b<4;b++)board(a*e,b*e,e,e,{vary:.025,figure:0,l:-.075,gap:.3})
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){let up=(a+b)%2===0;g.save();g.translate(a*e,b*e);if(up)g.rotate(PI/2);board(-e+t/2,-t/2,2*e-t,t,{vary:.03,figure:0,l:.045});g.restore()}
   g.restore()
   board(0,0,q,f,{figure:0,vary:.03});board(0,q-f,q,f,{figure:0,vary:.03});for(let x of [0,q-f]){g.save();g.translate(x+f,f);g.rotate(PI/2);board(0,0,q-2*f,f,{figure:0,vary:.03});g.restore()}g.restore()}},
 9(){for(let y=0;y<H;){let b=pick([.09,.12,.12,.16,.19]);for(let x=-rand()*1.6;x<W;){let a=r(.6,1.9),z=rand(),o=z<.24?{l:.12,k:.45}:z<.42?{l:-.13,k:.8}:z<.58?{l:-.02,k:1.35,h:-9}:z<.7?{l:.03,k:.22,h:14}:{};board(x,y,a,b,{vary:.06,figure:.5,knots:.5,joint:.003,gap:.6,...o})
   for(let e of [x+.03,x+a-.03])for(let k of [.25,.75]){g.fillStyle=dark(.6);g.beginPath();g.arc(e,y+b*k,.0032,0,7);g.fill()}x+=a}y+=b}cloud(.5,.12,.07)},
 10(){let q=.4,alt=other(.8);fill(other(.35));let e=.0035;for(let j=0;j*q<H;j++)for(let i=0;i*q<W;i++)tile(rect(i*q+e,j*q+e,q-2*e,q-2*e),(i+j)%2?alt:hsl(r(-.018,.018)),{sheen:.12})},
 11(){let a=.115,w=a*Math.sqrt(3),e=.955;fill(base.l>.45?hsl(-.2,.6):hsl(.16,.6));for(let j=-1;j*a*1.5<H+a;j++)for(let i=-1;i*w<W+w;i++){let x=i*w+(j&1?w/2:0),y=j*a*1.5;tile(Array.from({length:6},(_,k)=>[x+a*e*Math.sin(k*PI/3),y+a*e*Math.cos(k*PI/3)]),hsl(r(-.045,.045),r(.9,1.1)))}},
 12(){let a=.6,b=.3,e=.003;fill(base.l>.4?hsl(-.17,.6):hsl(.14,.6));for(let j=0;j*b<H;j++)for(let i=-1;i*a<W;i++)tile(rect(i*a+(j&1?a/2:0)+e,j*b+e,a-2*e,b-2*e),hsl(r(-.035,.035),r(.9,1.1)));cloud(.12,.07,.07);cloud(.5,.05,.05)},
 13(){let q=.06,e=.0035;fill(hsl(base.l>.75?-.14:.2,.35));for(let j=0;j*q<H;j++)for(let i=0;i*q<W;i++){g.fillStyle=hsl(r(-.13,.11),r(.75,1.2),r(-12,12));g.fillRect(i*q+e,j*q+e,q-2*e,q-2*e);g.fillStyle=light(.17);g.fillRect(i*q+e,j*q+e,q-2*e,.007)}},
 14(){let q=.29,c=.083,e=.0035,alt=other(.78);fill(hsl(-.2,.5));for(let j=0;j<=H/q+1;j++)for(let i=0;i<=W/q+1;i++){let x=i*q,y=j*q;tile([[x+c+e,y+e],[x+q-c-e,y+e],[x+q-e,y+c+e],[x+q-e,y+q-c-e],[x+q-c-e,y+q-e],[x+c+e,y+q-e],[x+e,y+q-c-e],[x+e,y+c+e]],hsl(r(-.02,.02)));let d=c-e*1.9;tile([[x,y-d],[x+d,y],[x,y+d],[x-d,y]],alt,{sheen:.08})}},
 15(){ // old cement tiles, four make a flower
  let q=.2,n=Math.max(16,Math.round(q*s)),c=document.createElement('canvas');c.width=c.height=n*2;let x=c.getContext('2d'),A=hsl(base.l>.5?-.38:.32,1.5),B=hsl(base.l>.5?-.17:.16,1.3,10),L=hsl(base.l>.5?.06:-.08,.8)
  for(let [u,v] of [[0,0],[1,0],[0,1],[1,1]]){x.save();x.translate(u?2*n:0,v?2*n:0);x.scale(u?-n:n,v?-n:n);x.beginPath();x.rect(0,0,1,1);x.clip();x.fillStyle=L;x.fillRect(0,0,1,1)
   x.fillStyle=B;x.beginPath();x.arc(1,1,.94,0,7);x.arc(1,1,.8,0,7,true);x.fill();x.fillStyle=A;x.beginPath();x.arc(0,0,.4,0,7);x.fill();x.fillStyle=L;x.beginPath();x.arc(0,0,.3,0,7);x.fill();x.fillStyle=B;x.beginPath();x.moveTo(0,0);x.lineTo(.27,.07);x.lineTo(.11,.11);x.lineTo(.07,.27);x.fill()
   x.fillStyle=A;x.beginPath();x.moveTo(1,1);x.quadraticCurveTo(.36,.93,.36,.36);x.quadraticCurveTo(.93,.36,1,1);x.fill();x.fillStyle=L;x.beginPath();x.moveTo(.93,.93);x.quadraticCurveTo(.54,.84,.5,.5);x.quadraticCurveTo(.84,.54,.93,.93);x.fill()
   for(let [a,b] of [[1,.45],[.45,1]]){x.fillStyle=B;x.beginPath();x.arc(a,b,.11,0,7);x.fill()}x.restore()}
  let k=q*2;for(let j=0;j*k<H;j++)for(let i=0;i*k<W;i++)g.drawImage(c,i*k,j*k,k+px*.5,k+px*.5)
  for(let j=0;j*q<H;j++)for(let i=0;i*q<W;i++){let v=r(-.09,.09);g.fillStyle=v>0?light(v):dark(-v);g.fillRect(i*q,j*q,q,q)}g.strokeStyle=dark(.3);g.lineWidth=Math.max(px*.7,.0016);g.beginPath();for(let x=q;x<W;x+=q){g.moveTo(x,0);g.lineTo(x,H)}for(let y=q;y<H;y+=q){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();cloud(.05,.09,.07)},
 16(){let R=.1;fill(hsl(.2,.4));for(let j=0;j*R*.5<H+R*2;j++)for(let i=-1;i*R*2<W+R*2;i++){let x=i*R*2+(j&1?R:0),y=j*R*.5+R*.4,l=r(-.075,.075);g.beginPath();g.arc(x,y,R*.97,0,7);g.fillStyle=hsl(l,r(.85,1.15),r(-6,6));g.fill();let f=g.createRadialGradient(x,y,R*.2,x,y,R);f.addColorStop(0,dark(.12));f.addColorStop(.72,dark(0));f.addColorStop(1,light(.2));g.fillStyle=f;g.fill();g.lineWidth=Math.max(px,.005);g.strokeStyle=hsl(.2,.4);g.stroke()}},
 17(){let q=.42,e=.003;fill(base.l>.4?hsl(-.18,.6):hsl(.14,.6));turned(PI/4,R=>{let n=Math.ceil(R/q)+1;for(let j=-n;j<n;j++)for(let i=-n;i<n;i++)tile(rect(i*q+e,j*q+e,q-2*e,q-2*e),hsl(r(-.03,.03),r(.92,1.08)))});cloud(.14,.06,.06)},
 18(){ // marble slabs
  let q=.9,pale=base.l>.45,vein=a=>pale?'rgba(74,72,78,'+a+')':'rgba(246,240,230,'+a+')'
  for(let j=0;j*q<H;j++)for(let i=0;i*q<W;i++){g.save();g.beginPath();g.rect(i*q,j*q,q,q);g.clip();g.fillStyle=hsl(r(-.012,.012));g.fillRect(i*q,j*q,q,q);let dir=pick([.6,.75,-.7,.9]);g.translate(i*q+q/2,j*q+q/2);g.rotate(dir)
   for(let k=0;k<3;k++){let y=r(-.6,.6);let f=g.createLinearGradient(0,y-.09,0,y+.09);f.addColorStop(0,vein(0));f.addColorStop(.5,vein(r(.02,.055)));f.addColorStop(1,vein(0));g.fillStyle=f;g.fillRect(-.7,y-.09,1.4,.18)}
   let walk=(x,y,a,w,al,depth)=>{for(let k=0;k<34&&Math.abs(x)<.75&&Math.abs(y)<.75;k++){a+=r(-.42,.42);a*=.9;let u=x+Math.cos(a)*.045,v=y+Math.sin(a)*.045;g.strokeStyle=vein(al*r(.5,1));g.lineWidth=Math.max(px*.5,w*r(.5,1.3));g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();if(depth&&rand()<.1)walk(u,v,a+r(-.9,.9),w*.5,al*.7,depth-1);x=u;y=v}}
   g.lineCap='round';for(let k=0;k<3;k++)walk(-.68,r(-.55,.55),r(-.2,.2),r(.005,.012),r(.3,.52),2);for(let k=0;k<5;k++)walk(r(-.6,.2),r(-.6,.6),r(-.5,.5),.0025,.24,1);g.restore()}
  cloud(.3,.03,.06);cloud(.05,.025,.025);g.strokeStyle=dark(.34);g.lineWidth=Math.max(px*.9,.003);g.beginPath();for(let x=q;x<W;x+=q){g.moveTo(x,0);g.lineTo(x,H)}for(let y=q;y<H;y+=q){g.moveTo(0,y);g.lineTo(W,y)}g.stroke()},
 19(){cloud(.7,.13,.13);cloud(.26,.09,.09);cloud(.09,.06,.05);cloud(.03,.05,.04);let n=Math.min(500,W*H*9);for(let i=0;i<n;i++){let x=rand()*W,y=rand()*H,a=rand()*7;g.strokeStyle=rand()<.5?light(.05):dark(.045);g.lineWidth=r(.004,.02);g.beginPath();g.arc(x,y,r(.15,.5),a,a+r(.4,1.1));g.stroke()}
  for(let i=0;i<Math.min(3000,W*H*26);i++){g.fillStyle=dark(r(.1,.3));let q=r(.001,.0035);g.beginPath();g.arc(rand()*W,rand()*H,Math.max(px*.4,q),0,7);g.fill()}
  g.strokeStyle=dark(.26);g.lineWidth=Math.max(px,.004);g.beginPath();for(let x=2.4;x<W-.4;x+=2.4){g.moveTo(x,0);g.lineTo(x,H)}for(let y=2.4;y<H-.4;y+=2.4){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();speckle(.05)},
 20(){ // irregular flagstones
  let q=.4,nx=Math.ceil(W/q)+3,nz=Math.ceil(H/q)+3,P=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)P.push([(i-1+r(.08,.92))*q,(j-1+r(.08,.92))*q]);fill(base.l>.4?hsl(-.24,.6):hsl(.17,.6));speckle(.08)
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let [x,y]=P[j*nx+i],c=[[x-q*2,y-q*2],[x+q*2,y-q*2],[x+q*2,y+q*2],[x-q*2,y+q*2]]
   for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){if(!u&&!v||i+u<0||j+v<0||i+u>=nx||j+v>=nz)continue;let [a,b]=P[(j+v)*nx+i+u],dx=a-x,dy=b-y,L=Math.hypot(dx,dy),m=L/2-.009,out=[],side=p=>((p[0]-x)*dx+(p[1]-y)*dy)/L-m
    c.forEach((p,k)=>{let o=c[(k+1)%c.length],A=side(p),B=side(o);if(A<=0)out.push(p);if(A*B<0){let t=A/(A-B);out.push([p[0]+(o[0]-p[0])*t,p[1]+(o[1]-p[1])*t])}});c=out;if(c.length<3)break}
   if(c.length<3)continue;let mid=c.reduce((m,p)=>[m[0]+p[0]/c.length,m[1]+p[1]/c.length],[0,0]),z=rand();c=c.map(p=>[p[0]+(mid[0]-p[0])*.05,p[1]+(mid[1]-p[1])*.05]);let f=hsl(r(-.09,.09),z<.3?1.6:r(.6,1.2),z<.3?-10:r(-8,18));poly(c);g.lineJoin='round';g.lineWidth=.016;g.strokeStyle=g.fillStyle=f;g.fill();g.stroke()
   g.save();g.clip();for(let k=0;k<5;k++){g.strokeStyle=rand()<.5?dark(.1):light(.1);g.lineWidth=r(.006,.03);g.beginPath();let a=y+r(-.2,.2);g.moveTo(x-.3,a);g.bezierCurveTo(x-.1,a+r(-.05,.05),x+.1,a+r(-.05,.05),x+.3,a+r(-.06,.06));g.stroke()}g.restore()}
  cloud(.07,.12,.1);cloud(.02,.07,.06)},
 21(){let b=.3,e=.004;fill(hsl(base.l>.3?-.13:.12,.6));for(let j=0;j*b<H;j++)for(let x=-rand()*.6;x<W;){let a=pick([.3,.45,.6,.6,.9]);tile(rect(x+e,j*b+e,a-2*e,b-2*e),hsl(r(-.06,.06),r(.7,1.4),r(-14,14)),{sheen:.08});g.save();g.beginPath();g.rect(x+e,j*b+e,a-2*e,b-2*e);g.clip()
   for(let k=0;k<9;k++){let y=j*b+rand()*b;g.strokeStyle=rand()<.5?dark(r(.06,.2)):light(r(.04,.13));g.lineWidth=Math.max(px*.6,r(.001,.008));g.beginPath();g.moveTo(x+rand()*a*.4,y);g.bezierCurveTo(x+a*.4,y+r(-.02,.02),x+a*.6,y+r(-.03,.03),x+a*r(.6,1),y+r(-.03,.03));g.stroke()}g.restore();x+=a}cloud(.09,.16,.09);cloud(.025,.09,.06)},
 22(){cloud(.4,.07,.07);cloud(.05,.07,.06);cloud(.016,.13,.1);speckle(.17,256,Math.max(1,Math.round(s/230)));speckle(.09)},
 23(){let q=.5,t=.0125;for(let j=0;j*q<H;j++)for(let i=0;i*q<W;i++){let across=(i+j)%2,x=i*q,y=j*q,l=r(-.02,.02)+(across?.028:-.018);g.fillStyle=hsl(l);g.fillRect(x,y,q,q);for(let k=0;k<q/t;k++){g.fillStyle=k%2?dark(r(.05,.14)):light(r(.02,.1));across?g.fillRect(x+k*t,y,t*.6,q):g.fillRect(x,y+k*t,q,t*.6)}g.strokeStyle=dark(.2);g.lineWidth=Math.max(px*.7,.002);g.strokeRect(x,y,q,q)}speckle(.14)},
 24(){ // straw mats in the four-and-a-half layout
  let u=.9,trim=other(.62),mat=(x,y,a,b,turn)=>{g.save();g.translate(x,y);if(turn){g.translate(b,0);g.rotate(PI/2)}g.fillStyle=hsl(r(-.03,.03),r(.9,1.1),r(-4,4));g.fillRect(0,0,a,b)
   for(let k=0;k<b/.0085;k++){g.fillStyle=k%2?dark(r(.03,.11)):light(r(.03,.13));g.fillRect(0,k*.0085,a,.0052)}for(let k=.06;k<a;k+=.06){g.fillStyle=dark(.05);g.fillRect(k,0,.004,b)}
   g.fillStyle=trim;g.fillRect(0,0,a,.034);g.fillRect(0,b-.034,a,.034);g.strokeStyle=dark(.5);g.lineWidth=Math.max(px,.003);g.strokeRect(0,0,a,b);g.restore()}
  for(let j=0;j*3*u<H;j++)for(let i=0;i*3*u<W;i++){let x=i*3*u,y=j*3*u;mat(x,y,2*u,u);mat(x+2*u,y,2*u,u,1);mat(x+u,y+2*u,2*u,u);mat(x,y+u,2*u,u,1);mat(x+u,y+u,u,u)}},
 25(){let q=.8,n=Math.round(q*s),c=document.createElement('canvas');c.width=c.height=n;let x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,n,n);x.scale(s,s)
  for(let i=0;i<2600;i++){let a=rand()*q,b=rand()*q,z=rand(),R=r(.003,.011),f=hsl(z<.2?-.2:r(-.09,.12),r(.8,1.3),r(-6,8)),p=Array.from({length:6},(_,k)=>[Math.cos(k*1.05)*R*r(.6,1.2),Math.sin(k*1.05)*R*r(.5,1)]);x.fillStyle=f;for(let u of [0,-q,q])for(let v of [0,-q,q]){if(a+u<-.02||a+u>q+.02||b+v<-.02||b+v>q+.02)continue;x.beginPath();p.forEach((e,k)=>k?x.lineTo(a+u+e[0],b+v+e[1]):x.moveTo(a+u+e[0],b+v+e[1]));x.fill()}}
  for(let j=0;j*q<H;j++)for(let i=0;i*q<W;i++)g.drawImage(c,i*q,j*q,q+px*.4,q+px*.4);cloud(.3,.07,.07);g.strokeStyle=dark(.16);g.lineWidth=Math.max(px*.7,.0016);g.beginPath();for(let e=.6;e<W;e+=.6){g.moveTo(e,0);g.lineTo(e,H)}for(let e=.3;e<H;e+=.3){g.moveTo(0,e);g.lineTo(W,e)}g.stroke()}
,
 26(){grid(.3,.3)},27(){grid(.6,.6)},28(){grid(1.2,.6)},
 29(){let a=.115,w=a*Math.sqrt(3);joints(()=>{for(let j=-1;j*a*1.5<H+a;j++)for(let i=-1;i*w<W+w;i++){let x=i*w+(j&1?w/2:0),y=j*a*1.5;for(let k=0;k<4;k++){let t=k*PI/3;k?g.lineTo(x+a*Math.sin(t),y+a*Math.cos(t)):g.moveTo(x+a*Math.sin(t),y+a*Math.cos(t))}}})},
 30(){lawn({});cloud(1.1,.13,.05);cloud(.34,.11,.04);cloud(.12,.08,.03)},
 31(){lawn({size:.8,vary:.7});cloud(.4,.06,.03);let b=.55;for(let i=0;i*b<W;i++){g.fillStyle=i%2?'rgba(12,34,4,.17)':'rgba(226,255,150,.11)';g.fillRect(i*b,0,b,H)}},
 32(){lawn({size:.62,vary:.45,straw:.015});cloud(.09,.05,.03);g.fillStyle='rgba(8,26,4,.16)';for(let y=.01;y<H;y+=.02)g.fillRect(0,y,W,Math.max(px*.5,.004));g.strokeStyle='rgba(8,24,4,.34)';g.lineWidth=Math.max(px,.004);g.beginPath();for(let x=2;x<W-.3;x+=2){g.moveTo(x,0);g.lineTo(x,H)}g.stroke()},
 33(){ // square slabs with grass growing between them
  lawn({});cloud(.8,.12,.04);cloud(.2,.09,.03);let [a,j]=lawnStone,q=a+j;for(let v=0;v*q<H;v++)for(let u=0;u*q<W;u++){let x=u*q+j/2,y=v*q+j/2,l=r(66,74),h=r(32,46)
   g.fillStyle='rgba(10,22,4,.55)';g.beginPath();g.roundRect(x-.012,y-.012,a+.024,a+.024,.02);g.fill();g.save();g.beginPath();g.roundRect(x,y,a,a,.014);g.clip();g.fillStyle='hsl('+h+' 9% '+l+'%)';g.fillRect(x,y,a,a)
   for(let i=0;i<260;i++){let k=r(.002,.006),d=rand();g.fillStyle=d<.5?'rgba(50,44,36,'+r(.05,.22)+')':'rgba(255,252,244,'+r(.06,.24)+')';g.beginPath();g.arc(x+rand()*a,y+rand()*a,Math.max(px*.5,k),0,7);g.fill()}
   for(let i=0;i<6;i++){let R=r(.05,.2),X=x+rand()*a,Y=y+rand()*a,z=g.createRadialGradient(X,Y,0,X,Y,R),d=rand()<.5;z.addColorStop(0,d?'rgba(64,60,48,.13)':'rgba(255,250,238,.15)');z.addColorStop(1,'rgba(128,120,100,0)');g.fillStyle=z;g.fillRect(x,y,a,a)}
   g.lineWidth=.012;g.strokeStyle='rgba(255,255,250,.35)';g.beginPath();g.moveTo(x,y+a);g.lineTo(x,y);g.lineTo(x+a,y);g.stroke();g.strokeStyle='rgba(40,34,24,.35)';g.beginPath();g.moveTo(x+a,y);g.lineTo(x+a,y+a);g.lineTo(x,y+a);g.stroke();g.restore()
   tufts(x,y,a)}}
 }
 draw[kind]?.();g.restore()
}
