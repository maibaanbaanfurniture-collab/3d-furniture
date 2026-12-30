// The city outside the windows and doors: the room sits on the sixth floor, with a balcony, streets, traffic and a skyline.
// Everything is one set of boxes plus round tree crowns; the fronts of the houses are drawn by the shader.
// Same place as the garden: the outer corner of the house is 0,0,0, the house fills x>0,z>0, the floor of the room is y=0.
let cityWorld=()=>null
;(()=>{
const lite=matchMedia('(max-width:760px),(pointer:coarse)').matches,DOWN=-19,STEP=46,ROAD=-11,sun=new T.Vector3(.46,.72,.34).normalize()
let world=null
// mini: seen from the tilted view of the whole room the town is a scale model, so that streets and roofs fit into an opening, and the rail is left out
const C={mini:{value:1},bare:{value:0},eye:{value:new T.Vector3()},look:{value:new T.Vector3()},sunAt:{value:sun},sunMat:{value:new T.Matrix4()},sunTex:{value:null},sunOn:{value:0}}
const vert=`uniform float mini,bare;attribute vec3 hue;attribute vec4 how;varying vec3 vP,vN,vHue,vL,vS;varying vec4 vHow;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vS=vec3(1.);vL=position;vHue=hue;vHow=how;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));n=normalize(mat3(instanceMatrix)*(n/(vS*vS)));
#endif
 vL=position*vS;vP=p.xyz;vN=n;p.xyz*=how.w<.5?mini:how.w>1.5&&mini<.9||how.w>.5&&bare>.5?0.:1.;gl_Position=projectionMatrix*viewMatrix*p;}`
// how.x: 0 plain, 1 flats, 2 glass tower, 3 ribbon windows, 4 car, 5 crown of a tree, 6 the ground
const frag=(noise,tone)=>`uniform vec3 sunAt,eye,look;uniform highp sampler2D sunTex;uniform mat4 sunMat;uniform float sunOn;varying vec3 vP,vN,vHue,vL,vS;varying vec4 vHow;
${noise}${tone}
float band(float x,float a,float b,float w){return clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.);}
float sunlit(vec3 p,vec3 n){if(sunOn<.5)return 1.;vec4 q=sunMat*vec4(p+n*.12,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;float s=0.,a=h1(gl_FragCoord.xy)*6.283;
 for(int i=0;i<8;i++){float t=float(i)*2.4+a;s+=step(c.z-.0012,texture2D(sunTex,c.xy+vec2(cos(t),sin(t))*sqrt((float(i)+.5)/8.)*.0009).r);}vec2 e=min(c.xy,1.-c.xy);return mix(1.,s/8.,smoothstep(0.,.05,min(e.x,e.y)));}
vec3 skyAt(vec3 d){return mix(vec3(.80,.90,1.)*1.05,vec3(.16,.40,.88),pow(clamp(d.y,0.,1.),.5));}
void main(){
 vec3 n=normalize(vN),alb=vHue,V=length(look)>.5?-look:normalize(eye-vP),shine=vec3(0.);float ao=1.,k=floor(vHow.x+.5),glass=0.,own=floor(vHow.y*97.+.5);
 if(k>.5&&k<3.5){
  float y=vL.y+vS.y*.5;
  if(n.y>.5){ // the roof: gravel inside a low edge
   vec2 e=vS.xz*.5-abs(vL.xz);float edge=min(e.x,e.y);alb=mix(vec3(.40,.39,.37)*(.8+.4*vn(vP.xz*1.7)),vHue*1.05,1.-smoothstep(.30,.36,edge));ao=mix(.62,1.,smoothstep(.3,1.3,edge))*step(.33,edge)+step(edge,.33);
  }else{
   float u=abs(n.x)>.5?vL.z+vS.z*.5:vL.x+vS.x*.5,W=abs(n.x)>.5?vS.z:vS.x,fh=k>1.5?3.6:3.1,bw=k>2.5?6.:k>1.5?1.6:3.1+vHow.y*1.1,m=max(1.,floor(W/bw+.5)),q=max(1.,floor(vS.y/fh+.5));
   vec2 g=vec2(u/W*m,y/vS.y*q),id=floor(g),f=fract(g),w=max(fwidth(g),vec2(.001));float r=h1(id+own*1.37),far=smoothstep(.45,1.4,max(w.x,w.y));
   float open=0.;
   if(k<1.5){ // flats: windows with a sill, every other bay with a balcony
    float bal=step(.5,fract((id.x+floor(own/33.))*.5+.01));vec2 lo=mix(vec2(.28,.28),vec2(.14,.06),bal),hi=mix(vec2(.72,.80),vec2(.86,.80),bal);
    open=band(f.x,lo.x,hi.x,w.x)*band(f.y,lo.y,hi.y,w.y);float mull=band(f.x,.485,.515,w.x);open*=1.-mull;
    float rail=bal*band(f.x,.06,.94,w.x)*band(f.y,.0,.34,w.y),slab=bal*band(f.x,.04,.96,w.x)*band(f.y,-.1,.05,w.y);
    alb=mix(alb,alb*.78,bal*band(f.x,.06,.94,w.x)*band(f.y,.34,.86,w.y)*(1.-open));open*=1.-rail*.75;alb=mix(alb,vHue*1.12+.03,slab);
    alb*=1.-.16*band(f.y,.80,.86,w.y)*band(f.x,lo.x,hi.x,w.x);open=mix(open,.30,far);
   }else if(k<2.5){open=(1.-band(f.x,-.1,.06,w.x))*(1.-band(f.y,-.1,.12,w.y));open=mix(open,.82,far);}
   else{open=band(f.y,.30,.80,w.y)*(1.-band(f.x,-.1,.03,w.x));open=mix(open,.48,far);}
   if(y<4.2&&k<2.5){float s=band(y,.35,3.1,.05)*band(fract(u/W*max(1.,floor(W/5.))),.06,.94,.02);open=s;r=.3;alb=mix(alb*.8,vec3(.55,.20,.08)*(.5+vHow.y),band(y,3.15,3.9,.05)*step(.35,vHow.z));}
   vec3 R=reflect(-V,n);float tilt=(h1(id*1.7+3.)-.5)*.10,fr=.10+.62*pow(1.-max(dot(n,V),0.),3.);R.y=abs(R.y+tilt);
   vec3 inside=mix(vec3(.035,.045,.055),vec3(.42,.38,.32),step(.66,r)*step(k,1.5)*.55);inside=mix(inside,vec3(.05,.10,.14),step(1.5,k)*step(k,2.5));
   float az=atan(R.z,R.x)*5.,ridge=.10+.34*vn(vec2(floor(az*3.)*1.7,own))+.10*vn(vec2(az*9.,own));vec3 town=mix(vec3(.13,.15,.18),vec3(.34,.33,.31),h1(vec2(floor(az*3.),own)))*(.8+.3*step(.5,fract(R.y*26.)));vec3 mirror=mix(town,skyAt(R),smoothstep(ridge-.02,ridge+.02,R.y))*(.80+.25*h1(id+own));
   alb=mix(alb*(.93+.10*vn(vec2(u,y)*.35)),inside,open);shine=mirror*open*(k>1.5?fr+.24:fr+.08);glass=open;ao=mix(.55,1.,smoothstep(0.,9.,y));
  }
 }else if(k>3.5&&k<4.5){float y=vL.y/vS.y+.5;alb=mix(alb,vec3(.03,.035,.04),vHow.y);shine=skyAt(reflect(-V,n))*(.10+.12*vHow.y);
 }else if(k>4.5&&k<5.5){ // leaves: small tilted flakes, ragged at the outline
  float z=20./clamp(vS.x*1.5+.62,.8,3.2);vec3 a=abs(n);vec2 t=(a.y>a.x&&a.y>a.z?vP.xz:a.x>a.z?vP.zy:vP.xy)*z,i0=floor(t),best=vec2(0.);float d0=9.;
  for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=i0+vec2(float(x),float(y)),o=g+vec2(h1(g),h1(g+7.7))-t;float d=dot(o,o);if(d<d0){d0=d;best=g;}}
  float leaf=h1(best+3.3),fw=clamp(max(length(dFdx(t)),length(dFdy(t))),0.,1.);if(abs(dot(n,V))<.42*leaf+.10)discard;
  alb=vHue*mix(.55+.9*leaf,1.,fw*.8)*mix(vec3(1.),vec3(1.25,1.08,.8),h1(best+9.1)*(1.-fw));n=normalize(n+(vec3(h1(best),h1(best+1.7),h1(best+5.1))-.5)*1.5*(1.-fw*.6));ao=(.40+.60*clamp(vL.y/vS.y+.5,0.,1.))*mix(smoothstep(.75,.12,d0)*.55+.45,.85,fw);
 }else if(k>5.5){
  vec2 c=mod(vP.xz-(${ROAD.toFixed(1)})+${(STEP/2).toFixed(1)},${STEP.toFixed(1)})-${(STEP/2).toFixed(1)},a=abs(c);vec2 w=max(fwidth(vP.xz),vec2(.002));float near=min(a.x,a.y),road=1.-smoothstep(4.6-w.x,4.6+w.x,near),walk=1.-smoothstep(7.5-w.x,7.5+w.x,near);
  float tile=band(fract(vP.x*.8),.03,.97,w.x)*band(fract(vP.z*.8),.03,.97,w.y);vec3 lot=mix(vec3(.30,.295,.28),vec3(.10,.17,.05),step(.58,h1(floor((vP.xz-(${ROAD.toFixed(1)}))/${STEP.toFixed(1)})+4.)))*(.8+.4*fbm(vP.xz*.4));
  alb=mix(lot,vec3(.42,.40,.375)*mix(.86,1.,tile)*(.9+.2*vn(vP.xz*.7)),walk);alb=mix(alb,vec3(.095,.098,.105)*(.82+.36*fbm(vP.xz*.55)),road);
  bool cross=max(a.x,a.y)<8.6;float along=a.x<a.y?vP.z:vP.x,side=a.x<a.y?c.x:c.y,ww=max(w.x,w.y);
  if(!cross){float line=band(side,-.09,.09,ww)*band(fract(along/5.),.0,.5,ww/5.)+band(abs(side),4.15,4.28,ww);alb=mix(alb,vec3(.72,.70,.64),clamp(line,0.,1.)*road*.85);}
  else if(near<4.4&&max(a.x,a.y)>5.4&&max(a.x,a.y)<8.2){alb=mix(alb,vec3(.74,.73,.69),band(fract((a.x<a.y?c.x:c.y)/1.1),.0,.5,ww/1.1)*.85);}
  ao=mix(1.,.82,smoothstep(4.2,4.6,near)*(1.-smoothstep(4.6,5.2,near)));
 }
 float nl=max(dot(n,sunAt),0.),lit=nl>0.?sunlit(vP,normalize(vN)):0.;vec3 light=vec3(1.,.88,.70)*2.55*nl*lit+mix(vec3(.42,.38,.33)*.42,vec3(.52,.70,1.)*.62,.5+.5*n.y)*ao;
 if(k<5.5&&k>.5&&k<3.5||k<.5)alb*=.80;vec3 c=alb*light*(1.-.35*glass)+shine*mix(.65,1.,lit);if(k>4.5&&k<5.5)c+=alb*vec3(.9,1.,.4)*.35*max(dot(-V,sunAt),0.);
 float dist=length(vP.xz);c=mix(c,vec3(.72,.82,.93)*1.12,1.-exp(-pow(dist/430.,1.5)));gl_FragColor=vec4(shown(c),1.);}`
let seed=77;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd(),pick=l=>l[Math.floor(rnd()*l.length)],shade=(c,k)=>c.map(v=>v*k)
const plaster=[[.74,.70,.62],[.66,.58,.48],[.80,.78,.74],[.56,.35,.26],[.62,.63,.62],[.72,.60,.46],[.48,.46,.44],[.78,.72,.58]],steel=[[.30,.34,.38],[.22,.25,.29],[.46,.47,.47],[.36,.31,.27]]
function build(kit){
 let group=new T.Scene(),mat=new T.ShaderMaterial({uniforms:C,vertexShader:vert,fragmentShader:frag(kit.noise,kit.tone)}),boxes=[],small=[],crowns=[]
 // [x, bottom, z, width, height, depth, colour, kind, seed, extra, turn]
 let ours=0,add=(l,x,y,z,w,h,d,hue,k=0,a=rnd(),b=rnd(),turn=0)=>l.push({x,y:y+h/2,z,w,h,d,hue,how:[k,a,b,ours],turn})
 let tree=(x,z,s,y=DOWN)=>{add(small,x,y,z,.16*s,1.9*s,.16*s,[.20,.14,.09]);let g=pick([[.10,.19,.045],[.13,.22,.05],[.085,.165,.06]]);let n=lite?6:9;for(let i=0;i<n;i++){let r=R(.62,1.05)*s,a=i*2.4,e=R(.5,1.15)*(i?1:0);crowns.push({x:x+Math.cos(a)*e*s,y:y+R(2.1,3.9)*s,z:z+Math.sin(a)*e*s,w:r*2,h:r*1.6,d:r*2,hue:g,how:[5,rnd(),0,0],turn:R(0,6)})}}
 let house=(x,z,w,d,h,far)=>{
  let tall=h>42,k=tall?pick([2,2,3]):h>24?pick([1,1,3,2]):1,hue=k===1?pick(plaster):pick(steel).map(v=>v*(k===3?1.7:1)),y=DOWN,q=rnd(),b=rnd()
  if(tall&&rnd()<.6){let p=h*R(.18,.3);add(boxes,x,y,z,w,p,d,hue,k,q,b);w*=.74;d*=.74;y+=p;h-=p;if(rnd()<.5){let t=h*.72;add(boxes,x,y,z,w,t,d,hue,k,q,b);y+=t;h-=t;w*=.72;d*=.72}}
  add(boxes,x,y,z,w,h,d,hue,k,q,b);let top=y+h;if(far)return
  // what stands on a roof
  add(small,x+R(-.2,.2)*w,top,z+R(-.2,.2)*d,Math.min(4.5,w*.35),2.6,Math.min(3.6,d*.3),hue.map(v=>v*.92));for(let i=0;i<3+rnd()*4;i++)add(small,x+R(-.4,.4)*w,top,z+R(-.4,.4)*d,R(.9,1.8),R(.7,1.2),R(.8,1.5),[.56,.57,.57])
  if(rnd()<.35)for(let i=0;i<4;i++){let a=x+R(-.38,.38)*w,c=z+R(-.38,.38)*d;add(small,a,top,c,1.5,.45,1.5,[.36,.24,.16]);crowns.push({x:a,y:top+.95,z:c,w:1.5,h:1.4,d:1.5,hue:[.12,.21,.05],how:[5,rnd(),0,0],turn:0})}
 }
 let N=lite?7:9
 for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){
  if(i===0&&j===0)continue;let x0=ROAD+i*STEP+7.5,z0=ROAD+j*STEP+7.5,S=STEP-15,cx=x0+S/2,cz=z0+S/2,r=Math.hypot(cx,cz),far=r>170,park=i===-1&&j===1||i===2&&j===-1||rnd()<.05
  if(park&&!far){for(let n=0;n<16;n++)tree(x0+R(2,S-2),z0+R(2,S-2),R(1.1,1.8));continue}
  // a downtown some way off, lower houses close by
  let core=Math.exp(-(((cx+150)/90)**2+((cz+60)/80)**2))+Math.exp(-(((cx-90)/80)**2+((cz+190)/80)**2)),n=far?2:rnd()<.5?3:2,cell=S/n
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){if(n===3&&a===1&&b===1||rnd()<.05)continue;let h=(r<75?R(8,17):r<120?R(11,30):R(14,42))+core*R(25,105);house(x0+cell*(a+.5),z0+cell*(b+.5),cell-R(.5,2),cell-R(.5,2),h,far)}
 }
 // trees along the pavements and cars in both directions
 let M=lite?2:3;for(let i=-M;i<=M;i++)for(let q=-150;q<150;q+=9.2){let at=ROAD+i*STEP,m=((q-ROAD)%STEP+STEP)%STEP;if(m<9||m>STEP-9)continue;for(let e of [-6.2,6.2]){if(at+e<30||q<0)tree(at+e,q,R(.85,1.15));if(at+e<30||q<0)tree(q,at+e,R(.85,1.15))}}
 let paints=[[.62,.62,.62],[.05,.05,.055],[.30,.31,.33],[.45,.04,.03],[.06,.12,.26],[.70,.68,.62],[.72,.30,.03]]
 for(let i=-M;i<=M;i++)for(let q=-140;q<140;q+=R(8,19))for(let e of [-1,1])for(let flat of [0,1]){let at=ROAD+i*STEP+e*2.3,s=q+R(0,5),m=((s-ROAD)%STEP+STEP)%STEP;if(m<8||m>STEP-8||rnd()<.35)continue;let [x,z]=flat?[s,at]:[at,s],c=pick(paints),put=(l,h,w,y,o,g)=>add(small,flat?x+o:x,DOWN+y,flat?z:z+o,flat?l:w,h,flat?w:l,c,4,g);put(4.3,.62,1.78,.28,0,0);put(2.3,.52,1.55,.90,-.15*e,.85);put(1.7,.05,1.45,1.42,-.15*e,0)}
 // our own balcony: a slab with tiles, a rail, and a few planters
 ours=1;let W=1.32,L=24,stone=[.36,.335,.30],iron=[.075,.075,.08]
 add(small,-W/2,-.34,L/2-W/2,W,.30,L+W,stone);add(small,L/2,-.34,-W/2,L,.30,W,stone)
 for(let q=-W;q<L;q+=.60){add(small,-W/2,-.045,q+.297,W-.02,.012,.588,shade([.40,.355,.30],R(.88,1.06)));if(q>-.1)add(small,q+.297,-.045,-W/2,.588,.012,W-.02,shade([.40,.355,.30],R(.88,1.06)))}
 ours=2;for(let y of [.06,1.02]){add(small,-W+.03,y,L/2-W/2,.045,.04,L+W,iron);add(small,L/2-W/2,y,-W+.03,L+W,.04,.045,iron)}
 for(let q=-W+.03;q<L;q+=.115){add(small,-W+.03,-.04,q,.014,1.08,.014,iron);add(small,q,-.04,-W+.03,.014,1.08,.014,iron)}
 for(let q=.4;q<L;q+=4.3)for(let side of [0,1]){let [x,z]=side?[q,-W+.27]:[-W+.27,q];add(small,x,-.03,z,side?.95:.26,.30,side?.26:.95,[.30,.17,.10]);for(let i=0;i<16;i++){let s=(i-7.5)*.056;crowns.push({x:x+(side?s:R(-.05,.05)),y:R(.28,.50),z:z+(side?R(-.05,.05):s),w:R(.14,.24),h:R(.16,.32),d:R(.14,.24),hue:pick([[.12,.22,.05],[.16,.24,.06],[.09,.18,.06]]),how:[5,rnd(),0,2],turn:R(0,6)})}}
 let O=new T.Object3D(),make=(g,list,shade)=>{
  g=g.clone();g.setAttribute('hue',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(q=>q.hue)),3));g.setAttribute('how',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(q=>q.how)),4))
  let m=new T.InstancedMesh(g,mat,list.length);list.forEach((q,i)=>{O.position.set(q.x,q.y,q.z);O.rotation.set(0,q.turn,0);O.scale.set(q.w,q.h,q.d);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.frustumCulled=false;group.add(m);return m}
 let box=new T.BoxGeometry(1,1,1),cast=[make(box,boxes),make(box,small),make(new T.IcosahedronGeometry(.5,1),crowns)]
 let g=new T.PlaneGeometry(1500,1500);g.rotateX(-Math.PI/2);let n=g.attributes.position.count;g.setAttribute('hue',new T.Float32BufferAttribute(new Float32Array(n*3),3));g.setAttribute('how',new T.Float32BufferAttribute(Array.from({length:n},()=>[6,0,0,0]).flat(),4));let floor=new T.Mesh(g,mat);floor.position.y=DOWN;floor.updateMatrix();g.translate(0,DOWN,0);floor.position.y=0;floor.frustumCulled=false;group.add(floor)
 let sky=kit.sky(sun);group.add(sky)
 // shadows, once
 kit.aside(()=>{let S=lite?2048:4096,t=new T.WebGLRenderTarget(S,S,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});t.depthTexture=new T.DepthTexture(S,S,T.UnsignedIntType);let r=95,cam=new T.OrthographicCamera(-r,r,r,-r,1,420);cam.position.copy(sun).multiplyScalar(200).add(new T.Vector3(-25,DOWN,-25));cam.lookAt(-25,DOWN,-25);cam.updateMatrixWorld();C.sunMat.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  let solid=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
  sky.visible=floor.visible=false;for(let m of cast)m.material=solid;renderer.setRenderTarget(t);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(group,cam);for(let m of cast)m.material=mat;sky.visible=floor.visible=true;solid.dispose();C.sunTex.value=t.depthTexture;C.sunOn.value=1})
 return {scene:group,eye:C.eye.value,look:C.look.value,mini:C.mini,bare:C.bare}
}
cityWorld=kit=>world??=build(kit)
})()
