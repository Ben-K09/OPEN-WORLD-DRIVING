import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const mount=document.getElementById('game'), loading=document.getElementById('loading');
if(!mount||!loading)throw new Error('Game container or loading screen is missing.');
loading.innerHTML='BUILDING YOUR WORLD<small>Starting graphics…</small>';
async function startupStage(label){loading.innerHTML='BUILDING YOUR WORLD<small>'+label+'</small>';await new Promise(resolve=>requestAnimationFrame(()=>resolve()));}

const scene=new THREE.Scene(); scene.background=new THREE.Color(0x91b8d1); scene.fog=new THREE.FogExp2(0x91b8d1,.0026);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,900);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
await startupStage('Preparing graphics…');
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc9e5ff,0x293342,1.35));
const sun=new THREE.DirectionalLight(0xffe1b3,2.55);sun.position.set(-90,130,65);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=150;sun.shadow.camera.bottom=-150;sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight(0x79aaff,.5);fill.position.set(90,50,-100);scene.add(fill);

const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.24,.45,.9);composer.addPass(bloom);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},saturation:{value:1.08},contrast:{value:1.04},tint:{value:new THREE.Vector3(1.015,1.025,1.045)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D tDiffuse;uniform float saturation;uniform float contrast;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb=mix(vec3(l),c.rgb,saturation);c.rgb=(c.rgb-.5)*contrast+.5;c.rgb*=tint;gl_FragColor=c;}'});
composer.addPass(grade);composer.addPass(new OutputPass());

