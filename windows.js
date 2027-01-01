// Wooden windows that open and close, hang on any wall, and let real sunlight into the room.
// Sun light is added in the material shaders: each point is traced back along the sun direction to the wall it came
// through (inside an open window?) and checked against a depth map drawn from the sun, so furniture, people and
// half-open shutters all cast shadows. Rooms rendered without WebGL keep the moving shutters but have no sunlight.
const sunDir=new T.Vector3(.72,-.49,.49).normalize(),MAXW=8,MAXO=16,MAXL=8
// doors are windows that reach the floor: everything that asks isWindow also covers them
const isDoor=v=>products[v.id].type==='door',isWindow=v=>products[v.id].type==='window'||isDoor(v),restOpen=v=>isDoor(v)?0:1
const sunU={
 sunOn:{value:0},sunAmb:{value:1},sunDir:{value:sunDir},sunMap:{value:null},sunMat:{value:new T.Matrix4()},sunCount:{value:0},
 sunRect:{value:Array.from({length:MAXW},()=>new T.Vector4())},sunWall:{value:Array.from({length:MAXW},()=>new T.Vector3())},sunSize:{value:2048},
 // soft shadows around things that were moved (centre+reach, half size+strength, turn+roundness) and the light of lamps
 occN:{value:0},occA:{value:Array.from({length:MAXO},()=>new T.Vector4())},occB:{value:Array.from({length:MAXO},()=>new T.Vector4())},occC:{value:Array.from({length:MAXO},()=>new T.Vector3())},
 lampN:{value:0},lampGain:{value:1},lampP:{value:Array.from({length:MAXL},()=>new T.Vector4())},lampH:{value:Array.from({length:MAXL},()=>new T.Vector4())},lampR:{value:Array.from({length:MAXL},()=>new T.Vector3())}
}
// cloth keeps its own list of neighbours: everything near it, also what still stands where the room was painted
const ownList=()=>Object.fromEntries(['occN','occA','occB','occC','lampN','lampGain','lampP','lampH','lampR'].map(k=>[k,{value:Array.isArray(sunU[k].value)?sunU[k].value.map(v=>v.clone()):sunU[k].value}])),clothU=ownList(),wallU=ownList()
if(renderer){
 const head=`uniform float sunOn,sunAmb,sunSize;uniform vec3 sunDir;uniform sampler2D sunMap;uniform mat4 sunMat;uniform int sunCount;uniform vec4 sunRect[${MAXW}];uniform vec3 sunWall[${MAXW}];varying vec3 vSunW;
uniform int occN,lampN;uniform float lampGain;uniform vec4 occA[${MAXO}],occB[${MAXO}],lampP[${MAXL}],lampH[${MAXL}];uniform vec3 occC[${MAXO}],lampR[${MAXL}];
float nearShade(vec3 n){
 float light=1.;
 for(int i=0;i<${MAXO};i++){
  if(i>=occN)break;
  vec4 A=occA[i],B=occB[i];vec3 C=occC[i],w=vSunW-A.xyz;
  if(dot(w,w)>(length(B.xyz)+A.w)*(length(B.xyz)+A.w))continue;
  vec3 p=vec3(C.x*w.x-C.y*w.z,w.y,C.y*w.x+C.x*w.z),m=vec3(C.x*n.x-C.y*n.z,n.y,C.y*n.x+C.x*n.z),q=clamp(p,-B.xyz,B.xyz);
  float l=C.z>.5?length(p.xz/B.xz):0.;if(C.z>.5){q.xz=p.xz/max(1.,l);}
  // a rug or board just under the piece still counts as underneath it, not inside
  bool under=abs(p.x)<B.x+.006&&abs(p.z)<B.z+.006&&l<1.02&&p.y<.06-B.y&&p.y>-B.y-.03&&B.y>.05;if(!under&&l<.97&&all(lessThan(abs(p),B.xyz-.005)))continue;
  if(under){vec2 e=B.xz*(1.-l)-(C.z>.5?vec2(0.):abs(p.xz));light*=1.-B.w*mix(.7,1.,smoothstep(0.,.3,min(e.x,e.y)))*clamp(m.y,0.,1.);continue;}
  vec3 v=q-p;float d=length(v);vec3 dir=d<.004?-normalize(p):v/d;
  float k=1.-smoothstep(0.,A.w,d);light*=1.-B.w*k*sqrt(k)*clamp(d<.004?(dot(m,dir)>.02?max(.7,dot(m,dir)*1.4-.1):0.):(dot(m,dir)+.25)*2.8,0.,1.);
 }
 return light;
}
vec3 lampLight(vec3 n){
 vec3 total=vec3(0.);
 for(int i=0;i<${MAXL};i++){
  if(i>=lampN)break;
  vec3 l=lampP[i].xyz-vSunW;float d2=dot(l,l);if(d2>7.)continue;
  float d=sqrt(d2),f=max(0.,dot(n,l/d));if(f<=0.)continue;
  // the table a lamp stands on keeps its light off the floor below
  vec4 H=lampH[i];vec3 R=lampR[i];
  if(H.z>0.&&vSunW.y<R.z-.02){vec3 q=vSunW+l*((R.z-vSunW.y)/l.y)-vec3(H.x,0.,H.y);vec2 e=abs(vec2(R.x*q.x-R.y*q.z,R.y*q.x+R.x*q.z))-H.zw;f*=smoothstep(-.03,.10,max(e.x,e.y));}
  if(H.z<0.)f*=smoothstep(-.015,.07,l.y); // strip under a shelf: only shines down
  float fade=1.-smoothstep(1.2,2.6,d);total+=vec3(1.,.56,.24)*lampP[i].w*f*fade/(.10+d2*2.6);
 }
 return total*lampGain;
}
float sunUnpack(vec4 v){return dot(v,vec4(255./256./16777216.,255./256./65536.,255./256./256.,255./256.));}
float sunShade(vec3 p,float soft){
 vec4 q=sunMat*vec4(p,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return 1.;
 float r=soft/sunSize,s=0.,a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832;
 for(int i=0;i<12;i++){float t=float(i)*2.4+a;vec2 o=vec2(cos(t),sin(t))*sqrt((float(i)+.5)/12.)*r;s+=step(c.z-.0016,sunUnpack(texture2D(sunMap,c.xy+o)));}
 return s/12.;
}
vec3 sunlight(vec3 n){
 if(sunOn<.5)return vec3(0.);
 vec3 total=vec3(0.);float face=max(0.,dot(n,-sunDir));
 for(int i=0;i<${MAXW};i++){
  if(i>=sunCount)break;
  vec4 r=sunRect[i];vec3 w=sunWall[i];bool left=w.x<.5;
  float t=left?(vSunW.x-w.y)/sunDir.x:(vSunW.z-w.y)/sunDir.z;
  if(t>.02&&face>0.){
   vec3 h=vSunW-sunDir*t;vec2 d=abs(vec2(left?h.z:h.x,h.y)-r.xy)-r.zw;float s=.006+t*.011;
   float hit=smoothstep(s,-s,d.x)*smoothstep(s,-s,d.y);
   if(hit>.001)total+=vec3(1.,.83,.6)*hit*face*sunShade(vSunW+n*.012,1.4+t*1.5)*3.1;
  }
  // soft daylight spilling from the opening itself
  vec3 c=left?vec3(w.y,r.y,r.x):vec3(r.x,r.y,w.y),l=c-vSunW;float q=dot(l,l);l/=sqrt(q);
  total+=vec3(.86,.93,1.)*w.z*r.z*r.w*.5*max(0.,left?-l.x:-l.z)*(.25+.75*max(0.,dot(n,l)))/(q+.7);
 }
 return total;
}
`
 // The showroom picture gives the soft light (envFill, the same for everything in a scene) and the reflections (envMapIntensity,
 // each surface for itself). In rooms it is a little darker near the floor and in the corners, where less of the room is seen
 let soft=T.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );','iblIrradiance+=mix(getIBLIrradiance(geometryNormal)/max(envMapIntensity,.0001),vec3(PI*1.02),envEven)*envFill;')
 function sunny(shader){
  Object.assign(shader.uniforms,envU)
  if(this.isMeshBasicMaterial)shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>','') // painted pictures are shown as they are
  else shader.fragmentShader='uniform float envFill;const float envEven='+(this.userData.room?'.82':'.34')+';\n'+shader.fragmentShader.replace('#include <lights_fragment_maps>',soft)
  if(this.userData.noSun||this.isMeshBasicMaterial&&!this.map)return
  Object.assign(shader.uniforms,sunU)
  shader.vertexShader='varying vec3 vSunW;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 sunP=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nsunP=instanceMatrix*sunP;\n#endif\nvSunW=(modelMatrix*sunP).xyz;')
  if(this.userData.cloth){
   Object.assign(shader.uniforms,this.userData.wall?wallU:clothU)
   shader.vertexShader='varying vec3 vClothN;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvClothN=mat3(modelMatrix)*normal;')
   shader.fragmentShader=head+'varying vec3 vClothN;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`vec3 flatN=normalize(cross(dFdx(vSunW),dFdy(vSunW))),sunN=normalize(vClothN);if(dot(sunN,flatN)<-.25)sunN=-sunN;
