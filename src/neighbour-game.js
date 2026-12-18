import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cb6b5);
scene.fog = new THREE.Fog(0x9cb6b5, 24, 48);

const camera = new THREE.OrthographicCamera(-10,10,6,-6,.1,100);
camera.position.set(0,5.2,24);
camera.lookAt(0,2.6,0);

const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf6ff,0x66503e,2.0));
const sun=new THREE.DirectionalLight(0xffedcf,2.7);
sun.position.set(-7,13,12);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=12;sun.shadow.camera.bottom=-8;
scene.add(sun);
const fill=new THREE.DirectionalLight(0xb4d5e5,.8);fill.position.set(10,6,8);scene.add(fill);

const mat=(color,roughness=.85,opts={})=>new THREE.MeshStandardMaterial({color,roughness,...opts});
const colors={
 wall:mat(0xe7d8bb),wall2:mat(0xd7c6a7),trim:mat(0x78543b),floor:mat(0x9a704d),floor2:mat(0x987b59),
 wood:mat(0x68452e),woodLight:mat(0xa77a4d),cream:mat(0xf2e6cc),red:mat(0xb94835),blue:mat(0x426e83),
 green:mat(0x5d8051),dark:mat(0x29343a),gold:mat(0xd3a64e,.35,{metalness:.35}),
 glass:mat(0x91c7d0,.2,{transparent:true,opacity:.55}),shadow:mat(0x3e3028),
 tile:mat(0xc8b99c),rug:mat(0x9d4940),leaf:mat(0x51764b)
};
const boxGeo=new THREE.BoxGeometry(1,1,1);
function box(x,y,z,w,h,d,material,group=scene,cast=true){
 const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=cast;m.receiveShadow=true;group.add(m);return m;
}
function sphere(x,y,z,sx,sy,sz,material,group=scene){
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;group.add(m);return m;
}
function cylinder(x,y,z,r1,r2,h,material,group=scene){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,16),material);m.position.set(x,y,z);m.castShadow=true;group.add(m);return m;
}

// House cutaway: three connected rooms, viewed like a stage set.
box(0,-.32,0,19.2,.55,7.2,colors.trim);
box(0,-.02,0,18.9,.12,6.95,colors.floor);
box(0,3.15,-3.28,19,6.2,.35,colors.wall);
box(-9.48,2.5,0,.34,5.1,6.8,colors.wall2);
box(9.48,2.5,0,.34,5.1,6.8,colors.wall2);
// wallpaper panels
for(let x=-8.8;x<=8.8;x+=.62){
 if(Math.abs(x)<.1) continue;
 box(x,3.35,-3.07,.035,5.2,.025,mat(0xc9b99c),scene,false);
}
// Room dividers with wide door openings.
for(const x of [-3.15,3.15]){
 box(x,3.95,-1.45,.22,2.5,.28,colors.trim);
 box(x,1.15,-1.45,.22,2.3,.28,colors.trim);
 box(x,2.65,-1.45,.22,.22,.28,colors.trim);
 box(x,4.8,-1.45,.22,.28,.28,colors.trim);
}
for(let i=0;i<3;i++){
 const cx=-6+i*6;
 box(cx,5.92,-3.0,5.8,.28,.42,colors.trim);
 box(cx,5.72,-2.76,5.5,.12,.18,colors.cream);
}
// windows
for(const x of [-7.3,-5.6,4.8,6.5]){
 box(x,4.05,-3.04,1.15,1.35,.12,colors.blue);
 box(x,4.05,-2.94,1.03,1.23,.08,colors.glass);
 box(x,4.05,-2.86,.07,1.32,.08,colors.cream);
 box(x,4.05,-2.86,1.1,.07,.08,colors.cream);
}
// Room floor runners
box(-6.15,.055,-.1,4.9,.045,3.5,mat(0x73836b),scene,false);
box(0,.06,-.1,5.1,.05,3.55,colors.rug,scene,false);
box(6.15,.055,-.1,4.9,.045,3.5,mat(0x6f9a9b),scene,false);

