// Skin that keeps its thickness. Usually the places a point would have under each of its bones are averaged; between two bones that
// are turned against each other the average lies nearer to the axis, so shoulders, elbows and wrists get thin and wring. Here the
// movements themselves are averaged, as dual quaternions: a point between two bones turns with half of the turn, at its full distance.
// Every person and pet is drawn like that, and so are their shadows. softSkin() puts the movements of the bones into the second half
// of the picture in which the graphics card finds the bones.
if(renderer){
 T.ShaderChunk.skinning_pars_vertex=`#ifdef USE_SKINNING
 uniform mat4 bindMatrix,bindMatrixInverse;uniform highp sampler2D boneTexture;
 mat2x4 boneMove(const in float i){int s=textureSize(boneTexture,0).x,j=s*s/2+int(i)*2;return mat2x4(texelFetch(boneTexture,ivec2(j%s,j/s),0),texelFetch(boneTexture,ivec2((j+1)%s,(j+1)/s),0));}
 vec3 boneTurn(const in vec4 q,const in vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif`
 T.ShaderChunk.skinbase_vertex=`#ifdef USE_SKINNING
 mat2x4 skinX=boneMove(skinIndex.x),skinY=boneMove(skinIndex.y),skinZ=boneMove(skinIndex.z),skinW=boneMove(skinIndex.w);
 mat2x4 skinD=skinWeight.x*skinX+(dot(skinX[0],skinY[0])<0.?-skinWeight.y:skinWeight.y)*skinY+(dot(skinX[0],skinZ[0])<0.?-skinWeight.z:skinWeight.z)*skinZ+(dot(skinX[0],skinW[0])<0.?-skinWeight.w:skinWeight.w)*skinW;
 skinD/=length(skinD[0]);
#endif`
 T.ShaderChunk.skinnormal_vertex=`#ifdef USE_SKINNING
 objectNormal=boneTurn(skinD[0],objectNormal);
 #ifdef USE_TANGENT
  objectTangent=boneTurn(skinD[0],objectTangent);
 #endif
#endif`
 T.ShaderChunk.skinning_vertex=`#ifdef USE_SKINNING
 transformed=boneTurn(skinD[0],transformed)+2.*(skinD[0].w*skinD[1].xyz-skinD[1].w*skinD[0].xyz+cross(skinD[0].xyz,skinD[1].xyz));
#endif`
}
function softSkin(mesh,rig){
 let n=rig.bones.length,S=8;while(S*S/2<n*4)S+=4
 let data=new Float32Array(S*S*4),at=S*S*2,inv=new T.Matrix4(),M=new T.Matrix4(),q=new T.Quaternion(),plain=rig.update;data.set(rig.boneMatrices);rig.boneMatrices=data;rig.boneTexture=new T.DataTexture(data,S,S,T.RGBAFormat,T.FloatType)
 rig.update=function(){
  plain.call(this);inv.copy(mesh.matrixWorld).invert()
  for(let i=0,k=at;i<n;i++,k+=8){
   M.multiplyMatrices(inv,M.fromArray(data,i*16)).multiply(mesh.bindMatrix);q.setFromRotationMatrix(M);let e=M.elements,x=e[12]/2,y=e[13]/2,z=e[14]/2,{x:a,y:b,z:c,w}=q
   data[k]=a;data[k+1]=b;data[k+2]=c;data[k+3]=w;data[k+4]=x*w+y*c-z*b;data[k+5]=y*w+z*a-x*c;data[k+6]=z*w+x*b-y*a;data[k+7]=-(x*a+y*b+z*c)}
 }
 rig.update()
}