${this.userData.wall?`float room=(.80+.10*smoothstep(0.,2.6,vSunW.y)+.05*smoothstep(-2.6,2.6,vSunW.x+vSunW.z))*(1.-.30*exp(-(sunN.x>.5?vSunW.z+2.6:vSunW.x+2.6)*2.6))*(1.-.22*exp(-vSunW.y*3.2));`:`float room=.50+.26*sunN.y+.30*max(0.,dot(sunN,vec3(-.52,.60,-.60)))+.10*max(0.,sunN.z);`}
outgoingLight=diffuseColor.rgb*(room*mix(1.,sunAmb,step(.5,sunOn))*nearShade(sunN)+2.0*sunlight(sunN)+${this.userData.wall?'1.7':'1.0'}*lampLight(sunN));
#include <opaque_fragment>`);return
  }
  let lit=this.isMeshBasicMaterial
  // baked surfaces already hold dim room light in their colour, so sunlight on them needs a stronger gain
  let add=lit?'vec3 sunN=normalize(cross(dFdx(vSunW),dFdy(vSunW)));outgoingLight=outgoingLight*mix(1.,sunAmb,step(.5,sunOn))*nearShade(sunN)+(diffuseColor.rgb*'+(this.userData.lawn?'vec3(1.25,1.15,1.2)':'2.7')+'+.02)*sunlight(sunN)+(diffuseColor.rgb*1.5+.012)*lampLight(sunN);'
   :'vec3 sunN=inverseTransformDirection(normal,viewMatrix);outgoingLight=outgoingLight*mix(1.,sunAmb,step(.5,sunOn))*nearShade(sunN)+diffuseColor.rgb*(.62*sunlight(sunN)+'+(this.userData.room?'.80':'.34')+'*lampLight(sunN));'
  if(this.userData.fuzz)add+='outgoingLight+=diffuseColor.rgb*outgoingLight*1.1*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);' // the nap of cloth catches light at the edges
  if(this.userData.fibre){ // close up: pores and fibres finer than the 2K picture can hold
   shader.uniforms.fibreMap={value:tx.fibre};let at=(this.map&&!this.userData.pores?'vMapUv':'vNormalMapUv')+'*8.33'
   shader.fragmentShader='uniform sampler2D fibreMap;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec3 fib=texture2D(fibreMap,'+at+').rgb;diffuseColor.rgb*=mix(1.,fib.b*2.,'+(this.userData.pores?'.55':'.95')+');')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+tbn*vec3((fib.xy-.502)*vec2(2.,-2.)*normalScale.x*.8,0.));')}
  if(this.userData.tri){let [n,k,deep]=this.userData.tri
   Object.assign(shader.uniforms,{triC:{value:tx[n]},triN:{value:tx[n+'-n']},triM:{value:tx[n+'-m']},triK:{value:k},triD:{value:deep}})
   shader.vertexShader='varying vec3 vTriP,vTriN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 triS=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vTriP=position*triS;vTriN=normal/triS;')
   shader.fragmentShader='varying vec3 vTriP,vTriN;uniform sampler2D triC,triN,triM;uniform float triK,triD;uniform highp mat3 normalMatrix;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`vec3 tw=pow(abs(normalize(vTriN)),vec3(7.));tw/=tw.x+tw.y+tw.z;vec2 tx1=vTriP.zy*triK,ty1=vTriP.xz*triK,tz1=vTriP.xy*triK;diffuseColor.rgb*=texture2D(triC,tx1).rgb*tw.x+texture2D(triC,ty1).rgb*tw.y+texture2D(triC,tz1).rgb*tw.z;vec3 triMask=texture2D(triM,tx1).rgb*tw.x+texture2D(triM,ty1).rgb*tw.y+texture2D(triM,tz1).rgb*tw.z;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*triMask.g;')
    .replace('#include <normal_fragment_maps>','vec2 na=(texture2D(triN,tx1).xy-.502)*vec2(2.,-2.)*tw.x,nb=(texture2D(triN,ty1).xy-.502)*vec2(2.,-2.)*tw.y,nc=(texture2D(triN,tz1).xy-.502)*vec2(2.,-2.)*tw.z;normal=normalize(normal+normalMatrix*vec3(nb.x+nc.x,na.y+nc.y,na.x+nb.y)*triD);')
    .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=triMask.r;reflectedLight.indirectSpecular*=triMask.r;')}
  if(this.userData.glass)add+='float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);diffuseColor.a=mix(diffuseColor.a,1.,clamp(rim*.75+dot(totalSpecular,vec3(.3)),0.,.85));'
  if(this.userData.room){let R=this.userData.room;Object.assign(shader.uniforms,{roomBox:R.box,roomFloor:R.floor,roomSeat:R.seat})
   // corners get less light, the lower part of a wall gets some colour back from the floor, plaster is never perfectly even
   add+='vec3 inR=(roomSeat*vec4(vSunW,1.)).xyz,inN=mat3(roomSeat)*sunN;'+(this.userData.plaster?'float even=.985+.03*(.65*plasterNoise(inR*1.7)+.35*plasterNoise(inR*6.3));outgoingLight*=even;':'')+'outgoingLight*=roomShade(inR,inN);if(abs(inN.y)<.5)outgoingLight+=diffuseColor.rgb*roomFloor*.17*exp(-max(0.,inR.y)*1.5);'}
  if(this.userData.pores)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=clamp(1.27-.52*texture2D(roughnessMap,vRoughnessMapUv).g,.6,1.15);')
  shader.fragmentShader=head+(this.userData.room?`uniform vec3 roomBox,roomFloor;uniform mat4 roomSeat;
float roomShade(vec3 p,vec3 n){vec3 d=max(vec3(0.),vec3(roomBox.x-abs(p.x),p.y,roomBox.y-abs(p.z)));vec3 k=exp(-d*vec3(2.3,2.9,2.3))*vec3(.17,.20,.17)*(1.-abs(n));float up=n.y>.5?0.:.10*exp(-max(0.,roomBox.z-p.y)*2.6);return (1.-k.x)*(1.-k.y)*(1.-k.z)*(1.-up);}
float plasterHash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float plasterNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(plasterHash(i),plasterHash(i+vec3(1,0,0)),f.x),mix(plasterHash(i+vec3(0,1,0)),plasterHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(plasterHash(i+vec3(0,0,1)),plasterHash(i+vec3(1,0,1)),f.x),mix(plasterHash(i+vec3(0,1,1)),plasterHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
`:'')+shader.fragmentShader.replace('#include <opaque_fragment>',add+'\n#include <opaque_fragment>')
 }
 for(let M of [T.MeshStandardMaterial,T.MeshBasicMaterial]){
  M.prototype.onBeforeCompile=sunny
  M.prototype.customProgramCacheKey=function(){return this.userData.noSun||this.isMeshBasicMaterial&&!this.map?'plain':this.userData.cloth?this.userData.wall?'wall':'cloth':(this.userData.lawn?'lawn':this.userData.fuzz?'fuzz':this.userData.pores?'pores':'sun')+(this.userData.fibre?'-fibre'+(this.map?'m':''):'')+(this.userData.glass?'-glass':'')+(this.userData.tri?'-tri':'')+(this.userData.room?this.userData.plaster?'-plaster':'-room':'')}
 }
}
let sunTarget,sunCam,sunDepth
// called before every render: hands the room's windows to the shaders and redraws the sun's depth map
function sunFrame(scene){
 let s=scene.userData.sun,fx=scene.userData.fx;sunU.sunOn.value=s?1:0;envU.envFill.value=(scene.userData.envFill??.7)*(1-.52*(scene.userData.dim||0));envU.shadeFit.value.set(...(scene.userData.shadeFit||[1,1]))
 let fill=(U,occ,lamps)=>{U.occN.value=Math.min(MAXO,occ.length);U.lampN.value=Math.min(MAXL,lamps.length);U.lampGain.value=fx?fx.gain:1
  occ.slice(0,MAXO).forEach((o,i)=>{U.occA.value[i].set(o.x,o.y,o.z,o.reach);U.occB.value[i].set(o.hx,o.hy,o.hz,o.dark*(shine()?gfx.ao?.38:.75:1));U.occC.value[i].set(Math.cos(o.a),Math.sin(o.a),o.round?1:0)})
  lamps.slice(0,MAXL).forEach((l,i)=>{U.lampP.value[i].set(l.x,l.y,l.z,l.power);let h=l.host;U.lampH.value[i].set(h?h.x:0,h?h.z:0,h?h.hx:0,h?h.hz:0);U.lampR.value[i].set(h?Math.cos(h.a):1,h?Math.sin(h.a):0,h?h.top:0)})}
 let extra=scene.userData.fxMore?.();fill(sunU,[...fx?fx.occ:[],...extra?.occ||[]],[...fx?fx.lamps:[],...extra?.lamps||[]]);fill(clothU,fx?.clothOcc||[],fx?.clothLamps||[]);fill(wallU,fx?.wallOcc||[],fx?.wallLamps||[])
 if(!s)return
 let list=s.windows().filter(w=>w.open>.001).slice(0,MAXW),all=s.windows()
 let area=list.reduce((n,w)=>n+w.hw*w.hh*4*w.open,0)
 sunU.sunAmb.value=all.some(w=>!w.door||w.open>.001)?.7+.3*Math.min(1,area/1.1):1
 sunU.sunCount.value=list.length
 list.forEach((w,i)=>{sunU.sunRect.value[i].set(w.u,w.y,w.hw,w.hh);sunU.sunWall.value[i].set(w.left?0:1,w.plane,w.open)})
 for(let b of s.beams||[])b.visible=!!b.userData.win().open&&!b.userData.win().hide&&!scene.userData.renderPhoto
 if(!list.length)return
 if(!sunTarget){
  let size=Math.min(2048,renderer.capabilities.maxTextureSize);sunTarget=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  sunU.sunSize.value=size;sunU.sunMap.value=sunTarget.texture
  sunCam=new T.OrthographicCamera(-1,1,1,-1,.1,30);sunCam.layers.set(5)
  sunDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 }
 let [cx,cz,r]=s.reach||[0,0,Math.hypot(s.W,s.D,3)/2+.2]
 Object.assign(sunCam,{left:-r,right:r,top:r,bottom:-r,near:.1,far:r*2+2});sunCam.updateProjectionMatrix()
 sunCam.position.set(cx,1.4,cz).addScaledVector(sunDir,-(r+1));sunCam.lookAt(cx,1.4,cz);sunCam.updateMatrixWorld()
 sunU.sunMat.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse)
 let keep=[renderer.getRenderTarget(),renderer.getClearColor(new T.Color()),renderer.getClearAlpha(),renderer.shadowMap.autoUpdate,scene.background,scene.overrideMaterial]
 scene.background=null;scene.overrideMaterial=sunDepth;renderer.shadowMap.autoUpdate=false;sunU.sunOn.value=0
 renderer.setRenderTarget(sunTarget);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(scene,sunCam)
 renderer.setRenderTarget(keep[0]);renderer.setClearColor(keep[1],keep[2]);renderer.shadowMap.autoUpdate=keep[3];scene.background=keep[4];scene.overrideMaterial=keep[5];sunU.sunOn.value=1
}
const sunBlocks=root=>root.traverse(m=>{if(m.isMesh&&!m.userData.view&&!m.userData.beam)m.layers.enable(5)})