// Kitchen props
// Counter and cabinets
box(-7.1,1.0,-1.6,3.4,1.55,1.0,colors.wood);
box(-7.1,1.82,-1.6,3.55,.16,1.12,colors.cream);
for(let x=-8.25;x<=-5.95;x+=1.15){box(x,1.02,-1.02,.9,1.35,.08,colors.trim);box(x,1.05,-.95,.12,.08,.1,colors.gold);}
box(-8.1,2.25,-1.7,.72,.65,.72,colors.red);
box(-8.1,2.61,-1.7,.82,.1,.82,colors.dark);
for(let x=-8.3;x<=-7.9;x+=.2)cylinder(x,2.68,-1.7,.035,.035,.08,colors.gold);
box(-5.95,2.32,-1.72,.72,.55,.72,colors.cream);
cylinder(-5.95,2.64,-1.72,.25,.25,.06,colors.dark);
box(-8.3,.65,.7,.55,1.25,.6,colors.woodLight);
box(-8.3,1.32,.7,.7,.12,.72,colors.cream);
for(let i=0;i<3;i++)cylinder(-8.3+i*.18,1.42,.7,.035,.035,.18,colors.gold);

// Living room props
box(-.35,.85,-1.5,2.5,1.25,1.15,colors.blue);
box(-.35,1.48,-1.45,2.7,.22,1.22,colors.cream);
for(const x of [-1.15,.45])box(x,.52,-.95,.22,.75,.22,colors.wood);
box(.7,1.5,-2.15,1.35,.12,.7,colors.wood);
for(const x of [.15,1.25])box(x,.8,-2.15,.12,1.5,.12,colors.wood);
box(.7,2.18,-2.15,1.35,.12,.7,colors.wood);
box(.7,1.5,-1.76,1.2,.08,.06,colors.woodLight);
box(.7,2.02,-1.76,1.2,.08,.06,colors.woodLight);
// TV
box(1.9,2.15,-2.45,1.25,.85,.18,colors.dark);
box(1.9,2.18,-2.34,1.08,.68,.04,mat(0x34505b,.25,{emissive:0x15272e,emissiveIntensity:.4}));
box(1.9,1.62,-2.42,.18,.3,.18,colors.trim);
box(-1.9,.52,-1.85,.75,.9,.75,colors.woodLight);
box(-1.9,1.02,-1.85,.88,.14,.88,colors.cream);
cylinder(-1.9,1.24,-1.85,.24,.24,.26,colors.green);
// Bathroom
box(5.2,.42,-1.65,1.2,.78,1.15,colors.cream);
box(5.2,.85,-1.65,1.3,.12,1.25,colors.blue);
cylinder(5.2,1.02,-1.65,.42,.42,.12,colors.cream);
box(7.45,.78,-1.55,.9,1.35,.75,colors.cream);
box(7.45,1.5,-1.55,1.0,.12,.82,colors.cream);
box(7.45,2.22,-1.55,.95,1.3,.1,colors.glass);
box(7.45,2.22,-1.46,.08,1.3,.08,colors.cream);
box(6.35,2.2,-2.0,1.0,.65,.08,colors.trim);
box(6.35,2.2,-1.94,.86,.5,.04,colors.glass);

// Wall decor, lights and details
for(const x of [-7.5,-4.7,-1.8,1.4,5.2,7.7]){
 box(x,5.0,-2.95,.95,.72,.09,colors.trim);
 box(x,5.0,-2.88,.78,.55,.04,colors.cream);
 box(x,4.98,-2.84,.58,.33,.025,mat(0x8da58a),scene,false);
}
for(const x of [-6.2,0,6.2]){
 cylinder(x,5.35,-1.2,.08,.08,.45,colors.gold);
 sphere(x,5.0,-1.2,.32,.38,.32,mat(0xffe3a0,.28,{emissive:0xffbb55,emissiveIntensity:.35}));
}

// Front entrance: the final escape point after all three pranks.
box(8.95,2.0,-1.55,.16,3.85,.32,colors.trim);
box(8.88,2.0,-1.34,.12,3.55,.12,colors.woodLight);
box(8.82,2.0,-1.24,.08,.12,.08,colors.gold);
box(8.92,4.2,-1.55,1.05,.42,.28,colors.red);
\n// Door signs and room labels
function makeLabel(text,x){
 const c=document.createElement('canvas');c.width=512;c.height=96;
 const ctx=c.getContext('2d');ctx.fillStyle='#493a2d';ctx.fillRect(0,0,512,96);
 ctx.fillStyle='#f3dfb5';ctx.font='bold 36px Georgia';ctx.textAlign='center';ctx.fillText(text,256,62);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2.5,.47),new THREE.MeshBasicMaterial({map:tex}));
 mesh.position.set(x,5.55,-2.72);scene.add(mesh);
}
makeLabel('КУХНЯ',-6.2);makeLabel('ГОСТИНАЯ',0);makeLabel('ВАННАЯ',6.2);