const mat=(color,roughness=.8,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
const groundMat=mat(0x68747a,1),roadMat=mat(0xffffff,.96),sideMat=new THREE.MeshBasicMaterial({color:0xffffff,roughness:1});
function makeSurfaceTexture(base,cracked=false){
 const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,512,512);
 for(let i=0;i<18000;i++){const v=Math.floor(Math.random()*34);x.fillStyle='rgba('+v+','+v+','+v+','+(Math.random()*.18)+')';const px=Math.random()*512,py=Math.random()*512;x.fillRect(px,py,Math.random()*2+1,Math.random()*2+1);}
 if(cracked){for(let i=0;i<24;i++){let px=Math.random()*512,py=Math.random()*512;x.beginPath();x.moveTo(px,py);for(let j=0;j<3+Math.floor(Math.random()*6);j++){px+=(Math.random()-.5)*55;py+=Math.random()*32-6;x.lineTo(px,py);}x.strokeStyle='rgba(7,10,13,.72)';x.lineWidth=1+Math.random()*2;x.stroke();x.strokeStyle='rgba(125,130,129,.24)';x.lineWidth=.6;x.stroke();}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
const asphaltTexture=makeSurfaceTexture('#30363a',true);asphaltTexture.repeat.set(1,18);
const concreteTexture=makeSurfaceTexture('#686e69',true);concreteTexture.repeat.set(2,2);
roadMat.map=asphaltTexture;roadMat.roughness=.98;sideMat.map=concreteTexture;sideMat.toneMapped=true;
await startupStage('Building roads and pavements…');
const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.14;ground.receiveShadow=true;scene.add(ground);
const city=new THREE.Group();scene.add(city);
const roadWidth=13, block=38, spacing=block+roadWidth, extent=5;
const roadGeo=new THREE.PlaneGeometry(roadWidth,extent*spacing*2+spacing);
const lineMat=new THREE.MeshBasicMaterial({color:0xb6a77b});
for(let i=-extent;i<extent;i++){
 const p=(i+.5)*spacing;
 const vertical=new THREE.Mesh(roadGeo,roadMat);vertical.rotation.x=-Math.PI/2;vertical.position.set(p,-.105,0);vertical.receiveShadow=true;city.add(vertical);
 const horizontal=new THREE.Mesh(roadGeo,roadMat);horizontal.rotation.x=-Math.PI/2;horizontal.rotation.z=Math.PI/2;horizontal.position.set(0,-.105,p);horizontal.receiveShadow=true;city.add(horizontal);
 const line=new THREE.Mesh(new THREE.PlaneGeometry(.16,extent*spacing*2+spacing),lineMat);line.rotation.x=-Math.PI/2;line.position.set(p,-.09,0);city.add(line);
 const line2=new THREE.Mesh(new THREE.PlaneGeometry(extent*spacing*2+spacing,.16),lineMat);line2.rotation.x=-Math.PI/2;line2.position.set(0,-.09,p);city.add(line2);
}
// Raised concrete pavements around each city block, split into realistic slab sections.
const pavementGroup=new THREE.Group();city.add(pavementGroup);
const slabGeo=new THREE.PlaneGeometry(1,1),slabMat=sideMat;
const seamMat=new THREE.MeshBasicMaterial({color:0x666b6a});
for(let gx=-extent;gx<=extent;gx++)for(let gz=-extent;gz<=extent;gz++){
 const cx=gx*spacing,cz=gz*spacing;
 for(const side of [-1,1]){
  for(let k=0;k<5;k++){
   const offset=-block/2+4+k*7.5;
   const a=new THREE.Mesh(slabGeo,slabMat);a.rotation.x=-Math.PI/2;a.scale.set(6.8,2.1,1);a.position.set(cx+offset,.012,cz+side*(block/2+1.2));pavementGroup.add(a);
   const b=new THREE.Mesh(slabGeo,slabMat);b.rotation.x=-Math.PI/2;b.scale.set(2.1,6.8,1);b.position.set(cx+side*(block/2+1.2),.012,cz+offset);pavementGroup.add(b);
  }
 }
}
const curbGeo=new THREE.BoxGeometry(block+2,.45,block+2);
const curbMat=mat(0x555d58,.99);
const windowsMat=new THREE.MeshStandardMaterial({color:0xffd88a,emissive:0xffa53d,emissiveIntensity:1.5,roughness:.35});
const buildings=[], treePositions=[], lampPositions=[];
let seed=982451653;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
for(let gx=-extent;gx<=extent;gx++)for(let gz=-extent;gz<=extent;gz++){
 const x=gx*spacing,z=gz*spacing;
 const landmarkBlock=[[-2,2],[2,-2],[-3,-2]].some(([a,b])=>a===gx&&b===gz);
 if(!landmarkBlock){const curb=new THREE.Mesh(curbGeo,curbMat);curb.position.set(x,.05,z);curb.receiveShadow=true;city.add(curb);}
 if(!landmarkBlock)for(let n=0;n<5;n++){
  const bx=x+(rand()-.5)*23,bz=z+(rand()-.5)*23,w=7+rand()*7,d=7+rand()*7,h=9+rand()*38;
  buildings.push({x:bx,z:bz,w,d,h,c:new THREE.Color().setHSL(.54+rand()*.08,.12+rand()*.12,.24+rand()*.2)});
 }
 for(let n=0;n<5;n++){treePositions.push([x+(rand()-.5)*30,z+(rand()-.5)*30]);}
 lampPositions.push([x+24,z+24],[x-24,z-24]);
}
await startupStage('Placing city blocks and buildings…');
function instancedBoxes(items,geometry,material,cast=true){
 const mesh=new THREE.InstancedMesh(geometry,material,items.length),dummy=new THREE.Object3D();
 items.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.scale.set(v.w,v.h,v.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(v.c)mesh.setColorAt(i,v.c);});
 mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
const bGeo=new THREE.BoxGeometry(1,1,1),bMat=mat(0xffffff,.78,.12);
const bMesh=instancedBoxes(buildings.map(b=>({x:b.x,y:b.h/2,z:b.z,w:b.w,h:b.h,d:b.d,c:b.c})),bGeo,bMat);
const roofMat=mat(0x394a55,.75,.25);
const roofs=buildings.map(b=>({x:b.x,y:b.h+.12,z:b.z,w:b.w*.92,h:.24,d:b.d*.92}));
instancedBoxes(roofs,bGeo,roofMat,false);
// Repeated window panels, trees and street lights use instancing to keep the city light.
const winItems=[];
for(const b of buildings){for(let y=3;y<b.h-2;y+=3.2)for(let side=0;side<4;side++)for(let u=-1;u<=1;u++){
 const xx=b.x+(side===0?b.w/2+.015:side===1?-b.w/2-.015:u*b.w*.27);
 const zz=b.z+(side===2?b.d/2+.015:side===3?-b.d/2-.015:u*b.d*.27);
 winItems.push({x:xx,y,z:zz,w:side<2?.09:.85,h:1.15,d:side<2?.85:.09});
}}
const winGeo=new THREE.BoxGeometry(1,1,1);const winMesh=instancedBoxes(winItems,winGeo,windowsMat,false);
const trunkMat=mat(0x5c4738),leafMat=mat(0x315e4c,.95);
const trunkGeo=new THREE.CylinderGeometry(.22,.32,3.2,7),leafGeo=new THREE.IcosahedronGeometry(1.8,1);
await startupStage('Adding windows, trees and street lights…');
const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,treePositions.length),leaves=new THREE.InstancedMesh(leafGeo,leafMat,treePositions.length);
const dummy=new THREE.Object3D();treePositions.forEach(([x,z],i)=>{dummy.position.set(x,1.55,z);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);dummy.position.set(x,4,z);dummy.scale.setScalar(.9+rand()*.4);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);});
trunks.castShadow=true;leaves.castShadow=true;scene.add(trunks,leaves);
const poleMat=mat(0x35414b,.4,.7),lampGlow=new THREE.MeshBasicMaterial({color:0xffd69a});
for(const [x,z] of lampPositions){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,7,8),poleMat);pole.position.set(x,3.5,z);scene.add(pole);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.24,8,8),lampGlow);bulb.position.set(x,7.1,z);scene.add(bulb);}
// Reflective plaza pad: a real planar render-target reflection.
const mirror=new Reflector(new THREE.PlaneGeometry(18,18),{clipBias:.003,textureWidth:512,textureHeight:512,color:0x9aaab4});
mirror.rotation.x=-Math.PI/2;mirror.position.set(0,-.035,0);scene.add(mirror);
const plazaRing=new THREE.Mesh(new THREE.RingGeometry(9.2,9.5,64),new THREE.MeshBasicMaterial({color:0x65c9ff,side:THREE.DoubleSide}));plazaRing.rotation.x=-Math.PI/2;plazaRing.position.y=-.02;scene.add(plazaRing);
// Soft volumetric-looking light shafts, animated subtly with scene fog.
const shafts=new THREE.Group();scene.add(shafts);
for(let i=0;i<5;i++){const beam=new THREE.Mesh(new THREE.ConeGeometry(7+i*1.4,48,24,1,true),new THREE.MeshBasicMaterial({color:0x9ccfff,transparent:true,opacity:.035,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));beam.position.set(-55+i*28,30,-35-i*13);beam.rotation.z=.18;shafts.add(beam);}

// Fictional vehicle catalogue: deliberately original silhouettes, not copied brand badges or exact models.
const carStyles=[
 {name:'Raven R coupe',body:[2.25,.52,4.55],cabin:[1.72,.62,1.95],cabinY:1.25,cabinZ:-.32,wheelX:1.14,wheelZ:1.48,wheelR:.42,roof:1.78,spoiler:true,scoop:true},
 {name:'Metro S sedan',body:[2.12,.62,4.35],cabin:[1.72,.72,2.12],cabinY:1.34,cabinZ:-.2,wheelX:1.08,wheelZ:1.38,wheelR:.42,roof:2.02},
 {name:'Atlas X SUV',body:[2.35,.82,4.55],cabin:[1.92,1.02,2.35],cabinY:1.62,cabinZ:-.18,wheelX:1.2,wheelZ:1.48,wheelR:.49,roof:2.42,roofRack:true},
 {name:'Zip compact',body:[2.08,.58,3.65],cabin:[1.78,.82,1.95],cabinY:1.42,cabinZ:-.18,wheelX:1.05,wheelZ:1.16,wheelR:.39,roof:2.16},
 {name:'Veloce GT',body:[2.3,.56,4.9],cabin:[1.78,.66,2.15],cabinY:1.3,cabinZ:-.38,wheelX:1.16,wheelZ:1.62,wheelR:.44,roof:1.92,spoiler:true,scoop:true}
];
function makeCar(color=0x1f91b9,styleIndex=1){
 const st=carStyles[styleIndex%carStyles.length],g=new THREE.Group();
 const paint=new THREE.MeshPhysicalMaterial({color,roughness:.16,metalness:.68,clearcoat:1,clearcoatRoughness:.055,envMapIntensity:1.8});
 const glass=new THREE.MeshPhysicalMaterial({color:0x142b3a,roughness:.09,metalness:.25,transparent:true,opacity:.88,clearcoat:1});
 const rubber=mat(0x101419,.92,.05),alloy=mat(0xc1ccd3,.18,.92),dark=mat(0x151d25,.38,.55),trim=mat(0x303b45,.32,.7);
 const bodyY=.72;
 const body=new THREE.Mesh(new THREE.BoxGeometry(...st.body,10,4,16),paint);body.position.y=bodyY;body.castShadow=true;g.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(...st.cabin),glass);cabin.position.set(0,st.cabinY,st.cabinZ);cabin.castShadow=true;g.add(cabin);
 // Slanted front and rear glass give each roofline a more car-like profile.
 const frontGlass=new THREE.Mesh(new THREE.BoxGeometry(st.cabin[0]*.91,.055,.72),glass);
 frontGlass.position.set(0,st.cabinY-.02,st.cabinZ+st.cabin[2]*.42);frontGlass.rotation.x=-.48;g.add(frontGlass);
 const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(st.cabin[0]*.9,.055,.62),glass);
 rearGlass.position.set(0,st.cabinY-.02,st.cabinZ-st.cabin[2]*.43);rearGlass.rotation.x=.48;g.add(rearGlass);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(st.body[0]*.94,.13,st.body[2]*.27),paint);hood.position.set(0,bodyY+.31,st.body[2]*.31);g.add(hood);
 const trunk=new THREE.Mesh(new THREE.BoxGeometry(st.body[0]*.9,.12,st.body[2]*.17),paint);trunk.position.set(0,bodyY+.3,-st.body[2]*.37);g.add(trunk);
 // Side windows, doors, handles and skirts add detail without real-world manufacturer marks.
 for(const side of [-1,1]){
  const windowPanel=new THREE.Mesh(new THREE.BoxGeometry(.035,st.cabin[1]*.58,st.cabin[2]*.76),glass);
  windowPanel.position.set(side*(st.cabin[0]/2+.012),st.cabinY+.015,st.cabinZ);g.add(windowPanel);
  for(const z of [-.48,.48]){
   const handle=new THREE.Mesh(new THREE.BoxGeometry(.045,.045,.22),alloy);handle.position.set(side*(st.body[0]/2+.025),.91,z);g.add(handle);
  }
  const skirt=new THREE.Mesh(new THREE.BoxGeometry(.12,.16,st.body[2]*.66),dark);skirt.position.set(side*(st.body[0]/2-.02),.43,0);g.add(skirt);
  const mirror=new THREE.Mesh(new THREE.BoxGeometry(.22,.13,.25),paint);mirror.position.set(side*(st.body[0]/2+.12),1.35,.68);g.add(mirror);
 }
 const bumper=new THREE.Mesh(new THREE.BoxGeometry(st.body[0]*.98,.19,.2),dark);bumper.position.set(0,.48,st.body[2]/2+.035);g.add(bumper);
 const rearBumper=new THREE.Mesh(new THREE.BoxGeometry(st.body[0]*.98,.18,.18),dark);rearBumper.position.set(0,.47,-st.body[2]/2-.03);g.add(rearBumper);
 const damageParts=[bumper,rearBumper];
 const grille=new THREE.Mesh(new THREE.BoxGeometry(st.name.includes('SUV')?1.05:.78,.24,.045),trim);grille.position.set(0,.72,st.body[2]/2+.13);g.add(grille);
 const headMat=new THREE.MeshStandardMaterial({color:0xeafaff,emissive:0x8bcfff,emissiveIntensity:1.2});
 const tailMat=new THREE.MeshStandardMaterial({color:0xff344c,emissive:0x8f0014,emissiveIntensity:.8});
 for(const x of [-.76,.76]){
  const h=new THREE.Mesh(new THREE.BoxGeometry(.48,.17,.09),headMat);h.position.set(x,.86,st.body[2]/2+.08);g.add(h);
  const t=new THREE.Mesh(new THREE.BoxGeometry(.48,.17,.08),tailMat);t.position.set(x,.82,-st.body[2]/2-.07);g.add(t);
  const fog=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),headMat);fog.position.set(x*.82,.55,st.body[2]/2+.1);g.add(fog);
 }
 // Cabin interior glimpses through the glass.
 const seatMat=mat(0x202832,.9),dash=mat(0x111820,.7);
 const dashboard=new THREE.Mesh(new THREE.BoxGeometry(st.cabin[0]*.88,.12,.24),dash);dashboard.position.set(0,1.05,.52);g.add(dashboard);
 for(const x of [-.48,.48]){const seat=new THREE.Mesh(new THREE.BoxGeometry(.42,.5,.42),seatMat);seat.position.set(x,1.04,-.22);g.add(seat);}
 const wheelGeo=new THREE.CylinderGeometry(st.wheelR,st.wheelR,.3,24),wheels=[];
 for(const x of [-st.wheelX,st.wheelX])for(const z of [-st.wheelZ,st.wheelZ]){
  const w=new THREE.Group();w.position.set(x,st.wheelR,z);w.userData.baseY=st.wheelR;w.userData.phase=wheels.length*1.7;
  const tire=new THREE.Mesh(wheelGeo,rubber);tire.rotation.z=Math.PI/2;tire.castShadow=true;w.add(tire);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(st.wheelR*.58,st.wheelR*.58,.315,18),alloy);rim.rotation.z=Math.PI/2;w.add(rim);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.325,12),dark);hub.rotation.z=Math.PI/2;w.add(hub);g.add(w);wheels.push(w);
 }
 if(st.spoiler){const wing=new THREE.Mesh(new THREE.BoxGeometry(st.body[0]*.88,.1,.34),paint);wing.position.set(0,st.roof-.12,-st.body[2]*.43);g.add(wing);for(const x of [-.62,.62]){const post=new THREE.Mesh(new THREE.BoxGeometry(.07,.32,.08),trim);post.position.set(x,st.roof-.3,-st.body[2]*.43);g.add(post);}}
 if(st.scoop){const scoop=new THREE.Mesh(new THREE.BoxGeometry(.62,.12,.42),dark);scoop.position.set(0,bodyY+.39,.15);g.add(scoop);}
 if(st.roofRack){for(const x of [-.72,.72]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.07,.09,1.85),alloy);rail.position.set(x,2.2,-.18);g.add(rail);}}
 g.userData.wheels=wheels;g.userData.bodyMesh=body;g.userData.damageParts=damageParts;g.userData.modelName=st.name;return g;
}
// Distinct landmarks: fuel stop, pocket park and industrial yard.
function landmarkBox(x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,.78,.08));m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;city.add(m);return m;}
function makeLandmarks(){
 const sx=-spacing*2,sz=spacing*2;landmarkBox(sx,0,sz,19,.35,13,0x46545b);landmarkBox(sx,0,sz-5,18,4,2,0x263f50);landmarkBox(sx,4.2,sz-5,18,.25,2,0x46a8c9);
 for(let i=-1;i<=1;i++){landmarkBox(sx+i*5,0,sz+1,1.1,3.1,1.1,0xe6e8e8);landmarkBox(sx+i*5,3.1,sz+1,1.35,.18,1.35,0xe5b64f);}
 const px=spacing*2,pz=-spacing*2,grass=new THREE.Mesh(new THREE.PlaneGeometry(25,25),mat(0x3f7956,1));grass.rotation.x=-Math.PI/2;grass.position.set(px,.31,pz);city.add(grass);
 for(let i=0;i<8;i++){const tx=px+(rand()-.5)*19,tz=pz+(rand()-.5)*19,tr=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,2.3,7),trunkMat),lf=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35,1),leafMat);tr.position.set(tx,1.45,tz);lf.position.set(tx,3,tz);lf.castShadow=true;city.add(tr,lf);}
 const ix=-spacing*3,iz=-spacing*2;landmarkBox(ix,0,iz,23,8,18,0x59636a);
 for(let i=-1;i<=1;i++){const tank=new THREE.Mesh(new THREE.CylinderGeometry(2,2,7,16),mat(0x9aa7ad,.48,.55));tank.position.set(ix+8,3.5,iz+i*6);tank.castShadow=true;city.add(tank);}
}
makeLandmarks();
const cars=[];
for(let i=0;i<9;i++){const car=makeCar([0x1d9ac0,0xd6a34d,0x9b5fbc,0xe7e9eb,0xc54b50,0x20242b,0x3c9b72,0xe4a3a9,0x805a42][i%9],i%5);car.position.set(spacing/2+(i%2?4:-4),.05,-100+Math.floor(i/3)*50);car.rotation.y=(i%2)*Math.PI;scene.add(car);cars.push({mesh:car,speed:0,steer:0,heading:car.rotation.y,parked:true,damageCooldown:0});}