// ---------------------------------------------------------------- the windows themselves
const plankCache=new Map()
function plank(w,h,d){
 let k=[w,h,d].map(x=>x.toFixed(3)).join();if(plankCache.has(k))return plankCache.get(k)
 let g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,uv=[],flat=w>h
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=Math.abs(n.getX(i))>.5,cap=Math.abs(n.getY(i))>.5;uv.push(...(flat?side?[z+w/2,y*2]:[x,(cap?z+h/2:y)*2]:cap?[z+h/2,x*2]:[y,(side?z+w/2:x)*2]))}
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));plankCache.set(k,g);return g
}
let viewMat
const viewPlane=new T.PlaneGeometry(1,1)
function outside(){
 if(viewMat)return viewMat
 let c=document.createElement('canvas');c.width=256;c.height=256;let x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#bfe0f5');g.addColorStop(.5,'#f4f6ea');g.addColorStop(.62,'#fff3d2');x.fillStyle=g;x.fillRect(0,0,256,256)
 x.filter='blur(5px)'
 for(let [y,col,n,r] of [[176,'#a9c190',9,26],[202,'#7fa067',8,30],[236,'#5d8350',7,36]])for(let i=0;i<=n;i++){x.fillStyle=col;x.beginPath();x.arc(i*256/n+9*Math.sin(i*7+y),y+9*Math.sin(i*3.1+y),r,0,7);x.fill();x.fillRect(0,y+8,256,99)}
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 viewMat=renderer?gardenPane(t):new T.MeshBasicMaterial({map:t});viewMat.userData.noSun=true
 if(!renderer){let f=document.createElement('canvas');f.width=f.height=256;let q=f.getContext('2d');q.translate(0,256);q.scale(1,-1);q.drawImage(c,0,0);viewMat.pixels=q.getImageData(0,0,256,256)}
 return viewMat
}
// origin: centre of the bottom edge, wall side at z=-d/2, room side +z
// the bars in front of a pane: an arched head, a lattice, a border, rays, a cross. x0..x1 and y0..y1 the pane, z0..z1 the bars
function paneBars(m,x0,x1,y0,y1,z0,z1,how,grid){
 let w=x1-x0,h=y1-y0,c=(x0+x1)/2,b=.009,put=o=>{if(o)m.plate('',o,z0,z1)},line=(p,q,e=b)=>{let l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*e,(q[0]-p[0])/l*e];put(clip2([[p[0]-n[0],p[1]-n[1]],[q[0]-n[0],q[1]-n[1]],[q[0]+n[0],q[1]+n[1]],[p[0]+n[0],p[1]+n[1]]],x0,x1,y0,y1))}
 if(how==='grid'){let [a,q]=grid||[2,2];for(let i=1;i<a;i++)line([x0+w*i/a,y0],[x0+w*i/a,y1]);for(let i=1;i<q;i++)line([x0,y0+h*i/q],[x1,y0+h*i/q])}
 if(how==='arch'){let R=w/2,ry=Math.min(R,h*.45),f=u=>y1-ry+ry*Math.sqrt(Math.max(0,1-((u-c)/R)**2));m.curved('',x0,x1,f,()=>y1,z0,z1,36);let [a,q]=grid||[1,1];for(let i=1;i<a;i++)line([x0+w*i/a,y0],[x0+w*i/a,f(x0+w*i/a)]);for(let i=1;i<q;i++)line([x0,y0+(h-ry)*i/(q-1||1)],[x1,y0+(h-ry)*i/(q-1||1)])}
 if(how==='diamond'){let e=Math.max(.13,Math.min(.24,w/2.2));for(let k=-Math.ceil(h/e)-1;k<=Math.ceil(w/e)+1;k++){line([x0+k*e,y0],[x0+k*e+h,y1],b*.7);line([x0+k*e,y1],[x0+k*e+h,y0],b*.7)}}
 if(how==='border'){let e=Math.min(w,h)*.17;for(let x of [x0+e,x1-e])line([x,y0],[x,y1]);for(let y of [y0+e,y1-e])line([x0,y],[x1,y])}
 if(how==='sun'){let n=7,R=w+h,r=Math.min(w*.16,h*.22);for(let i=1;i<n;i++){let a=Math.PI*i/n;line([c+Math.cos(a)*r,y0+Math.sin(a)*r],[c+Math.cos(a)*R,y0+Math.sin(a)*R],b*.8)}m.curved('',c-r,c+r,()=>y0,u=>y0+r*Math.sqrt(Math.max(0,1-((u-c)/r)**2)),z0,z1,20)}
 if(how==='crossed'){line([x0,y0],[x1,y1]);line([x0,y1],[x1,y0],b*.96)}
 let arc=(a,b,r,t0,t1,n=18,e=b_)=>{for(let i=0;i<n;i++){let p=t0+(t1-t0)*i/n,q=t0+(t1-t0)*(i+1)/n,o=clip2([[a+Math.cos(p)*(r-e),b+Math.sin(p)*(r-e)],[a+Math.cos(p)*(r+e),b+Math.sin(p)*(r+e)],[a+Math.cos(q)*(r+e),b+Math.sin(q)*(r+e)],[a+Math.cos(q)*(r-e),b+Math.sin(q)*(r-e)]],x0,x1,y0,y1);if(o&&o.length>2)put(ccw(o))}},b_=b*.75
 if(how==='scale'){let n=Math.max(1,Math.round(w/.22)),e=w/n,k=Math.ceil(h/(e*.6));for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)arc(x0+e*(i+(j%2?.5:0)),y1-e*.6*j,e*.56,Math.PI,TAU2)}
 if(how==='rings'){let n=Math.max(1,Math.round(w/.26)),e=w/n,k=Math.max(1,Math.round(h/e)),g=h/k;for(let j=0;j<k;j++)for(let i=0;i<n;i++){let a=x0+e*(i+.5),q=y0+g*(j+.5),r=Math.min(e,g)*.47;arc(a,q,r,0,TAU2,28)}}
 if(how==='kite'){let n=Math.max(1,Math.round(w/.30)),e=w/n,k=Math.max(1,Math.round(h/(e*1.5))),g=h/k;for(let j=0;j<k;j++)for(let i=0;i<n;i++){let a=x0+e*i,q=y0+g*j;line([a+e/2,q],[a+e,q+g*.66]);line([a+e,q+g*.66],[a+e/2,q+g]);line([a+e/2,q+g],[a,q+g*.66]);line([a,q+g*.66],[a+e/2,q])}}
 if(how==='bamboo'){let n=Math.max(2,Math.round(w/.085)),r=Math.max(2,Math.round(h/.40));for(let i=1;i<n;i++)line([x0+w*i/n,y0],[x0+w*i/n,y1],b*.55);for(let i=1;i<r;i++){let y=y0+h*i/r;line([x0,y-.012],[x1,y-.012],b*.55);line([x0,y+.012],[x1,y+.012],b*.55)}}
 if(how==='blocks'){let k=Math.max(3,Math.round(h/.20)),g=h/k;for(let j=1;j<k;j++)line([x0,y0+g*j],[x1,y0+g*j],b*.8);for(let j=0;j<k;j++){let n=j%2?[.5]:[.28,.72];for(let u of n)line([x0+w*u,y0+g*j],[x0+w*u,y0+g*(j+1)],b*.8)}}
 if(how==='wave'){let n=2,k=26;for(let j=1;j<=n;j++)for(let i=0;i<k;i++){let f=u=>y0+h*(j/(n+1))+Math.sin(u*Math.PI*2+j)*h*.06;line([x0+w*i/k,f(i/k)],[x0+w*(i+1)/k+.001,f((i+1)/k)],b*.85)}line([c,y0],[c,y1],b*.7)}
 if(how==='rise'){let n=5;for(let i=1;i<=n;i++)arc(x0,y0,Math.hypot(w,h)*i/(n+.6),0,Math.PI/2,26)}
 if(how==='web'){let k=Math.max(2,Math.round(h/w*2));for(let j=0;j<k;j++){let a=y0+h*j/k,q=y0+h*(j+1)/k,r=(a+q)/2;line([x0,r],[c,q]);line([c,q],[x1,r]);line([x1,r],[c,a]);line([c,a],[x0,r])}}
}
function windowUnit(v){
 if(isDoor(v))return doorUnit(v)
 let base=products[v.id],W=v.w/100,H=v.h/100,D=v.d/100,F=Math.min(.065,W*.12,H*.12),group=new T.Group(),moves=[]
 // the frame, the leaves (or slats) and the handles each have their own look
 let skins2=k=>{let l=lookFor(v,k);return {base:skinMat(l),edge:skinMat(l,.72)}},parts={frame:skins2('frame'),door:skins2('door')},knob=lookFor(v,'handle'),metal=knob?skinMat(knob,1,true):mat('#2c211a'),dark='dark',edge='edge'
 function put(parent,w,h,d,x,y,z,kind='base'){
  if(w<=0||h<=0||d<=0)return
  let part=kind==='dark'?'handle':parent===group?'frame':'door',m=kind==='dark'?metal:parts[part][kind]
  let g=plank(w,h,d),mesh=new T.Mesh(m.panel?ppMesh(g):g,m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.look=part;mesh.userData.product=v.id;parent.add(mesh);return mesh
 }
 function hub(x,y,z){let g=new T.Group();g.position.set(x,y,z);group.add(g);return g}
 let nth=0,st=styleBits(v),iw=W-2*F,full=H-2*F,kind=styleOf(v),front=D/2,t=Math.min(.032,D*.3),topH=st.top?full*st.top:0,ih=full-topH,mid=F+ih/2
 // view, frame, sill
 let view=new T.Mesh(viewPlane,outside());view.scale.set(iw+.02,full+.02,1);view.position.set(0,H/2,-D/2+.006);view.userData.view=view.userData.scenery=true;view.userData.product=v.id;group.add(view)
 for(let s of [-1,1])put(group,F,H,D,s*(W-F)/2,H/2,0)
 put(group,iw,F,D,0,H-F/2,0);put(group,iw,F,D,0,F/2,0);put(group,W+.09,.03,D+.07,0,-.012,.035,edge)
 let glassIn=(p,x,y,w,h)=>{let q=new T.Mesh(viewPlane,pane());q.scale.set(w,h,1);q.position.set(x,y,0);q.userData.view=true;q.userData.product=v.id;q.renderOrder=3;p.add(q)}
 // a fixed light above the leaves
 if(topH){let y=H-F-topH/2,n=st.topS?1:Math.max(1,Math.round(iw/.5));put(group,iw,.045,D*.8,0,H-F-topH+.0225,0);if(st.topS)made(group,m=>paneBars(m,-iw/2,iw/2,H-F-topH+.045,H-F,-.012,.012,st.topS));for(let i=1;i<n;i++)put(group,.022,topH-.045,.03,-iw/2+iw*i/n,y+.0225,0);glassIn(group,0,y+.0225,iw,topH-.045)}
 // boards round the opening on the wall, a head over it, a box for flowers under it
 if(st.casing)made(group,m=>{let c=.075,z=D/2,t=.016;m.box('',-W/2-c,-W/2+.004,-.02,H,z,z+t,.003);m.box('',W/2-.004,W/2+c,-.02,H,z,z+t,.003);if(st.casing===1)m.box('',-W/2-c,W/2+c,H-.002,H+c,z,z+t,.003);if(st.casing===2){m.box('',-W/2-c,W/2+c,H-.002,H+c,z,z+t,.003);m.box('',-W/2-c-.025,W/2+c+.025,H+c,H+c+.026,z,z+.050,.005);m.box('',-W/2-c-.012,W/2+c+.012,H+c-.018,H+c,z,z+.032,.004)}if(st.casing===3)m.curved('',-W/2-c,W/2+c,()=>H-.002,u=>H+c*.6+Math.min(.16,W*.12)*Math.sqrt(Math.max(0,1-(u/(W/2+c))**2)),z,z+t,40);if(st.casing===4)m.curved('',-W/2-c,W/2+c,()=>H-.002,u=>H+c+Math.min(.13,W*.10)*(1-Math.abs(u)/(W/2+c)),z,z+t+.004,40)})
 if(st.box)made(group,m=>{let w=W*.96,a=D/2+.004;craftFace(m,'',-w/2,w/2,-.21,-.027,a+.150,st.box===1?'flat':st.box,.016);m.box('',-w/2,-w/2+.016,-.21,-.027,a,a+.134,.002);m.box('',w/2-.016,w/2,-.21,-.027,a,a+.134,.002);m.box('',-w/2+.016,w/2-.016,-.21,-.194,a,a+.134,.002);m.box('soil',-w/2+.016,w/2-.016,-.075,-.055,a,a+.134,0,'plain','#4a3a2c')})
 function made(p,f,look){let L=parts[look||(p===group?'frame':'door')];for(let q of madeOnce(v.id+'|'+[v.w,v.d,v.h]+'|'+nth++,f)){let own=q.tex==='wood'&&q.part!=='soil',s=own?L.base:partMat(q.col,q.tex==='wood'?'plain':q.tex,0),e=new T.Mesh(s.panel?ppMesh(q.g):q.g,s);if(own)e.userData.look=look||(p===group?'frame':'door');e.castShadow=e.receiveShadow=true;e.userData.product=v.id;p.add(e)}}
 // one framed leaf with raised panels, hinged at x=0 and reaching to +w
 function leaf(p,w,h,s,style){
  let r=Math.min(.055,w*.2);style=st.leaf||style
  let x0=s>0?0:-w,x1=s>0?w:0
  if(st.face){made(p,m=>{craftFace(m,'',x0,x1,-h/2,h/2,t/2,st.face,t*.55);m.spun(Math.PI,x0+x1,0,()=>craftFace(m,'',x0,x1,-h/2,h/2,t/2,st.face,t*.55))},'door');put(p,.014,.11,.032,s*(w-.03),-.03,t/2+.009,dark);return}
  if(/^(arch|diamond|border|sun|crossed|half|web|scale|rings|kite|bamboo|blocks|wave|rise)$/.test(style)){
   let low=style==='half'?h*.40:0;for(let e of [r/2,w-r/2])put(p,r,h,t,s*e,0,0);for(let y of [-h/2+r/2,h/2-r/2])put(p,w-2*r,r,t,s*w/2,y,0)
   if(low){put(p,w-2*r,r,t,s*w/2,-h/2+low,0);put(p,w-2*r,low-r*1.5+.004,t*.4,s*w/2,-h/2+r+(low-r*1.5)/2,0,edge);put(p,w-2*r-.05,low-r*1.5-.05,t*.8,s*w/2,-h/2+r+(low-r*1.5)/2,0)}
   let a=-h/2+(low?low+r/2:r),b=h/2-r;made(p,m=>paneBars(m,x0+r,x1-r,a,b,-t*.35,t*.35,style==='half'?st.in||'grid':style,st.grid),'door');glassIn(p,s*w/2,(a+b)/2,w-2*r,b-a)
   put(p,.014,.11,.032,s*(w-.03),-.03,t/2+.009,dark);return
  }
  if(style==='glass'){
   let [c,q]=st.grid||[1,1];for(let e of [r/2,w-r/2])put(p,r,h,t,s*e,0,0);for(let y of [-h/2+r/2,h/2-r/2])put(p,w-2*r,r,t,s*w/2,y,0)
   for(let i=1;i<c;i++)put(p,.018,h-2*r,t*.7,s*(r+(w-2*r)*i/c),0,0);for(let i=1;i<q;i++)put(p,w-2*r,.018,t*.7,s*w/2,-h/2+r+(h-2*r)*i/q,0);glassIn(p,s*w/2,0,w-2*r,h-2*r)
  }else if(style==='slat'){
   for(let e of [r/2,w-r/2])put(p,r,h,t,s*e,0,0);let k=st.n||1;for(let i=0;i<=k;i++)put(p,w-2*r,r,t,s*w/2,-h/2+r/2+(h-r)*i/k,0)
   for(let j=0;j<k;j++){let a=-h/2+r+(h-r)*j/k,l=(h-r)/k-r,n=Math.max(3,Math.round(l/.05));for(let i=0;i<n;i++){let b=put(p,w-2*r+.004,l/n*1.12,.009,s*w/2,a+l*(i+.5)/n,0);if(b)b.rotation.x=.55}}
  }else if(style==='plank'){
   let n=Math.max(2,Math.round(w/.13));for(let i=0;i<n;i++)put(p,w/n-.004,h,t,s*(w/n*(i+.5)),0,0)
   let how=st.brace||'z';if(how!=='line')for(let y of [-.32,.32])put(p,w-.02,.075,.018,s*w/2,y*h,t/2+.009,edge);else for(let y of [-.38,-.13,.13,.38])put(p,w-.02,.05,.018,s*w/2,y*h,t/2+.009,edge)
   if(how==='x'||how==='k'){let b=put(p,.055,Math.hypot(w-.09,h*(how==='k'?.27:.58)),.014,s*w/2,how==='k'?h*.16:0,t/2+.007,edge);if(b)b.rotation.z=s*Math.atan2(w-.09,h*(how==='k'?.27:.58))}
   if(how==='k'){let b=put(p,.055,Math.hypot(w-.09,h*.27),.014,s*w/2,-h*.16,t/2+.007,edge);if(b)b.rotation.z=-s*Math.atan2(w-.09,h*.27)}
   let brace=!/^[zx]$/.test(how)?null:put(p,.065,Math.hypot(w-.09,h*.58),.016,s*w/2,0,t/2+.008,edge);if(brace)brace.rotation.z=-s*Math.atan2(w-.09,h*.58)
  }else{
   put(p,w,h,t*.45,s*w/2,0,0,edge)
   for(let q of [r/2,w-r/2])put(p,r,h,t,s*q,0,0)
   for(let y of [-h/2+r/2,h>1.4?-h*.12:0,h/2-r/2])put(p,w-2*r,r,t,s*w/2,y,0)
   let mid=h>1.4?-h*.12:0
   for(let [a,b] of [[-h/2+r,mid-r/2],[mid+r/2,h/2-r]])put(p,w-2*r-.05,b-a-.05,t*.8,s*w/2,(a+b)/2,0)
  }
  put(p,.014,.11,.032,s*(w-.03),-.03,t/2+.009,dark)
 }
 // leaves that open by themselves: ats is how far each one stands open, in the order of leafHubs()
 let at=1,ats=[],hubsOwn=[],moveBy=(p,f)=>{let i=hubsOwn.indexOf(p);if(i<0)i=hubsOwn.push(p)-1;f.leaf=i;moves.push(f)},pose=()=>{for(let f of moves)f(ats[f.leaf]??at)}
 let swing=(p,to)=>moveBy(p,o=>p.rotation.y=to*o)
 if((kind==='Mado'||kind==='Kura')&&st.one){let p=hub(-iw/2,mid,front-t*.4);leaf(p,iw-.005,ih-.006,1,kind==='Kura'?'plank':'panel');swing(p,-2.2)}
 else if(kind==='Mado'||kind==='Kura')for(let s of [-1,1]){let p=hub(s*iw/2,mid,front-t*.4);leaf(p,iw/2-.003,ih-.006,-s,kind==='Kura'?'plank':'panel');swing(p,s*2.55)}
 if(kind==='Naya'){
  put(group,W*2,.035,.02,0,H+.055,front+.022,dark);for(let k of [-.92,-.46,0,.46,.92])put(group,.026,.026,.016,k*W,H+.055,front+.006,dark) // the rail is fixed to the wall
  for(let s of [-1,1]){let p=hub(0,H/2,front+t/2+.012);leaf(p,W/2-.0005,H+.03,s,'plank');for(let q of [.2,.8]){put(p,.03,.13,.012,s*(W/2)*q,H/2+.03,t/2+.012,dark);put(p,.036,.036,t-.008,s*(W/2)*q,H/2+.055,.013,dark)}moveBy(p,o=>p.position.x=s*o*W/2)}
 }
 if(kind==='Engawa'){
  // two pairs of folding leaves; the inner leaf rides on the edge of the outer one
  let w=iw/4-.002
  for(let s of [-1,1]){let a=hub(s*iw/2,mid,front-t*.4),b=new T.Group();leaf(a,w,ih-.006,-s);b.position.set(-s*w,0,0);a.add(b);leaf(b,w,ih-.006,-s);moveBy(a,o=>{a.rotation.y=s*2.25*o;b.rotation.y=-s*2.86*o})}
 }
 if(kind==='Kage'){
  let r=Math.min(.055,iw*.1);let nb=st.bays||(iw>1?2:1),bays=Array.from({length:nb},(_,i)=>{let e=(iw-r)/nb;return [-iw/2+r+e*i,-iw/2+e*(i+1)]});for(let i=0;i<=nb;i++)put(group,r,ih,t,-iw/2+r/2+(iw-r)*i/nb,mid,front-t)
  let n=Math.max(4,Math.round(ih/(st.blade||.085))),step=ih/n
  for(let [a,b] of bays)for(let i=0;i<n;i++){let p=hub((a+b)/2,F+step*(i+.5),front-t);put(p,b-a-.004,step*1.12,.011,0,0,0);moveBy(group,o=>p.rotation.x=.12+(Math.PI/2+.42)*o)}
  put(group,.012,ih*.7,.012,iw/2-r-.03,F+ih*.48,front+.012,dark)
 }
 if(kind==='Sudare'){
  put(group,iw,.07,.06,0,F+ih-.035,front-.02,edge)
  for(let s of iw>1?[0]:[])put(group,.035,ih,.03,s,mid,-D/2+.03,dark)
  let sl=st.slat||.045,n=Math.max(8,Math.round(ih/sl)),top=F+ih-.08,span=ih-.09,cords=[]
  for(let i=0;i<n;i++){let p=hub(0,top,front-.02),bar=put(p,iw-.02,sl*.96,.007,0,0,0,i===n-1?edge:undefined);moveBy(group,o=>{let drop=Math.max(.04+i*.0085,(i+1)/n*span*(1-o));p.position.y=top-drop;p.rotation.x=.22+o*.9*(drop>.05+i*.0085?1:0)})}
  for(let x of [-.38,.38]){let c=put(group,.022,1,.003,x*iw,0,front-.012,edge);cords.push(c)}
  moveBy(group,o=>{for(let c of cords){let l=Math.max(.05,span*(1-o)+.02)+.014;c.scale.y=l;c.position.y=top+.014-l/2}})
 }
 group.userData.setOpen=o=>{at=o;ats=hubsOwn.map(()=>o);pose()};group.userData.setLeaves=l=>{ats=[...l];at=l.reduce((a,b)=>a+b,0)/l.length;pose()};group.userData.leafHubs=()=>hubsOwn;group.userData.leafAt=()=>[...ats]
 // clear opening for the light at a given amount; blinds clear from the bottom up
 group.userData.opening=o=>{let lift=1,wide=kind==='Naya'?o:1;if(kind==='Sudare'){let n=Math.max(8,Math.round(ih/(st.slat||.045)));lift=Math.max(.02,(ih-.11-Math.max(.04+(n-1)*.0085,(ih-.09)*(1-o)))/ih)} // below the lowest slat only: gaps above the blind let no sun in
  return {hw:iw/2*wide,hh:ih/2*lift,cy:F+ih/2*lift}}
 group.userData.setOpen(v.open??1);return group
}
// shaft of light hanging in the air below an opening
const beamMat=renderer&&new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{power:{value:.13}},
 vertexShader:'attribute vec2 fade;varying vec2 f;void main(){f=fade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float power;varying vec2 f;void main(){float a=power*(1.-f.x)*(1.-f.x)*f.y;gl_FragColor=vec4(vec3(1.,.86,.66)*a,a*.6);}'})