// Character models built from articulated primitives.
function makeCharacter(isNeighbor=false){
 const root=new THREE.Group();
 const shirt=mat(isNeighbor?0x9d4836:0x3c7791),pants=mat(isNeighbor?0x34475b:0x27333c),skin=mat(isNeighbor?0xd69a72:0xe0b18b);
 const hair=mat(isNeighbor?0x4b3023:0x49352b),shoe=mat(0x292a2b);
 const torso=new THREE.Group();root.add(torso);
 sphere(0,1.48,0,.48,.62,.32,shirt,torso);
 sphere(0,2.23,0,.38,.39,.35,skin,torso);
 sphere(0,2.48,-.015,.4,.2,.37,hair,torso);
 // ears and face
 sphere(-.37,2.22,.015,.08,.12,.08,skin,torso);sphere(.37,2.22,.015,.08,.12,.08,skin,torso);
 sphere(-.13,2.25,.31,.045,.055,.025,colors.dark,torso);sphere(.13,2.25,.31,.045,.055,.025,colors.dark,torso);
 box(0,2.07,.33,.16,.035,.025,mat(0x854b42),torso,false);
 const arms=[];
 for(const side of [-1,1]){
   const pivot=new THREE.Group();pivot.position.set(side*.48,1.8,0);torso.add(pivot);
   sphere(0,-.38,0,.16,.45,.17,shirt,pivot);
   sphere(0,-.78,.02,.14,.14,.14,skin,pivot);
   arms.push(pivot);
 }
 const legs=[];
 for(const side of [-1,1]){
   const pivot=new THREE.Group();pivot.position.set(side*.22,1.0,0);root.add(pivot);
   sphere(0,-.38,0,.2,.48,.22,pants,pivot);
   sphere(0,-.78,.12,.2,.13,.32,shoe,pivot);
   legs.push(pivot);
 }
 return {root,torso,arms,legs};
}
const player=makeCharacter(false);player.root.position.set(-7.4,0,.5);scene.add(player.root);
const neighbor=makeCharacter(true);neighbor.root.position.set(7.1,0,-.15);scene.add(neighbor.root);

// Hide spot in a wardrobe. Player can use it to avoid being spotted.
box(-8.75,1.35,-1.0,.9,2.6,.95,colors.wood);
box(-8.75,2.68,-1.0,1.02,.15,1.05,colors.woodLight);
box(-8.75,1.35,-.48,.78,2.35,.08,colors.woodLight);
box(-8.75,1.35,-.42,.07,2.3,.08,colors.gold);
const hideZone={x:-8.75,z:-.1,r:1.15};

// Pickups and prank spots
const items=[
 {id:'peel',name:'Банановая кожура',x:-4.85,z:.45,color:0xe6c642,kind:'banana',hint:'Положить кожуру на проход'},
 {id:'soap',name:'Мыло',x:4.25,z:.45,color:0x8ac7d8,kind:'soap',hint:'Оставить мыло на полу'},
 {id:'bucket',name:'Ведро с краской',x:-.35,z:.5,color:0xd75a3f,kind:'bucket',hint:'Подготовить сюрприз с краской'}
];
const itemMeshes={};
function makeItem(item){
 const g=new THREE.Group();
 if(item.kind==='banana'){
  const curve=new THREE.Mesh(new THREE.TorusGeometry(.23,.07,8,22,Math.PI*1.45),mat(item.color));
  curve.rotation.x=Math.PI/2;curve.rotation.z=.2;g.add(curve);
  sphere(-.2,.05,0,.08,.08,.08,mat(0x5c4325),g);sphere(.2,.05,0,.08,.08,.08,mat(0x5c4325),g);
 }else if(item.kind==='soap'){
  const m=new THREE.Mesh(new THREE.BoxGeometry(.48,.2,.32),mat(item.color,.3));m.position.y=.1;g.add(m);
  box(0,.21,0,.32,.025,.02,colors.cream,g,false);
 }else{
  cylinder(0,.28,0,.27,.32,.56,mat(item.color),g);
  cylinder(0,.58,0,.29,.29,.08,colors.wood,g);
  const handle=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,8,18,Math.PI),colors.wood);handle.position.y=.67;handle.rotation.z=Math.PI;g.add(handle);
 }
 g.position.set(item.x,.12,item.z);scene.add(g);itemMeshes[item.id]=g;item.group=g;
}
items.forEach(makeItem);