function makeReferenceSupercar(){
 const g=new THREE.Group(),orange=new THREE.MeshPhysicalMaterial({color:0xf07818,metalness:.48,roughness:.22,clearcoat:1}),carbon=mat(0x111820,.32,.72),rubber=mat(0x090d12,.92,.04),alloy=mat(0xcbd3d8,.2,.88),glass=new THREE.MeshPhysicalMaterial({color:0x182b35,roughness:.12,metalness:.18,transparent:true,opacity:.78,clearcoat:1,side:THREE.DoubleSide}),lamp=new THREE.MeshStandardMaterial({color:0xdff7ff,emissive:0x8bcfff,emissiveIntensity:1.3}),tail=new THREE.MeshStandardMaterial({color:0xff2438,emissive:0xa00018,emissiveIntensity:1.2});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.18,.48,4.72,12,5,24),orange);body.position.y=.64;body.castShadow=true;g.add(body);g.userData.bodyMesh=body;g.userData.modelName='ONYX GT Spider';
 const add=(geo,material,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;g.add(m);return m;};
 add(new THREE.BoxGeometry(2.08,.16,1.65,8,2,8),orange,0,.91,1.25,-.045);
 add(new THREE.BoxGeometry(2.05,.2,1.05,8,2,6),orange,0,.94,-1.65);
 add(new THREE.BoxGeometry(1.82,.22,.72,6,2,5),orange,0,.68,2.27,.08);
 add(new THREE.BoxGeometry(2.35,.09,.62),carbon,0,.36,2.38);
 add(new THREE.BoxGeometry(1.95,.07,.22),orange,0,.43,2.52);
 add(new THREE.BoxGeometry(1.78,.055,.72,1,1,2),glass,0,1.18,.48,-.48);
 for(const side of [-1,1]){
  add(new THREE.BoxGeometry(.075,.62,.09),carbon,side*.88,1.05,.35,-.35);
  add(new THREE.BoxGeometry(.58,.62,.52),carbon,side*.42,1.03,-.48,-.08);
  add(new THREE.BoxGeometry(.13,.34,1.02,2,2,6),carbon,side*1.06,.68,-.25,-.12);
  add(new THREE.BoxGeometry(.045,.39,1.12),orange,side*1.13,.69,-.25);
  add(new THREE.BoxGeometry(.12,.16,2.9),carbon,side*1.05,.38,-.05);
  add(new THREE.BoxGeometry(.24,.12,.25),orange,side*1.13,1.13,.75);
  add(new THREE.BoxGeometry(.34,.3,1.25,3,2,6),orange,side*.92,.72,-1.35);
  add(new THREE.BoxGeometry(.48,.075,.22),lamp,side*.68,.82,2.18,-.12);
  add(new THREE.BoxGeometry(.58,.09,.07),tail,side*.65,.82,-2.38);
  add(new THREE.BoxGeometry(.16,.018,1.65),carbon,side*.2,1.002,1.25);
 }
 add(new THREE.BoxGeometry(1.95,.22,.55),carbon,0,.34,-2.38);
 add(new THREE.BoxGeometry(2.45,.12,.48),carbon,0,1.72,-2.18,-.04);
 for(const x of [-.78,.78])add(new THREE.BoxGeometry(.07,.64,.09),alloy,x,1.39,-2.12);
 const wheels=[];
 for(const x of [-1.12,1.12])for(const z of [-1.52,1.48]){
  const w=new THREE.Group();w.position.set(x,.39,z);w.userData.baseY=.39;w.userData.phase=wheels.length*1.7;
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,32),rubber);tire.rotation.z=Math.PI/2;w.add(tire);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.3,24),alloy);rim.rotation.z=Math.PI/2;w.add(rim);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.32,16),carbon);hub.rotation.z=Math.PI/2;w.add(hub);
  for(let k=0;k<10;k++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(.035,.025,.53),alloy);spoke.position.y=Math.cos(k*Math.PI/5)*.16;spoke.position.z=Math.sin(k*Math.PI/5)*.16;spoke.rotation.x=k*Math.PI/5;w.add(spoke);}
  g.add(w);wheels.push(w);
 }
 const bumper=add(new THREE.BoxGeometry(2.05,.16,.18),carbon,0,.48,2.38),rearBumper=add(new THREE.BoxGeometry(2.05,.16,.18),carbon,0,.46,-2.4);
 g.userData.wheels=wheels;g.userData.damageParts=[bumper,rearBumper];return g;
}
const referenceCar=makeReferenceSupercar();referenceCar.position.set(24.8,.05,-44.5);scene.add(referenceCar);
cars.push({mesh:referenceCar,speed:0,steer:0,heading:0,parked:true,damageCooldown:0,isSpecial:true});

