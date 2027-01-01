// Light and picture quality: the showroom picture (HDRI) that lights everything, tone mapping, soft shadows, contact shadows,
// and how much of it the device can carry. Loaded right after models.js, before any material is compiled.
// gfx.level 2 = computer (2K surfaces), 1 = phone (1K), 0 = weak device (1K, no contact shadows). It steps down by itself.
const txPath='textures/'
const gfx=(()=>{
 let coarse=matchMedia('(pointer:coarse)').matches,weak=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2&&coarse,level=weak||renderer&&renderer.capabilities.maxTextureSize<4096?0:coarse?1:2,own=null,soft=false
 // a computer without a graphics card draws in software: compressed pictures would be slower there, not faster
 try{let c=renderer.getContext(),x=c.getExtension('WEBGL_debug_renderer_info');soft=/swiftshader|llvmpipe|software|basic render/i.test(x?c.getParameter(x.UNMASKED_RENDERER_WEBGL):'');if(soft)level=0}catch{}
 try{own=localStorage.getItem('tfw.gfx')}catch{}
 let g={touch:coarse||navigator.maxTouchPoints>0,weak,level:own!==null&&/^[012]$/.test(own)?+own:level,fixed:own!==null,scale:1,textures:'',ms:0,soft}
 g.top=g.level;g.small=g.level<2;return g
})()
const envU={envFill:{value:1},shadeN:{value:16},shadeFind:{value:8},shadeFit:{value:new T.Vector2(1,1)}}
function gfxApply(){
 let l=gfx.level;envU.shadeN.value=[6,10,18][l];envU.shadeFind.value=[5,8,14][l];gfx.shadow=[1024,1536,2048][l];gfx.ao=l?[0,8,14][l]:0
}
gfxApply()
// how many screen pixels are drawn for each point; every stage asks here
function gfxRatio(r,w,h){
 // Keep the main canvas crisp even when shadow quality drops.
 if(!renderer||!w||!h||Math.max(w,h)<300)
  return Math.max(1,Math.min(r,[1.5,2,2.2][gfx.level])*gfx.scale)
 const low=gfx.weak||gfx.soft||(gfx.fixed&&gfx.top===0)||renderer.capabilities.maxTextureSize<4096
 const density=Math.min(3.5,Math.max(r,devicePixelRatio||1,low?1.5:gfx.touch?2.25:2))
 const pixels=low?1700000:gfx.touch?4400000:7200000
 const limit=Math.min(renderer.capabilities.maxTextureSize,low?2048:gfx.touch?3584:4096)
 const cap=Math.min(density,low?2:3.5,Math.sqrt(pixels/(w*h)),limit/Math.max(w,h))
 // Adapt shadow quality independently so lowering the lighting tier never resets pixel density.
 const floor=low?1.5:Math.min(3.25,density)
 return Math.max(1,Math.min(cap,Math.max(floor,cap*gfx.scale)))
}
// While something moves the pictures follow each other closely. If they come too slowly the picture gets a little coarser first,
// then the next level down is used; if there is plenty of room again it goes back up.
const gfxWatch=(()=>{let last=0,list=[],calm=0;return ()=>{
 let now=performance.now(),d=now-last;last=now;if(d>400||document.hidden){list.length=0;return}
 list.push(d);if(list.length<45)return;let m=[...list].sort((a,b)=>a-b)[22];list.length=0;gfx.ms=m;if(gfx.fixed)return
 if(m>30){calm=0;if(gfx.level>0){gfx.level--;gfxApply()}else if(gfx.scale>.72)gfx.scale=Math.max(.7,gfx.scale*.86);}
 else if(m<17.6&&gfx.scale<1&&++calm>5){calm=0;gfx.scale=Math.min(1,gfx.scale*1.08)}
}})()
if(renderer){
 // The Khronos "PBR neutral" curve: colours stay as they are in the paint book up to 76% and only bright light is rolled off
 let C=T.ShaderChunk;renderer.toneMapping=T.CustomToneMapping;renderer.toneMappingExposure=1
 C.tonemapping_pars_fragment=C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 color){
 color*=toneMappingExposure;float x=min(color.r,min(color.g,color.b));color-=x<.08?x-6.25*x*x:.04;
 float peak=max(color.r,max(color.g,color.b)),start=.76;if(peak<start)return color;
 float d=1.-start,top=1.-d*d/(peak+d-start);color*=top/peak;float g=1.-1./(.15*(peak-top)+1.);return mix(color,vec3(top),g);}`)
 // Shadows with a real penumbra: sharp where a leg meets the floor, wider the further the edge is from what it falls on
 renderer.shadowMap.type=T.PCFSoftShadowMap
 T.ShadowMaterial.prototype.onBeforeCompile=function(s){Object.assign(s.uniforms,envU)}
 let a=C.shadowmap_pars_fragment.indexOf('float getShadow('),b=C.shadowmap_pars_fragment.indexOf('return shadow;',a),e=C.shadowmap_pars_fragment.indexOf('}',b)+1
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.slice(0,a)+`uniform int shadeN,shadeFind;uniform vec2 shadeFit;
 float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowBias,float shadowRadius,vec4 shadowCoord){
  vec3 c=shadowCoord.xyz/shadowCoord.w,q=cross(dFdx(c),dFdy(c));vec2 tilt=abs(q.z)>1e-10?clamp(-q.xy/q.z,-1.6,1.6):vec2(0.);
  if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
  c.z+=shadowBias;float turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),sum=0.,n=0.,wide=.030*shadeFit.x;
  for(int i=0;i<shadeFind;i++){float t=float(i)*2.39996+turn;vec2 o=vec2(cos(t),sin(t))*sqrt((float(i)+.5)/float(shadeFind))*wide;float d=unpackRGBAToDepth(texture2D(shadowMap,c.xy+o));if(d<c.z+dot(tilt,o)-.00045/shadeFit.y){sum+=d;n+=1.;}}
  if(n<.5)return 1.;
  float r=clamp((c.z-sum/n)*shadowRadius*.115*shadeFit.x*shadeFit.y,1.3/shadowMapSize.x,wide),lit=0.;
  for(int i=0;i<shadeN;i++){float t=float(i)*2.39996+turn;vec2 o=vec2(cos(t),sin(t))*sqrt((float(i)+.5)/float(shadeN))*r;lit+=step(c.z+min(0.,dot(tilt,o))-length(o)*.02,unpackRGBAToDepth(texture2D(shadowMap,c.xy+o)));}
  return mix(1.,lit/float(shadeN),smoothstep(0.,.22,n/float(shadeFind)));
 }`+C.shadowmap_pars_fragment.slice(e)
}
// ---------------------------------------------------------------- the showroom picture
// Built and rendered in Blender (tools/pbr/showroom_hdri.py): daylight from the left like the rooms, soft boxes in the ceiling.
// Average light from it is 1; every channel is stored as log2(1+64x)/12
let shineMap=null
const envReady=(async()=>{
 if(!renderer)return
 let im=new Image();im.src=txPath+'showroom.webp'+modelsV;await im.decode();let c=document.createElement('canvas');c.width=im.width;c.height=im.height
 let x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);let s=x.getImageData(0,0,c.width,c.height).data,n=s.length,d=new Uint16Array(n),t=new Uint16Array(256)
 for(let i=0;i<256;i++)t[i]=T.DataUtils.toHalfFloat((2**(i/255*12)-1)/64);for(let i=0;i<n;i+=4){d[i]=t[s[i]];d[i+1]=t[s[i+1]];d[i+2]=t[s[i+2]];d[i+3]=15360}
 let q=new T.DataTexture(d,c.width,c.height,T.RGBAFormat,T.HalfFloatType);q.mapping=T.EquirectangularReflectionMapping;q.magFilter=q.minFilter=T.LinearFilter;q.flipY=true;q.needsUpdate=true
 let p=new T.PMREMGenerator(renderer);shineMap=p.fromEquirectangular(q).texture;p.dispose();q.dispose()
})().catch(e=>console.warn('showroom light',e))
const shine=()=>shineMap
// ---------------------------------------------------------------- contact shadows
// The depth of the picture is drawn once more at half size; where surfaces come close to each other less light gets in.
// Laid over the finished picture, so it also darkens the empty floor below a piece that is shown by itself.
const contact=renderer&&(()=>{
 let depth=null,ao=null,flat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false}),cam2=new T.OrthographicCamera(-1,1,1,-1,0,1),scene2=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));flat.userData.noSun=true;quad.frustumCulled=false;scene2.add(quad)
 const vs='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const look=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:vs,uniforms:{z:{value:null},inv:{value:new T.Matrix4()},P:{value:new T.Matrix4()},px:{value:new T.Vector2()},N:{value:12},R:{value:.32}},fragmentShader:`