// Small props to make the rooms feel lived-in.
for(let i=0;i<6;i++){
 const p=sphere(-7.4+i*.45,2.0,-1.0,.12,.12,.12,mat([0xd4aa5c,0x7e9d70,0xc66c50][i%3]));p.castShadow=false;
}
for(let i=0;i<3;i++){
 cylinder(6.6+i*.24,1.45,-1.0,.055,.055,.45,colors.gold);
}

// Prank state and game flow
const traps=[];
let heldItem=null,pranks=0,score=0,started=false,paused=false,failed=false,won=false,hidden=false;
let neighborDir=-1,neighborPause=0,playerFacing=1,alert=0;
const $=s=>document.querySelector(s);
const objective=$('#objective'),status=$('#status'),scoreEl=$('#score'),toast=$('#toast'),startScreen=$('#start-screen'),pauseScreen=$('#pause'),endScreen=$('#end-screen'),startButton=$('#start-button');
function message(t){toast.textContent=t;toast.classList.add('show');clearTimeout(message.timer);message.timer=setTimeout(()=>toast.classList.remove('show'),2300);}
function updateHud(){
 objective.textContent=pranks>=3?'Ускользните через дверь справа':'Устройте 3 пакости соседу ('+pranks+'/3)';
 status.textContent=heldItem?'В руках: '+heldItem.name:(hidden?'Вы прячетесь':'Найдите предметы и подложите соседу');
 scoreEl.textContent=String(score).padStart(4,'0');
}
function near(a,b,r){return Math.hypot(a.x-b.x,a.z-b.z)<r;}
function pickOrPlace(){
 if(won||failed)return;
 if(heldItem){
   const p={x:player.root.position.x,z:player.root.position.z};
   if(Math.abs(p.x-neighbor.root.position.x)<1.15){message('Слишком близко к соседу!');return;}
   const mesh=itemMeshes[heldItem.id];
   mesh.visible=true;mesh.position.set(p.x,.12,p.z);
   traps.push({item:heldItem,mesh,x:p.x,z:p.z,triggered:false});
   message(heldItem.name+' установлено. Теперь отойдите!');
   heldItem=null;updateHud();return;
 }
 const pos=player.root.position;
 const available=items.find(i=>!i.taken&&near(pos,{x:i.x,z:i.z},1.15));
 if(available){
   available.taken=true;itemMeshes[available.id].visible=false;heldItem=available;
   message('Подобрано: '+available.name+'. Выберите место для пакости.');updateHud();return;
 }
 if(near(pos,hideZone,1.25)){
   hidden=!hidden;player.root.visible=!hidden;
   message(hidden?'Вы спрятались в шкафу.':'Вы вышли из укрытия.');
   updateHud();return;
 }
 if(pranks>=3&&pos.x<-8.4){winGame();return;}
 message('Здесь нечего использовать. Ищите предметы в комнатах.');
}
function winGame(){
 won=true;started=false;$('#end-title').textContent='СОСЕД ПОПАЛСЯ!';
 $('#end-copy').textContent='Вы устроили '+pranks+' удачные пакости и набрали '+score+' очков.';
 endScreen.classList.remove('hidden');document.exitPointerLock?.();
}
function caught(){
 if(failed||won)return;
 failed=true;started=false;$('#end-title').textContent='ВАС ЗАМЕТИЛИ!';
 $('#end-copy').textContent='Сосед поймал вас. Попробуйте действовать тише и прятаться в шкафу.';
 $('#retry-button').textContent='ПОПРОБОВАТЬ СНОВА';endScreen.classList.remove('hidden');document.exitPointerLock?.();
}
const keys={};
addEventListener('keydown',e=>{
 keys[e.code]=true;
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();
 if(e.code==='KeyE'&&!e.repeat&&started&&!paused)pickOrPlace();
 if(e.code==='Escape'&&started){paused=!paused;pauseScreen.classList.toggle('hidden',!paused);document.exitPointerLock?.();}
 if(e.code==='KeyQ'&&!e.repeat&&started&&!paused){if(hidden||near(player.root.position,hideZone,1.35)){hidden=!hidden;player.root.visible=!hidden;message(hidden?'Вы спрятались в шкафу.':'Вы вышли из укрытия.');updateHud();}else{message('Чтобы спрятаться, подойдите к шкафу на кухне.');}}
});
addEventListener('keyup',e=>keys[e.code]=false);
startButton.addEventListener('click',()=>{
 started=true;startScreen.classList.add('hidden');$('#hud').classList.remove('hidden');
 renderer.domElement.requestPointerLock?.();message('Начинайте с кухни. Соберите предметы и расставьте пакости.');
});
$('#resume-button').addEventListener('click',()=>{paused=false;pauseScreen.classList.add('hidden');});
$('#retry-button').addEventListener('click',()=>location.reload());
renderer.domElement.addEventListener('click',()=>{if(started&&!paused)renderer.domElement.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==renderer.domElement&&started&&!paused){}});
addEventListener('mousemove',e=>{
 if(document.pointerLockElement===renderer.domElement&&!paused){
   // Pointer lock is optional; the camera remains fixed like the original.
 }
});
addEventListener('resize',()=>{
 const aspect=innerWidth/innerHeight,viewHeight=12;
 camera.left=-viewHeight*aspect/2;camera.right=viewHeight*aspect/2;camera.top=viewHeight/2;camera.bottom=-viewHeight/2;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});

