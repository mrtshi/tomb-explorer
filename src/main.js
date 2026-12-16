import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const loading = document.querySelector('#loading');
const hud = document.querySelector('#hud');
const startScreen = document.querySelector('#start-screen');
const pauseScreen = document.querySelector('#pause');
const startButton = document.querySelector('#start-button');
const toast = document.querySelector('#toast');
const objective = document.querySelector('#objective');
const hint = document.querySelector('#hint');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fa99b);
scene.fog = new THREE.FogExp2(0x8fa99b, 0.012);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 220);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9e8df,0x34432d,2.0));
const sun = new THREE.DirectionalLight(0xffe1b0,3.0);
sun.position.set(-25,42,22); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;
scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x536344), stoneMat=mat(0x827b64), darkStone=mat(0x454b3b), mossMat=mat(0x465d3a), leafMat=mat(0x244d35), leafLight=mat(0x3d6841), woodMat=mat(0x5c4028);
const boxGeo=new THREE.BoxGeometry(1,1,1);
function box(x,y,z,sx,sy,sz,material,shadow=true){const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;}
function cylinder(x,y,z,r1,r2,h,material,segments=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function sphere(x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,9,7),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;scene.add(m);return m;}

// Uneven jungle floor
const floor=box(0,-.55,0,100,1,100,groundMat,false);
for(let i=0;i<100;i++){
  const x=(Math.random()-.5)*88,z=(Math.random()-.5)*88;
  if(Math.abs(x)<10&&z<18&&z>-18)continue;
  const r=.4+Math.random()*1.4;
  sphere(x,-.15,z,r,.15+Math.random()*.25,r,Math.random()>.5?mossMat:groundMat);
}

// Ancient temple facade at the north end
const templeZ=-27;
box(0,3.4,templeZ,24,7,2.2,stoneMat);
box(0,7.1,templeZ,27,1.1,3,darkStone);
box(0,1.7,templeZ+1.25,8,3.8,.8,darkStone);
box(0,1.7,templeZ+1.72,5.7,3.2,.2,mat(0x101b18));
for(let x=-10;x<=10;x+=4){box(x,3.5,templeZ+1.4,1.05,6.7,1.2,stoneMat);box(x,6.9,templeZ+1.4,1.5,.45,1.5,darkStone);}
for(let i=0;i<8;i++){box(-8+i*2.3,7.8,templeZ,1.9,.45,2.8,stoneMat);}

// Stairway leading to the entrance
for(let i=0;i<9;i++){const z=-16-i*1.25;box(0,.15+i*.27,z,10, .3+i*.54,1.35,stoneMat);}
box(0,3.1,-21,10,.35,1.4,darkStone);

// Columns and broken ruins
for(const [x,z,h] of [[-15,-12,7],[15,-12,8],[-17,7,5],[17,6,6],[-11,-34,5],[11,-34,6]]){
  cylinder(x,h/2-0.2,z,.85,1.05,h,stoneMat,8);
  cylinder(x,h-.1,z,1.2,1.2,.55,darkStone,8);
  cylinder(x,.25,z,1.25,1.25,.5,darkStone,8);
}
for(let i=0;i<13;i++){
  const x=(Math.random()-.5)*36,z=-8-Math.random()*28;
  if(Math.abs(x)<6)continue;
  const b=box(x,.45,z,1.2+Math.random()*2,.8+Math.random()*2,1.2+Math.random()*2,stoneMat);
  b.rotation.set(Math.random()*.4,Math.random()*2,Math.random()*.5);
}