function sunBeam(win){
 let g=new T.BufferGeometry(),m=new T.Mesh(g,beamMat),N=5
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*18),3));g.setAttribute('fade',new T.BufferAttribute(new Float32Array(N*12),2))
 m.frustumCulled=false;m.renderOrder=5;m.userData.beam=true;m.userData.win=win
 m.userData.shape=()=>{
  let w=win(),P=g.attributes.position,A=g.attributes.fade,k=0
  // thin sheets across the opening, each running down to the floor
  for(let i=0;i<N;i++){
   let u=w.u+w.hw*(2*(i+.5)/N-1),a=[u,w.y+w.hh],b=[u,w.y-w.hh]
   let at=([q,y],l)=>{let p=w.left?new T.Vector3(w.plane,y,q):new T.Vector3(q,y,w.plane);return p.addScaledVector(sunDir,l*y/-sunDir.y)}
   for(let [e,l] of [[a,0],[b,0],[a,1],[a,1],[b,0],[b,1]]){let p=at(e,l);P.setXYZ(k,p.x,p.y,p.z);A.setXY(k,l,w.open);k++}
  }
  P.needsUpdate=A.needsUpdate=true
 }
 return m
}
// 24×18 wall colours that hide the old opening once the bedroom window has been moved
const bedroomPatch='SkA6S0I7TEM8TUM8TUM8TUQ9TUQ9TUQ9TkQ9T0U+T0U+T0U+T0U+T0U9TkQ9TkQ9TkQ9TkQ9TkQ9T0U9TkQ9TkQ8TkQ8TkM7SkE6S0I7TEI7TUM8TUM8TUQ8TkQ8TkQ9T0Q9UEU9UEU9UUU9UUU9UUU9UUU9UUU9UUU9UUU9UUU9UUU9UUU8UEQ8T0M7TUI6SkE6S0I6TEI7TUM7TUM8TkM8TkQ8T0Q8UEU9UUU9UkU9UkY9U0Y9U0Y9VEY9VEY9VEY9VEY9VEY9VEY8U0Y8UkU7UEQ6TUI5SkE6S0E6TEI7TUI7TUM7TkM7T0Q8UEQ8UUU8UkU8U0Y9VEY9VUc9Vkc9Vkc9V0c9V0g9WEg9WEg9V0c8Vkc8VUY7UkQ6T0I5SkE6S0E6TEI6TUI7TkM7T0M7UEQ7UUQ8UkU8U0U8VEY8VUc8V0c9WEg9WUg9Wkk9W0k9W0k9W0k9W0k8Wkg8WEc7VUY6UUQ5SkE6S0E6TEI6TUI6TkI7T0M7UEQ7UUQ7U0U8VEY8VkY8V0c8WUg8Wkg9W0k9XUo9Xko9X0s9X0s9X0s9Xko8XEk8WUc7VEU6SkE6S0E6TEE6TUI6TkI6T0M6UEQ7UkQ7U0U7VUY8V0c8WUg8Wkg8XEk9Xko9YEs9YUw9Ykw9Y009Y009Ykw9YEs8XUk8WUc7S0E7S0E6S0E5TEE5TkI6T0M6UUM6UkQ7VEU7VkY7WEc8Wkg8XEk8Xko9YUs9Y0w9ZU09Z04+aE8+aE8+aE8+Zk49Y0w9XUk8S0E7ST85SkA5TEE5TUE5T0I5UUM6UkQ6VEU7V0Y7WUc7W0g8Xko8YEs9Y0w9Zk49aE8+a1A+bVE+blI/blI/bVE+alA+ZE09Qzo0SD43ST84S0A4TUE5T0I5UUM5U0Q6VUU6V0Y7Wkc7XEk8X0o8Ykw9ZU09aU8+bFE+b1I/clQ/dFU/dlZAdVZAclVAbVM/Qzo0Rjw2SD43Sj83TEA4TkE5UEI5UkQ5VUU6V0Y6Wkc7XUk7YEs8ZEw9aE49bFA+cFI+dFQ/eFdAe1hBflpBf1tCfVpCd1hBQzo0RTw1SD02Sj83TEA4TkE4UEI5UkM5VEQ6V0Y6Wkc7XUk7YUs8ZU08aU89blE+c1Q/eFdAfVlBglxCh19DimFDi2JEiGBFQzo0RTs1Rz02ST42Sz83TUA4T0E4UUM5VEQ5VkU6Wkc6XUk7YUs8ZU08ak89b1I+dVU/fFhAglxBiWBDkGNElmdGmmpHnGxIQzo0RTs1Rjw1SD42Sj83TEA3TkE4UEI4U0M5VUU5WUY6XEg7YEo7ZU08ak89cFI+d1Y/flpAh15CkGNDmWhFom1HqnJKsHZMQjo0RDs1Rjw1Rz02ST42Sz83TUA3T0E4UUM4VEQ5V0Y5W0c6X0o7ZEw8aU89cFI+d1Y/gFpAiV9ClGVEoGtGrXNJu3pNxYFRQjo0RDs0RTw1Rz01SD42Sj42Sz83TUA3T0I4UkM4VUQ5WEY6XEg6YUs7Z048blE9dlU/f1pAimBCl2ZEpW5GtndKyoJO4I5UQjo0Qzs0RTw1Rjw1Rz02SD42ST42Sz83TUA3T0I4UkM4VUQ5WUc6Xkk7Y0w8alA9c1Q+fVk/iF9BlmZDpW5GuXhJ0oVO9JhWQjozQzs0RDs1RTw1RTw1Rj02Rz02ST42Sj83TEA3TkE4UUI4VEQ5WEc6Xko7ZE08bVE9d1c/g1xAkGNCo2xFs3RGzoNM9JdU'
function wallPatch(){
 let raw=Uint8Array.from(atob(bedroomPatch),c=>c.charCodeAt(0)),d=new Uint8Array(24*18*4)
 for(let i=0;i<432;i++){let r=17-Math.floor(i/24),s=(r*24+23-i%24)*3;d.set([raw[s],raw[s+1],raw[s+2],255],i*4)}
 let t=new T.DataTexture(d,24,18);t.colorSpace=T.SRGBColorSpace;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true
 let m=new T.Mesh(new T.PlaneGeometry(1.92,1.5),new T.MeshBasicMaterial({map:t}));m.material.pixels={data:d,width:24,height:18}
 m.rotation.y=Math.PI/2;m.position.set(-2.5985,1.74,-.65);return m
}
