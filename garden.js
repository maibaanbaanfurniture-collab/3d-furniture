// The garden outside the windows and doors: a real 3D place round the two walls that carry them, seen through the opening
// with the camera of the room. Trees, bushes, flowers and rocks come from ez-tree (MIT, Daniel Greenheck), packed by tools/garden.
// Coordinates: the outer corner of the house is 0,0,0; the house fills x>0,z>0; the floor of the room is y=0.
let gardenFrame=()=>{},surround=()=>false,gardenPane
;(()=>{
const lite=matchMedia('(max-width:760px),(pointer:coarse)').matches,sunAt=new T.Vector3(-.72,.62,-.40).normalize(),near=10
const U={sunAt:{value:sunAt},sunMat:{value:new T.Matrix4()},sunTex:{value:null},sunOn:{value:0},eye:{value:new T.Vector3()},look:{value:new T.Vector3()},flat:{value:0},atlas:{value:null},bark:{value:null},grass:{value:null},soil:{value:null},plank:{value:null},tint:{value:new T.Color(1,1,1)}}
const noise=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`
const tone=`vec3 shown(vec3 c){c=mix(vec3(dot(c,vec3(.25,.65,.10))),c,.90)*.60;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}`
const vert=`attribute vec4 aux;varying vec4 vA;varying vec2 vUv;varying vec3 vN,vP,vT;uniform vec3 tint;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vT=tint;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
 vT*=instanceColor;
#endif
 p=modelMatrix*p;n=mat3(modelMatrix)*n;vA=aux;vUv=uv;vN=normalize(n);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`
const frag=`uniform sampler2D atlas,bark,grass,soil,plank;uniform highp sampler2D sunTex;uniform mat4 sunMat;uniform float sunOn,flat_;uniform vec3 sunAt,eye,look;varying vec4 vA;varying vec2 vUv;varying vec3 vN,vP,vT;
${noise}${tone}
float sunlit(vec3 p,vec3 n,float soft){if(sunOn<.5)return 1.;vec4 q=sunMat*vec4(p+n*.02,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;float s=0.,a=h1(gl_FragCoord.xy)*6.283,k=soft/SIZE;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
 for(int i=0;i<9;i++){float t=float(i)*2.4;vec2 o=r*vec2(cos(t),sin(t))*sqrt((float(i)+.5)/9.)*k;s+=step(c.z-.0011,texture2D(sunTex,c.xy+o).r);}
 vec2 e=min(c.xy,1.-c.xy);return mix(1.,s/9.,smoothstep(0.,.04,min(e.x,e.y)));}
void main(){vec3 n=normalize(vN),alb;float ao=vA.x,thin=0.,soft=2.2,wrap=0.,cover=1.;
#if defined(CUT)
 vec4 t=texture2D(atlas,vUv);cover=clamp((t.a-.42)/max(fwidth(t.a),.0001)+.5,0.,1.);if(cover<.05)discard;
 #ifdef TUFT
 alb=t.rgb*t.rgb*vT*(.55+.6*vA.x);
 #else
 alb=t.rgb*vT;float v=vA.z;alb*=mix(vec3(.70,.80,.78),vec3(1.14,1.02,.84),v);
 #endif
 thin=vA.w;wrap=.35;soft=3.2;
#elif defined(CARD)
 vec4 t=texture2D(atlas,vUv);cover=clamp((t.a-.45)/max(fwidth(t.a),.0001)+.5,0.,1.);if(cover<.05)discard;alb=t.rgb/max(t.a,.3)*vT;
#elif defined(BARK)
 alb=texture2D(bark,vUv*UVS).rgb*.72;
#elif defined(ROCK)
 alb=pow(texture2D(atlas,vUv).rgb,vec3(.72))*.95;
#elif defined(PETAL)
 alb=mix(mix(vec3(.05,.13,.03),vec3(.16,.30,.06),vA.z),mix(vec3(.85,.55,.05),vT,smoothstep(.65,1.,vA.y)),step(.3,vA.y));thin=vA.w;wrap=.3;
#elif defined(BLADE)
 alb=mix(vec3(.030,.066,.014),mix(vec3(.13,.235,.045),vec3(.27,.29,.085),vA.z),vA.x)*vT;thin=.8*vA.x;wrap=.5;ao=.30+.70*vA.x;soft=2.6;
#elif defined(PLANK)
 vec3 g=texture2D(plank,vUv).rgb;alb=mix(vec3(.115,.066,.036),vec3(.20,.122,.068),vA.z)*g*g*1.25;ao=vA.x;
#elif defined(STONE)
 float s=fbm(vP.xz*9.+vA.z*31.),q=vn(vP.xz*85.);alb=mix(vec3(.17,.165,.15),vec3(.34,.325,.29),s)*(.80+.30*q)*mix(.86,1.1,vA.z);alb=mix(alb,vec3(.10,.13,.05),smoothstep(.60,.86,fbm(vP.xz*4.+7.))*.55);
#else
 float d=length(vP.xz),bed=vA.y,m=fbm(vP.xz*.55),f=smoothstep(9.,34.,d);
 vec3 a=texture2D(grass,vP.xz*.62).rgb,b=texture2D(grass,vP.xz*.137+.31).rgb;vec3 lawn=mix(a*1.9,b*1.75,.45);lawn=mix(lawn,vec3(.105,.165,.042),f);lawn*=mix(vec3(.78,.90,.74),vec3(1.22,1.10,.86),m);
 lawn=mix(lawn,mix(vec3(.075,.125,.035),vec3(.20,.215,.075),fbm(vP.xz*.045+3.)),smoothstep(16.,60.,d));
 vec3 s1=texture2D(soil,vP.xz*.9).rgb,s2=texture2D(soil,vP.zx*2.3).rgb;vec3 earth=(s1*.6+s2*.5)*1.15;bed=smoothstep(.32,.68,bed+(vn(vP.xz*7.)-.5)*.5);alb=mix(lawn,earth,bed);soft=2.6;
#endif
 if(flat_>.5){float top=.5+.5*n.y;gl_FragColor=vec4(alb*(.34+.95*top)*ao*cover,cover);return;}
 vec3 V=length(look)>.5?-look:normalize(eye-vP);float nl=dot(n,sunAt),lit=sunlit(vP,n,soft),direct=clamp((nl+wrap)/(1.+wrap),0.,1.);
 vec3 sun=vec3(1.,.90,.72)*3.9,sky=mix(vec3(.34,.33,.20)*.50,vec3(.60,.79,1.04)*1.08,.5+.5*n.y);
 #ifdef CARD
 vec3 c=alb*(sky*.62+sun*(.30+.34*vUv.y));
 #else
 vec3 c=alb*(sun*direct*lit*mix(.75,1.,ao)+sky*ao);
 if(thin>0.){float back=clamp((-nl+.55)/1.55,0.,1.),glow=pow(clamp(dot(-V,sunAt),0.,1.),3.);c+=alb*vec3(1.22,1.26,.50)*sun*lit*thin*(back*.30+glow*.34)*mix(.45,1.,ao);}
 #endif
 #ifdef ROCK
 vec3 hv=normalize(V+sunAt);c+=sun*lit*.03*pow(max(dot(n,hv),0.),22.);
 #endif
 float dist=length(vP),haze=1.-exp(-pow(dist/210.,1.25));c=mix(c,vec3(.62,.74,.86)*1.05,haze);
 gl_FragColor=vec4(shown(c),cover);}`
const mats={},mk=(name,defs,o={})=>mats[name]??=new T.ShaderMaterial({uniforms:{...U,flat_:U.flat},vertexShader:vert,fragmentShader:frag,defines:{SIZE:'2048.',...defs},...o})
const leafy=()=>mk('leaf',{CUT:1},{side:T.DoubleSide,alphaToCoverage:true}),tufty=()=>mk('tuft',{CUT:1,TUFT:1},{side:T.DoubleSide,alphaToCoverage:true}),blade=()=>mk('blade',{BLADE:1},{side:T.DoubleSide}),petal=()=>mk('petal',{PETAL:1},{side:T.DoubleSide}),rocky=()=>mk('rock',{ROCK:1}),planky=()=>mk('plank',{PLANK:1}),stony=()=>mk('stone',{STONE:1}),soily=()=>mk('ground',{}),wood=s=>mk('bark'+s,{BARK:1,UVS:Number(s).toFixed(4)})

// ---- the lie of the land
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd(),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const wave=(x,z)=>Math.sin(x*.31+z*.17+1)*.5+Math.sin(x*.13-z*.27+4)*.7+Math.sin(x*.61+z*.53)*.22
const away=(x,z)=>x<0&&z<0?Math.hypot(x,z):x<0?-x:z<0?-z:-Math.min(x,z)
function land(x,z){let d=away(x,z),r=Math.hypot(x,z),y=-.34-1.72*ss(1.15,4.5,d)-.55*ss(5,13,d)-1.5*ss(12,30,d)-5*ss(28,85,d);y+=wave(x,z)*(.05*ss(1.6,4,d)+.35*ss(12,40,d))
 let a=Math.atan2(z,x),hill=(9+5*Math.sin(a*3+1)+3.4*Math.sin(a*7+2)+1.6*Math.sin(a*17))*ss(95,210,r)+(17+8*Math.sin(a*2.3+4)+5*Math.sin(a*5.1+1))*ss(210,400,r);return y+hill}
// how far a planting bed reaches: along the terrace and along the fence
const along=(x,z)=>x<0&&z<0?(Math.atan2(-z,-x)/1.5708-.5)*4:x<0?-2-z:2+x
const bedAt=(x,z)=>{let d=away(x,z),s=along(x,z),n=2.62+.34*Math.sin(s*1.1+.6)+.18*Math.sin(s*2.7),f=5.95+.45*Math.sin(s*.8+2)+.2*Math.sin(s*2.1);return Math.max(1-ss(n-.16,n+.16,d),ss(f-.2,f+.2,d)*(1-ss(9.3,9.8,d)))}
// a point from (distance to the house, place along its two walls)
const spot=(d,s)=>s>2?[s-2,-d]:s<-2?[-d,-2-s]:[-d*Math.cos((s/4+.5)*1.5708),-d*Math.sin((s/4+.5)*1.5708)]

const group=new T.Scene(),cast=[]
let depthLeaf,depthSolid,ready=0,parts={};const benches=[]
function add(g,m,x,y,z,{s=1,sy=1,r=0,tint,shade=true,lean=0}={}){let q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(lean,r,lean*.6);q.scale.set(s,s*sy,s);q.updateMatrix();q.matrixAutoUpdate=false;if(tint){let c=new T.Color(...tint);q.onBeforeRender=()=>{U.tint.value.copy(c);m.uniformsNeedUpdate=true};q.onAfterRender=()=>U.tint.value.setRGB(1,1,1)}else if(m.fragmentShader)q.onBeforeRender=()=>{U.tint.value.setRGB(1,1,1);m.uniformsNeedUpdate=true};group.add(q);if(shade)cast.push(q);return q}
function plant(kind,x,z,o){let y=land(x,z)-.03;add(parts[kind+'_wood'],wood(parts[kind+'_wood'].uvs),x,y,z,{...o,tint:undefined});add(parts[kind+'_leaf'],leafy(),x,y,z,o)}
// many small things, split into cells so that only those near the opening are drawn
function scatter(g,m,list,cell,shade){
 let bins=new Map();for(let q of list){let k=Math.floor(q.x/cell)+'/'+Math.floor(q.z/cell);(bins.get(k)||bins.set(k,[]).get(k)).push(q)}
 let M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),c=new T.Color()
 for(let l of bins.values()){let q=new T.InstancedMesh(g,m,l.length);l.forEach((o,i)=>{E.set(o.lean||0,o.r,(o.lean||0)*.7);M.compose(P.set(o.x,o.y,o.z),Q.setFromEuler(E),S.set(o.s,o.sy||o.s,o.s));q.setMatrixAt(i,M);q.setColorAt(i,c.setRGB(...(o.tint||[1,1,1])))});q.computeBoundingSphere();q.matrixAutoUpdate=false;q.onBeforeRender=()=>{U.tint.value.setRGB(1,1,1);m.uniformsNeedUpdate=true};group.add(q);if(shade)cast.push(q)}
}
function shapeOf(P,N,UV,X,I){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('aux',new T.Float32BufferAttribute(X,4));if(I)g.setIndex(I);return g}
function ground(){
 let c=[],v=0;for(let q=0,s=.17;q<300;q+=s){c.push(q);if(q>8)s=Math.min(14,s*1.10)}c=[...c.slice(1).map(q=>-q).reverse(),0,...c.slice(1).filter(q=>q<46)]
 let n=c.length,P=[],N=[],UV=[],X=[],I=[];for(let z of c)for(let x of c){let y=land(x,z),e=.12;P.push(x,y,z);let a=new T.Vector3(land(x-e,z)-land(x+e,z),2*e,land(x,z-e)-land(x,z+e)).normalize();N.push(a.x,a.y,a.z);UV.push(0,0);let b=bedAt(x,z);X.push(.55+.45*ss(1.1,1.9,away(x,z)),b,0,0)}
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){if(c[i]>=1&&c[j]>=1)continue;let a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}
 add(shapeOf(P,N,UV,X,I),soily(),0,0,0,{shade:false})
}
function boards(list){ // [cx,cy,cz,lx,ly,lz,tone] with the grain along the longest side
 let P=[],N=[],UV=[],X=[],I=[];for(let [x,y,z,a,b,d,t=rnd(),dark=1] of list){let g=new T.BoxGeometry(a,b,d),p=g.attributes.position,q=g.attributes.normal,k=P.length/3,u0=rnd(),v0=rnd(),L=a>=b&&a>=d?0:b>=d?1:2;for(let i=0;i<p.count;i++){let w=[p.getX(i),p.getY(i),p.getZ(i)],m=[q.getX(i),q.getY(i),q.getZ(i)];P.push(w[0]+x,w[1]+y,w[2]+z);N.push(...m);let o=[0,1,2].filter(j=>j!==L&&Math.abs(m[j])<.5)[0]??(L+1)%3;UV.push(u0+w[L]*.42,v0+w[o]*.62);X.push(dark,0,t,0)}for(let i of g.index.array)I.push(k+i);g.dispose()}
 return shapeOf(P,N,UV,X,I)
}
function terrace(){
 let l=[],W=1.18,n=8,e=W/n;for(let i=0;i<n;i++){let d=e*(i+.5);let o=(i%2)*.8;for(let q=-W;q<16;q+=2.4){let l0=q===-W?q:q-o,l1=q+2.4-o;l.push([-d,-.045,(l0+l1)/2,e-.008,.03,l1-l0-.008])}for(let q=0;q<16;q+=2.4){let l0=q?q-o:0,l1=q+2.4-o;l.push([(l0+l1)/2,-.045,-d,l1-l0-.008,.03,e-.008])}}
 for(let q=-1.1;q<16;q+=.001+5.33)l.push([-W+.012,-.14,q+2.66,.03,.17,5.32,.2,.8],[q+2.66,-.14,-W+.012,5.32,.17,.03,.2,.8]);add(boards(l),planky(),0,0,0)
 // two broad steps down to the lawn on each side, and a low fence round the garden
 let s=[];for(let [a,b] of [[-1,1.2],[1,1.2]])for(let i=0;i<4;i++){let d=1.36+i*.40,y=-.24-i*.17;for(let k of [-.085,.085]){if(a<0)s.push([-d+k,y,b,.16,.045,1.15,.4]);else s.push([b,y,-d+k,1.15,.045,.16,.4])}}
 add(boards(s),planky(),0,0,0)
 let f=[],D=9.9;for(let q=-D;q<22;q+=1.75)for(let side of [0,1]){let [x,z]=side?[q,-D]:[-D,q],[x2,z2]=side?[q+1.75,-D]:[-D,q+1.75],y=land(x,z),y2=land(x2,z2),m=(y+y2)/2;if(side&&q<-D+.1&&0)continue;f.push([x,y+.52,z,.085,1.12,.085,.35]);for(let k of [.26,.56,.86])f.push(side?[q+.875,m+k,-D,1.75,.10,.026,rnd()]:[-D,m+k,q+.875,.026,.10,1.75,rnd()])}add(boards(f),planky(),0,0,0)
 for(let [x,z,r] of [[-5.05,-1.75,1.05],[-1.75,-5.05,.52]]){let b=[];for(let i=0;i<4;i++)b.push([0,.43,-.17+i*.115,1.30,.026,.098]);for(let i=0;i<9;i++)b.push([-.54+i*.135,.70,-.245,.055,.40,.018]);b.push([0,.91,-.245,1.30,.06,.032],[0,.49,-.245,1.30,.05,.03]);for(let e of [-.61,.61])b.push([e,.215,.19,.055,.43,.055],[e,.46,-.245,.055,.93,.05],[e,.63,-.02,.065,.026,.50],[e,.53,.19,.045,.19,.045],[e,.36,-.03,.03,.06,.40]);let q=add(boards(b),planky(),x,land(x,z)+.0,z,{r});benches.push([x,z,.85])}
}
function stones(){
 let list=[];for(let s=-13;s<13.5;s+=.62){let d=4.25+.34*Math.sin(s*.7)+.1*Math.sin(s*2.3);if(Math.abs(s)<2.1&&Math.round(s*10)%2)continue;list.push([...spot(d,s),R(.25,.33)])}
 for(let a of [-3.2,3.2])for(let i=0;i<3;i++)list.push([...spot(2.75+i*.58,a+.14*Math.sin(i*2)),R(.25,.30)])
 for(let [x,z,r] of list){let n=18,pts=[],a0=rnd()*6;for(let i=0;i<n;i++){let a=i/n*6.2832,k=r*(1+.13*Math.sin(a*2+a0)+.08*Math.sin(a*3+a0*2)+.04*Math.sin(a*5));pts.push(new T.Vector2(Math.cos(a)*k,Math.sin(a)*k*.88))}
  let g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:.05,bevelEnabled:true,bevelSize:.018,bevelThickness:.016,bevelSegments:3,curveSegments:1});g.rotateX(-Math.PI/2);let c=g.attributes.position.count,t=rnd(),X=[];for(let i=0;i<c;i++)X.push(1,0,t,0);g.setAttribute('aux',new T.Float32BufferAttribute(X,4));add(g,stony(),x,land(x,z)-.035,z,{r:rnd()*6})}
 return list
}
function skyDome(at){
 let sky=new T.Mesh(new T.SphereGeometry(620,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sunAt:{value:at}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 sunAt;varying vec3 vD;${noise}${tone}
void main(){vec3 d=normalize(vD);float h=max(d.y,0.),s=max(dot(d,sunAt),0.);vec3 c=mix(vec3(.74,.88,1.02)*1.22,vec3(.10,.34,.92)*1.1,pow(h,.46));vec2 p=d.xz/(h+.16)*1.25;float a=fbm(p+fbm(p*1.7)*.55),b=fbm(p*2.6+9.),k=smoothstep(.47,.76,a*.82+b*.24)*smoothstep(.015,.16,h);c=mix(c,mix(vec3(.66,.72,.80),vec3(1.25,1.20,1.12),smoothstep(.42,.72,a)),k*.88);c+=vec3(1.,.82,.55)*(.34*pow(s,9.)+1.2*pow(s,120.));gl_FragColor=vec4(shown(c),1.);}`}));sky.renderOrder=-1;sky.frustumCulled=false;return sky
}
function build(){
 ground();terrace();let path=stones(),free=(x,z,r)=>path.concat(r>.04?benches:[]).every(p=>Math.hypot(p[0]-x,p[1]-z)>p[2]+r)
 // small trees between house and lawn, larger ones along the fence and beyond it
 let trees=[]
 for(let [x,z,k,q] of [[-2.95,-1.5,'young',.98],[-3.0,2.3,'young',.92],[-3.3,5.6,'ash',.80],[-2.9,8.8,'young',1],[-7.9,-.6,'oak',1.0],[-7.6,-4.3,'ash',1.05],[-7.0,3.8,'ash',1.0],[-7.2,7.6,'oak',1.1],[-5.6,-5.5,'ash',.9],[-8.2,-8.6,'oak',1.2]])trees.push([x,z,k,q],...(x===z?[]:[[z,x,k==='oak'?'ash':k,q*R(.92,1.08)]]))
 for(let [d,s,k,q] of [[12.6,-4,'ash',1.7],[13.5,-9,'oak',1.8],[12.8,4.4,'oak',1.7],[13.6,9.4,'ash',1.8],[14,.2,'oak',1.75],[17,-7,'ash',2],[17,7,'oak',2]])trees.push([...spot(d,s),k,q])
 for(let [x,z,k,q] of trees)plant(k,x,z,{s:q,r:R(0,6),tint:[[1.0,1.0,.90],[.90,1.0,.86],[1.10,1.02,.84]][Math.floor(rnd()*3)]})
 let taken=trees.map(t=>[t[0],t[1],.22]);const room=(x,z,r)=>{if(taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<t[2]+r)||!free(x,z,r*.8))return 0;taken.push([x,z,r]);return 1}
 for(let i=0,n=0;i<900&&n<(lite?62:84);i++){let far=rnd()<.42,s=R(-13,13),d=far?R(6.15,9.2):R(1.62,2.5),[x,z]=spot(d,s);if(Math.abs(Math.abs(s)-3.2)<.75&&!far)continue;let k=rnd()<.5?'bush':'low',q=k==='bush'?far?R(.85,1.35):R(.50,.80):R(.62,1.05);if(!room(x,z,q*(k==='bush'?.42:.38)))continue;plant(k,x,z,{s:q,sy:R(.85,1.1),r:R(0,6),tint:[[.98,1.02,.82],[.74,.90,.78],[1.15,1.04,.72],[.84,.94,.92],[1.30,.72,.62]][Math.floor(rnd()*4.35)]});n++}
 for(let i=0,n=0;i<400&&n<26;i++){let s=R(-12,12),d=rnd()<.5?R(1.7,2.9):R(5.4,8.6),[x,z]=spot(d,s),q=R(.35,1.05);if(!room(x,z,q*.26))continue;add(parts['rock'+(1+n%3)],rocky(),x,land(x,z)-.09*q,z,{s:q,sy:R(.7,1),r:R(0,6),lean:R(-.2,.2)});n++}
 // flowers grow in drifts of one colour
 let fl=[],tu=[],hues=[[.80,.78,.72],[.78,.20,.32],[.36,.25,.70],[.90,.52,.07],[.84,.42,.55],[.62,.52,.82]];for(let i=0;i<(lite?46:70);i++){let s=R(-12.5,12.5),d=rnd()<.60?R(1.7,2.7):R(6.0,7.2),c=hues[Math.floor(rnd()*6)],n=5+Math.floor(rnd()*7);for(let j=0;j<n;j++){let [x,z]=spot(d+R(-.24,.24),s+R(-.34,.34));if(bedAt(x,z)<.5||!free(x,z,.05))continue;let k=R(.16,.27);fl.push({x,z,y:land(x,z)-.01,s:k,sy:k*R(.95,1.25),r:R(0,6),lean:R(-.15,.15),tint:c.map(v=>v*R(.86,1.06))})}}
 scatter(parts.flower,petal(),fl,3,true)
 for(let i=0;i<(lite?150:260);i++){let s=R(-13,13),d=rnd()<.6?R(1.45,2.8):R(5.9,9.7),[x,z]=spot(d,s);if(!free(x,z,.08))continue;let k=R(.22,.52);tu.push({x,z,y:land(x,z)-.02,s:k*.8,sy:k,r:R(0,6),tint:[[.62,.85,.26],[.75,.82,.30],[.95,.86,.46],[.50,.76,.30]][Math.floor(rnd()*4)]})}
 scatter(parts.tuft,tufty(),tu,3,true)
 // the lawn: tufts of real blades
 let blades=(n,h,r)=>{let P=[],N=[],UV=[],X=[],I=[];for(let i=0;i<n;i++){let a=rnd()*6.283,q=Math.sqrt(rnd())*r,x=Math.cos(a)*q,z=Math.sin(a)*q,f=rnd()*6.283,w=R(.0028,.0046),H=h*R(.6,1.15),b=H*R(.12,.55),c=Math.cos(f),s=Math.sin(f),k=P.length/3,v=rnd();for(let [t,ww] of [[0,1],[.55,.8],[1,0]]){let y=H*t*(1-.12*t),o=b*t*t;for(let e of ww?[-1,1]:[0]){P.push(x+c*o-s*w*ww*e,y,z+s*o+c*w*ww*e);N.push(c*.35-s*e*.25,1,s*.35+c*e*.25);UV.push(0,0);X.push(t,0,v*v,0)}}I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}return shapeOf(P,N,UV,X,I)}
 let G=blades(lite?16:22,.085,.105),L=[],step=lite?.150:.112;for(let x=-9.8;x<11;x+=step)for(let z=-9.8;z<13;z+=step){let a=x+R(-.05,.05),b=z+R(-.05,.05),d=away(a,b);if(d<1.3||d>9.8||a>-.5&&b>-.5||bedAt(a,b)>.55)continue;if(d>7&&rnd()<.5)continue;if(!free(a,b,-.035))continue;let k=.8+.35*Math.sin(a*1.3+b*.7)*Math.sin(b*1.1)+R(-.12,.12);L.push({x:a,z:b,y:land(a,b)-.006,s:1,sy:k,r:R(0,6),tint:[1+.10*Math.sin(a*.9+b*.4),1+.05*Math.sin(b*.8),1]})}
 scatter(G,blade(),L,1.9,false)
 group.add(skyDome(sunAt))
}
// how deep the sun gets into the garden, once
function shadows(){
 let S=2048,t=new T.WebGLRenderTarget(S,S,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});t.depthTexture=new T.DepthTexture(S,S,T.UnsignedIntType);let r=12.5,cam=new T.OrthographicCamera(-r,r,r,-r,1,60);cam.position.copy(sunAt).multiplyScalar(30).add(new T.Vector3(-1,-1,-1));cam.lookAt(-1,-1,-1);cam.updateMatrixWorld();cam.updateProjectionMatrix();U.sunMat.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 let all=group.children.slice(),keep=new Map(all.map(m=>[m,m.material]));for(let m of all){let c=cast.includes(m);m.visible=c;if(c)m.material=m.material===mats.leaf||m.material===mats.tuft?depthLeaf:depthSolid}
 renderer.setRenderTarget(t);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(group,cam);for(let m of all){m.visible=true;m.material=keep.get(m)}
 U.sunTex.value=t.depthTexture;U.sunOn.value=1
}
// distant trees are pictures of the near ones, taken in this same light
function forest(){
 let t=new T.WebGLRenderTarget(lite?512:1024,lite?256:512,{samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),s=new T.Scene();renderer.setRenderTarget(t);renderer.setClearColor(0x000000,0);renderer.clear();U.flat.value=1
 ;['ash','oak'].forEach((k,i)=>{let w=parts[k+'_wood'],l=parts[k+'_leaf'];for(let [g,m] of [[w,wood(w.uvs)],[l,leafy()]]){let q=new T.Mesh(g,m);q.position.x=i*4;s.add(q)}});let c=new T.OrthographicCamera(-2,6,3.75,-.25,.1,40);c.position.set(0,1.2,15);c.lookAt(0,1.2,0);c.top=2.75;c.bottom=-1.25;c.updateProjectionMatrix();c.updateMatrixWorld();renderer.render(s,c);U.flat.value=0
 let list=[],P=[],N=[],UV=[],X=[],I=[];for(let i=0;i<(lite?420:760);i++){let r=16+Math.pow(rnd(),1.5)*330,a=Math.PI+R(-1.1,2.67),x=Math.cos(a)*r,z=Math.sin(a)*r;if(x>-10.5&&z>-10.5)continue;if(wave(x*.25,z*.25)<-.35&&r>30)continue;list.push([r,x,z])}
 list.sort((a,b)=>a[0]-b[0]);for(let [r,x,z] of list){let h=R(5.2,9)*(1+r/500),y=land(x,z)-h*.10,k=P.length/3,u=rnd()<.5?0:.5,f=rnd()<.5,px=-z/r,pz=x/r,v=R(.74,1.12),g=R(.9,1.1);for(let [e,t] of [[-1,0],[1,0],[-1,1],[1,1]]){P.push(x+px*e*h*.5,y+t*h,z+pz*e*h*.5);N.push(0,1,0);UV.push(u+(f?-e*.5+.5:e*.5+.5)*.5,t);X.push(v,0,g,0)}I.push(k,k+1,k+2,k+1,k+3,k+2)}
 let m=new T.ShaderMaterial({uniforms:{...U,flat_:U.flat,atlas:{value:t.texture}},vertexShader:vert.replace('vT=tint;','vT=vec3(aux.x*aux.z,aux.x,aux.x*.92);'),fragmentShader:frag,defines:{SIZE:'2048.',CARD:1},side:T.DoubleSide,alphaToCoverage:true}),q=new T.Mesh(shapeOf(P,N,UV,X,I),m);q.frustumCulled=false;group.add(q)
}
// the plants and their pictures, fetched once
let fetched=null;const assets=()=>fetched??=(async()=>{
 let D='models/garden/',get=f=>fetch(D+f+modelsV).then(r=>{if(!r.ok)throw Error(f);return r})
 let pic=async(f,wrap,srgb=true)=>{let b=await createImageBitmap(await (await get(f)).blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new T.Texture(b);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t}
 let [bin,atlas,bark,grass,soil]=await Promise.all([get('garden.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),pic('leaves.webp'),pic('bark.webp',1),pic('grass.webp',1),pic('soil.webp',1)])
 let n=new DataView(bin).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,n))),base=4+n,pad=x=>x+(4-x%4)%4
 for(let q of head){let at=base+q.at,g=new T.BufferGeometry(),p=new Uint16Array(bin,at,q.v*4),P=new Float32Array(q.v*3);for(let i=0;i<q.v;i++)for(let k=0;k<3;k++)P[i*3+k]=q.lo[k]+p[i*4+k]/65535*q.size[k]
  at+=pad(q.v*8);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bin,at,q.v*2),2,true));at+=pad(q.v*4);let m=new Int8Array(bin,at,q.v*4),N=new Float32Array(q.v*3);for(let i=0;i<q.v;i++)for(let k=0;k<3;k++)N[i*3+k]=m[i*4+k]/127;g.setAttribute('normal',new T.BufferAttribute(N,3));at+=pad(q.v*4);g.setAttribute('aux',new T.BufferAttribute(new Uint8Array(bin,at,q.v*4),4,true));at+=pad(q.v*4);g.setIndex(new T.BufferAttribute(q.wide?new Uint32Array(bin,at,q.i):new Uint16Array(bin,at,q.i),1));g.uvs=q.uv;parts[q.name]=g}
 U.atlas.value=atlas;U.bark.value=bark;U.grass.value=grass;U.soil.value=soil;U.plank.value=grainTex()
 depthLeaf=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:'varying vec2 vUv;void main(){vUv=uv;vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}',fragmentShader:'uniform sampler2D atlas;varying vec2 vUv;void main(){if(texture2D(atlas,vUv).a<.4)discard;gl_FragColor=vec4(1.);}'})
 depthSolid=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
})()
async function load(){
 await assets()
 build();group.updateMatrixWorld(true);group.matrixWorldAutoUpdate=false
 aside(()=>{shadows();forest()});group.updateMatrixWorld(true);ready=2
 // show it in whatever is on the screen now
 stageResize();if(typeof stage!=='undefined')stage?.zoom(1);for(let el of drawnModels)if((isWindow(el.item)||isDoor(el.item))&&el.isConnected){drawnModels.delete(el);if(el.seen&&!el.queued){el.queued=true;waiting.push(el);if(waiting.length===1)requestAnimationFrame(drawWaiting)}}
}
function aside(f){
 let k=[renderer.getRenderTarget(),renderer.getClearColor(new T.Color()),renderer.getClearAlpha(),renderer.shadowMap.autoUpdate,renderer.autoClear];renderer.shadowMap.autoUpdate=false;renderer.autoClear=false
 try{f()}finally{renderer.setRenderTarget(k[0]);renderer.setClearColor(k[1],k[2]);renderer.shadowMap.autoUpdate=k[3];renderer.autoClear=k[4]}
}
// ---- the panes
let sheet=null;const pool=[],corner=new T.Vector3(),box=new T.Vector4()
gardenPane=paint=>{let m=new T.ShaderMaterial({uniforms:{paint:{value:paint},live:{value:null},on:{value:0},org:{value:new T.Vector2()},inv:{value:new T.Vector2()}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D paint,live;uniform float on;uniform vec2 org,inv;varying vec2 vUv;
void main(){if(on<-1.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}if(on<-.5){gl_FragColor=vec4(mix(vec3(.60,.70,.56),vec3(.84,.90,.93),smoothstep(.0,.9,vUv.y)),1.);return;}gl_FragColor=vec4(texture2D(paint,vUv).rgb,1.);
#include <colorspace_fragment>
if(on>.5)gl_FragColor=vec4(texture2D(live,(gl_FragCoord.xy-org)*inv).rgb,1.);}`});m.userData.noSun=true;return m}
const hang=(m,t)=>{let u=m.material.uniforms;if(t){let f=t.film?t.rt.image:t.rt;u.live.value=t.film?t.rt:t.rt.texture;u.on.value=1;u.org.value.set(t.x,t.y);u.inv.value.set(1/f.width,1/f.height)}else u.on.value=ready<0?0:-1;m.material.uniformsNeedUpdate=true}
function seen(o){for(;o;o=o.parent)if(!o.visible)return false;return true}
// Each opening looks out on its own place (userData.where): the garden, the city (city.js), or another room of the customer
// through one of its doors (views.js). deep: we are already looking through a door, so rooms behind that one are not followed.
// the same leaves, bark, petals and blades under another sun, for the places that are built round a room
const flora=V=>{let own={...V,atlas:U.atlas,bark:U.bark,grass:U.grass,soil:U.soil,plank:U.plank,flat:{value:0},flat_:{value:0}},m=(d,o={})=>new T.ShaderMaterial({uniforms:own,vertexShader:vert,fragmentShader:frag,defines:{SIZE:'2048.',...d},...o}),barks={}
 return {leaf:m({CUT:1},{side:T.DoubleSide,alphaToCoverage:true}),tuft:m({CUT:1,TUFT:1},{side:T.DoubleSide,alphaToCoverage:true}),blade:m({BLADE:1},{side:T.DoubleSide}),petal:m({PETAL:1},{side:T.DoubleSide}),rock:m({ROCK:1}),plank:m({PLANK:1}),wood:s=>barks[s]??=m({BARK:1,UVS:Number(s).toFixed(4)})}}
const kit={noise,tone,aside,sky:skyDome,flora,assets,parts:()=>parts,shades:()=>[depthLeaf,depthSolid],shapeOf},turned=new T.Matrix4().makeRotationY(Math.PI)
gardenFrame=(scene,cam,w,h,deep=false,slots=pool)=>{
 let panes=[];scene.traverseVisible(m=>{if(m.isMesh&&m.material?.uniforms?.live)panes.push(m)});if(!panes.length)return
 let place=m=>{let q=m.userData.where?.kind;return q==='room'&&deep?'later':q||'garden'}
 if(ready<2&&!ready&&panes.some(m=>place(m)==='garden')){ready=1;load().catch(e=>{console.warn('garden',e);ready=-1})}
 scene.updateMatrixWorld();cam.updateMatrixWorld();let used=0,dir=new T.Vector3(),nrm=new T.Vector3(),mid=new T.Vector3(),size=scene.userData.sun||scene.userData.plot
 for(let m of panes){
  let kind=place(m);m.onBeforeRender=()=>hang(m,null);if(kind==='none'){m.onBeforeRender=()=>{m.material.uniforms.on.value=-2;m.material.uniformsNeedUpdate=true};continue}if(kind==='later'||kind==='garden'&&ready<2)continue
  m.getWorldPosition(mid);nrm.setFromMatrixColumn(m.matrixWorld,2).normalize();cam.getWorldDirection(dir);if(!cam.isOrthographicCamera)dir.copy(mid).sub(cam.position)
  let facing=nrm.dot(dir)<(cam.isOrthographicCamera?-.02:0),x0=1,x1=-1,y0=1,y1=-1
  if(facing)for(let a of [-.5,.5])for(let b of [-.5,.5]){corner.set(a,b,0).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse);if(!cam.isOrthographicCamera&&corner.z>-.03){x0=y0=-1;x1=y1=1;continue}corner.applyMatrix4(cam.projectionMatrix);x0=Math.min(x0,corner.x);x1=Math.max(x1,corner.x);y0=Math.min(y0,corner.y);y1=Math.max(y1,corner.y)}
  let px=Math.max(0,Math.floor((x0+1)/2*w)-2),py=Math.max(0,Math.floor((y0+1)/2*h)-2),qx=Math.min(w,Math.ceil((x1+1)/2*w)+2),qy=Math.min(h,Math.ceil((y1+1)/2*h)+2)
  if(!facing||qx-px<3||qy-py<3||used>9)continue
  let annex=kind==='room'?annexOf(m.userData.where,!m.userData.checked):null;m.userData.checked=true;if(kind==='room'&&!annex)continue
  let t=slots[used]??={key:'',rt:null};used++
  // which way the opening looks: left wall, back wall, or a piece shown by itself
  let left=nrm.x>.7,W=size?.W||6,D=size?.D||6,alone=!size,root=new T.Matrix4()
  if(annex){let q=annex.gate;root.makeRotationY(Math.atan2(nrm.x,nrm.z)).setPosition(mid.x,0,mid.z);root.multiply(turned).multiply(new T.Matrix4().makeRotationY(q.turn).setPosition(q.x,0,q.z).invert())}
  else if(left)root.makeTranslation(mid.x+.02,0,alone?mid.z-2.2:-D/2);else{root.makeRotationY(Math.atan2(nrm.x,nrm.z));root.setPosition(alone?mid.x-(isDoor({id:m.userData.product})?3.6:6):-W/2,alone&&!isDoor({id:m.userData.product})&&mid.y<1.1?-.9:0,mid.z+.02)}
  if(!annex&&!left&&!alone&&(nrm.x<-.7||nrm.z<-.7)){let X=new T.Vector3(nrm.z,0,-nrm.x),half=(Math.abs(nrm.x)>.7?D:W)/2,p=nrm.clone().multiplyScalar(mid.dot(nrm)-.02).addScaledVector(X,-half);root.setPosition(p.x,0,p.z)}
  let key=[kind,annex?.serial,annex?.gate.uid,annex&&nested(annex),w,h,px,py,qx,qy,...[...cam.projectionMatrix.elements,...cam.matrixWorld.elements,...root.elements].map(v=>v.toFixed(4))].join();t.x=px;t.y=py
  m.onBeforeRender=()=>hang(m,t)
  if(t.key===key)continue;t.key=key
  let dw=Math.ceil((qx-px)/64)*64,dh=Math.ceil((qy-py)/64)*64,seat=root.clone().invert().multiply(cam.matrixWorld)
  // seen from high above, an opening would show nothing but the ground at the foot of the wall: the place outside is looked at from lower down
  if(!annex&&cam.isOrthographicCamera){let up=Math.asin(Math.max(-1,Math.min(1,cam.matrixWorld.elements[9])));if(up>.56){let R=new T.Matrix4().makeRotationAxis(corner.setFromMatrixColumn(cam.matrixWorld,0).normalize(),up-.56);seat=root.clone().invert().multiply(new T.Matrix4().makeTranslation(mid.x,mid.y,mid.z)).multiply(R).multiply(new T.Matrix4().makeTranslation(-mid.x,-mid.y,-mid.z)).multiply(cam.matrixWorld)}}
  if(annex){peek(annex,cam,seat,w,h,px,py,dw,dh,t);continue}
  if(!t.rt||t.film||t.rt.width<dw||t.rt.height<dh||t.rt.width*t.rt.height>dw*dh*3+2e5){t.rt?.dispose();t.film=false;t.rt=new T.WebGLRenderTarget(dw,dh,{samples:4,generateMipmaps:false,minFilter:T.LinearFilter})}
  let c=cam.clone(false);if(c.isOrthographicCamera){c.far=cam.far+700}else{c.near=.05;c.far=900}c.updateProjectionMatrix()
  let W2=t.rt.width,H2=t.rt.height,ax=w/W2,ay=h/H2,crop=new T.Matrix4().set(ax,0,0,(w-2*px)/W2-1,0,ay,0,(h-2*py)/H2-1,0,0,1,0,0,0,0,1)
  c.projectionMatrix.premultiply(crop);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false;c.matrixWorld.copy(seat);c.matrixWorldInverse.copy(c.matrixWorld).invert()
  let to=kind==='city'?cityWorld(kit):kind==='sea'||kind==='hill'?landWorld(kind,kit):kind==='yard'?yardPane(kit):{scene:group,eye:U.eye.value,look:U.look.value}
  if(!to)continue;to.eye.setFromMatrixPosition(c.matrixWorld);if(c.isOrthographicCamera)to.look.setFromMatrixColumn(c.matrixWorld,2).negate().normalize();else to.look.set(0,0,0);if(to.mini)to.mini.value=c.isOrthographicCamera?to.tiny||.075:1
  aside(()=>{renderer.setRenderTarget(t.rt);renderer.setClearColor(0xbfd3df,1);renderer.clear();renderer.render(to.scene,c)})
 }
}
// the picture behind a door has to be drawn again once the garden behind that room has loaded
const nested=a=>a.leafy?ready:0
// Another room, seen through its own door. It is drawn on the screen buffer, where it gets exactly the light and colours of a
// normal room, and copied from there; the room itself is drawn over it afterwards.
function peek(annex,cam,seat,w,h,px,py,dw,dh,t){
 let {scene,gate}=annex,c=cam.clone(false);seat.decompose(c.position,c.quaternion,c.scale);c.scale.set(1,1,1);if(c.isOrthographicCamera)c.far=cam.far+200;c.updateProjectionMatrix();c.updateMatrixWorld(true)
 if(!t.film||t.rt.image.width!==dw||t.rt.image.height!==dh){t.rt?.dispose();t.film=true;t.rt=new T.FramebufferTexture(dw,dh);t.rt.minFilter=t.rt.magFilter=T.LinearFilter;t.rt.generateMipmaps=false}
 let n=new T.Vector3(Math.sin(gate.turn),0,Math.cos(gate.turn)),at=new T.Vector3(gate.x,0,gate.z),off=[...scene.userData.items.values()].filter(q=>q.root.visible&&onWall(q.rec.v)&&n.dot(q.root.position.clone().sub(at))<.16&&Math.abs(Math.cos((q.rec.deg*Math.PI/180)-gate.turn))>.9).map(q=>q.root)
 for(let q of off)q.visible=false
 try{
  gardenFrame(scene,c,w,h,true,t.inner??=[]);sunFrame(scene)
  aside(()=>{let cut=renderer.clippingPlanes;renderer.setRenderTarget(null);renderer.setScissorTest(true);renderer.setScissor(px,py,dw,dh);renderer.setClearColor(0xd9d2c4,1);renderer.clear();if(annex.fresh){renderer.shadowMap.needsUpdate=true;annex.fresh=false}
   renderer.clippingPlanes=[new T.Plane().setFromNormalAndCoplanarPoint(n,at)]
   try{renderer.render(scene,c);renderer.copyFramebufferToTexture(new T.Vector2(px,py),t.rt)}finally{renderer.clippingPlanes=cut;renderer.setScissorTest(false)}})
 }finally{sunU.sunOn.value=0;for(let q of off)q.visible=true}
}
// ---- walking through a room that is open to the outside: the place stands all round it, as a model of its own at its real size.
// It is drawn first, with the very camera of the walker, and the room over it
let around=null
surround=(scene,cam,w,h)=>{
 let q=scene.userData.world;if(!q||q.view==='none'||!cam.isPerspectiveCamera)return false
 let kind=q.view,to=null;if(kind==='garden'){if(ready<2){if(!ready){ready=1;load().catch(e=>{console.warn('garden',e);ready=-1})}}else to={scene:group,eye:U.eye.value,look:U.look.value}}
 else to=kind==='city'?cityWorld(kit):kind==='yard'?yardWorld(kit,q):landWorld(kind,kit);if(!to)return false
 cam.updateMatrixWorld();let root=new T.Matrix4().makeTranslation(-q.W/2,0,-q.D/2);if(q.at)root.premultiply(q.at);let c=cam.clone(false);c.near=.05;c.far=2600;c.updateProjectionMatrix();c.matrixAutoUpdate=c.matrixWorldAutoUpdate=false;c.matrixWorld.copy(root).invert().multiply(cam.matrixWorld);c.matrixWorldInverse.copy(c.matrixWorld).invert()
 let t=around??={key:'',rt:null},key=[kind,q.W,q.D,q.open,to.serial,w,h,...c.matrixWorld.elements.map(v=>v.toFixed(4)),c.fov].join()
 if(t.key!==key){
  if(!t.rt||t.rt.width!==w||t.rt.height!==h){t.rt?.dispose();t.rt=new T.WebGLRenderTarget(w,h,{samples:4,generateMipmaps:false,minFilter:T.LinearFilter})}
  t.key=key;to.eye.setFromMatrixPosition(c.matrixWorld);to.look.set(0,0,0);if(to.mini)to.mini.value=1;if(to.bare)to.bare.value=1
  aside(()=>{renderer.setRenderTarget(t.rt);renderer.setClearColor(0xbfd3df,1);renderer.clear();renderer.render(to.scene,c)});if(to.bare)to.bare.value=0}
 sheet??=(()=>{let s=new T.Scene(),m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{live:{value:null}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D live;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(live,q).rgb,1.);}'}));m.frustumCulled=false;s.add(m);return {s,m,c:new T.OrthographicCamera(-1,1,1,-1,0,1)}})();sheet.m.material.uniforms.live.value=t.rt.texture
 aside(()=>{renderer.setRenderTarget(null);renderer.clear();renderer.render(sheet.s,sheet.c)});return true
}
Object.assign(gardenFrame,{group,kit,uniforms:U,land,at:()=>ready})
})()