// Ambient traffic follows the city grid. These vehicles are autonomous and collide with the player.
const traffic=[];
for(let i=0;i<12;i++){
 const axis=i%2===0?'x':'z', lane=(Math.floor(i/2)%5-2)*spacing+spacing/2, dir=i%4<2?1:-1;
 const mesh=makeCar([0x36a7bd,0xd5dce2,0xc85c52,0x5b8d63,0xc19b55,0x805ac4,0x20242b][i%7],(i+1)%5);
 const pos=-extent*spacing+((i*37)% (extent*spacing*2));
 mesh.position.set(axis==='x'?pos:lane,.05,axis==='z'?pos:lane);
 mesh.rotation.y=axis==='x'?(dir>0?Math.PI/2:-Math.PI/2):(dir>0?0:Math.PI);
 scene.add(mesh);traffic.push({mesh,axis,lane,dir,speed:7+(i%4)*1.8,heading:mesh.rotation.y,damageCooldown:0});
}
const player=new THREE.Group();scene.add(player);
const skin=mat(0xd3a17c,.78),shirt=mat(0x263d57,.82),pants=mat(0x202733,.9),shoe=mat(0x101419,.86),shirtDark=mat(0x1a2d40,.9);
const torsoProfile=[new THREE.Vector2(.22,-.48),new THREE.Vector2(.27,-.34),new THREE.Vector2(.23,-.12),new THREE.Vector2(.29,.12),new THREE.Vector2(.39,.34),new THREE.Vector2(.34,.48)];
const torso=new THREE.Mesh(new THREE.LatheGeometry(torsoProfile,16),shirt);torso.position.y=1.38;torso.castShadow=true;player.add(torso);
const pelvis=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),pants);pelvis.scale.set(.29,.22,.19);pelvis.position.y=.91;player.add(pelvis);
const neck=new THREE.Mesh(new THREE.CylinderGeometry(.105,.12,.18,12),skin);neck.position.y=1.91;player.add(neck);
const head=new THREE.Mesh(new THREE.SphereGeometry(.235,18,16),skin);head.scale.set(.9,1.08,.92);head.position.y=2.13;head.castShadow=true;player.add(head);
const legGeo=new THREE.CapsuleGeometry(.115,.48,5,10),calfGeo=new THREE.CapsuleGeometry(.095,.42,5,10),legs=[],arms=[];
for(const x of [-.155,.155]){
 const pivot=new THREE.Group();pivot.position.set(x,1.08,0);
 const thigh=new THREE.Mesh(legGeo,pants);thigh.position.y=-.24;thigh.castShadow=true;pivot.add(thigh);
 const knee=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),pants);knee.position.y=-.49;pivot.add(knee);
 const calf=new THREE.Mesh(calfGeo,pants);calf.position.y=-.69;calf.castShadow=true;pivot.add(calf);
 const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.06,10),shirtDark);cuff.position.y=-.94;pivot.add(cuff);
 const foot=new THREE.Mesh(new THREE.BoxGeometry(.23,.13,.38),shoe);foot.position.set(0,-1.02,.09);foot.castShadow=true;pivot.add(foot);
 const sole=new THREE.Mesh(new THREE.BoxGeometry(.235,.035,.39),shirtDark);sole.position.set(0,-1.09,.09);pivot.add(sole);
 player.add(pivot);legs.push(pivot);
}
for(const x of [-.39,.39]){
 const pivot=new THREE.Group();pivot.position.set(x,1.72,0);
 const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),shirt);shoulder.scale.set(1,.95,.95);pivot.add(shoulder);
 const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.39,5,10),shirt);upper.position.y=-.28;upper.castShadow=true;pivot.add(upper);
 const elbow=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),skin);elbow.position.y=-.52;pivot.add(elbow);
 const forearm=new THREE.Mesh(new THREE.CapsuleGeometry(.082,.34,5,10),shirt);forearm.position.y=-.7;forearm.castShadow=true;pivot.add(forearm);
 const hand=new THREE.Mesh(new THREE.SphereGeometry(.095,10,8),skin);hand.scale.set(.8,1.25,.72);hand.position.y=-.94;pivot.add(hand);
 for(let f=0;f<4;f++){const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.018,.075,3,5),skin);finger.position.set((f-1.5)*.035,-1.04,.025);pivot.add(finger);}
 player.add(pivot);arms.push(pivot);
}
// Simple expressive face: eyes, brows, nose, mouth and hair on the player.
const hairMat=mat(0x29201c,.92),eyeWhite=new THREE.MeshBasicMaterial({color:0xf4f1e9}),eyeDark=new THREE.MeshBasicMaterial({color:0x17212a}),mouthMat=mat(0x6b3430,.8);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.245,16,10,0,Math.PI*2,0,Math.PI*.52),hairMat);hair.position.set(0,2.29,-.015);player.add(hair);
for(const x of [-.095,.095]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.043,8,8),eyeWhite);eye.position.set(x*.9,2.16,.205);player.add(eye);const pupil=new THREE.Mesh(new THREE.SphereGeometry(.021,8,8),eyeDark);pupil.position.set(x*.9,2.16,.24);player.add(pupil);const brow=new THREE.Mesh(new THREE.BoxGeometry(.09,.025,.025),hairMat);brow.position.set(x*.9,2.22,.205);player.add(brow);}
const nose=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),skin);nose.scale.set(.75,.8,.7);nose.position.set(0,2.105,.232);player.add(nose);
const mouth=new THREE.Mesh(new THREE.BoxGeometry(.09,.018,.018),mouthMat);mouth.position.set(0,2.055,.225);player.add(mouth);
player.position.set(29.5,0,-44.5);
// Pedestrians: varied outfits, faces, movement speeds and simple behavioural profiles.
// A small crowd with distinct outfits, accessories, faces and everyday routines.
const pedestrians=[],pedNames=['commuter','stroller','curious','jogger','daydreamer','social','worker'];
const pedShirts=[0x477eaa,0xb36a52,0x628a69,0x8067a8,0xc18a43,0x4f6578,0xa75d75,0x3c8d91,0xb2a36b];
const pedEyeWhite=new THREE.MeshBasicMaterial({color:0xf5eee3}),pedPupil=new THREE.MeshBasicMaterial({color:0x17212a});
function makePedestrian(index){
 const g=new THREE.Group(),skinTone=[0xd5a17d,0x9c684b,0xe0b48f,0x704a38,0xc48763][index%5],shirtColor=pedShirts[index%pedShirts.length];
 const sk=mat(skinTone,.85),top=mat(shirtColor,.72),bottom=mat(index%2?0x343a4b:0x252d35,.9),shoeMat=mat(0x171b20,.9),hairColor=mat([0x211b19,0x483126,0x17191d,0x6a4a32,0x252b31][index%5],.95);
 const height=.91+(index%4)*.055;g.scale.setScalar(height);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.58,4,7),top);torso.position.y=1.15;torso.castShadow=true;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.205,14,12),sk);head.position.y=1.86;g.add(head);
 // Different hair shapes and occasional caps make the crowd less repetitive.
 const hairType=index%4;
 if(hairType===0){const hair=new THREE.Mesh(new THREE.SphereGeometry(.213,12,8,0,Math.PI*2,0,Math.PI*.58),hairColor);hair.position.set(0,1.98,-.012);g.add(hair);}
 else if(hairType===1){const hair=new THREE.Mesh(new THREE.BoxGeometry(.38,.12,.36),hairColor);hair.position.set(0,2.02,-.015);g.add(hair);}
 else if(hairType===2){const cap=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8,0,Math.PI*2,0,Math.PI*.5),hairColor);cap.position.set(0,2.0,-.01);g.add(cap);const brim=new THREE.Mesh(new THREE.BoxGeometry(.3,.035,.2),hairColor);brim.position.set(0,1.98,.16);g.add(brim);}
 else{const bun=new THREE.Mesh(new THREE.SphereGeometry(.105,8,8),hairColor);bun.position.set(0,2.04,-.17);g.add(bun);}
 for(const x of [-.075,.075]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.026,8,8),pedEyeWhite);eye.position.set(x,1.88,.19);g.add(eye);const pupil=new THREE.Mesh(new THREE.SphereGeometry(.013,8,8),pedPupil);pupil.position.set(x,1.88,.213);g.add(pupil);}
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.027,8,8),sk);nose.position.set(0,1.835,.205);g.add(nose);
 const mouth=new THREE.Mesh(new THREE.BoxGeometry(.07,.012,.015),mat(0x713c36,.8));mouth.position.set(0,1.79,.2);g.add(mouth);
 const legs=[],arms=[];
 for(const x of [-.13,.13]){const p=new THREE.Group();p.position.set(x,.78,0);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,3,6),bottom);leg.position.y=-.25;p.add(leg);const foot=new THREE.Mesh(new THREE.BoxGeometry(.19,.11,.3),shoeMat);foot.position.set(0,-.52,.05);p.add(foot);g.add(p);legs.push(p);}
 for(const x of [-.34,.34]){const p=new THREE.Group();p.position.set(x,1.4,0);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.08,.4,3,6),top);arm.position.y=-.23;p.add(arm);const hand=new THREE.Mesh(new THREE.SphereGeometry(.065,7,7),sk);hand.position.y=-.47;p.add(hand);g.add(p);arms.push(p);}
 // Some pedestrians carry a shoulder bag or backpack.
 let accessory=null;
 if(index%3===0){accessory=new THREE.Mesh(new THREE.BoxGeometry(.28,.34,.14),mat(0x343b48,.9));accessory.position.set(.28,1.12,-.2);g.add(accessory);}
 else if(index%5===0){accessory=new THREE.Mesh(new THREE.BoxGeometry(.18,.38,.12),mat(0x5b4637,.9));accessory.position.set(-.22,1.12,-.19);g.add(accessory);}
 g.userData={legs,arms,phase:Math.random()*6,torso,personality:pedNames[index%pedNames.length],accessory};return g;
}
function spawnPedestrians(){
 for(let i=0;i<42;i++){
  const g=makePedestrian(i),gx=Math.floor(rand()*9)-4,gz=Math.floor(rand()*9)-4;
  const side=i%4,offset=23+(side%2?3:-3);
  const x=gx*spacing+(side<2?offset:(rand()-.5)*22),z=gz*spacing+(side>=2?offset:(rand()-.5)*22);
  g.position.set(x,0,z);g.rotation.y=rand()*Math.PI*2;scene.add(g);
  const profiles=[
   {speed:1.15,pause:.008,turn:.4},{speed:.72,pause:.04,turn:.65},
   {speed:.88,pause:.12,turn:1.4},{speed:2.0,pause:0,turn:.3},
   {speed:.56,pause:.15,turn:.25},{speed:.92,pause:.035,turn:.8},
   {speed:1.0,pause:.02,turn:.45}
  ];
  const profile=profiles[i%profiles.length];
  pedestrians.push({mesh:g,dir:new THREE.Vector3(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y)),speed:profile.speed,phase:rand()*6,pause:0,pauseChance:profile.pause,turn:profile.turn,personality:pedNames[i%pedNames.length],reaction:0,fallen:false,fallTimer:0,hitCooldown:0});
 }
}
await startupStage('Spawning pedestrians and vehicles…');
spawnPedestrians();
let activeCar=null, yaw=0,pitch=.16,mouseDown=false,keys={},last=performance.now(),walkTime=0,jumpVelocity=0;
let cash=0,mission=null,missionIndex=0,worldMode=0;
const objectiveEl=document.getElementById('objective'),cashEl=document.getElementById('cash'),worldStateEl=document.getElementById('worldState');
const missionTypes=[
{name:'DELIVERY RUN',points:[[spacing*2,spacing*2],[-spacing*2,0],[0,-spacing*2]],reward:250,detail:'Visit the marked delivery stops.'},
{name:'CITY CHECKPOINTS',points:[[-spacing*3,spacing],[spacing*3,-spacing],[0,spacing*3]],reward:350,detail:'Drive through every checkpoint.'},
{name:'PARKING CHALLENGE',points:[[spacing/2,spacing/2]],reward:180,detail:'Bring a vehicle to the highlighted parking bay.'}];
const routeMarker=new THREE.Group();scene.add(routeMarker);
const markerRing=new THREE.Mesh(new THREE.TorusGeometry(3.2,.16,8,40),new THREE.MeshBasicMaterial({color:0x55dfff}));markerRing.rotation.x=Math.PI/2;routeMarker.add(markerRing);
const markerBeam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.5,8,12,1,true),new THREE.MeshBasicMaterial({color:0x55dfff,transparent:true,opacity:.28,depthWrite:false}));markerBeam.position.y=4;routeMarker.add(markerBeam);routeMarker.visible=false;
function setTarget(){
 const q=mission.points[mission.step];
 routeMarker.position.set(q[0],.25,q[1]);
 routeMarker.visible=true;
 objectiveEl.innerHTML='<b>'+mission.name+'</b><br>'+mission.detail+'<br>Stop '+(mission.step+1)+' / '+mission.points.length+' · Reward $'+mission.reward;
}
function startMission(){
 if(mission){mission=null;routeMarker.visible=false;objectiveEl.textContent='Activity cancelled. Press N to start another.';notify('ACTIVITY CANCELLED');return;}
 const type=missionTypes[missionIndex%missionTypes.length];missionIndex++;
 mission={name:type.name,points:type.points.map(p=>[p[0],p[1]]),reward:type.reward,detail:type.detail,step:0};
 setTarget();notify(mission.name+' STARTED');
}
function updateMission(){
 if(!mission||!activeCar)return;
 const q=mission.points[mission.step],p=activeCar.mesh.position;
 const distance=Math.hypot(p.x-q[0],p.z-q[1]);
 const parking=mission.name==='PARKING CHALLENGE';
 if(distance<(parking?5.2:5.5)&&(!parking||Math.abs(activeCar.speed)<2.2)){
  mission.step++;
  if(mission.step>=mission.points.length){
   cash+=mission.reward;cashEl.textContent='$'+cash;routeMarker.visible=false;
   objectiveEl.innerHTML='<b>ACTIVITY COMPLETE</b><br>Reward received: $'+mission.reward;
   notify('ACTIVITY COMPLETE · +$'+mission.reward);mission=null;
  }else{setTarget();notify('CHECKPOINT '+mission.step+' COMPLETE');}
 }
}
function setWorldMode(){
 worldMode=(worldMode+1)%3;
 const night=worldMode===1,wet=worldMode===2;
 sun.intensity=night?.38:wet?1.65:2.55;
 fill.intensity=night?.2:wet?.38:.5;
 scene.background.set(night?0x101b32:wet?0x526b7d:0x91b8d1);
 scene.fog.color.set(night?0x101b32:wet?0x526b7d:0x91b8d1);
 scene.fog.density=wet?.004:night?.0035:.0026;
 roadMat.roughness=wet?.3:.98;groundMat.roughness=wet?.48:1;
 rain.visible=wet;
 worldStateEl.textContent=night?'NIGHT · CLEAR':wet?'OVERCAST · RAIN':'DAY · CLEAR';
 notify(worldStateEl.textContent);
}
const mapCanvas=document.getElementById('mapCanvas'),mapCtx=mapCanvas.getContext('2d'),toast=document.getElementById('toast');let toastTimer=0;
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1700);}