// Jungle trees: trunks, layered canopy and hanging vines
function tree(x,z,s=1){
  cylinder(x,3.4*s,z,.32*s,.55*s,6.8*s,woodMat,7);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    const branch=cylinder(x+Math.cos(a)*1.1*s,5.4*s,z+Math.sin(a)*1.1*s,.1*s,.2*s,2.7*s,woodMat,6);
    branch.rotation.z=Math.cos(a)*.65;branch.rotation.x=Math.sin(a)*.65;
  }
  for(let i=0;i<7;i++){
    const a=i*2.4, r=Math.random()*2.2*s;
    sphere(x+Math.cos(a)*r,6.4*s+Math.random()*1.4*s,z+Math.sin(a)*r,1.7*s,1.15*s,1.7*s,Math.random()>.5?leafMat:leafLight);
  }
  for(let i=0;i<3;i++){
    const vine=cylinder(x+(i-1)*.3*s,3.7*s,z+.35*s,.025*s,.025*s,4*s,leafMat,5);
    vine.position.y=3.7*s; vine.scale.y=1;
  }
}
for(let i=0;i<42;i++){
  let x=(Math.random()-.5)*82,z=(Math.random()-.5)*82;
  if(Math.abs(x)<13&&z<5&&z>-32)continue;
  tree(x,z,.7+Math.random()*.8);
}

// Large boulders framing the clearing
for(let i=0;i<28;i++){
 const a=Math.random()*Math.PI*2,r=25+Math.random()*20;
 sphere(Math.cos(a)*r,.6,Math.sin(a)*r,1.5+Math.random()*2,1+Math.random()*1.8,1.4+Math.random()*2,darkStone);
}

// A ravine and a narrow fallen-log crossing on the left
box(-24,-.15,-8,7,.7,32,darkStone);
box(-24,.65,-8,1.2,.5,15,woodMat);
for(let i=0;i<8;i++)cylinder(-24,.95,-15+i*2,.06,.06,1.1,woodMat,5).rotation.z=Math.PI/2;

// Waterfall pool on the right
const waterMat=new THREE.MeshStandardMaterial({color:0x3d8c91,metalness:.22,roughness:.2,transparent:true,opacity:.82});
const water=new THREE.Mesh(new THREE.CircleGeometry(8,40),waterMat);water.rotation.x=-Math.PI/2;water.position.set(27,-.02,-21);scene.add(water);
const fallMat=new THREE.MeshStandardMaterial({color:0xa7d5d0,transparent:true,opacity:.52,roughness:.2});
const waterfall=new THREE.Mesh(new THREE.PlaneGeometry(8,14),fallMat);waterfall.position.set(35,6,-22);scene.add(waterfall);

// Main playable explorer: stylized articulated adventurer placeholder, designed to be replaced by a rigged GLB
const player=new THREE.Group();scene.add(player);
const bodyMat=mat(0x806348,.8), pantsMat=mat(0x353d37), skinMat=mat(0xc28e69), hairMat=mat(0x30251e), packMat=mat(0x59452f);
function part(parent,geo,material,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const torso=part(player,new THREE.CapsuleGeometry(.34,.65,5,9),bodyMat,0,1.25,0,1,1,0.72);
part(player,new THREE.SphereGeometry(.24,12,10),skinMat,0,2.05,0,1,.95,.9);
part(player,new THREE.SphereGeometry(.25,12,10),hairMat,0,2.17,-.04,1.05,.8,1.02);
part(player,new THREE.BoxGeometry(.42,.48,.28),packMat,0,1.35,.28);
const legs=[];
for(const x of [-.19,.19]){const leg=part(player,new THREE.CapsuleGeometry(.13,.58,4,7),pantsMat,x,.48,0,1,1,1);legs.push(leg);part(player,new THREE.BoxGeometry(.24,.13,.42),woodMat,x,.12,-.08);}
const arms=[];
for(const x of [-.43,.43]){const arm=part(player,new THREE.CapsuleGeometry(.105,.48,4,7),bodyMat,x,1.45,0,1,1,1);arms.push(arm);}
player.position.set(0,0,9);

// collectible relic on a plinth
cylinder(7,.28,-9,.75,.85,.55,darkStone,8);
const relic= new THREE.Mesh(new THREE.OctahedronGeometry(.65,0),new THREE.MeshStandardMaterial({color:0xd7ad55,metalness:.7,roughness:.22,emissive:0x4b2e08,emissiveIntensity:.35}));
relic.position.set(7,1.35,-9);relic.castShadow=true;scene.add(relic);
const relicLight=new THREE.PointLight(0xe9b75c,1.8,8);relicLight.position.copy(relic.position);scene.add(relicLight);

// Camera and input
const keys={};let yaw=0,pitch=.18,velocityY=0,onGround=true,started=false,paused=false,walking=0,relicFound=false;
let cameraDistance=6.5;
const raycaster=new THREE.Raycaster();
const clock=new THREE.Clock();
function showToast(message){toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2800);}
function updateCamera(dt){
 const target=new THREE.Vector3(player.position.x,player.position.y+1.55,player.position.z);
 const desired=new THREE.Vector3(Math.sin(yaw)*cameraDistance*Math.cos(pitch),1.5+Math.sin(pitch)*cameraDistance,Math.cos(yaw)*cameraDistance*Math.cos(pitch));
 desired.add(target);
 camera.position.lerp(desired,1-Math.pow(.001,dt));
 camera.lookAt(target);
}
function onKey(e,down){keys[e.code]=down;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(down&&e.code==='Escape'&&started){paused=!paused;pauseScreen.classList.toggle('hidden',!paused);if(paused)document.exitPointerLock?.();}}
addEventListener('keydown',e=>onKey(e,true));addEventListener('keyup',e=>onKey(e,false));
renderer.domElement.addEventListener('click',()=>{if(started&&!paused)renderer.domElement.requestPointerLock?.();});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&!paused){yaw-=e.movementX*.0025;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.002,-.25,.75);}});
addEventListener('wheel',e=>{cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.006,3.5,10);},{passive:true});
startButton.addEventListener('click',()=>{started=true;startScreen.classList.add('hidden');hud.classList.remove('hidden');renderer.domElement.requestPointerLock?.();showToast('Экспедиция началась. Исследуйте руины и найдите древний артефакт.');});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