varying vec2 q;uniform highp sampler2D z;uniform mat4 inv,P;uniform vec2 px;uniform int N;uniform float R;
vec3 at(vec2 u){u=(floor(u/px)+.5)*px;vec4 p=inv*vec4(vec3(u,texture2D(z,u).x)*2.-1.,1.);return p.xyz/p.w;}
void main(){
 float d=texture2D(z,q).x;if(d>=.99999){gl_FragColor=vec4(1.,0.,0.,1.);return;}
 vec3 p=at(q),a=at(q+vec2(px.x,0.))-p,b=p-at(q-vec2(px.x,0.)),c=at(q+vec2(0.,px.y))-p,e=p-at(q-vec2(0.,px.y));
 bool A=q.x<px.x*2.||(q.x<1.-px.x*2.&&abs(a.z)<abs(b.z)),C=q.y<px.y*2.||(q.y<1.-px.y*2.&&abs(c.z)<abs(e.z));
 vec3 n=normalize(cross(A?a:b,C?c:e));float low=.12+.10*(1.-smoothstep(.05,.3,abs(n.z)));
 vec4 m=P*vec4(p,1.),f=P*vec4(p+vec3(R,0.,0.),1.);float r=min(.18,abs(f.x/f.w-m.x/m.w)*.5),asp=px.x/px.y;asp=1./asp;
 float turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;
 for(int i=0;i<N;i++){float k=(float(i)+.5)/float(N),t=float(i)*2.39996+turn;vec2 u=q+vec2(cos(t),sin(t)/asp)*r*k;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;
  vec3 v=at(u)-p;float l=dot(v,v);float w=1.-smoothstep(.35,1.,sqrt(l)/R);s+=max(0.,dot(v,n)/sqrt(l+1e-6)-low)*w;}
 gl_FragColor=vec4(clamp(1.-1.55*s/float(N),0.,1.),0.,0.,1.);
}`})
 const lay=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,vertexShader:vs,
  uniforms:{ao:{value:null},z:{value:null},px:{value:new T.Vector2()},inv:{value:new T.Matrix4()},gain:{value:1}},fragmentShader:`
