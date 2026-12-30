// The back yard of a house on an estate, on the ground floor, built round a room at its real size: lawn, hedges and the boundary
// wall, the neighbours' houses behind it on three sides, and the back of the customer's own house on the fourth. Trees, bushes,
// flowers and blades of grass are the real models of the garden (garden.js). The room fills 0..W, 0..D; its floor is y=0.
let yardWorld=()=>null,yardPane=()=>null,yardBeds=()=>null
;(()=>{
const worlds=new Map();let serial=0
const lite=matchMedia('(max-width:760px),(pointer:coarse)').matches,sun=new T.Vector3(-.36,.84,.40).normalize()
const U={eye:{value:new T.Vector3()},look:{value:new T.Vector3()},sunAt:{value:sun},sunMat:{value:new T.Matrix4()},sunTex:{value:null},sunOn:{value:0},tint:{value:new T.Color(1,1,1)}}
const vert='attribute vec3 hue;attribute float kind;varying vec3 vP,vN,vHue;varying float vK;void main(){vP=position;vN=normal;vHue=hue;vK=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}'
// kind 0 painted or plain, 1 lawn, 2 plaster, 3 roof tiles, 4 glass, 5 leaves, 6 paving, 7 blinds and louvres
const frag=(noise,tone)=>`uniform vec3 sunAt,eye,look;uniform highp sampler2D sunTex;uniform mat4 sunMat;uniform float sunOn;varying vec3 vP,vN,vHue;varying float vK;
${noise}${tone}
float line(float x,float w,float s){float f=abs(fract(x)-.5);return smoothstep(.5-w-s,.5-w+s,f);}
float sunlit(vec3 p,vec3 n){if(sunOn<.5)return 1.;vec4 q=sunMat*vec4(p+n*.05,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;float s=0.,a=h1(gl_FragCoord.xy)*6.283;for(int i=0;i<9;i++){float t=float(i)*2.4+a;s+=step(c.z-.0016,texture2D(sunTex,c.xy+vec2(cos(t),sin(t))*sqrt((float(i)+.5)/9.)*.0011).r);}return s/9.;}
void main(){vec3 n=normalize(vN),n0=n,V=length(look)>.5?-look:normalize(eye-vP),a=vHue,add=vec3(0.);if(dot(n,V)<0.&&vK>4.5&&vK<5.5)n=-n;float k=floor(vK+.5),wrap=0.,u=abs(n.x)>abs(n.z)?vP.z:vP.x,px=fwidth(u);
 if(k==1.){float d=length(vP.xz),m=fbm(vP.xz*.7);a=mix(vec3(.105,.185,.040),vec3(.205,.275,.070),m)*(.72+.56*mix(vn(vP.xz*38.),.5,smoothstep(4.,22.,d)))*(.9+.2*vn(vP.xz*6.));}
 else if(k==2.){a*=.93+.10*fbm(vP.xy*1.3+vP.z*1.1)+.03*vn(vec2(u,vP.y)*22.);a*=mix(.78,1.,smoothstep(0.,.6,vP.y+.12*vn(vec2(u*3.,1.))));a*=1.-.16*smoothstep(.62,.86,vn(vec2(u*2.6,vP.y*.35)))*smoothstep(0.,3.,vP.y);float g=1.-smoothstep(.004,.02,px);n=normalize(n+g*.07*vec3(vn(vec2(u,vP.y)*90.)-.5,vn(vec2(vP.y,u)*90.)-.5,vn(vec2(u,vP.y)*70.+5.)-.5));}
 else if(k==3.){float s=max(fwidth(vP.y*4.6),.001),r=line(vP.y*4.6,.07,s),c=line((abs(n.x)>abs(n.z)?vP.z:vP.x)*3.1+floor(vP.y*4.6)*.5,.04,max(fwidth(u*3.1),.001));a*=(.84+.32*h1(floor(vec2(u*3.1+floor(vP.y*4.6)*.5,vP.y*4.6))))*(1.-.42*r*(1.-smoothstep(.2,.8,s)))*(1.-.25*c*(1.-smoothstep(.2,.8,s)));float q=fract(u*3.1+floor(vP.y*4.6)*.5)-.5,e=1.-smoothstep(.15,.7,s);vec3 al=abs(n0.x)>abs(n0.z)?vec3(0.,0.,1.):vec3(1.,0.,0.);n=normalize(n+al*sin(q*6.283)*.55*e+vec3(0.,(fract(vP.y*4.6)-.5)*.35*e,0.));a*=.82+.36*fbm(vP.xz*.9+vP.y);}
 else if(k==4.){vec3 r=reflect(-V,n);float f=.10+.75*pow(1.-max(dot(n,V),0.),4.);add=mix(vec3(.62,.72,.84),vec3(.30,.50,.86),clamp(r.y*1.4,0.,1.))*f;a=mix(vec3(.045,.055,.065),vec3(.42,.40,.35)*(.8+.2*sin(u*46.)),step(.56,fract(u*.62+.13))*.8);}
 else if(k==5.){a*=.70+.62*vn(vP.xz*5.+vP.y*3.);wrap=.45;}
 else if(k==6.){vec2 g=vP.xz/.6;float s=max(fwidth(g.x),fwidth(g.y)),j=max(line(g.x+.5,.012,s),line(g.y+.5,.012,s));a*=(.90+.2*h1(floor(g)))*(.93+.14*fbm(vP.xz*3.))*(1.-.45*j*(1.-smoothstep(.1,.5,s)));}
 else if(k==7.){a*=1.-.34*line(vP.y*17.,.16,max(fwidth(vP.y*17.),.001));}
 float nl=dot(n,sunAt),lit=nl>-wrap?sunlit(vP,n):0.,ao=1.;if(n.y>.8&&vP.y<.05)ao=1.;
 vec3 c=a*(vec3(1.,.93,.80)*2.05*clamp((nl+wrap)/(1.+wrap),0.,1.)*lit+mix(vec3(.40,.38,.30)*.55,vec3(.62,.78,1.)*.70,.5+.5*n.y)*ao)+add*mix(.7,1.,lit);if(k==5.)c+=a*vec3(.9,1.,.35)*.55*max(dot(-V,sunAt),0.)*lit;
 c=mix(c,vec3(.74,.85,.97),1.-exp(-length(vP.xz)*.0042));gl_FragColor=vec4(shown(c),1.);}`
function build(kit,{W,D,open}){
 const pane=open==='pane',parts=kit.parts(),V={...U,sunMat:{value:new T.Matrix4()},sunTex:{value:null},sunOn:{value:0},eye:{value:new T.Vector3()},look:{value:new T.Vector3()}},mats=kit.flora(V),leaves=[],solids=[]
 let seed=41;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd(),pick=l=>l[Math.floor(rnd()*l.length)]
 let P=[],N=[],H=[],K=[],I=[],side='B',own=[0,0]
 // everything is given as if it stood behind the back wall (z<0) and turned to the side it belongs to
 const turnP={B:p=>p,L:p=>[p[2],p[1],p[0]],R:p=>[W-p[2],p[1],p[0]],F:p=>[p[0],p[1],D-p[2]]},turnN={B:n=>n,L:n=>[n[2],n[1],n[0]],R:n=>[-n[2],n[1],n[0]],F:n=>[n[0],n[1],-n[2]]},span=()=>side==='B'||side==='F'?W:D
 let group=new T.Scene()
 let poly=(pts,n,hue,k)=>{let o=P.length/3;pts=pts.map(turnP[side]);n=turnN[side](n);for(let p of pts){P.push(...p);N.push(...n);H.push(...hue);K.push(k)}for(let i=2;i<pts.length;i++)I.push(o,o+i-1,o+i)}
 let box=(x0,x1,y0,y1,z0,z1,hue,k=0,top=k)=>{poly([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],hue,k);poly([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[0,0,-1],hue,k);poly([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],hue,k);poly([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[1,0,0],hue,k);poly([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0],hue,top);if(y0>.05)poly([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],hue,k)}
 // a plant of the garden at a height in metres
 let tall=k=>{let g=parts[k+'_leaf'];if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox.max.y},tintOf=m=>c=>{m.onBeforeRender=()=>{V.tint.value.copy(c);m.material.uniformsNeedUpdate=true};return m}
 let plant=(kind,x,z,h,tint=[1,1,1],sy=1,y=-.1)=>{let [X,,Z]=turnP[side]([x,0,z]),s=h/tall(kind)/sy,r=R(0,6.28);for(let [k,m,l] of [['_wood',mats.wood(parts[kind+'_wood'].uvs),solids],['_leaf',mats.leaf,leaves]]){let q=new T.Mesh(parts[kind+k],m);q.position.set(X,y,Z);q.rotation.y=r;q.scale.set(s,s*sy,s);q.updateMatrix();q.matrixAutoUpdate=false;tintOf(q)(new T.Color(...(l===leaves?tint:[1,1,1])));group.add(q);l.push(q)}}
 let many=(g,m,list,cell,cast)=>{if(!list.length)return;let bins=new Map(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),c=new T.Color();for(let q of list){let k=Math.floor(q.x/cell)+'/'+Math.floor(q.z/cell);(bins.get(k)||bins.set(k,[]).get(k)).push(q)}for(let l of bins.values()){let q=new T.InstancedMesh(g,m,l.length);l.forEach((o,i)=>{E.set(o.lean||0,o.r,0);M.compose(new T.Vector3(o.x,o.y,o.z),Q.setFromEuler(E),new T.Vector3(o.s,o.sy||o.s,o.s));q.setMatrixAt(i,M);q.setColorAt(i,c.setRGB(...(o.tint||[1,1,1])))});q.computeBoundingSphere();q.matrixAutoUpdate=false;tintOf(q)(new T.Color(1,1,1));group.add(q);if(cast)leaves.push(q)}}
 let greens=[[1,1,.92],[.90,1,.84],[1.10,1.02,.80],[.84,.96,.84]],hues=[[.80,.78,.72],[.78,.20,.32],[.90,.52,.07],[.84,.42,.55],[.62,.52,.82]]
 let white=[.66,.65,.61],frame=[.10,.10,.105]
 let win=(x,y,z,w,h,awn)=>{box(x-w/2-.05,x+w/2+.05,y-.05,y+h+.05,z-.02,z+.045,white);poly([[x-w/2,y,z+.05],[x+w/2,y,z+.05],[x+w/2,y+h,z+.05],[x-w/2,y+h,z+.05]],[0,0,1],[.1,.1,.1],4);let n=w>1.3?3:2;for(let i=0;i<=n;i++){let q=x-w/2+w*i/n;box(q-.022,q+.022,y,y+h,z+.045,z+.075,frame)}box(x-w/2,x+w/2,y,y+.045,z+.045,z+.075,frame);box(x-w/2,x+w/2,y+h-.045,y+h,z+.045,z+.075,frame);if(awn)box(x-w/2-.25,x+w/2+.25,y+h+.22,y+h+.30,z,z+.75,[.62,.61,.58],2)}
 let roof=(x0,x1,z0,z1,y,rise,hue)=>{let e=.55;x0-=e;x1+=e;z0-=e;z1+=e;let d=(z1-z0)/2,zc=(z0+z1)/2,rx=Math.min(d,(x1-x0)/2-.4),q=Math.hypot(d,rise),A=[x0+rx,y+rise,zc],B=[x1-rx,y+rise,zc],ry=Math.hypot(rx,rise)
  poly([[x0,y,z1],[x1,y,z1],B,A],[0,d/q,rise/q],hue,3);poly([[x0,y,z0],[x1,y,z0],B,A],[0,d/q,-rise/q],hue,3);poly([[x0,y,z0],[x0,y,z1],A],[-rise/ry,rx/ry,0],hue,3);poly([[x1,y,z0],[x1,y,z1],B],[rise/ry,rx/ry,0],hue,3);box(x0+.02,x1-.02,y-.20,y+.02,z0+.02,z1-.02,white)}
 let walls=[[.62,.57,.48],[.66,.64,.60],[.52,.47,.38],[.57,.56,.54]],tiles=[[.20,.17,.155],[.33,.16,.10],[.19,.20,.22]]
 let house=(x0,w,z1,d,deep)=>{let c=pick(walls),t=pick(tiles),x1=x0+w,z0=z1-d,two=rnd()<.8,H2=two?6.1:3.2,base=c.map(v=>v*.70)
  box(x0,x1,-.12,H2,z0,z1,c,2);box(x0-.01,x1+.01,-.12,.42,z0,z1+.02,base,2);if(two)box(x0-.03,x1+.03,3.02,3.16,z0,z1+.04,white);roof(x0,x1,z0,z1,H2,Math.min(2.2,d*.24),t);if(deep)return
  let n=w>7?3:2;for(let f=0;f<(two?2:1);f++)for(let i=0;i<n;i++){let x=x0+w*(i+.5)/n;if(!f&&i===1){box(x-.48,x+.48,-.05,2.08,z1,z1+.05,[.36,.25,.17]);box(x-.75,x+.75,2.30,2.38,z1,z1+1.0,[.60,.59,.57],2);continue}let W=i%2?.7:1.7;win(x,f?4.0:1.05,z1,W,f?1.35:1.25,!f)}
  // what hangs on the back of a house: pipes and the outdoor unit of an air conditioner
  box(x1-.32,x1-.22,-.1,H2-.1,z1,z1+.10,white);let ax=x0+w*(n===3?.335:.5);if(two){box(ax-.42,ax+.42,3.40,4.0,z1+.08,z1+.40,white);box(ax-.36,ax+.18,3.45,3.95,z1+.40,z1+.415,[.32,.32,.33],7);box(ax-.45,ax+.45,3.34,3.40,z1,z1+.42,[.35,.35,.36])}}
 // ---- the sides. F: how far the boundary wall is from the room
 const F=3.4,sides=pane?['B','L']:['B','L','R'],flowers=[],tufts=[],blades=[],put=(l,x,z,o)=>{let [X,,Z]=turnP[side]([x,0,z]);l.push({x:X,z:Z,y:-.1,r:R(0,6.28),...o})}
 for(let s of sides){side=s;let n=span(),shown=pane||open['BLRF'.indexOf(s)]==='1',A=-F,B=n+F
  for(let x=A;x<B-.05;x+=2.5){let e=Math.min(2.5,B-x);box(x,x+e,-.12,1.86,-F-.09,-F,[.60,.57,.51],2);box(x-.11,x+.11,-.12,1.98,-F-.13,-F+.045,[.55,.52,.46],2);box(x-.15,x+.15,1.98,2.04,-F-.17,-F+.085,white)}box(A,B,1.86,1.93,-F-.12,-F+.03,white)
  // what grows along the wall: a clipped hedge, flowers in front of it, a few young trees
  for(let x=A+.45;x<B-.3;x+=R(.55,.75)){if(rnd()<.07)continue;plant(rnd()<.72?'bush':'low',x,-F+.52+R(-.06,.06),R(.75,1.05),pick(greens),R(.95,1.15))}
  for(let x=A+.5;x<B-.4;x+=R(.18,.4)){if(rnd()<.4)continue;let c=hues[Math.floor((x+90)/2.3)%5],k=R(.16,.25);put(flowers,x,-F+1.02+R(-.14,.14),{s:k,sy:k*R(1,1.25),lean:R(-.14,.14),tint:c.map(v=>v*R(.86,1.06))})}
  for(let x=A+.4;x<B-.3;x+=R(.10,.24)){let k=R(.2,.42);put(tufts,x,-F+1.0+R(-.3,.24),{s:k*.8,sy:k,tint:[[.62,.85,.26],[.75,.82,.30],[.50,.76,.30]][Math.floor(rnd()*3)]})}
  let k=0;for(let x=A+1.1+R(0,.5);x<B-.8;x+=R(2.8,3.6))plant(k++%2?'young':'ash',x,-F+R(.95,1.15),R(3.3,4.2),pick(greens))
  for(let x=A-2;x<B+3;x+=R(3.4,5.2))plant(pick(['ash','oak','young']),x,-F-R(1.0,1.5),R(4.2,5.8),pick(greens))
  // stepping stones over the lawn, where the side is open
  if(shown&&!pane)for(let x=.5;x<n-.2;x+=.72){let z=-1.35+.18*Math.sin(x*1.4),q=14,r=R(.24,.29),o=[];for(let i=0;i<q;i++){let a=i/q*6.283,e=r*(1+.10*Math.sin(a*3+x*7));o.push([x+Math.cos(a)*e,-.065,z+Math.sin(a)*e*.85])}poly(o,[0,1,0],[.36,.345,.315],2);for(let i=0;i<q;i++){let p=o[i],e=o[(i+1)%q];poly([[p[0],-.12,p[2]],[e[0],-.12,e[2]],e,p],[Math.cos((i+.5)/q*6.283),0,Math.sin((i+.5)/q*6.283)],[.28,.27,.25],0)}}
  if(shown||pane)for(let x=A+.1;x<B;x+=lite?.17:.125)for(let z=-F+.85;z<(pane?-1.2:-.02);z+=lite?.17:.125)put(blades,x+R(-.06,.06),z+R(-.06,.06),{y:-.108,s:1,sy:R(.7,1.12),tint:[1+.10*Math.sin(x*.9+z*.4),1+.05*Math.sin(z*.8),1]})
  let x=A-R(1,3);while(x<B+9){let w=R(7.2,9.4);house(x,w,-F-2.5-R(0,.7),R(6.5,8));x+=w+R(1.9,2.8)}
  x=A-12;while(x<B+14){let w=R(8,10);house(x,w,-F-17-R(0,2),8,true);x+=w+R(2,3.5)}
 }
 if(pane){for(let s of ['B','L']){side=s;poly([[-1.15,-.05,-1.15],[span(),-.05,-1.15],[span(),-.05,0],[0,-.05,0]],[0,1,0],[.50,.48,.44],6)}}
 side='B';poly([[-260,-.12,-260],[260,-.12,-260],[260,-.12,260],[-260,-.12,260]],[0,1,0],[.1,.2,.05],1)
 let shadowEnd=I.length
 // ---- the back of the customer's own house: a paved terrace, sliding doors, windows upstairs
 if(!pane){side='F';let c=[1.02,.93,.80],z=-1.75,x0=-Math.max(2.4,(9.6-W)/2),x1=W-x0,mid=W/2,h=6.1;box(x0,x1,-.12,h,z-8,z,c,2);box(x0-.02,x1+.02,-.12,.36,z,z+.03,c.map(v=>v*.7),2);box(x0-.04,x1+.04,3.0,3.14,z,z+.05,white);roof(x0,x1,z-8,z,h,2.1,[.20,.17,.155])
  poly([[x0,-.055,z],[x1,-.055,z],[x1,-.055,.0],[x0,-.055,.0]],[0,1,0],[.50,.48,.44],6);poly([[x0,-.12,0],[x1,-.12,0],[x1,-.055,0],[x0,-.055,0]],[0,0,1],[.42,.40,.36],0)
  win(mid,-.02,z,Math.min(3.0,Math.max(1.8,W*.5)),2.25);box(mid-1.9,mid+1.9,2.46,2.56,z,z+.60,[.60,.59,.57],2);for(let k of [-1,1]){win(mid+k*(x1-x0)*.36,1.05,z,1.1,1.2);win(mid+k*(x1-x0)*.27,3.95,z,1.7,1.4);box(mid+k*2.15-.05,mid+k*2.15+.05,1.95,2.18,z,z+.12,[.10,.10,.105])}box(x1-.3,x1-.2,-.1,h-.1,z,z+.1,white)
  let ax=x0+.75;box(ax-.42,ax+.42,.02,.62,z+.06,z+.38,white);box(ax-.36,ax+.18,.07,.57,z+.38,z+.395,[.32,.32,.33],7)}
 let g=new T.BufferGeometry();for(let [k,a,n] of [['position',P,3],['normal',N,3],['hue',H,3],['kind',K,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(I)
 let mat=new T.ShaderMaterial({uniforms:V,vertexShader:vert,fragmentShader:frag(kit.noise,kit.tone),side:T.DoubleSide}),mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;group.add(mesh)
 many(parts.flower,mats.petal,flowers,3,true);many(parts.tuft,mats.tuft,tufts,3,true);if(blades.length)many(blade(kit),mats.blade,blades,2.2,false)
 let sky=kit.sky(sun);group.add(sky);group.updateMatrixWorld(true);group.matrixWorldAutoUpdate=false
 // shadows, once: of the walls, the houses next door and every leaf
 kit.aside(()=>{let S=lite?2048:4096,t=new T.WebGLRenderTarget(S,S,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});t.depthTexture=new T.DepthTexture(S,S,T.UnsignedIntType);let r=pane?20:Math.max(W,D)/2+13,cam=new T.OrthographicCamera(-r,r,r,-r,1,160),mid=pane?new T.Vector3(4,0,4):new T.Vector3(W/2,0,D/2);cam.position.copy(sun).multiplyScalar(80).add(mid);cam.lookAt(mid);cam.updateMatrixWorld();V.sunMat.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  let solid=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}),[dl,ds]=kit.shades(),keep=new Map(group.children.map(m=>[m,m.material]));for(let m of group.children){m.visible=m===mesh||leaves.includes(m)||solids.includes(m);m.material=m===mesh?solid:leaves.includes(m)?dl:ds}
  g.setDrawRange(0,shadowEnd);renderer.setRenderTarget(t);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(group,cam);g.setDrawRange(0,Infinity);for(let m of group.children){m.visible=true;m.material=keep.get(m)}solid.dispose();V.sunTex.value=t.depthTexture;V.sunOn.value=1})
 return {scene:group,eye:V.eye.value,look:V.look.value,serial:++serial,free(){g.dispose();mat.dispose();V.sunTex.value?.dispose();group.traverse(m=>m.isInstancedMesh&&m.dispose())}}
}
let bladeGeo=null;const blade=kit=>bladeGeo??=(()=>{let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd();let P=[],N=[],UV=[],X=[],I=[];for(let i=0;i<(lite?16:24);i++){let a=rnd()*6.283,q=Math.sqrt(rnd())*.115,x=Math.cos(a)*q,z=Math.sin(a)*q,f=rnd()*6.283,w=R(.0028,.0046),H=.062*R(.6,1.15),b=H*R(.12,.55),c=Math.cos(f),e0=Math.sin(f),k=P.length/3,v=rnd();for(let [t,ww] of [[0,1],[.55,.8],[1,0]]){let y=H*t*(1-.12*t),o=b*t*t;for(let e of ww?[-1,1]:[0]){P.push(x+c*o-e0*w*ww*e,y,z+e0*o+c*w*ww*e);N.push(c*.35-e0*e*.25,1,e0*.35+c*e*.25);UV.push(0,0);X.push(t,0,v*v,0)}}I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}return kit.shapeOf(P,N,UV,X,I)})()
// the plants have to be there first; the picture is drawn again when they are
let asked=0;const have=kit=>{if(kit.parts().bush_leaf&&kit.shades()[0])return true;if(!asked){asked=1;kit.assets().then(()=>{stageResize();if(typeof stage!=='undefined')stage?.refresh()}).catch(e=>console.warn('yard',e))}return false}
yardWorld=(kit,q)=>{if(!have(kit))return null;let k=[q.W,q.D,q.open].join(),w=worlds.get(k);if(!w){while(worlds.size>2){let [a,b]=worlds.entries().next().value;b.free();worlds.delete(a)}worlds.set(k,w=build(kit,q))}return w}
// Planting along the walls of a garden somebody walks through, wherever nothing stands and no door is: real plants in a low
// bed, part of the room itself. They belong to the picture of the garden, not to what the customer has placed.
yardBeds=(scene,v,own)=>{
 let kit=gardenFrame.kit;if(!kit||!renderer||v.kind!=='garden')return;if(!have(kit)){kit.assets().then(()=>{if(scene.parent!==undefined&&!scene.userData.gone&&!scene.userData.beds){yardBeds(scene,v,own);stageResize()}});return}
 scene.userData.beds=true;let parts=kit.parts(),V={...U,sunMat:{value:new T.Matrix4()},sunTex:{value:null},sunOn:{value:0},eye:{value:new T.Vector3()},look:{value:new T.Vector3()},tint:{value:new T.Color(1,1,1)}},mats=kit.flora(V),seed=Math.round(v.w*310+v.d*170)+9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd(),pick=l=>l[Math.floor(rnd()*l.length)]
 let things=Object.values(readLayout(layoutKey(v))).filter(r=>r?.added&&!r.removed&&r.v&&products[r.v.id]&&!products[r.v.id].drape),soil=[],edge=[],see=(m,c)=>{m.onBeforeRender=(_,__,cam)=>{V.eye.value.setFromMatrixPosition(cam.matrixWorld);V.tint.value.copy(c);m.material.uniformsNeedUpdate=true};m.userData.beam=true;scene.add(m)},white=new T.Color(1,1,1)
 let plant=(kind,x,z,h,tint)=>{let g=parts[kind+'_leaf'];if(!g.boundingBox)g.computeBoundingBox();let s=h/g.boundingBox.max.y,r=R(0,6.28);for(let [k,m,c] of [['_wood',mats.wood(parts[kind+'_wood'].uvs),white],['_leaf',mats.leaf,new T.Color(...tint)]]){let q=new T.Mesh(parts[kind+k],m);q.position.set(x,.03,z);q.rotation.y=r;q.scale.setScalar(s);see(q,c)}}
 let flowers=[],tufts=[],greens=[[1,1,.92],[.90,1,.84],[1.10,1.02,.80]],hues=[[.80,.78,.72],[.78,.20,.32],[.90,.52,.07],[.84,.42,.55],[.62,.52,.82]]
 for(let w of [...roomShape(v).walls,...roomShape(v).open]){if(w.k==='F'||w.gap<999||sideOf(v,w.key)!=='wall'||w.len<1)continue;let n=wallWay[w.k],flat=alongX(w.k),deep=.40,at=(u,d)=>flat?[u,w.p+n[1]*d]:[w.p+n[0]*d,u],free=u=>things.every(r=>{let a=r.deg*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),hx=(r.v.w*c+r.v.d*s)/200+.16,hz=(r.v.w*s+r.v.d*c)/200+.16,[x,z]=at(u,deep/2),reach=isDoor(r.v)?.6:.12;return Math.abs(x-(r.x||0))>hx+(flat?.05:reach)||Math.abs(z-(r.z||0))>hz+(flat?reach:.05)})
  let runs=[],cur=null;for(let u=w.a+.02;u<w.b-.02;u+=.1){if(free(u+.05)){if(cur)cur[1]=u+.1;else runs.push(cur=[u,u+.1])}else cur=null}
  for(let [a,b] of runs){if(b-a<.7)continue;b=Math.min(b,w.b-.01);let m=(a+b)/2,L=b-a,[x,z]=at(m,deep/2),[ex,ez]=at(m,deep+.03);soil.push([x,.02,z,flat?L:deep,.05,flat?deep:L,.004]);edge.push([ex,.035,ez,flat?L:.06,.09,flat?.06:L,.008])
   for(let u=a+.22;u<b-.12;u+=R(.42,.62)){let [x,z]=at(u,R(.15,.21));plant(rnd()<.6?'bush':'low',x,z,R(.48,.80),pick(greens))}
   if(L>1.8){let [x,z]=at(a+L*R(.18,.32),.2);plant('young',x,z,R(1.9,2.5),pick(greens));if(L>4){let [x,z]=at(a+L*R(.68,.84),.2);plant('ash',x,z,R(2.0,2.7),pick(greens))}}
   for(let u=a+.08;u<b-.05;u+=R(.09,.2)){let [x,z]=at(u,R(.26,.37));if(rnd()<.55){let c=hues[Math.floor((u+90)/1.6)%5],k=R(.14,.21);flowers.push([x,z,k,c.map(v=>v*R(.86,1.06))])}else{let k=R(.18,.32);tufts.push([x,z,k,pick([[.62,.85,.26],[.75,.82,.30],[.50,.76,.30]])])}}}}
 if(soil.length)for(let [l,c] of [[soil,'#4a3526'],[edge,'#a89f92']]){let m=new T.Mesh(own(bars(l)),partMat(c,'stone',0));m.receiveShadow=true;m.userData.beam=true;scene.add(m)}
 let E=new T.Euler(),Q=new T.Quaternion(),M=new T.Matrix4(),c=new T.Color();for(let [l,g,m] of [[flowers,parts.flower,mats.petal],[tufts,parts.tuft,mats.tuft]]){if(!l.length)continue;let q=new T.InstancedMesh(g,m,l.length);l.forEach(([x,z,k,t],i)=>{E.set(R(-.14,.14),R(0,6),0);q.setMatrixAt(i,M.compose(new T.Vector3(x,.035,z),Q.setFromEuler(E),new T.Vector3(k,k*1.15,k)));q.setColorAt(i,c.setRGB(...t))});q.frustumCulled=false;own({dispose(){q.dispose()}});see(q,white)}
}
yardPane=kit=>yardWorld(kit,{W:18,D:18,open:'pane'})

})()