const clock=new THREE.Clock();
function updateCharacter(c,t,moving,dir){
 c.legs[0].rotation.z=Math.sin(t*9)*.48*(moving?1:0);
 c.legs[1].rotation.z=-Math.sin(t*9)*.48*(moving?1:0);
 c.arms[0].rotation.z=-Math.sin(t*9)*.3*(moving?1:0);
 c.arms[1].rotation.z=Math.sin(t*9)*.3*(moving?1:0);
 c.torso.position.y=Math.sin(t*9)*.035*(moving?1:0);
 c.root.scale.x=dir<0?-1:1;
}
function update(dt,t){
 if(!started||paused||won||failed)return;
 const p=player.root.position;
 const speed=keys.ShiftLeft||keys.ShiftRight?4.1:2.8;
 let dx=0,dz=0;
 if(keys.KeyA||keys.ArrowLeft)dx-=1;if(keys.KeyD||keys.ArrowRight)dx+=1;
 if(keys.KeyW||keys.ArrowUp)dz-=1.3;if(keys.KeyS||keys.ArrowDown)dz+=1.3;
 if(dx!==0){playerFacing=Math.sign(dx);p.x+=dx*speed*dt;}
 if(dz!==0)p.z+=dz*speed*.42*dt;
 p.x=THREE.MathUtils.clamp(p.x,-8.9,8.9);p.z=THREE.MathUtils.clamp(p.z,-2.1,2.0);
 if(hidden){p.x=hideZone.x;p.z=hideZone.z;}
 player.root.position.y=0;
 updateCharacter(player,t,dx!==0||dz!==0,playerFacing);
 // Neighbor's routine: patrol, pause, then turn around.
 const n=neighbor.root.position;
 if(neighborPause>0)neighborPause-=dt;
 else{
   n.x+=neighborDir*1.35*dt;
   if(n.x<-7.7||n.x>7.7){neighborDir*=-1;neighborPause=1.1;}
 }
 n.z=-.15;
 updateCharacter(neighbor,t,neighborPause<=0,neighborDir);
 // Traps trigger when neighbor walks close. Each can score once.
 for(const trap of traps){
   if(!trap.triggered&&Math.abs(n.x-trap.x)<.72&&Math.abs(n.z-trap.z)<1.25){
     trap.triggered=true;pranks++;score+=500;
     trap.mesh.scale.setScalar(.1);
     message(pranks===3?'Отлично! Осталось уйти незамеченным.':'Пакость удалась! +500 очков');
     updateHud();
     if(pranks>=3)message('Три пакости выполнены! Доберитесь до выхода слева.');
   }
 }
 // Detection cone: neighbor catches an exposed player in the same room and close range.
 const distance=Math.hypot(p.x-n.x,(p.z-n.z)*.55);
 const sameDepth=Math.abs(p.z-n.z)<1.45;
 const facingPlayer=Math.sign(p.x-n.x)===neighborDir;
 const spotted=!hidden&&sameDepth&&distance<2.15&&facingPlayer;
 alert=THREE.MathUtils.damp(alert,spotted?1:0,4,dt);
 $('#alert').style.opacity=String(alert);
 if(spotted&&alert>.78)caught();
 if(pranks>=3&&p.x>8.35&&Math.abs(p.z)<1.7)winGame();
 if(heldItem){
   const mesh=itemMeshes[heldItem.id];mesh.visible=true;mesh.position.set(p.x,.75,p.z+.25);
   mesh.rotation.y=t*1.2;
 }
 updateHud();
}
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 if(started&&!paused)update(dt,t);
 // gentle idle animation and prop bob
 for(const item of items){if(!item.taken){const g=item.group;g.position.y=.12+Math.sin(t*2+item.x)*.045;g.rotation.y=Math.sin(t+item.x)*.06;}}
 renderer.render(scene,camera);
}
animate();