varying vec2 q;uniform highp sampler2D z;uniform sampler2D ao;uniform vec2 px;uniform mat4 inv;uniform float gain;
float far(vec2 u){vec4 p=inv*vec4(vec3(u,texture2D(z,u).x)*2.-1.,1.);return p.z/p.w;}
void main(){float d=far(q),s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 u=q+(vec2(float(x),float(y))+.5)*px;float k=1./(1e-3+abs(far(u)-d))*.001+1e-5;s+=texture2D(ao,u).x*k;w+=k;}
 float o=(1.-s/w)*gain;gl_FragColor=vec4(vec3(.055,.03,.015)*o,o);}`})
 look.userData.noSun=lay.userData.noSun=true
 return (scene,cam,w,h)=>{
  let W=Math.max(1,w>>1),H=Math.max(1,h>>1);if(!depth||depth.width!==W||depth.height!==H){depth?.depthTexture.dispose();depth?.dispose();ao?.dispose();depth=new T.WebGLRenderTarget(W,H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});depth.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);ao=new T.WebGLRenderTarget(W,H,{depthBuffer:false,minFilter:T.LinearFilter})}
  let off=[],keep=[renderer.getRenderTarget(),renderer.shadowMap.autoUpdate,scene.background,scene.overrideMaterial,renderer.autoClear,renderer.getClearColor(new T.Color()),renderer.getClearAlpha(),scene.environment]
  scene.traverseVisible(m=>{if(!m.isMesh)return;let q=Array.isArray(m.material)?m.material[0]:m.material;if(!q.isShadowMaterial&&(q.transparent||q.isShaderMaterial||m.userData.beam||m.userData.view||m.material.length>2)&&!m.isSkinnedMesh)off.push(m)})
  for(let m of off)m.visible=false
  try{
   renderer.shadowMap.autoUpdate=false;scene.background=null;scene.environment=null;scene.overrideMaterial=flat;renderer.autoClear=true;renderer.setRenderTarget(depth);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam)
   let U=look.uniforms;U.z.value=depth.depthTexture;U.inv.value.copy(cam.projectionMatrixInverse);U.P.value.copy(cam.projectionMatrix);U.px.value.set(1/W,1/H);U.N.value=gfx.ao;U.R.value=scene.userData.aoReach||.34
   quad.material=look;renderer.setRenderTarget(ao);renderer.render(scene2,cam2)
   U=lay.uniforms;U.ao.value=ao.texture;U.z.value=depth.depthTexture;U.inv.value.copy(cam.projectionMatrixInverse);U.px.value.set(1/W,1/H);U.gain.value=scene.userData.aoGain||.78
   quad.material=lay;renderer.setRenderTarget(null);renderer.autoClear=false;renderer.render(scene2,cam2)
  }finally{for(let m of off)m.visible=true;renderer.setRenderTarget(keep[0]);renderer.shadowMap.autoUpdate=keep[1];scene.background=keep[2];scene.overrideMaterial=keep[3];renderer.autoClear=keep[4];renderer.setClearColor(keep[5],keep[6]);scene.environment=keep[7]}
 }
})()