// Pooled impact particles and detachable bodywork keep collision effects inexpensive.
const impactCount=260,impactPositions=new Float32Array(impactCount*3),impactColors=new Float32Array(impactCount*3);
const impactVelocity=Array.from({length:impactCount},()=>new THREE.Vector3()),impactLife=new Float32Array(impactCount);
const impactGeo=new THREE.BufferGeometry();impactGeo.setAttribute('position',new THREE.BufferAttribute(impactPositions,3));impactGeo.setAttribute('color',new THREE.BufferAttribute(impactColors,3));
const impactPoints=new THREE.Points(impactGeo,new THREE.PointsMaterial({size:.14,vertexColors:true,transparent:true,opacity:.92,depthWrite:false,blending:THREE.AdditiveBlending}));
impactPoints.frustumCulled=false;scene.add(impactPoints);let impactCursor=0;
function emitImpact(position,power=1,color=0xffb45c){
 const tint=new THREE.Color(color),count=Math.min(34,Math.round(12+power*4));
 for(let n=0;n<count;n++){
  const i=impactCursor++%impactCount,angle=Math.random()*Math.PI*2,speed=(2+Math.random()*5)*Math.min(2,power);
  impactPositions[i*3]=position.x;impactPositions[i*3+1]=position.y+.25;impactPositions[i*3+2]=position.z;
  impactVelocity[i].set(Math.cos(angle)*speed,(.25+Math.random()*1.5)*speed*.45,Math.sin(angle)*speed);impactLife[i]=.35+Math.random()*.55;
  impactColors[i*3]=tint.r;impactColors[i*3+1]=tint.g;impactColors[i*3+2]=tint.b;
 }
 impactGeo.attributes.position.needsUpdate=true;impactGeo.attributes.color.needsUpdate=true;
}
function updateImpactParticles(dt){
 for(let i=0;i<impactCount;i++){if(impactLife[i]<=0)continue;impactLife[i]-=dt;impactVelocity[i].y-=10*dt;
  impactPositions[i*3]+=impactVelocity[i].x*dt;impactPositions[i*3+1]+=impactVelocity[i].y*dt;impactPositions[i*3+2]+=impactVelocity[i].z*dt;
  if(impactPositions[i*3+1]<.05){impactPositions[i*3+1]=.05;impactVelocity[i].y*=-.22;impactVelocity[i].x*=.65;impactVelocity[i].z*=.65;}
 }
 impactGeo.attributes.position.needsUpdate=true;
}
const looseParts=[];
function deformVehicle(vehicle,worldHit,power=1){
 const body=vehicle?.mesh?.userData?.bodyMesh;if(!body||power<5)return;
 vehicle.mesh.updateMatrixWorld(true);
 const local=vehicle.mesh.worldToLocal(worldHit.clone());local.y-=body.position.y;
 const pos=body.geometry.attributes.position, radius=THREE.MathUtils.clamp(1.05+power*.018,1.05,2.05);
 const strength=THREE.MathUtils.clamp(power*.008,.035,.34);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  const dx=x-local.x,dy=(y-local.y)*.8,dz=z-local.z;
  const distance=Math.sqrt(dx*dx+dy*dy+dz*dz);
  if(distance>=radius)continue;
  const falloff=Math.pow(1-distance/radius,2),amount=strength*falloff;
  if(Math.abs(local.x)>Math.abs(local.z)){
   pos.setX(i,x-Math.sign(local.x||1)*amount);
   pos.setY(i,y-amount*.22);
  }else{
   pos.setZ(i,z-Math.sign(local.z||1)*amount);
   pos.setY(i,y-amount*.3);
  }
 }
 pos.needsUpdate=true;body.geometry.computeVertexNormals();body.geometry.computeBoundingSphere();
 vehicle.damage=(vehicle.damage||0)+strength;
}
function damageVehicle(vehicle,power=1){
 if(!vehicle||vehicle.damageCooldown>0)return;const part=vehicle.mesh.userData.damageParts?.find(item=>item.visible);if(!part)return;
 vehicle.damageCooldown=1.1;vehicle.mesh.updateMatrixWorld(true);
 const worldPosition=new THREE.Vector3();part.getWorldPosition(worldPosition);const worldQuaternion=new THREE.Quaternion();part.getWorldQuaternion(worldQuaternion);
 const debris=new THREE.Mesh(part.geometry.clone(),part.material.clone());debris.position.copy(worldPosition);debris.quaternion.copy(worldQuaternion);debris.castShadow=true;scene.add(debris);
 const direction=new THREE.Vector3(Math.sin(vehicle.heading||vehicle.mesh.rotation.y),.25,Math.cos(vehicle.heading||vehicle.mesh.rotation.y));
 looseParts.push({mesh:debris,velocity:direction.multiplyScalar(2+Math.min(8,power*.35)).add(new THREE.Vector3((Math.random()-.5)*2,2+Math.random()*2,(Math.random()-.5)*2)),spin:new THREE.Vector3(Math.random()*5,Math.random()*5,Math.random()*5),life:5});
 part.visible=false;emitImpact(worldPosition,Math.min(3,power*.12),0xffbd72);notify('VEHICLE BODYWORK DAMAGED');
}
function updateLooseParts(dt){
 for(let i=looseParts.length-1;i>=0;i--){const item=looseParts[i];item.life-=dt;item.velocity.y-=9.8*dt;item.mesh.position.addScaledVector(item.velocity,dt);
  item.mesh.rotation.x+=item.spin.x*dt;item.mesh.rotation.y+=item.spin.y*dt;item.mesh.rotation.z+=item.spin.z*dt;
  if(item.mesh.position.y<.08){item.mesh.position.y=.08;item.velocity.y*=-.24;item.velocity.x*=.68;item.velocity.z*=.68;item.spin.multiplyScalar(.75);}
  if(item.life<=0){scene.remove(item.mesh);item.mesh.geometry.dispose();if(item.mesh.material.dispose)item.mesh.material.dispose();looseParts.splice(i,1);}
 }
}
function updateVehicleSuspension(vehicle,dt,now){
 const mesh=vehicle.mesh,rough=Math.sin((mesh.position.x+mesh.position.z)*.31+now*.004);let compression=0;
 for(const wheel of mesh.userData.wheels||[]){const bump=Math.sin((mesh.position.x+mesh.position.z)*.23+wheel.userData.phase+now*.002)*.035+rough*.012;wheel.position.y=wheel.userData.baseY+bump;compression+=bump;}
 const average=compression/Math.max(1,mesh.userData.wheels?.length||1);mesh.position.y=.05+average*.45+Math.abs(vehicle.speed||0)*.0005;
 mesh.rotation.x=THREE.MathUtils.damp(mesh.rotation.x,Math.max(-.045,Math.min(.045,-(vehicle.speed||0)*.0008)),dt,5);
 mesh.rotation.z=THREE.MathUtils.damp(mesh.rotation.z,Math.sin(now*.0018+(vehicle.heading||0))*.012,dt,4);
}
function knockDownPedestrian(ped,impactSpeed,heading){
 if(ped.fallen||ped.hitCooldown>0)return;ped.fallen=true;ped.fallTimer=2.5;ped.hitCooldown=4;ped.pause=2.5;ped.speed=1.8;
 const side=Math.random()<.5?-1:1;ped.mesh.rotation.z=side*(.95+Math.random()*.25);ped.mesh.rotation.x=.28;
 ped.mesh.userData.legs[0].rotation.x=-1.15;ped.mesh.userData.legs[1].rotation.x=.85;ped.mesh.userData.arms[0].rotation.x=-1.4;ped.mesh.userData.arms[1].rotation.x=1.35;
 const shove=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading)).multiplyScalar(Math.min(2.8,impactSpeed*.055));ped.mesh.position.add(shove);
 emitImpact(ped.mesh.position,Math.min(2,impactSpeed*.06),0xd5dce2);notify('PEDESTRIAN DOWN · GIVE THEM SPACE');
}
const rainCount=720,rainPositions=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){rainPositions[i*3]=(Math.random()-.5)*70;rainPositions[i*3+1]=Math.random()*45;rainPositions[i*3+2]=(Math.random()-.5)*70;}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xb8d9ee,size:.12,transparent:true,opacity:.48,depthWrite:false}));rain.visible=false;scene.add(rain);
const signals=[];
for(let i=-2;i<=2;i+=2)for(let j=-2;j<=2;j+=2){
 const x=i*spacing,z=j*spacing;
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,4.8,8),poleMat);pole.position.set(x+5,2.4,z+5);scene.add(pole);
 const lamps=[];
 for(let k=0;k<3;k++){
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,8,8),new THREE.MeshBasicMaterial({color:[0xff3333,0xffc84b,0x35e080][k],transparent:true,opacity:k===0?1:.18}));
  bulb.position.set(x+5,4.15-k*.62,z+5.12);scene.add(bulb);lamps.push(bulb);
 }
 signals.push(lamps);
}
function blocked(x,z,r=1){
 for(const b of buildings){if(Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)return true;}
 return false;
}
function drawMap(){
 const ctx=mapCtx,w=300,h=300,scale=1.72;ctx.clearRect(0,0,w,h);ctx.fillStyle='#101c27';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#465664';ctx.lineWidth=roadWidth*scale;for(let i=-extent;i<extent;i++){const p=150+(i+.5)*spacing*scale;ctx.beginPath();ctx.moveTo(p,0);ctx.lineTo(p,300);ctx.stroke();ctx.beginPath();ctx.moveTo(0,p);ctx.lineTo(300,p);ctx.stroke();}
 ctx.fillStyle='#91a6b0';for(const b of buildings){const x=150+b.x*scale,z=150+b.z*scale;ctx.fillRect(x-b.w*scale/2,z-b.d*scale/2,b.w*scale,b.d*scale);}
 ctx.fillStyle='#e4bd68';for(const t of traffic){ctx.beginPath();ctx.arc(150+t.mesh.position.x*scale,150+t.mesh.position.z*scale,3.5,0,Math.PI*2);ctx.fill();}
 const p=activeCar?activeCar.mesh.position:player.position;ctx.save();ctx.translate(150+p.x*scale,150+p.z*scale);ctx.rotate(-(activeCar?activeCar.heading:player.rotation.y));ctx.fillStyle='#68d5ff';ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,7);ctx.lineTo(0,4);ctx.lineTo(-6,7);ctx.closePath();ctx.fill();ctx.restore();
}
const cameraTarget=new THREE.Vector3(),desiredCam=new THREE.Vector3();
const prompt=document.getElementById('prompt'),modeEl=document.getElementById('mode'),speedEl=document.getElementById('speed');
function nearestCar(){let best=null,dist=6;for(const c of cars){const d=c.mesh.position.distanceTo(player.position);if(d<dist){dist=d;best=c;}}return best;}
function enterExit(){if(activeCar){const leaving=activeCar;player.visible=true;player.position.copy(leaving.mesh.position).add(new THREE.Vector3(2.8,0,0).applyAxisAngle(new THREE.Vector3(0,1,0),leaving.heading));activeCar=null;notify('ON FOOT');}else{const c=nearestCar();if(c){activeCar=c;player.visible=false;notify(c.isSpecial?'ONYX GT SPIDER · READY':'VEHICLE ENTERED');}else notify('NO VEHICLE NEARBY');}}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'&&!e.repeat)enterExit();});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat)startMission();if(e.code==='KeyT'&&!e.repeat)setWorldMode();if(e.code==='Space'&&!e.repeat&&!activeCar&&player.position.y<=.01)jumpVelocity=7.2;});
renderer.domElement.addEventListener('click',()=>renderer.domElement.requestPointerLock?.());
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0015,-.25,.72);}});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);});
function update(dt){
 const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),right=new THREE.Vector3(forward.z,0,-forward.x);
 if(activeCar){
  const c=activeCar;const throttle=(keys.KeyW?1:0)-(keys.KeyS?1:0);const steer=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  c.damageCooldown=Math.max(0,(c.damageCooldown||0)-dt);
  const accel=throttle*19;c.speed+=accel*dt;c.speed*=Math.pow(keys.Space?.88:throttle===0?.972:.991,dt*60);c.speed=THREE.MathUtils.clamp(c.speed,-15,42);
  c.heading-=steer*dt*1.55*(.25+Math.min(Math.abs(c.speed)/16,1))*Math.sign(c.speed||1);
  const oldX=c.mesh.position.x,oldZ=c.mesh.position.z;
  const nx=oldX+Math.sin(c.heading)*c.speed*dt,nz=oldZ+Math.cos(c.heading)*c.speed*dt;
  let crash=blocked(nx,nz,1.65),struckVehicle=null;
  for(const other of [...cars,...traffic])if(other!==c&&Math.hypot(nx-other.mesh.position.x,nz-other.mesh.position.z)<3.1){crash=true;struckVehicle=other;}
  let struckPedestrian=null;for(const ped of pedestrians){if(!ped.fallen&&Math.hypot(nx-ped.mesh.position.x,nz-ped.mesh.position.z)<1.85){struckPedestrian=ped;break;}}
  if(crash){const impact=Math.abs(c.speed),hitPoint=new THREE.Vector3(nx,.55,nz);c.speed*=-.22;emitImpact(hitPoint,Math.min(3,impact*.055));deformVehicle(c,hitPoint,impact);damageVehicle(c,impact);if(struckVehicle){deformVehicle(struckVehicle,hitPoint,impact*.72);damageVehicle(struckVehicle,impact*.72);}notify('COLLISION');}
  else{c.mesh.position.x=THREE.MathUtils.clamp(nx,-extent*spacing,extent*spacing);c.mesh.position.z=THREE.MathUtils.clamp(nz,-extent*spacing,extent*spacing);}
  if(struckPedestrian&&Math.abs(c.speed)>7)knockDownPedestrian(struckPedestrian,Math.abs(c.speed),c.heading);
  c.mesh.rotation.y=c.heading;c.mesh.userData.wheels.forEach(w=>{w.rotation.x-=c.speed*dt*1.8;});updateVehicleSuspension(c,dt,performance.now());
  player.position.copy(c.mesh.position);
  cameraTarget.copy(c.mesh.position).add(new THREE.Vector3(0,2.2,0));
  desiredCam.copy(c.mesh.position).add(new THREE.Vector3(-Math.sin(c.heading)*10,5.3,-Math.cos(c.heading)*10));
  speedEl.innerHTML=String(Math.round(Math.abs(c.speed)*3.6)).padStart(3,'0')+' <small style="font-size:10px">KM/H</small>';
  modeEl.textContent='IN VEHICLE';
 }else{
  let move=new THREE.Vector3();if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
  if(move.lengthSq()>0){move.normalize();const v=(keys.ShiftLeft?10:6)*dt;const nx=player.position.x+move.x*v,nz=player.position.z+move.z*v;if(!blocked(nx,nz,.65)){player.position.set(nx,player.position.y,nz);}player.rotation.y=Math.atan2(move.x,move.z);walkTime+=dt*(keys.ShiftLeft?15:10);}
  player.position.x=THREE.MathUtils.clamp(player.position.x,-extent*spacing,extent*spacing);player.position.z=THREE.MathUtils.clamp(player.position.z,-extent*spacing,extent*spacing);
  jumpVelocity-=18*dt;player.position.y=Math.max(0,player.position.y+jumpVelocity*dt);if(player.position.y===0)jumpVelocity=0;
  const moving=move.lengthSq()>0;legs[0].rotation.x=player.position.y>.02?-.55:moving?Math.sin(walkTime)*.72:0;legs[1].rotation.x=player.position.y>.02?-.55:moving?Math.sin(walkTime+Math.PI)*.72:0;arms[0].rotation.x=player.position.y>.02?-.7:moving?Math.sin(walkTime+Math.PI)*.55:0;arms[1].rotation.x=player.position.y>.02?-.7:moving?Math.sin(walkTime)*.55:0;torso.position.y=1.38+(moving?Math.abs(Math.sin(walkTime*2))*.035:0);
  cameraTarget.copy(player.position).add(new THREE.Vector3(0,1.55,0));
  desiredCam.copy(player.position).add(new THREE.Vector3(-Math.sin(yaw)*7,3.3,-Math.cos(yaw)*7));
  speedEl.innerHTML='000 <small style="font-size:10px">KM/H</small>';modeEl.textContent='ON FOOT';
 }
 // Pedestrians have different routines and react to the player and nearby cars.
 const focus=activeCar?activeCar.mesh.position:player.position;
 for(const ped of pedestrians){
  const p=ped.mesh.position;ped.phase+=dt*(ped.speed*5);ped.hitCooldown=Math.max(0,(ped.hitCooldown||0)-dt);
  if(ped.fallen){ped.fallTimer-=dt;if(ped.fallTimer<=0){ped.fallen=false;ped.mesh.rotation.set(0,0,0);ped.mesh.userData.legs.forEach(l=>l.rotation.set(0,0,0));ped.mesh.userData.arms.forEach(a=>a.rotation.set(0,0,0));const away=new THREE.Vector3(p.x-focus.x,0,p.z-focus.z);if(away.lengthSq()<.01)away.set(1,0,0);ped.dir.copy(away.normalize());ped.reaction=1;ped.pause=.2;notify('PEDESTRIAN RECOVERED');}continue;}
  const dx=focus.x-p.x,dz=focus.z-p.z,dist=Math.hypot(dx,dz);
  const vehicleNear=!!activeCar&&dist<10&&Math.abs(activeCar.speed)>2;
  if(dist<6.5&&!activeCar){ped.reaction=Math.min(1,ped.reaction+dt*2);ped.pause=Math.max(ped.pause,.18);ped.dir.set(-dx,0,-dz).normalize();}
  else if(vehicleNear){ped.reaction=Math.min(1,ped.reaction+dt*3);ped.dir.set(-dx,0,-dz).normalize();ped.pause=.45;}
  else ped.reaction=Math.max(0,ped.reaction-dt*.7);
  if(ped.pause>0)ped.pause-=dt;
  else{
   if(Math.random()<ped.pauseChance*dt){ped.pause=1+Math.random()*2.5;ped.dir.applyAxisAngle(new THREE.Vector3(0,1,0),(Math.random()-.5)*ped.turn);}
   const nx=p.x+ped.dir.x*ped.speed*dt,nz=p.z+ped.dir.z*ped.speed*dt;
   let obstacle=Math.abs(nx)>extent*spacing-4||Math.abs(nz)>extent*spacing-4||blocked(nx,nz,.8);
   for(const other of pedestrians){if(other!==ped&&Math.hypot(nx-other.mesh.position.x,nz-other.mesh.position.z)<.85){obstacle=true;break;}}
   for(const t of traffic){if(Math.hypot(nx-t.mesh.position.x,nz-t.mesh.position.z)<3.4){obstacle=true;break;}}
   if(obstacle){ped.dir.applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI*(.55+Math.random()*.9));ped.pause=.25;}
   else{p.x=nx;p.z=nz;}
  }
  ped.mesh.rotation.y=Math.atan2(ped.dir.x,ped.dir.z);
  const walking=ped.pause<=0,legs=ped.mesh.userData.legs,arms=ped.mesh.userData.arms;
  const stride=ped.personality==='jogger'?.9:ped.personality==='stroller'?.32:.58;
  legs[0].rotation.x=walking?Math.sin(ped.phase)*stride:0;legs[1].rotation.x=walking?Math.sin(ped.phase+Math.PI)*stride:0;
  arms[0].rotation.x=walking?Math.sin(ped.phase+Math.PI)*.4:0;arms[1].rotation.x=walking?Math.sin(ped.phase)*.4:0;
  ped.mesh.userData.torso.rotation.z=ped.personality==='daydreamer'?Math.sin(ped.phase*.3)*.055:ped.reaction*.08;
  if(ped.reaction>.15)ped.mesh.rotation.y=Math.atan2(-dx,-dz);
 }
 updateMission(dt);updateImpactParticles(dt);updateLooseParts(dt);
 if(rain.visible){const a=rain.geometry.attributes.position;for(let i=0;i<rainCount;i++){a.array[i*3+1]-=dt*27;if(a.array[i*3+1]<0)a.array[i*3+1]=45;}a.needsUpdate=true;rain.position.x=focus.x;rain.position.z=focus.z;}
 const signalPhase=Math.floor(performance.now()/6500)%3;for(const group of signals)group.forEach((lamp,i)=>{lamp.material.opacity=i===signalPhase?1:.16;lamp.material.transparent=true;});
 // Update traffic and gently avoid collisions with other road users.
 for(const t of traffic){
  const p=t.mesh.position;
  if(t.axis==='x'){p.x+=t.dir*t.speed*dt;if(p.x>extent*spacing+10)p.x=-extent*spacing-10;if(p.x<-extent*spacing-10)p.x=extent*spacing+10;}
  else{p.z+=t.dir*t.speed*dt;if(p.z>extent*spacing+10)p.z=-extent*spacing-10;if(p.z<-extent*spacing-10)p.z=extent*spacing+10;}
  t.mesh.rotation.y=t.heading;t.mesh.userData.wheels.forEach(w=>w.rotation.x-=t.speed*dt*1.8);t.damageCooldown=Math.max(0,(t.damageCooldown||0)-dt);updateVehicleSuspension(t,dt,performance.now());
  const focus=activeCar?activeCar.mesh.position:player.position;
  if(Math.hypot(p.x-focus.x,p.z-focus.z)<3.2){if(activeCar){activeCar.speed*=.985;}else{const away=new THREE.Vector3(focus.x-p.x,0,focus.z-p.z).normalize();player.position.addScaledVector(away,dt*1.8);}}
 }
 drawMap();
 const lookDir=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 desiredCam.copy(cameraTarget).addScaledVector(lookDir,-(activeCar?10:7));desiredCam.y+=(activeCar?3.4:2.3);
 camera.position.lerp(desiredCam,1-Math.exp(-5*dt));camera.lookAt(cameraTarget.clone().addScaledVector(lookDir,4));
 const near=nearestCar();prompt.textContent=activeCar?'E  EXIT VEHICLE  ·  WASD DRIVE  ·  SPACE HANDBRAKE':near?'E  ENTER VEHICLE  ·  WASD MOVE':'WASD MOVE  ·  SHIFT SPRINT  ·  FIND A CAR';
 document.getElementById('location').textContent=player.position.x>0?'EAST DISTRICT':'WEST DISTRICT';
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;update(dt);composer.render();}
await startupStage('Finishing the world…');loading.style.display='none';camera.position.set(0,5,-9);camera.lookAt(0,1,0);requestAnimationFrame(animate);