function updatePlayer(dt){
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 const move=new THREE.Vector3();
 if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
 const moving=move.lengthSq()>0;
 if(moving){move.normalize();const speed=keys.ShiftLeft?8:4.6;player.position.addScaledVector(move,speed*dt);player.rotation.y=Math.atan2(move.x,move.z);walking+=dt*(keys.ShiftLeft?12:8);}
 if(keys.Space&&onGround){velocityY=7.2;onGround=false;}
 velocityY-=19*dt;player.position.y+=velocityY*dt;
 if(player.position.y<=0){player.position.y=0;velocityY=0;onGround=true;}
 // Keep the playable area bounded and prevent entering solid temple walls
 player.position.x=THREE.MathUtils.clamp(player.position.x,-43,43);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-43,38);
 if(player.position.z<-24&&Math.abs(player.position.x)>4.4)player.position.z=-24;
 if(player.position.z<-20&&Math.abs(player.position.x)<3.1)player.position.z=-20;
 legs.forEach((l,i)=>{l.rotation.x=moving?Math.sin(walking+(i*Math.PI))*.55:0;});
 arms.forEach((a,i)=>{a.rotation.x=moving?Math.sin(walking+(i*Math.PI)+Math.PI)*.42:0;});
 torso.rotation.z=moving?Math.sin(walking*2)*.025:0;
 if(player.position.distanceTo(new THREE.Vector3(7,0,-9))<2.2&&!relicFound){
   hint.textContent='Нажмите E, чтобы осмотреть артефакт';
   if(keys.KeyE){relicFound=true;relic.visible=false;relicLight.visible=false;objective.textContent='Артефакт найден — путь к храму открыт';showToast('Вы нашли древний артефакт. Первая загадка раскрыта.');hint.textContent='WASD — движение · Мышь — камера · Пробел — прыжок';}
 } else if(!relicFound){hint.textContent='WASD — движение · Мышь — камера · Пробел — прыжок';}
}
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 relic.rotation.y+=dt*.7;relic.position.y=1.35+Math.sin(clock.elapsedTime*2)*.12;
 if(started&&!paused){updatePlayer(dt);updateCamera(dt);}
 else if(!started){camera.position.set(0,5,19);camera.lookAt(0,2,-16);}
 renderer.render(scene,camera);
}
updateCamera(0.016);animate();
setTimeout(()=>{loading.style.opacity='0';setTimeout(()=>loading.remove(),850);},900);
