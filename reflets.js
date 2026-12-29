// Route mouillée : la rue se reflète vraiment au sol (scène redessinée vue d'en dessous, à taille réduite)
let RFT=null,rfN=0;const RFC=new T.PerspectiveCamera(),rfP=new T.Plane(),rfV=new T.Vector4(),rfQ=new T.Vector4(),rfA=V(0,0,0),rfB=V(0,0,0),rfUp=V(0,1,0);
function reflets(){const on=save.rain&&!FLOC()&&!inStudio()&&MAP.hill===0&&MAP.free!='mx'&&GQ&&half&&mode!='home';uRo.value=on?1:0;if(!on)return;
 const s=gl.getDrawingBufferSize(phaTaille),k=TOUCH?.34:.5,w=max(64,s.x*k|0),h=max(64,s.y*k|0);if(!RFT||RFT.width!=w||RFT.height!=h){if(RFT)RFT.dispose();RFT=new T.WebGLRenderTarget(w,h,{type:HF,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter})}
 if(TOUCH&&rfN++%2)return;const Y=.02;cam.updateMatrixWorld();RFC.projectionMatrix.copy(cam.projectionMatrix);
 // position, cible et haut en miroir par rapport au sol
 rfA.setFromMatrixPosition(cam.matrixWorld);cam.getWorldDirection(rfB);if(rfA.y<Y+.05)return;rfUp.set(0,1,0).applyQuaternion(cam.getWorldQuaternion(phaQ));rfUp.y*=-1;RFC.position.set(rfA.x,2*Y-rfA.y,rfA.z);RFC.up.copy(rfUp);RFC.lookAt(rfA.x+rfB.x,2*Y-rfA.y-rfB.y,rfA.z+rfB.z);RFC.near=cam.near;RFC.far=cam.far;RFC.updateMatrixWorld();RFC.matrixWorldInverse.copy(RFC.matrixWorld).invert();
 uRm.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(RFC.projectionMatrix).multiply(RFC.matrixWorldInverse);
 // plan de coupe : rien de ce qui est sous la route
 rfP.setComponents(0,1,0,-(Y+.01)).applyMatrix4(RFC.matrixWorldInverse);rfV.set(rfP.normal.x,rfP.normal.y,rfP.normal.z,rfP.constant);const e=RFC.projectionMatrix.elements;rfQ.set((Math.sign(rfV.x)+e[8])/e[0],(Math.sign(rfV.y)+e[9])/e[5],-1,(1+e[10])/e[14]);rfV.multiplyScalar(2/rfV.dot(rfQ));e[2]=rfV.x;e[6]=rfV.y;e[10]=rfV.z+1;e[14]=rfV.w;
 const a=gl.shadowMap.autoUpdate,tm=gl.toneMapping,r=rain.visible,be=beam.visible;uRf.value=rfVide;rain.visible=beam.visible=false;gl.shadowMap.autoUpdate=false;gl.toneMapping=T.NoToneMapping;gl.setRenderTarget(RFT);gl.render(scene,RFC);gl.setRenderTarget(null);gl.toneMapping=tm;gl.shadowMap.autoUpdate=a;rain.visible=r;beam.visible=be;uRf.value=RFT.texture}
const phaTaille=new T.Vector2();
