import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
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
scene.background = new THREE.Color(0x9aafa4);
scene.fog = new THREE.FogExp2(0x9aafa4, 0.0068);
// Procedural atmospheric sky: muted tropical canopy tones and a luminous horizon.
const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;
const skyCtx=skyCanvas.getContext('2d');
const skyGradient=skyCtx.createLinearGradient(0,0,0,512);
skyGradient.addColorStop(0,'#344e48');skyGradient.addColorStop(.34,'#6e8b7e');skyGradient.addColorStop(.72,'#a7bdb0');skyGradient.addColorStop(1,'#c0c9b8');
skyCtx.fillStyle=skyGradient;skyCtx.fillRect(0,0,1024,512);
// Thin humid tropical cloud banks soften the otherwise flat horizon.
skyCtx.save();skyCtx.filter='blur(22px)';
for(let i=0;i<34;i++){
  const x=(i*173)%1120-40,y=115+(i*67)%245;
  const w=70+(i*29)%190,h=10+(i*11)%28;
  const cloud=skyCtx.createRadialGradient(x,y,2,x,y,w);
  cloud.addColorStop(0,'rgba(225,232,214,.24)');
  cloud.addColorStop(.55,'rgba(211,225,211,.10)');
  cloud.addColorStop(1,'rgba(211,225,211,0)');
  skyCtx.fillStyle=cloud;skyCtx.beginPath();skyCtx.ellipse(x,y,w,h,0,0,Math.PI*2);skyCtx.fill();
}
// A real solar disc and a broad atmospheric halo give the sky a readable light source.
const sunHalo=skyCtx.createRadialGradient(790,112,5,790,112,92);
sunHalo.addColorStop(0,'rgba(255,247,211,.92)');
sunHalo.addColorStop(.16,'rgba(255,224,157,.48)');
sunHalo.addColorStop(.48,'rgba(255,208,139,.16)');
sunHalo.addColorStop(1,'rgba(255,208,139,0)');
skyCtx.fillStyle=sunHalo;skyCtx.fillRect(690,12,200,200);
const sunDisc=skyCtx.createRadialGradient(790,112,2,790,112,22);
sunDisc.addColorStop(0,'#fffdf0');sunDisc.addColorStop(.55,'#fff0c8');sunDisc.addColorStop(1,'rgba(255,220,164,.12)');
skyCtx.fillStyle=sunDisc;skyCtx.beginPath();skyCtx.arc(790,112,22,0,Math.PI*2);skyCtx.fill();
// Broken high cloud wisps catch the sun rather than forming uniform painted bands.
skyCtx.save();skyCtx.filter='blur(9px)';
for(let i=0;i<13;i++){
  const x=80+i*77,y=88+(i*47)%115;
  skyCtx.strokeStyle='rgba(238,239,216,.12)';skyCtx.lineWidth=5+(i%4)*3;
  skyCtx.beginPath();skyCtx.moveTo(x,y);skyCtx.bezierCurveTo(x+32,y-13,x+65,y+11,x+102,y-4);skyCtx.stroke();
}
skyCtx.restore();
skyCtx.restore();
const skyTexture=new THREE.CanvasTexture(skyCanvas);skyTexture.colorSpace=THREE.SRGBColorSpace;
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(180,32,20),new THREE.MeshBasicMaterial({map:skyTexture,side:THREE.BackSide,depthWrite:false,fog:false}));
skyDome.renderOrder=-10;scene.add(skyDome);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 220);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.physicallyCorrectLights = true;
app.prepend(renderer.domElement);

// Real 360-degree rainforest HDRI supplies image-based lighting, reflections
// and the visible distant canopy. The painted sky remains as a safe fallback.
const environmentPmrem=new THREE.PMREMGenerator(renderer);
environmentPmrem.compileEquirectangularShader();
new RGBELoader().setDataType(THREE.HalfFloatType).load(
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/rainforest_trail_2k.hdr',
  (hdr)=>{
    hdr.mapping=THREE.EquirectangularReflectionMapping;
    // Use the HDRI for physically based reflections and ambient illumination only.
    // Keep the in-world procedural sky dome visible: never paint a photo panorama
    // behind the playable level or beyond its authored horizon.
    scene.environment=environmentPmrem.fromEquirectangular(hdr).texture;
    scene.environmentIntensity=.58;
    skyDome.visible=true;
    environmentPmrem.dispose();
  },
  undefined,
  (error)=>{
    console.warn('Rainforest HDRI unavailable; keeping procedural sky:',error);
    environmentPmrem.dispose();
  }
);

scene.add(new THREE.HemisphereLight(0xd9e8df,0x34432d,1.15));
const sun = new THREE.DirectionalLight(0xffe6c1,2.8);
sun.position.set(-25,42,22); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.bias=-0.00018;
sun.shadow.normalBias=0.025;
sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;
scene.add(sun);
// Soft sky fill and a restrained warm rim light reveal the character and stone relief.
const canopyFill=new THREE.DirectionalLight(0xc5d9c8,.72);
canopyFill.position.set(18,16,-34);scene.add(canopyFill);
const warmBounce=new THREE.DirectionalLight(0xe7c994,.42);
warmBounce.position.set(-12,8,14);scene.add(warmBounce);


function proceduralTexture(base, speckle, seed=1, size=512, style='stone') {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'); ctx.fillStyle=base; ctx.fillRect(0,0,size,size);
  let n=seed;
  const rand=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
  // Broad mineral/soil variation keeps large surfaces from looking flat.
  for(let i=0;i<1500;i++){
    const x=rand()*size,y=rand()*size,r=2+rand()*(style==='stone'?28:16);
    ctx.globalAlpha=.025+rand()*.075;ctx.fillStyle=rand()>.5?speckle:base;
    ctx.beginPath();ctx.ellipse(x,y,r,r*(.35+rand()*.8),rand()*Math.PI,0,Math.PI*2);ctx.fill();
  }
  // Fine grain, pores and material-specific surface marks.
  const count=style==='ground'?10000:style==='stone'?7600:style==='bark'?5200:style==='leaf'?1800:6500;
  for(let i=0;i<count;i++){
    const x=rand()*size,y=rand()*size;
    ctx.globalAlpha=.035+rand()*.13;ctx.fillStyle=rand()>.48?speckle:base;
    if(style==='bark'){
      ctx.fillRect(x,y, .5+rand()*1.8, 3+rand()*25);
    }else if(style==='ground'){
      ctx.save();ctx.translate(x,y);ctx.rotate((rand()-.5)*1.1);
      ctx.fillRect(0,0,.6+rand()*1.4,.8+rand()*5);ctx.restore();
    }else{
      const r=.35+rand()*(style==='stone'?2.5:1.8);
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
  }
  if(style==='masonry'){
    // Staggered cut-stone blocks and recessed mortar seams.
    const rows=7,cols=5,cell=size/rows;
    for(let row=0;row<rows;row++){
      const offset=row%2?cell*.48:0;
      for(let col=-1;col<cols+1;col++){
        const x=col*cell+offset,y=row*cell,w=cell*(.88+rand()*.10),h=cell*(.84+rand()*.10);
        ctx.globalAlpha=.16;ctx.fillStyle='#29291f';ctx.fillRect(x+2,y+2,w,h);
        ctx.globalAlpha=.08+rand()*.08;ctx.fillStyle=rand()>.5?'#d2c39b':'#343326';ctx.fillRect(x+4,y+4,w-8,h-8);
        ctx.globalAlpha=.12;ctx.strokeStyle='#d0c19a';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(x+4,y+4);ctx.lineTo(x+w-5,y+4);ctx.stroke();
      }
    }
  }
  if(style==='stone'||style==='masonry'){
    // Hairline weathering cracks and shallow chipped edges.
    for(let i=0;i<90;i++){
      const x=rand()*size,y=rand()*size;
      ctx.globalAlpha=.08+rand()*.12;ctx.strokeStyle=rand()>.5?'#28291f':'#d0c3a0';
      ctx.lineWidth=.45+rand()*.65;ctx.beginPath();ctx.moveTo(x,y);
      let px=x,py=y;
      for(let j=0;j<3+Math.floor(rand()*5);j++){px+=(rand()-.5)*18;py+=(rand()-.5)*16;ctx.lineTo(px,py);}
      ctx.stroke();
    }
    for(let i=0;i<180;i++){
      const x=rand()*size,y=rand()*size;
      ctx.globalAlpha=.08+rand()*.12;ctx.fillStyle='#28291f';
      ctx.fillRect(x,y,1+rand()*5,.6+rand()*1.8);
    }
  }else if(style==='leaf'){
    for(let i=0;i<90;i++){
      const x=rand()*size,y=rand()*size,len=8+rand()*45;
      ctx.globalAlpha=.08;ctx.strokeStyle='#b5c68b';ctx.lineWidth=.7;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.35,y-len*.2,x+len,y+(rand()-.5)*5);ctx.stroke();
    }
  }else if(style==='bark'){
    for(let i=0;i<160;i++){
      const x=rand()*size;ctx.globalAlpha=.12;ctx.strokeStyle=rand()>.5?'#24180f':'#c29a61';
      ctx.lineWidth=.5+rand()*1.4;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+(rand()-.5)*8,size);ctx.stroke();
    }
  }
  ctx.globalAlpha=1;
  const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;tex.needsUpdate=true;return tex;
}
const groundTex=proceduralTexture('#46543a','#b6a77b',4,512,'ground');
groundTex.repeat.set(18,18);
const stoneTex=proceduralTexture('#706b58','#d5c49b',8,512,'stone');
stoneTex.repeat.set(2.4,2.4);
const barkTex=proceduralTexture('#392719','#b18a54',12,512,'bark');
barkTex.repeat.set(1,3);
const mossTex=proceduralTexture('#344b2c','#82945a',19,512,'moss');
const masonryTex=proceduralTexture('#625d4c','#b7a77f',31,512,'masonry');
masonryTex.repeat.set(2.2,1.25);
mossTex.repeat.set(2,2);
// Hand-authored leaf atlas: translucent green tissue, a raised midrib and fine branching veins.
function makeLeafAtlas(){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
  const ctx=canvas.getContext('2d');
  const grad=ctx.createLinearGradient(0,0,256,512);
  grad.addColorStop(0,'#183b25');grad.addColorStop(.48,'#56834a');grad.addColorStop(1,'#9aac61');
  ctx.fillStyle=grad;ctx.fillRect(0,0,256,512);
  ctx.save();ctx.translate(128,256);
  ctx.beginPath();ctx.moveTo(0,-244);
  ctx.bezierCurveTo(112,-150,122,88,0,244);
  ctx.bezierCurveTo(-122,88,-112,-150,0,-244);ctx.closePath();
  ctx.clip();
  const tissue=ctx.createLinearGradient(-120,0,120,0);
  tissue.addColorStop(0,'#244c2c');tissue.addColorStop(.5,'#80a75a');tissue.addColorStop(1,'#315e32');
  ctx.fillStyle=tissue;ctx.fillRect(-128,-250,256,500);
  ctx.strokeStyle='rgba(198,211,132,.68)';ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(0,-240);ctx.quadraticCurveTo(10,0,0,240);ctx.stroke();
  for(let i=0;i<19;i++){
    const y=-205+i*21, side=i%2?1:-1;
    const span=(1-Math.abs(y)/250)*94;
    ctx.strokeStyle='rgba(193,211,139,'+(.18+Math.random()*.28)+')';ctx.lineWidth=1+Math.random()*1.2;
    ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(side*span*.42,y+8,side*span,y+24);ctx.stroke();
  }
  ctx.restore();
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.anisotropy=12;return tex;
}
const leafTex=makeLeafAtlas();
const waterTex=proceduralTexture('#245c61','#a6d7ca',39,512,'water');
waterTex.repeat.set(3,3);
const mat=(color,roughness=1,map=null,bumpScale=.075)=>{
  const options={color,roughness,map};
  if(map){const bump=map.clone();bump.colorSpace=THREE.NoColorSpace;bump.needsUpdate=true;options.bumpMap=bump;options.bumpScale=bumpScale;}
  return new THREE.MeshStandardMaterial(options);
};
const groundMat=mat(0x85866a,1,groundTex,.22), stoneMat=mat(0xa99e82,.98,stoneTex,.19),
darkStone=mat(0x626451,1,stoneTex,.20), mossMat=mat(0x526b3d,.99,mossTex,.14), leafMat=mat(0x183d2b,.97,leafTex,.055),
leafLight=mat(0x376344,.96,leafTex,.055), woodMat=mat(0x765333,.98,barkTex,.21);
const templeMat=mat(0xa99d7e,.98,masonryTex,.18);
// Natural boulders use granular mineral stone, never the scanned block-masonry map.
const naturalRockMat=mat(0x8d8878,.99,stoneTex,.26);
const darkRockMat=mat(0x55594c,1,stoneTex,.23);

const boxGeo=new THREE.BoxGeometry(1,1,1);
boxGeo.setAttribute('uv2',boxGeo.attributes.uv);
function box(x,y,z,sx,sy,sz,material,shadow=true){const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;}
function cylinder(x,y,z,r1,r2,h,material,segments=16){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;scene.add(m);return m;}
function sphere(x,y,z,sx,sy,sz,material){const geometry=new THREE.SphereGeometry(1,20,14);geometry.setAttribute('uv2',geometry.attributes.uv);const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=false;scene.add(m);return m;}

// Uneven jungle floor
const floorGeo=new THREE.PlaneGeometry(100,100,80,80);
floorGeo.rotateX(-Math.PI/2);
floorGeo.setAttribute('uv2',floorGeo.attributes.uv);
const pos=floorGeo.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,Math.sin(x*.22)*.07+Math.cos(z*.19)*.06);}
floorGeo.computeVertexNormals();
const floor=new THREE.Mesh(floorGeo,groundMat);floor.position.y=-.04;floor.receiveShadow=true;scene.add(floor);
for(let i=0;i<100;i++){
  const x=(Math.random()-.5)*88,z=(Math.random()-.5)*88;
  if(Math.abs(x)<10&&z<18&&z>-18)continue;
  const r=.4+Math.random()*1.4;
  sphere(x,-.15,z,r,.15+Math.random()*.25,r,Math.random()>.5?mossMat:groundMat);
}


// Real rainforest ground-cover models are loaded below; primitive cone ferns removed.
const fernMat=mat(0x315b38,.95), fernTipMat=mat(0x527747,.9);


// Broad tropical ground leaves with a raised midrib and tapered tips.
function makeTropicalLeafGeometry(){
  const vertices=[],indices=[];
  const segments=8;
  for(let i=0;i<=segments;i++){
    const t=i/segments;
    const width=Math.sin(Math.PI*t)*.105*(1-.28*t);
    const y=t*.92;
    const bend=Math.sin(t*Math.PI*.72)*.16;
    vertices.push(-width,bend,y,0,bend+.035*Math.sin(t*Math.PI),y+.012,width,bend,y);
    if(i<segments){
      const k=i*3;indices.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
const tropicalLeafGeo=makeTropicalLeafGeometry();
const tropicalPlantGroups=[];
const tropicalLeafMats=[
  new THREE.MeshStandardMaterial({color:0x315d37,roughness:.9,side:THREE.DoubleSide}),
  new THREE.MeshStandardMaterial({color:0x557b43,roughness:.88,side:THREE.DoubleSide}),
  new THREE.MeshStandardMaterial({color:0x71894b,roughness:.92,side:THREE.DoubleSide})
];
// Hand-built placeholder leaf tufts replaced by textured GLB undergrowth assets.

// Dense, varied tropical grass. Instanced blades keep the added detail inexpensive.
const grassWindTime={value:0};
const grassMat=new THREE.MeshStandardMaterial({
  color:0xffffff,roughness:.94,side:THREE.DoubleSide
});
// Vertex-level wind keeps the dense grass moving without adding per-blade draw calls.
grassMat.onBeforeCompile=(shader)=>{
  shader.uniforms.uGrassWindTime=grassWindTime;
  shader.vertexShader=shader.vertexShader.replace(
    '#include <common>',
    '#include <common>\nuniform float uGrassWindTime;'
  );
  shader.vertexShader=shader.vertexShader.replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
#ifdef USE_INSTANCING
float grassWindPhase=uGrassWindTime+instanceMatrix[3][0]*0.42+instanceMatrix[3][2]*0.37;
transformed.x+=sin(grassWindPhase)*transformed.y*0.075;
transformed.z+=cos(grassWindPhase*0.83)*transformed.y*0.035;
#endif`
  );
};
grassMat.customProgramCacheKey=()=>'tomb-explorer-grass-wind-v1';
// Each instance is a small crossed tuft, not a single flat blade.
const grassVerts=[],grassIndices=[];
for(let blade=0;blade<5;blade++){
  const angle=blade*Math.PI*.4;
  const sideX=Math.cos(angle)*.052,sideZ=Math.sin(angle)*.052;
  const bendX=Math.sin(angle)*.065,bendZ=Math.cos(angle)*.065;
  const base=blade*5;
  grassVerts.push(
    -sideX,0,-sideZ, sideX,0,sideZ,
    -sideX*.68+bendX*.45,.43,-sideZ*.68+bendZ*.45,
    sideX*.68+bendX*.45,.43,sideZ*.68+bendZ*.45,
    bendX,1,bendZ
  );
  grassIndices.push(base,base+1,base+2,base+1,base+3,base+2,
    base+2,base+3,base+4,base+2,base+4,base,base+3,base+1,base+4);
}
const grassGeo=new THREE.BufferGeometry();
grassGeo.setAttribute('position',new THREE.Float32BufferAttribute(grassVerts,3));
grassGeo.setIndex(grassIndices);
grassGeo.computeVertexNormals();
const grassCount=22000;
const grassInstances=new THREE.InstancedMesh(grassGeo,grassMat,grassCount);
grassInstances.frustumCulled=false;
const grassDummy=new THREE.Object3D();
const grassColors=Array.from({length:36},()=>new THREE.Color().setHSL(.19+Math.random()*.075,.24+Math.random()*.34,.22+Math.random()*.24));
let grassPlaced=0,grassAttempts=0;
while(grassPlaced<grassCount&&grassAttempts<grassCount*5){
  grassAttempts++;
  const x=(Math.random()-.5)*88,z=(Math.random()-.5)*88;
  // Keep the temple approach, interior, pool and ravine readable and walkable.
  if(Math.abs(x)<5.8&&z<-13&&z>-44)continue;
  if((x-27)**2+(z+21)**2<100)continue;
  if(Math.abs(x+24)<4.8&&z>-25&&z<9)continue;
  const height=.28+Math.random()*.68;
  grassDummy.position.set(x,.015+Math.sin(x*.22)*.018+Math.cos(z*.19)*.018,z);
  grassDummy.rotation.set((Math.random()-.5)*.12,Math.random()*Math.PI*2,(Math.random()-.5)*.12);
  grassDummy.scale.set(.72+Math.random()*.8,height,.72+Math.random()*.8);
  grassDummy.updateMatrix();
  grassInstances.setMatrixAt(grassPlaced,grassDummy.matrix);
  grassInstances.setColorAt(grassPlaced,grassColors[Math.floor(Math.random()*grassColors.length)]);
  grassPlaced++;
}
grassInstances.count=grassPlaced;
grassInstances.instanceMatrix.needsUpdate=true;
if(grassInstances.instanceColor)grassInstances.instanceColor.needsUpdate=true;
scene.add(grassInstances);

// Forest-floor litter: fallen leaves, seed pods and small stones break up the
// repeated green carpet. Instancing keeps the added surface detail inexpensive.
const litterLeafGeo=new THREE.BufferGeometry();
litterLeafGeo.setAttribute('position',new THREE.Float32BufferAttribute([
  0,0,0, -.42,0,.12, -.28,.018,.38, 0,.025,.58,
  .28,.018,.38, .42,0,.12, 0,.012,.20
],3));
litterLeafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6]);
litterLeafGeo.computeVertexNormals();
const litterLeafMat=new THREE.MeshStandardMaterial({
  color:0xffffff,roughness:1,side:THREE.DoubleSide
});
const litterLeaves=new THREE.InstancedMesh(litterLeafGeo,litterLeafMat,950);
litterLeaves.frustumCulled=false;
const litterDummy=new THREE.Object3D();
const litterColors=[0x65533a,0x796343,0x4c5934,0x8a7448,0x384d30,0x9a8350];
let litterCount=0;
for(let i=0;i<950;i++){
  const x=(Math.random()-.5)*88,z=(Math.random()-.5)*88;
  if(Math.abs(x)<6.5&&z<-13&&z>-44)continue;
  if((x-27)**2+(z+21)**2<90)continue;
  if(Math.abs(x+24)<5.5&&z>-25&&z<9)continue;
  const y=.012+Math.sin(x*.22)*.018+Math.cos(z*.19)*.018;
  litterDummy.position.set(x,y,z);
  litterDummy.rotation.set((Math.random()-.5)*.12,Math.random()*Math.PI*2,0);
  const scale=.12+Math.random()*.28;
  litterDummy.scale.set(scale,.7+Math.random()*.7,scale*.55);
  litterDummy.updateMatrix();
  litterLeaves.setMatrixAt(litterCount,litterDummy.matrix);
  litterLeaves.setColorAt(litterCount,new THREE.Color(litterColors[Math.floor(Math.random()*litterColors.length)]));
  litterCount++;
}
litterLeaves.count=litterCount;
litterLeaves.instanceMatrix.needsUpdate=true;
if(litterLeaves.instanceColor)litterLeaves.instanceColor.needsUpdate=true;
scene.add(litterLeaves);

// Low-poly pebble scatter adds scale and visual transition around paths and roots.
const pebbleGeo=new THREE.IcosahedronGeometry(1,0);
const pebbleMat=new THREE.MeshStandardMaterial({color:0x8b8068,roughness:1,flatShading:true});
const pebbles=new THREE.InstancedMesh(pebbleGeo,pebbleMat,520);
pebbles.frustumCulled=false;
let pebbleCount=0;
for(let i=0;i<520;i++){
  const x=(Math.random()-.5)*88,z=(Math.random()-.5)*88;
  if(Math.abs(x)<6&&z<-13&&z>-44)continue;
  if((x-27)**2+(z+21)**2<100)continue;
  const r=.035+Math.random()*.13;
  litterDummy.position.set(x,.018,z);
  litterDummy.rotation.set(Math.random()*.2,Math.random()*Math.PI,Math.random()*.2);
  litterDummy.scale.set(r*(1+Math.random()),r*.45,r*(.7+Math.random()*.7));
  litterDummy.updateMatrix();
  pebbles.setMatrixAt(pebbleCount++,litterDummy.matrix);
}
pebbles.count=pebbleCount;
pebbles.instanceMatrix.needsUpdate=true;
scene.add(pebbles);

// Natural broken silhouettes instead of perfectly smooth primitive boulders.
function makeRockGeometry(seed){
  const geometry=new THREE.IcosahedronGeometry(1,2);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const wave=Math.sin(x*8.7+seed)*Math.cos(y*6.1-seed*.7)*Math.sin(z*7.4+seed*1.3);
    const broad=Math.sin(x*3.2+seed)*Math.cos(z*4.1-seed)*.12;
    const ridge=Math.sin((x+z)*13+seed)*Math.cos(y*11-seed)*.035;
    const factor=1+wave*.13+broad+ridge;
    const flatten=1-Math.max(0,y)*.10;
    p.setXYZ(i,x*factor,y*factor*flatten,z*factor);
  }
  // Flat per-face normals preserve the broken, chipped silhouette of real stone.
  const faceted=geometry.toNonIndexed();
  if(faceted.attributes.uv)faceted.setAttribute('uv2',faceted.attributes.uv);
  faceted.computeVertexNormals();
  return faceted;
}
const rockGeometries=[makeRockGeometry(2),makeRockGeometry(7),makeRockGeometry(13)];
function rock(x,y,z,sx,sy,sz,material=naturalRockMat){
  const geometry=rockGeometries[Math.floor(Math.random()*rockGeometries.length)];
  // Keep caller-selected value variation, but strip architectural brick maps from every boulder.
  const rockMaterial=material===darkStone||material===darkRockMat?darkRockMat:naturalRockMat;
  const mesh=new THREE.Mesh(geometry,rockMaterial);
  mesh.position.set(x,y+sy*.48,z);
  mesh.scale.set(sx,sy,sz);
  mesh.rotation.set((Math.random()-.5)*.22,Math.random()*Math.PI*2,(Math.random()-.5)*.2);
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
  return mesh;
}

// Ancient temple facade and fully walkable entrance.
const templeZ=-27;
const facadeTrimMat=mat(0x91866b,.94,masonryTex,.14);
const portalStone=mat(0x77745f,.96,masonryTex,.16);
const reliefMat=mat(0x454638,.98,masonryTex,.10);
const bronzeMat=mat(0x80653a,.48);
const wornStoneMat=mat(0x8c8062,.98,masonryTex,.18);
applyRelief(templeMat,41,'masonry',.13);
applyRelief(facadeTrimMat,42,'masonry',.11);
applyRelief(portalStone,43,'stone',.12);
applyRelief(wornStoneMat,44,'stone',.15);
applyRelief(stoneMat,45,'stone',.17);
applyRelief(darkStone,46,'stone',.13);
applyRelief(naturalRockMat,48,'stone',.24);
applyRelief(darkRockMat,49,'stone',.22);
applyRelief(woodMat,47,'bark',.12);
const entranceWidth=5.4;
const entranceFloor=.72;
const entranceTop=4.62;
const sideWidth=(24-entranceWidth)/2;


// High-frequency surface relief: independent grayscale maps avoid the painted-on look.
function surfaceRelief(seed,kind='stone'){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#888';ctx.fillRect(0,0,512,512);
  let n=seed>>>0;const rnd=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
  for(let i=0;i<11500;i++){
    const x=rnd()*512,y=rnd()*512;
    const r=kind==='bark'?1+rnd()*2.5:.5+rnd()*3.8;
    const v=Math.floor(90+rnd()*90);
    ctx.globalAlpha=.12+rnd()*.25;ctx.fillStyle='rgb('+v+','+v+','+v+')';
    if(kind==='bark')ctx.fillRect(x,y,.5+rnd()*1.4,3+rnd()*22);
    else{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  }
  if(kind==='stone'||kind==='masonry'){
    for(let i=0;i<240;i++){
      const x=rnd()*512,y=rnd()*512;
      ctx.globalAlpha=.12+rnd()*.2;ctx.strokeStyle=rnd()>.5?'#555':'#bbb';
      ctx.lineWidth=.5+rnd()*1.4;ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+(rnd()-.5)*24,y+(rnd()-.5)*18);ctx.stroke();
    }
  }
  ctx.globalAlpha=1;
  const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.NoColorSpace;tex.anisotropy=8;return tex;
}
function applyRelief(material,seed,kind,scale=.10){
  const detail=surfaceRelief(seed,kind);
  if(material.map){detail.repeat.copy(material.map.repeat);detail.offset.copy(material.map.offset);}
  material.bumpMap=detail;material.bumpScale=scale;
  material.roughnessMap=detail;
  material.needsUpdate=true;
}
// Extend physical detail to the terrain, moss and foliage, not only the temple masonry.
applyRelief(groundMat,51,'ground',.035);
applyRelief(mossMat,52,'ground',.055);
applyRelief(leafMat,53,'leaf',.018);
applyRelief(leafLight,54,'leaf',.018);
applyRelief(fernMat,55,'leaf',.025);
applyRelief(fernTipMat,56,'leaf',.025);

// 2K photogrammetry PBR sets from Poly Haven (CC0): real forest-floor and
// moss-covered masonry scans. These replace the synthetic canvas noise on
// the two largest surfaces in the level.
const pbrTextureLoader=new THREE.TextureLoader();
function loadPolyHavenPBR(slug,material,repeatX,repeatY,normalStrength){
  const root='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/'+slug+'/'+slug+'_';
  const configure=(texture,colorSpace)=>{
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(repeatX,repeatY);
    texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),12);
    texture.colorSpace=colorSpace;
    texture.needsUpdate=true;
    return texture;
  };
  pbrTextureLoader.load(root+'diff_2k.jpg',texture=>{
    material.map=configure(texture,THREE.SRGBColorSpace);
    material.color.set(0xffffff);
    material.needsUpdate=true;
  },undefined,error=>console.warn('Poly Haven diffuse map unavailable:',slug,error));
  pbrTextureLoader.load(root+'nor_gl_2k.jpg',texture=>{
    material.normalMap=configure(texture,THREE.NoColorSpace);
    material.bumpMap=null;
    material.normalScale.set(normalStrength,normalStrength);
    material.needsUpdate=true;
  },undefined,error=>console.warn('Poly Haven normal map unavailable:',slug,error));
  pbrTextureLoader.load(root+'rough_2k.jpg',texture=>{
    material.roughnessMap=configure(texture,THREE.NoColorSpace);
    material.roughness=1;
    material.needsUpdate=true;
  },undefined,error=>console.warn('Poly Haven roughness map unavailable:',slug,error));
  pbrTextureLoader.load(root+'ao_2k.jpg',texture=>{
    material.aoMap=configure(texture,THREE.NoColorSpace);
    material.aoMapIntensity=1.15;
    material.needsUpdate=true;
  },undefined,error=>console.warn('Poly Haven AO map unavailable:',slug,error));
}
loadPolyHavenPBR('forrest_ground_01',groundMat,38,38,.72);
// Scanned mossy masonry belongs only on the temple; natural boulders retain mineral grain.
loadPolyHavenPBR('mossy_stone_wall',templeMat,7.5,2.8,.82);
// Scanned bark replaces the hand-painted fallback bark wherever procedural
// trunks and roots are used.
loadPolyHavenPBR('bark_brown_02',woodMat,1.15,3.8,.9);

// Broken patches of scanned moss, leaves and damp organic debris interrupt
// the repeating base soil. Their irregular outlines overlap naturally.
const forestLitterMat=new THREE.MeshStandardMaterial({
  color:0xffffff,roughness:1,metalness:0,side:THREE.DoubleSide
});
loadPolyHavenPBR('forest_leaves_02',forestLitterMat,2.2,2.2,.95);
const litterPatchGeo=new THREE.CircleGeometry(1,18);
const patchPositions=litterPatchGeo.attributes.position;
for(let i=0;i<patchPositions.count;i++){
  const x=patchPositions.getX(i),y=patchPositions.getY(i);
  const angle=Math.atan2(y,x);
  const wobble=1+.12*Math.sin(angle*3+1.7)+.075*Math.cos(angle*5-.8);
  patchPositions.setXY(i,x*wobble,y*wobble);
}
litterPatchGeo.computeVertexNormals();
litterPatchGeo.setAttribute('uv2',litterPatchGeo.attributes.uv);
for(let i=0;i<110;i++){
  let x=0,z=0,tries=0;
  do{
    x=(Math.random()-.5)*82;z=(Math.random()-.5)*82;tries++;
  }while(tries<35&&((Math.abs(x)<7&&z<-13&&z>-44)||
    ((x-27)**2+(z+21)**2<105)||(Math.abs(x+24)<6&&z>-25&&z<9)));
  const radius=1.7+Math.random()*2.5;
  const patch=new THREE.Mesh(litterPatchGeo,forestLitterMat);
  patch.rotation.x=-Math.PI/2;
  patch.rotation.z=Math.random()*Math.PI*2;
  patch.position.set(x,-.04+Math.sin(x*.22)*.07+Math.cos(z*.19)*.06+.008,z);
  patch.scale.set(radius*(.8+Math.random()*.45),radius*(.75+Math.random()*.4),1);
  patch.receiveShadow=true;
  patch.castShadow=false;
  scene.add(patch);
}

// Dense, irregular moss islands spread across damp soil and around stonework.
// Instance tinting varies age and moisture while the shared PBR map preserves detail.
const mossGroundGeo=new THREE.CircleGeometry(1,16);
mossGroundGeo.rotateX(-Math.PI/2);
const mossGround=new THREE.InstancedMesh(mossGroundGeo,mossMat,190);
mossGround.frustumCulled=false;
const mossDummy=new THREE.Object3D();
let mossGroundCount=0;
for(let i=0;i<190;i++){
  const x=(Math.random()-.5)*86,z=(Math.random()-.5)*86;
  if(Math.abs(x)<6.8&&z<-13&&z>-44)continue;
  if((x-27)**2+(z+21)**2<100)continue;
  if(Math.abs(x+24)<5.5&&z>-25&&z<9)continue;
  const radius=.35+Math.random()*1.25;
  mossDummy.position.set(x,-.025+Math.sin(x*.22)*.07+Math.cos(z*.19)*.06,z);
  mossDummy.rotation.y=Math.random()*Math.PI*2;
  mossDummy.scale.set(radius*(.7+Math.random()*.8),1,radius*(.65+Math.random()*.7));
  mossDummy.updateMatrix();
  mossGround.setMatrixAt(mossGroundCount,mossDummy.matrix);
  mossGround.setColorAt(mossGroundCount,new THREE.Color().setHSL(.20+Math.random()*.08,.25+Math.random()*.35,.18+Math.random()*.18));
  mossGroundCount++;
}
mossGround.count=mossGroundCount;
mossGround.instanceMatrix.needsUpdate=true;
if(mossGround.instanceColor)mossGround.instanceColor.needsUpdate=true;
scene.add(mossGround);


// Main facade: two side wings and a header leave a full-height doorway.
box(-7.35,3.5,templeZ,sideWidth,7,2.2,templeMat);
box(7.35,3.5,templeZ,sideWidth,7,2.2,templeMat);
box(0,(entranceTop+7)/2,templeZ,entranceWidth,7-entranceTop,2.2,templeMat);
box(0,7.1,templeZ,27,1.05,3,darkStone);
box(0,6.52,templeZ+1.16,23.2,.18,.16,facadeTrimMat);

// Recessed mortar joints break up the broad facade into believable hand-set blocks.
for(const side of [-1,1]){
  const frontZ=templeZ-1.115;
  for(const y of [1.42,2.88,4.34,5.78]){
    box(side*7.35,y,frontZ,9.0,.026,.025,reliefMat,false);
  }
  for(const xOffset of [-3.9,-1.95,0,1.95,3.9]){
    const x=side*7.35+xOffset;
    if(Math.abs(x)<3.25)continue;
    box(x,3.5,frontZ,.026,6.55,.025,reliefMat,false);
  }
  // Subtle worn edges catch grazing light along the lower stone courses.
  for(const y of [.76,1.52,2.28]){
    box(side*7.35,y,frontZ+.012,8.9,.012,.018,wornStoneMat,false);
  }
}

// Monumental portal jambs and lintel.
for(const x of [-2.86,2.86]){
  box(x,2.78,templeZ+1.28,.52,4.12,.86,portalStone);
  box(x,4.82,templeZ+1.30,.82,.30,1.02,facadeTrimMat);
  box(x,.88,templeZ+1.30,.78,.30,1.02,facadeTrimMat);
  box(x,2.85,templeZ+1.735,.16,2.55,.035,reliefMat,false);
}
box(0,4.76,templeZ+1.28,6.65,.52,.92,portalStone);
box(0,5.08,templeZ+1.28,6.25,.12,.98,facadeTrimMat);
box(0,5.42,templeZ+1.17,5.35,.12,.18,reliefMat,false);

// Broad stone pilasters and recessed relief panels on the wings.
for(const x of [-10,-7.4,7.4,10]){
  box(x,3.35,templeZ+1.18,.72,6.45,.62,portalStone);
  box(x,6.62,templeZ+1.18,1.08,.34,.86,facadeTrimMat);
  box(x,.18,templeZ+1.18,1.08,.36,.86,facadeTrimMat);
}
for(const x of [-8.7,8.7]){
  box(x,4.55,templeZ+1.20,1.30,1.62,.10,facadeTrimMat,false);
  box(x,4.55,templeZ+1.27,.94,1.24,.035,reliefMat,false);
  box(x,4.55,templeZ+1.30,.62,.90,.035,templeMat,false);
  box(x,5.02,templeZ+1.33,.18,.34,.035,reliefMat,false);
  box(x,4.08,templeZ+1.33,.18,.34,.035,reliefMat,false);
}

// Weathered masonry courses and hand-cut corner blocks.
for(const y of [1.18,3.05,5.35]){
  for(const side of [-1,1]){
    box(side*7.35,y,templeZ+1.13,10.7,.075,.075,wornStoneMat,false);
  }
}
for(const side of [-1,1]){
  for(let row=0;row<4;row++){
    for(let col=0;col<2;col++){
      const x=side*(10.65+col*.72);
      const y=.72+row*1.42;
      box(x,y,templeZ+1.22,.62,1.22,.18,(row+col)%2?wornStoneMat:portalStone);
    }
  }
}
// Ancient solar seal above the lintel, with radial rays and a worn bronze core.
const seal=cylinder(0,5.92,templeZ+1.34,.62,.62,.09,bronzeMat,32);
seal.rotation.x=Math.PI/2;
const sealCore=cylinder(0,5.92,templeZ+1.405,.30,.30,.035,reliefMat,24);
sealCore.rotation.x=Math.PI/2;
const sealRing=cylinder(0,5.92,templeZ+1.39,.48,.48,.035,wornStoneMat,32);
sealRing.rotation.x=Math.PI/2;
for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  const ray=box(Math.sin(a)*.84,5.92+Math.cos(a)*.84,templeZ+1.36,.09,.34,.055,bronzeMat,false);
  ray.rotation.z=-a;
}
// Fine climbing vines soften the hard edges of the ancient masonry.
const vineMat=new THREE.MeshStandardMaterial({color:0x314b2b,roughness:.96});
const vineLeafMat=new THREE.MeshStandardMaterial({color:0x42653a,roughness:.9,side:THREE.DoubleSide});
for(const x of [-11.1,-9.7,-6.25,-4.85,4.85,6.25,9.7,11.1]){
  const length=1.45+Math.random()*2.6;
  const points=[];
  for(let p=0;p<=6;p++){
    const t=p/6;
    points.push(new THREE.Vector3(
      x+Math.sin(t*5+x)*.10,
      6.05-length*t,
      templeZ-1.19-Math.sin(t*Math.PI)*.035
    ));
  }
  const curve=new THREE.CatmullRomCurve3(points);
  const vine=new THREE.Mesh(new THREE.TubeGeometry(curve,18,.018,5,false),vineMat);
  vine.castShadow=true;scene.add(vine);
  for(let p=1;p<=5;p++){
    const t=p/6;
    const point=curve.getPoint(t);
    for(const side of [-1,1]){
      const leaf=new THREE.Mesh(new THREE.SphereGeometry(.075,7,5),vineLeafMat);
      leaf.scale.set(.55,1.65,.22);
      leaf.position.set(point.x+side*.09,point.y,point.z-.012);
      leaf.rotation.z=side*.55;scene.add(leaf);
    }
  }
}

// Shallow carved glyphs flank the doorway.
for(const side of [-1,1]){
  for(let i=0;i<5;i++){
    const y=1.55+i*.62;
    const glyph=box(side*3.72,y,templeZ+1.145,.20,.075,.045,bronzeMat,false);
    glyph.rotation.z=side*.22;
  }
}
// Low retaining cheeks frame the staircase without narrowing the walking lane.
for(const side of [-1,1]){
  box(side*5.05,.30,-21.0,.42,.60,11.6,portalStone);
  box(side*5.05,.63,-21.0,.58,.12,11.8,wornStoneMat);
  for(let i=0;i<5;i++)box(side*5.05,.72,-16.6-i*1.75,.48,.055,.72,facadeTrimMat,false);
}

// Dark passage, stone floor, side walls and a small inner chamber.
box(0,entranceFloor-.09,templeZ-7.5,5.35,.18,15.2,darkStone);
for(const x of [-2.78,2.78]){
  box(x,2.78,templeZ-7.5,.34,4.15,15.2,darkStone);
  for(let z=templeZ-2.5;z>=templeZ-12;z-=3.2){
    box(x>0?x-.19:x+.19,2.9,z,.035,2.6,.04,facadeTrimMat,false);
  }
}
box(0,4.88,templeZ-7.5,5.9,.28,15.2,darkStone);
box(0,2.78,templeZ-15.1,5.9,4.15,.45,templeMat);

// Warm wall lamps reveal the corridor depth.
const torchGlowMat=new THREE.MeshStandardMaterial({color:0xffb45b,emissive:0xff7a22,emissiveIntensity:2.2,roughness:.4});
for(const z of [templeZ-3.2,templeZ-9.2]){
  for(const x of [-2.42,2.42]){
    box(x,2.25,z,.16,.72,.18,woodMat,false);
    sphere(x,2.78,z,.16,.22,.16,torchGlowMat);
    const glow=new THREE.PointLight(0xffa04a,2.2,7,2);
    glow.position.set(x,2.85,z);scene.add(glow);
  }
}
// Carved altar at the end of the inner chamber.
box(0,1.02,templeZ-14.25,2.5,.55,.95,portalStone);
box(0,1.38,templeZ-14.25,1.75,.18,.68,facadeTrimMat);
sphere(0,2.02,templeZ-14.25,.42,.62,.42,torchGlowMat);

// Staircase: eight shallow, evenly rising solid treads to the raised threshold.
for(let i=0;i<8;i++){
  const top=(i+1)*.09;
  const z=-16.2-i*1.30;
  box(0,top/2,z,9.4,top,1.36,templeMat);
  box(0,top+.035,z+.64,9.45,.07,.12,facadeTrimMat);
}
box(0,entranceFloor-.12,-26.48,8.2,.24,1.75,portalStone);
box(0,entranceFloor-.025,-26.48,7.5,.05,1.62,facadeTrimMat);

// Moss and chipped stone accents at the foot of the facade.
for(let i=0;i<22;i++){
  const x=-11+Math.random()*22;
  const patch=sphere(x,.12+Math.random()*.08,templeZ+1.2,.28+Math.random()*.55,.025,.07,mossMat);
  patch.rotation.y=Math.random()*Math.PI;
}

// Smooth walkable height follows the shallow stair ramp and raised temple floor.
function templeGroundHeight(x,z){
  if(Math.abs(x)>4.9)return 0;
  if(z>-15.5)return 0;
  if(z>=-26.5)return THREE.MathUtils.clamp((-15.5-z)/11,0,1)*entranceFloor;
  if(z>=-42.5)return entranceFloor;
  return 0;
}
// Columns and broken ruins
for(const [x,z,h] of [[-15,-12,7],[15,-12,8],[-17,7,5],[17,6,6],[-11,-34,5],[11,-34,6]]){
  cylinder(x,h/2-0.2,z,.85,1.05,h,stoneMat,8);
  cylinder(x,h-.1,z,1.2,1.2,.55,darkStone,8);
  cylinder(x,.25,z,1.25,1.25,.5,darkStone,8);
}
for(let i=0;i<20;i++){
  const x=(Math.random()-.5)*36,z=-8-Math.random()*28;
  if(Math.abs(x)<6)continue;
  rock(x,0,z,1.0+Math.random()*1.8,.65+Math.random()*1.1,1.0+Math.random()*1.8,stoneMat);
}

// Irregular leaf masses catch light more naturally than smooth ellipsoids.
const canopyGeometry=new THREE.IcosahedronGeometry(1,2);
{
  const p=canopyGeometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const n=Math.sin(x*9.1+y*5.7)*Math.cos(z*8.3-x*3.4);
    const f=1+n*.055;
    p.setXYZ(i,x*f,y*f,z*f);
  }
  canopyGeometry.computeVertexNormals();
}

// Jungle trees: layered crowns, exposed roots, branching limbs and instanced leaf detail.
const foliageCanopies=[];
// Canopy detail uses actual lance-shaped leaves instead of tiny ellipsoids.
const foliageLeafGeometry=tropicalLeafGeo;
const foliageLeafMaterial=new THREE.MeshStandardMaterial({
  color:0xffffff,map:leafTex,roughness:.91,side:THREE.DoubleSide,
  alphaTest:.08
});

const foliageLeafCapacity=14000;
const foliageLeafInstances=new THREE.InstancedMesh(foliageLeafGeometry,foliageLeafMaterial,foliageLeafCapacity);
foliageLeafInstances.castShadow=false;foliageLeafInstances.receiveShadow=true;
const foliageLeafDummy=new THREE.Object3D();
let foliageLeafCount=0;
const foliageLeafColors=Array.from({length:48},()=>new THREE.Color().setHSL(.20+Math.random()*.12,.30+Math.random()*.38,.16+Math.random()*.28));
function addCanopyLeaves(crown,s){
  for(let j=0;j<15&&foliageLeafCount<foliageLeafCapacity;j++){
    const a=Math.random()*Math.PI*2;
    foliageLeafDummy.position.set(
      crown.position.x+Math.cos(a)*(.48+Math.random()*.72)*s,
      crown.position.y+(.05+Math.random()*.48)*s,
      crown.position.z+Math.sin(a)*(.48+Math.random()*.72)*s
    );
    foliageLeafDummy.rotation.set((Math.random()-.5)*.9,a,(Math.random()-.5)*.8);
    foliageLeafDummy.scale.set((.075+Math.random()*.085)*s,(.22+Math.random()*.34)*s,(.022+Math.random()*.026)*s);
    foliageLeafDummy.updateMatrix();
    foliageLeafInstances.setMatrixAt(foliageLeafCount,foliageLeafDummy.matrix);
    foliageLeafInstances.setColorAt(foliageLeafCount,foliageLeafColors[Math.floor(Math.random()*foliageLeafColors.length)]);
    foliageLeafCount++;
  }
}
function randPhase(){return Math.random()*Math.PI*2;}
function tree(x,z,s=1){
  const trunk=cylinder(x,3.5*s,z,.38*s,.58*s,7*s,woodMat,16);trunk.castShadow=true;
  // Flared buttress roots merge into the forest floor.
  for(let j=0;j<5;j++){
    const a=j*Math.PI*2/5;
    const rootGeo=new THREE.CylinderGeometry(.035*s,.31*s,1.85*s,7,1);
    const root=new THREE.Mesh(rootGeo,woodMat);
    root.position.set(x+Math.cos(a)*.72*s,.34*s,z+Math.sin(a)*.72*s);
    root.rotation.z=-Math.cos(a)*.42;root.rotation.x=Math.sin(a)*.42;
    root.rotation.y=a;root.castShadow=true;root.receiveShadow=true;scene.add(root);
  }
  // Mossy collars and exposed root tendrils at the base.
  for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3;
    const collar=sphere(x+Math.cos(a)*.46*s,.12*s,z+Math.sin(a)*.46*s,.38*s,.10*s,.30*s,mossMat);
    collar.rotation.y=a;
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const branch=cylinder(x+Math.cos(a)*1.15*s,5.4*s,z+Math.sin(a)*1.15*s,.11*s,.22*s,2.9*s,woodMat,8);
    branch.rotation.z=Math.cos(a)*.62;branch.rotation.x=Math.sin(a)*.62;
  }
  // Overlapping, high-resolution foliage clusters
  for(let i=0;i<9;i++){
    const a=i*2.399, r=(.4+Math.random()*2.0)*s;
    const crown=new THREE.Mesh(canopyGeometry,Math.random()>.38?leafMat:leafLight);
    crown.position.set(x+Math.cos(a)*r,6.8*s+Math.random()*1.4*s,z+Math.sin(a)*r);
    crown.scale.set(1.35*s,.78*s,1.25*s);
    crown.rotation.set((Math.random()-.5)*.12,a,(Math.random()-.5)*.12);
    crown.castShadow=true;crown.receiveShadow=true;scene.add(crown);
    addCanopyLeaves(crown,s);
    foliageCanopies.push({mesh:crown,phase:randPhase(),baseX:crown.rotation.x,baseZ:crown.rotation.z});
  }
  // Hanging lianas
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3, vx=x+Math.cos(a)*.65*s, vz=z+Math.sin(a)*.65*s;
    const vine=cylinder(vx,4.4*s,vz,.025*s,.035*s,3.8*s,fernMat,6);
    vine.rotation.z=(Math.random()-.5)*.12;
  }
}
// Production environment assets: authored GLB models replace the primitive
// tree crowns and cone ferns. The source models are CC0 and served from a CORS CDN.
const environmentAssetLoader=new GLTFLoader();
const jungleTreeSpots=[
  [-37,-34],[-22,-39],[36,-37],[22,-40],[-40,-7],[40,8],
  [-37,30],[-20,39],[20,39],[38,31],[-8,42],[9,42],[-29,-43],[29,-44],[-44,-23],[44,-18],[-43,18],[43,18],[-29,43],[30,43],[-12,46],[12,46],[-46,-2],[46,-2]
];
const buttressTreeSpots=[
  [-31,-19],[31,-10],[-34,15],[34,20],[-17,31],[17,33],[-25,-5],[25,5],[-39,24],[39,-29],[-8,34],[8,-36],[-45,11],[45,32]
];
const palmSpots=[[-28,-28],[29,-27],[-39,3],[38,28],[27,39],[-45,-35],[45,-40],[-12,45],[14,-45]];
function addEnvironmentCopies(source,spots,{height=10,randomScale=.12,centerFootprint=false,shadow=true}={}){
  const sourceBounds=new THREE.Box3().setFromObject(source);
  const sourceSize=sourceBounds.getSize(new THREE.Vector3());
  const sourceCenter=sourceBounds.getCenter(new THREE.Vector3());
  const baseScale=height/Math.max(sourceSize.y,.001);
  for(let i=0;i<spots.length;i++){
    const [x,z]=spots[i];
    const model=source.clone(true);
    const scale=baseScale*(1+(Math.random()-.5)*randomScale);
    model.scale.setScalar(scale);
    if(centerFootprint)model.position.set(-sourceCenter.x*scale,-sourceBounds.min.y*scale,-sourceCenter.z*scale);
    else model.position.y=-sourceBounds.min.y*scale;
    model.rotation.y=Math.random()*Math.PI*2;
    model.traverse((node)=>{
      if(!node.isMesh)return;
      node.castShadow=shadow;
      node.receiveShadow=true;
      node.frustumCulled=true;
      const materials=Array.isArray(node.material)?node.material:[node.material];
      for(const material of materials){
        if(material && 'envMapIntensity' in material)material.envMapIntensity=.8;
      }
    });
    const pivot=new THREE.Group();
    pivot.position.set(x,0,z);
    pivot.add(model);
    scene.add(pivot);
  }
}
function loadEnvironmentAsset(url,spots,options,fallback){
  environmentAssetLoader.load(url,(gltf)=>{
    addEnvironmentCopies(gltf.scene,spots,options);
  },undefined,(error)=>{
    console.warn('Environment asset could not be loaded:',url,error);
    if(fallback)fallback();
  });
}
// Large emergent canopy trees, buttress-root trees and coconut palms.
loadEnvironmentAsset(
  'https://cdn.3dassets.dev/assets/36136/v1/model.glb',
  jungleTreeSpots,{height:13.5,randomScale:.18,shadow:true},
  ()=>jungleTreeSpots.forEach(([x,z])=>tree(x,z,.95))
);
loadEnvironmentAsset(
  'https://cdn.3dassets.dev/assets/36137/v1/model.glb',
  buttressTreeSpots,{height:9.2,randomScale:.16,shadow:true},
  ()=>buttressTreeSpots.forEach(([x,z])=>tree(x,z,1.05))
);
loadEnvironmentAsset(
  'https://cdn.3dassets.dev/assets/6797/v1/model.glb',
  palmSpots,{height:8.4,randomScale:.2,shadow:true},
  ()=>palmSpots.forEach(([x,z])=>tree(x,z,.72))
);
// Textured fern clusters and mixed moss/fern/sapling ground-cover patches.
const undergrowthSpots=[];
for(let i=0;i<90;i++){
  const x=(Math.random()-.5)*78,z=(Math.random()-.5)*78;
  if(Math.abs(x)<8&&z<-13&&z>-38)continue;
  if((x-27)**2+(z+21)**2<115)continue;
  if(Math.abs(x+24)<6&&z>-25&&z<9)continue;
  undergrowthSpots.push([x,z]);
}
loadEnvironmentAsset(
  'https://cdn.3dassets.dev/assets/36145/v1/model.glb',
  undergrowthSpots,{height:1.3,randomScale:.28,centerFootprint:true,shadow:false}
);
const fernSpots=[];
for(let i=0;i<64;i++){
  const x=(Math.random()-.5)*76,z=(Math.random()-.5)*76;
  if(Math.abs(x)<7&&z<-13&&z>-38)continue;
  if((x-27)**2+(z+21)**2<105)continue;
  fernSpots.push([x,z]);
}
loadEnvironmentAsset(
  'https://cdn.3dassets.dev/assets/36140/v1/model.glb',
  fernSpots,{height:.62,randomScale:.34,centerFootprint:true,shadow:false}
);
foliageLeafInstances.count=foliageLeafCount;
foliageLeafInstances.instanceMatrix.needsUpdate=true;
if(foliageLeafInstances.instanceColor)foliageLeafInstances.instanceColor.needsUpdate=true;
scene.add(foliageLeafInstances);

// Weathered, asymmetrical boulders with a grounded silhouette.
for(let i=0;i<28;i++){
 const a=Math.random()*Math.PI*2,r=25+Math.random()*20;
 rock(Math.cos(a)*r,0,Math.sin(a)*r,1.5+Math.random()*2,1+Math.random()*1.8,1.4+Math.random()*2,darkStone);
}

// Scattered fractured stones, gravel fans and damp rock clusters make the forest floor less uniform.
for(let shape=0;shape<3;shape++){
  const scree=new THREE.InstancedMesh(rockGeometries[shape],shape===1?darkRockMat:naturalRockMat,60);
  scree.frustumCulled=false;
  const dummy=new THREE.Object3D();
  let count=0;
  for(let i=0;i<60;i++){
    const x=(Math.random()-.5)*88,z=(Math.random()-.5)*88;
    if(Math.abs(x)<7&&z<-13&&z>-44)continue;
    if((x-27)**2+(z+21)**2<105)continue;
    if(Math.abs(x+24)<5.5&&z>-25&&z<9)continue;
    const size=.09+Math.random()*.42;
    dummy.position.set(x,.015+size*.2,z);
    dummy.rotation.set(Math.random()*.25,Math.random()*Math.PI*2,(Math.random()-.5)*.3);
    dummy.scale.set(size*(.8+Math.random()),size*(.3+Math.random()*.4),size*(.65+Math.random()));
    dummy.updateMatrix();scree.setMatrixAt(count,dummy.matrix);
    scree.setColorAt(count,new THREE.Color().setHSL(.12+Math.random()*.08,.08+Math.random()*.13,.27+Math.random()*.28));
    count++;
  }
  scree.count=count;scree.instanceMatrix.needsUpdate=true;
  if(scree.instanceColor)scree.instanceColor.needsUpdate=true;
  scree.castShadow=true;scree.receiveShadow=true;scene.add(scree);
}
// Scattered damp moss pads tuck into the seams between stones and exposed roots.
for(let i=0;i<56;i++){
  const x=(Math.random()-.5)*82,z=(Math.random()-.5)*82;
  if(Math.abs(x)<7&&z<-13&&z>-44)continue;
  const pad=sphere(x,.025,z,.24+Math.random()*.58,.025,.18+Math.random()*.38,mossMat);
  pad.rotation.y=Math.random()*Math.PI;
}

// A ravine and a narrow fallen-log crossing on the left
box(-24,-.15,-8,7,.7,32,darkStone);
box(-24,.65,-8,1.2,.5,15,woodMat);
for(let i=0;i<8;i++)cylinder(-24,.95,-15+i*2,.06,.06,1.1,woodMat,5).rotation.z=Math.PI/2;

// Waterfall pool on the right
const waterBump=waterTex.clone();waterBump.colorSpace=THREE.NoColorSpace;waterBump.needsUpdate=true;
const waterMat=new THREE.MeshStandardMaterial({color:0x78b5b0,map:waterTex,bumpMap:waterBump,bumpScale:.075,metalness:.22,roughness:.19,transparent:true,opacity:.94});
const waterWaveClock={value:0};
waterMat.onBeforeCompile=(shader)=>{
  shader.uniforms.uWaterTime=waterWaveClock;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform float uWaterTime;');
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float waveA=sin(position.x*1.7+uWaterTime*1.35)*.045;
float waveB=cos(position.y*2.1-uWaterTime*1.05)*.032;
transformed.z+=waveA+waveB;`);
};
waterMat.customProgramCacheKey=()=>'tomb-water-surface-v2';
const waterGeometry=new THREE.CircleGeometry(8,96);
const water=new THREE.Mesh(waterGeometry,waterMat);water.rotation.x=-Math.PI/2;water.position.set(27,-.02,-21);water.receiveShadow=true;scene.add(water);
// Dark, irregular shoreline stones and wet moss soften the geometric pool edge.
for(let i=0;i<34;i++){
  const a=i/34*Math.PI*2,r=7.7+Math.random()*.8;
  const sx=.22+Math.random()*.62,sz=.24+Math.random()*.72;
  rock(27+Math.cos(a)*r,-.015,-21+Math.sin(a)*r,sx,.12+Math.random()*.2,sz,darkStone);
}
for(let i=0;i<18;i++){
  const a=Math.random()*Math.PI*2,r=8.1+Math.random()*.9;
  const patch=sphere(27+Math.cos(a)*r,.018,-21+Math.sin(a)*r,.25+Math.random()*.45,.025,.16,mossMat);
  patch.rotation.y=a;
}
// A real waterfall must originate at a visible rock ledge and land inside
// the pool. Build the cliff first so the water sheet is never suspended in air.
const fallX=31.5, fallZ=-22.0, cliffFaceZ=-23.55, fallTop=12.2, fallHeight=12.35;
// Broad overlapping outcrop masses form a continuous, unmistakable cliff face.
rock(fallX,0,cliffFaceZ+.1,8.8,15.2,4.4,darkRockMat);
rock(fallX-5.0,.1,cliffFaceZ+.35,4.2,10.8,4.0,naturalRockMat);
rock(fallX+5.0,.15,cliffFaceZ+.3,4.4,11.6,4.2,naturalRockMat);
// Damp moss clings to the shaded cliff face in broken, irregular colonies.
for(let i=0;i<72;i++){
  const x=fallX-7.1+Math.random()*14.2;
  const y=.35+Math.random()*10.4;
  const patch=sphere(x,y,cliffFaceZ-2.08,.18+Math.random()*.72,.035+Math.random()*.11,.045,mossMat);
  patch.rotation.z=(Math.random()-.5)*.35;
  patch.rotation.y=(Math.random()-.5)*.3;
}
// Angular shoulders and lower talus break the silhouette and anchor the cliff to the ground.
for(let i=0;i<13;i++){
  const side=i%2?1:-1, row=Math.floor(i/2);
  rock(fallX+side*(5.8+Math.random()*2.0),.15+Math.random()*.45,
    cliffFaceZ+.65+Math.random()*.55,1.25+Math.random()*1.5,
    1.6+Math.random()*3.2,1.5+Math.random()*1.4,
    i%3===0?darkRockMat:naturalRockMat);
}
// Broken overhanging cap stones define the lip from which the stream drops.
for(let i=0;i<9;i++){
  const x=fallX-4.1+i*1.02;
  rock(x,fallTop-.55,cliffFaceZ+.05,.75+Math.random()*.5,.9+Math.random()*.7,1.05,darkStone);
}
// A shallow runnel feeds the lip from behind the cliff.
const sourceStream=new THREE.Mesh(
  new THREE.PlaneGeometry(5.6,8,24,24),
  new THREE.MeshStandardMaterial({color:0x6d9e98,roughness:.16,metalness:.04,transparent:true,opacity:.88})
);
sourceStream.rotation.x=-Math.PI/2;
sourceStream.position.set(fallX,fallTop-.12,cliffFaceZ-4.0);
scene.add(sourceStream);
for(let side of [-1,1]){
  for(let i=0;i<6;i++){
    rock(fallX+side*(3.1+Math.random()*.5),fallTop-.2,cliffFaceZ-7+i*1.25,
      .55+Math.random()*.35,.65+Math.random()*.4,.75+Math.random()*.5,stoneMat);
  }
}
// Layered narrow sheets and broken side rivulets create a less uniform cascade.
const fallCanvas=document.createElement('canvas');
fallCanvas.width=256;fallCanvas.height=512;
const fallCtx=fallCanvas.getContext('2d');
const fallGradient=fallCtx.createLinearGradient(0,0,0,512);
fallGradient.addColorStop(0,'rgba(213,239,228,.18)');
fallGradient.addColorStop(.12,'rgba(184,224,215,.72)');
fallGradient.addColorStop(.72,'rgba(146,202,194,.78)');
fallGradient.addColorStop(1,'rgba(224,244,230,.9)');
fallCtx.fillStyle=fallGradient;fallCtx.fillRect(0,0,256,512);
for(let i=0;i<95;i++){
  const x=Math.random()*256,y=Math.random()*512,w=.5+Math.random()*3.2;
  fallCtx.globalAlpha=.08+Math.random()*.28;
  fallCtx.strokeStyle=Math.random()>.5?'#f2fff7':'#4d8d86';
  fallCtx.lineWidth=w;fallCtx.beginPath();
  fallCtx.moveTo(x,y);fallCtx.bezierCurveTo(x+(Math.random()-.5)*12,y+70,x+(Math.random()-.5)*8,y+160,x+(Math.random()-.5)*14,y+260);
  fallCtx.stroke();
}
fallCtx.globalAlpha=1;
const fallTexture=new THREE.CanvasTexture(fallCanvas);
fallTexture.colorSpace=THREE.SRGBColorSpace;
fallTexture.wrapS=THREE.RepeatWrapping;fallTexture.wrapT=THREE.RepeatWrapping;
fallTexture.repeat.set(1,1.8);
const fallMat=new THREE.MeshStandardMaterial({
  color:0xffffff,map:fallTexture,transparent:true,opacity:.78,
  roughness:.14,metalness:0,side:THREE.DoubleSide,depthWrite:false
});
const waterfallClock={value:0};
fallMat.onBeforeCompile=(shader)=>{
  shader.uniforms.uFallTime=waterfallClock;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform float uFallTime;');
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
transformed.x+=sin(uv.y*11.0+uFallTime*2.1)*.055;
transformed.z+=cos(uv.y*7.0-uFallTime*1.65)*.035;`);
};
fallMat.customProgramCacheKey=()=>'tomb-waterfall-rock-fed-v3';
const waterfall=new THREE.Mesh(new THREE.PlaneGeometry(6.4,fallHeight,28,72),fallMat);
waterfall.position.set(fallX,fallTop-fallHeight/2,fallZ);
scene.add(waterfall);
// A second broken inner sheet creates depth and overlapping curtains of falling water.
const innerFallTexture=fallTexture.clone();
innerFallTexture.repeat.set(1.8,2.6);
innerFallTexture.needsUpdate=true;
const innerFallMat=fallMat.clone();
innerFallMat.map=innerFallTexture;
innerFallMat.opacity=.42;
innerFallMat.color.set(0xc9eee8);
const innerWaterfall=new THREE.Mesh(new THREE.PlaneGeometry(3.6,fallHeight*.94,20,64),innerFallMat);
innerWaterfall.position.set(fallX+.18,fallTop-fallHeight/2,fallZ-.075);
scene.add(innerWaterfall);
// Narrow fast rivulets break the curtain into uneven streams instead of a flat panel.
const rivuletMaterials=[];
for(let i=0;i<7;i++){
  const tex=fallTexture.clone();tex.repeat.set(.32,2.8+i*.18);tex.offset.x=Math.random();tex.needsUpdate=true;
  const mat=new THREE.MeshBasicMaterial({color:0xbce7e0,map:tex,transparent:true,opacity:.26+Math.random()*.18,side:THREE.DoubleSide,depthWrite:false});
  rivuletMaterials.push(mat);
  const width=.12+Math.random()*.28;
  const ribbon=new THREE.Mesh(new THREE.PlaneGeometry(width,fallHeight*(.62+Math.random()*.3),2,48),mat);
  ribbon.position.set(fallX+(Math.random()-.5)*5.4,fallTop-fallHeight*.49,fallZ-.13-Math.random()*.035);
  scene.add(ribbon);
}
// A few thinner rivulets cling to the cliff edges rather than floating beside it.
for(const side of [-1,1]){
  const rivulet=new THREE.Mesh(new THREE.PlaneGeometry(.45+Math.random()*.35,fallHeight*.62,3,24),fallMat);
  rivulet.position.set(fallX+side*(3.05+Math.random()*.25),fallTop-fallHeight*.31,fallZ-.025);
  scene.add(rivulet);
}
// Foam and spray are concentrated at the actual impact line in the pool.
const foamMat=new THREE.MeshBasicMaterial({color:0xd9f3e9,transparent:true,opacity:.42,depthWrite:false});
for(let i=0;i<42;i++){
  const foam=new THREE.Mesh(new THREE.CircleGeometry(.08+Math.random()*.32,10),foamMat.clone());
  foam.rotation.x=-Math.PI/2;
  foam.position.set(fallX+(Math.random()-.5)*5.2,.045+Math.random()*.035,fallZ+.15+(Math.random()-.5)*1.0);
  scene.add(foam);
}
// Droplets travel down the full height of the cascade under gravity, then recycle at the lip.
const sprayCount=320;
const sprayPositions=new Float32Array(sprayCount*3);
const sprayBase=[];
for(let i=0;i<sprayCount;i++){
  const x=fallX+(Math.random()-.5)*5.8;
  const z=fallZ-.10+(Math.random()-.5)*.24;
  const phase=Math.random()*fallHeight;
  sprayPositions.set([x,fallTop-phase,z],i*3);
  sprayBase.push([x,z,phase,Math.random()*Math.PI*2]);
}
const sprayGeometry=new THREE.BufferGeometry();
sprayGeometry.setAttribute('position',new THREE.BufferAttribute(sprayPositions,3));
const sprayPoints=new THREE.Points(sprayGeometry,new THREE.PointsMaterial({
  color:0xd8f5ed,size:.075,sizeAttenuation:true,transparent:true,opacity:.48,depthWrite:false
}));
scene.add(sprayPoints);
// Fine droplets burst outward where the falling curtain strikes the pool.
const impactCount=150;
const impactPositions=new Float32Array(impactCount*3);
const impactData=[];
for(let i=0;i<impactCount;i++){
  const angle=Math.random()*Math.PI*2;
  const speed=.45+Math.random()*1.8;
  const phase=Math.random()*2.4;
  impactData.push([angle,speed,phase,Math.random()*Math.PI*2]);
  impactPositions.set([fallX,0.08,fallZ],i*3);
}
const impactGeometry=new THREE.BufferGeometry();
impactGeometry.setAttribute('position',new THREE.BufferAttribute(impactPositions,3));
const impactPoints=new THREE.Points(impactGeometry,new THREE.PointsMaterial({
  color:0xe2fff8,size:.055,sizeAttenuation:true,transparent:true,opacity:.58,depthWrite:false
}));
scene.add(impactPoints);


// Subtle jungle atmosphere: drifting motes and fireflies, kept lightweight.
const moteCount=76;
const motePositions=new Float32Array(moteCount*3);
const moteBase=[];
const motePhase=[];
for(let i=0;i<moteCount;i++){
  const x=(Math.random()-.5)*74;
  const z=(Math.random()-.5)*74;
  const y=.35+Math.random()*3.8;
  motePositions[i*3]=x;motePositions[i*3+1]=y;motePositions[i*3+2]=z;
  moteBase.push([x,y,z]);motePhase.push(Math.random()*Math.PI*2);
}
const moteGeometry=new THREE.BufferGeometry();
moteGeometry.setAttribute('position',new THREE.BufferAttribute(motePositions,3));
const moteMaterial=new THREE.PointsMaterial({
  color:0xd8d29a,size:.065,sizeAttenuation:true,transparent:true,
  opacity:.56,depthWrite:false,blending:THREE.AdditiveBlending
});
const jungleMotes=new THREE.Points(moteGeometry,moteMaterial);
jungleMotes.frustumCulled=false;scene.add(jungleMotes);

// Fine concentric ripples make the pool read as moving water.
const rippleMaterial=new THREE.MeshBasicMaterial({
  color:0x9bd8cb,transparent:true,opacity:.24,depthWrite:false
});
const poolRipples=[];
for(let i=0;i<3;i++){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.018,5,48),rippleMaterial.clone());
  ring.rotation.x=-Math.PI/2;
  ring.position.set(27,.025+i*.002,-21);
  ring.userData.phase=i*.95;
  scene.add(ring);poolRipples.push(ring);
}

// Playable explorer: load the supplied GLB character.
const player=new THREE.Group();
scene.add(player);
let characterModel=null;
let characterReady=false;
let characterMixer=null;
let characterActions={};
let airborneArmsAction=null;
let activeCharacterAction=null;
let characterMotion='Idle';
let characterJumping=false;
let characterBaseY=0;
let landingPulse=0;
function playCharacterAction(name, fade=0.18, loop=THREE.LoopRepeat, timeScale=1){
  const next=characterActions[name];
  if(!next)return;
  if(next===activeCharacterAction && next.isRunning())return;
  if(activeCharacterAction && activeCharacterAction!==next)activeCharacterAction.fadeOut(fade);
  next.reset();
  next.enabled=true;
  next.setLoop(loop,loop===THREE.LoopOnce?1:Infinity);
  next.clampWhenFinished=loop===THREE.LoopOnce;
  next.setEffectiveTimeScale(timeScale);
  next.setEffectiveWeight(1);
  next.fadeIn(fade);
  next.play();
  activeCharacterAction=next;
}
const characterLoader=new GLTFLoader();
characterLoader.load(
  '/models/woman-base-character-rigged.glb',
  (gltf)=>{
    characterModel=gltf.scene;
    // Normalize the imported model to the game's approximately 2-unit character height.
    const bounds=new THREE.Box3().setFromObject(characterModel);
    const size=bounds.getSize(new THREE.Vector3());
    const center=bounds.getCenter(new THREE.Vector3());
    const targetHeight=2.02;
    const scale=targetHeight/Math.max(size.y,0.001);
    characterModel.scale.setScalar(scale);
    characterModel.userData.baseScale=characterModel.scale.clone();
    characterModel.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
    characterBaseY=characterModel.position.y;

    // Compact explorer backpack with rounded canvas body and visible rear straps.
    const packGroup=new THREE.Group();
    const packFabric=new THREE.MeshStandardMaterial({color:0x354638,roughness:.96});
    const packTrim=new THREE.MeshStandardMaterial({color:0x252d25,roughness:1});
    const packCanvas=new THREE.MeshStandardMaterial({color:0x697052,roughness:1});
    // Woven canvas and weathered webbing give the expedition pack a tactile surface.
    packFabric.map=proceduralTexture('#354638','#77836a',77,256,'bark');
    packCanvas.map=proceduralTexture('#59634b','#a2a184',78,256,'ground');
    for(const material of [packFabric,packCanvas]){
      const relief=material.map.clone();relief.colorSpace=THREE.NoColorSpace;
      relief.needsUpdate=true;material.bumpMap=relief;material.bumpScale=.025;
      material.needsUpdate=true;
    }
    const packShape=new THREE.Shape();
    const pw=.15, ph=.19, pr=.045;
    packShape.moveTo(-pw+pr,-ph);
    packShape.lineTo(pw-pr,-ph);
    packShape.quadraticCurveTo(pw,-ph,pw,-ph+pr);
    packShape.lineTo(pw,ph-pr);
    packShape.quadraticCurveTo(pw,ph,pw-pr,ph);
    packShape.lineTo(-pw+pr,ph);
    packShape.quadraticCurveTo(-pw,ph,-pw,ph-pr);
    packShape.lineTo(-pw,-ph+pr);
    packShape.quadraticCurveTo(-pw,-ph,-pw+pr,-ph);
    const packGeometry=new THREE.ExtrudeGeometry(packShape,{
      depth:.13,steps:1,bevelEnabled:true,bevelSegments:3,
      bevelSize:.012,bevelThickness:.012,curveSegments:5
    });
    packGeometry.translate(0,0,-.065);
    const packMain=new THREE.Mesh(packGeometry,packFabric);
    packMain.castShadow=false;
    packGroup.add(packMain);

    const packFlap=new THREE.Mesh(new THREE.BoxGeometry(.29,.075,.025),packCanvas);
    packFlap.position.set(0,.145,-.074);
    packFlap.castShadow=false;
    packGroup.add(packFlap);

    const packFrontPocket=new THREE.Mesh(new THREE.BoxGeometry(.19,.12,.035),packCanvas);
    packFrontPocket.position.set(0,-.075,-.09);
    packFrontPocket.castShadow=false;
    packGroup.add(packFrontPocket);

    // Shoulder straps sit on the camera-facing side of the backpack.
    for(const side of [-1,1]){
      const strap=new THREE.Mesh(new THREE.BoxGeometry(.042,.30,.022),packTrim);
      strap.position.set(side*.095,-.005,-.083);
      strap.rotation.z=-side*.10;
      strap.castShadow=false;
      packGroup.add(strap);

      const pocket=new THREE.Mesh(new THREE.BoxGeometry(.055,.145,.095),packCanvas);
      pocket.position.set(side*.17,-.045,0);
      pocket.castShadow=false;
      packGroup.add(pocket);
    }

    const buckle=new THREE.Mesh(new THREE.BoxGeometry(.052,.022,.012),packTrim);
    buckle.position.set(0,.095,-.112);
    packGroup.add(buckle);
    const lowerSeam=new THREE.Mesh(new THREE.BoxGeometry(.20,.012,.012),packTrim);
    lowerSeam.position.set(0,-.145,-.091);
    packGroup.add(lowerSeam);
    // Small expedition flask and top bedroll add believable silhouette detail.
    const flaskMat=new THREE.MeshStandardMaterial({color:0x39483b,roughness:.72,metalness:.12});
    const flask=new THREE.Mesh(new THREE.CylinderGeometry(.035,.042,.19,10),flaskMat);
    flask.position.set(.19,-.005,-.012);flask.rotation.z=-.08;packGroup.add(flask);
    const flaskCap=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.025,8),packTrim);
    flaskCap.position.set(.19,.105,-.012);packGroup.add(flaskCap);
    const bedroll=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.30,12),packCanvas);
    bedroll.rotation.z=Math.PI/2;bedroll.position.set(0,.205,0);packGroup.add(bedroll);
    for(const side of [-1,1]){
      const tie=new THREE.Mesh(new THREE.BoxGeometry(.018,.075,.018),packTrim);
      tie.position.set(side*.095,.205,-.018);packGroup.add(tie);
    }

    // The model's front faces local +Z, so the backpack sits behind it on -Z.
    packGroup.position.set(0,1.13,-.145);
    // Attach the backpack to the animated upper-spine bone so it follows torso motion.
    // Object3D.attach preserves its current world transform, keeping the pack in the same place.
    characterModel.updateMatrixWorld(true);
    const backpackAnchor =
      characterModel.getObjectByName('Spine01') ||
      characterModel.getObjectByName('Spine02') ||
      characterModel.getObjectByName('Spine');
    if(backpackAnchor){
      backpackAnchor.attach(packGroup);
      packGroup.position.y += 0.14; // Raise the pack higher on the upper back.
    } else characterModel.add(packGroup);

    // Expedition outfit: layered leather harness, field belt, utility pouches and rugged boots.
    const gearLeather=new THREE.MeshStandardMaterial({color:0x30251b,roughness:.94});
    const gearCanvas=new THREE.MeshStandardMaterial({color:0x596044,roughness:1});
    const gearCanvasLight=new THREE.MeshStandardMaterial({color:0x777657,roughness:.98});
    const gearMetal=new THREE.MeshStandardMaterial({color:0x927443,roughness:.58,metalness:.62});
    const gearDark=new THREE.MeshStandardMaterial({color:0x1c211c,roughness:.92});
    for(const mat of [gearLeather,gearCanvas,gearCanvasLight]){
      mat.map=proceduralTexture(
        mat===gearCanvas?'#454f38':mat===gearCanvasLight?'#66634b':'#30251b',
        mat===gearCanvas?'#85866a':mat===gearCanvasLight?'#a29a73':'#65513a',
        mat===gearCanvas?101:mat===gearCanvasLight?102:103,256,'ground'
      );
      const bump=mat.map.clone();bump.colorSpace=THREE.NoColorSpace;
      bump.needsUpdate=true;mat.bumpMap=bump;mat.bumpScale=.018;
    }
    const gearGroup=new THREE.Group();
    const makeGearMesh=(geometry,material,x,y,z,rx=0,ry=0,rz=0)=>{
      const mesh=new THREE.Mesh(geometry,material);
      mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);
      mesh.castShadow=true;mesh.receiveShadow=true;gearGroup.add(mesh);return mesh;
    };
    const makeGearStrap=(points,radius=.018,material=gearLeather)=>{
      const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
      const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,24,radius,7,false),material);
      mesh.castShadow=true;mesh.receiveShadow=true;
      // Tube vertices are authored in normalized character-local coordinates.
      mesh.userData.rootSpaceGeometry=true;
      gearGroup.add(mesh);return mesh;
    };

    // Cross-body shoulder harness and padded chest straps.
    makeGearStrap([[-.135,1.72,.035],[-.145,1.58,.105],[-.105,1.40,.135],[-.075,1.17,.13]],.026,gearLeather);
    makeGearStrap([[.135,1.72,.035],[.145,1.58,.105],[.105,1.40,.135],[.075,1.17,.13]],.026,gearLeather);
    makeGearStrap([[-.12,1.68,.11],[-.04,1.48,.15],[.045,1.31,.15],[.12,1.18,.10]],.014,gearCanvasLight);
    makeGearStrap([[.12,1.68,.11],[.04,1.48,.15],[-.045,1.31,.15],[-.12,1.18,.10]],.014,gearCanvasLight);
    // Small brass adjusters on the shoulder webbing.
    for(const side of [-1,1]){
      makeGearMesh(new THREE.BoxGeometry(.065,.035,.018),gearMetal,side*.125,1.59,.125);
      makeGearMesh(new THREE.BoxGeometry(.045,.022,.012),gearDark,side*.125,1.59,.138);
    }

    // Expedition waist belt, stitched edging and a worn brass buckle.
    const belt=new THREE.Mesh(new THREE.TorusGeometry(.158,.025,8,36),gearLeather);
    belt.rotation.x=Math.PI/2;belt.scale.set(1,.78,1);belt.position.set(0,1.055,0);
    belt.castShadow=true;belt.receiveShadow=true;gearGroup.add(belt);
    makeGearMesh(new THREE.BoxGeometry(.085,.075,.025),gearMetal,0,1.055,.145);
    makeGearMesh(new THREE.BoxGeometry(.052,.044,.012),gearDark,0,1.055,.163);
    for(const side of [-1,1]){
      const pouch=makeGearMesh(new THREE.BoxGeometry(.105,.145,.085),gearCanvas,side*.205,1.015,.015,0,0,side*-.06);
      const flap=makeGearMesh(new THREE.BoxGeometry(.112,.043,.094),gearCanvasLight,side*.205,1.083,.018,0,0,side*-.06);
      makeGearMesh(new THREE.BoxGeometry(.022,.025,.012),gearMetal,side*.205,1.06,.071);
      makeGearMesh(new THREE.BoxGeometry(.012,.105,.012),gearLeather,side*.205,1.01,.066);
    }
    // Small front field pouch and a compact compass case.
    makeGearMesh(new THREE.BoxGeometry(.13,.105,.07),gearLeather,0,1.17,.16);
    makeGearMesh(new THREE.BoxGeometry(.135,.035,.078),gearCanvasLight,0,1.225,.16);
    makeGearMesh(new THREE.CylinderGeometry(.026,.026,.012,16),gearMetal,.09,1.31,.145,Math.PI/2,0,0);

    // Rebase the outfit around the actual spine pivot before attaching it.
    // Previously the group origin stayed at the character root (0,0,0); when the
    // spine rotated, the whole outfit orbited around the feet and slid off the body.
    characterModel.add(gearGroup);
    characterModel.updateMatrixWorld(true);
    const gearAnchor=characterModel.getObjectByName('Spine01')||
      characterModel.getObjectByName('Spine')||
      characterModel.getObjectByName('Spine02');
    if(gearAnchor){
      const anchorWorld=gearAnchor.getWorldPosition(new THREE.Vector3());
      const anchorLocal=characterModel.worldToLocal(anchorWorld.clone());
      for(const part of gearGroup.children){
        if(part.userData.rootSpaceGeometry){
          part.geometry.translate(-anchorLocal.x,-anchorLocal.y,-anchorLocal.z);
        }else{
          part.position.sub(anchorLocal);
        }
      }
      gearGroup.position.copy(anchorLocal);
      gearAnchor.attach(gearGroup);
    }

    // Rugged leather field boots, with layered soles, ankle collars, toe caps and brass eyelets.
    const findBone=(part)=>{
      let found=null;
      characterModel.traverse(node=>{
        if(!found&&node.isBone&&node.name.toLowerCase().includes(part))found=node;
      });
      return found;
    };
    for(const side of [-1,1]){
      const boot=new THREE.Group();
      const sole=new THREE.Mesh(new THREE.BoxGeometry(.145,.035,.265),gearDark);
      sole.position.set(0,.018,.025);boot.add(sole);
      const welt=new THREE.Mesh(new THREE.BoxGeometry(.15,.018,.27),gearMetal);
      welt.position.set(0,.039,.025);boot.add(welt);
      const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.055,.105,4,8),gearLeather);
      upper.scale.set(1,1,1.45);upper.position.set(0,.105,-.005);boot.add(upper);
      const toe=new THREE.Mesh(new THREE.SphereGeometry(.066,12,8),gearCanvas);
      toe.scale.set(1,.62,1.35);toe.position.set(0,.075,.078);boot.add(toe);
      const collar=new THREE.Mesh(new THREE.CylinderGeometry(.052,.06,.105,12),gearCanvasLight);
      collar.position.set(0,.19,-.012);boot.add(collar);
      for(let eye=0;eye<3;eye++){
        const stud=new THREE.Mesh(new THREE.SphereGeometry(.009,6,5),gearMetal);
        stud.position.set(side*.052,.115+eye*.026,.025);boot.add(stud);
      }
      boot.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
      boot.position.set(side*.105,.015,0);
      characterModel.add(boot);
      characterModel.updateMatrixWorld(true);
      const footBone=findBone(side<0?'leftfoot':'rightfoot')||
        findBone(side<0?'leftankle':'rightankle');
      if(footBone)footBone.attach(boot);
    }

    // Fine, low-amplitude material relief adds skin pores, textile grain and hair breakup.
    const skinDetail=surfaceRelief(91,'skin');
    const fabricDetail=surfaceRelief(92,'ground');
    const hairDetail=surfaceRelief(93,'bark');
    characterModel.traverse((node)=>{
      if(!node.isMesh)return;
      node.castShadow=true;node.receiveShadow=true;
      const materials=Array.isArray(node.material)?node.material:[node.material];
      for(const material of materials){
        if(!material)continue;
        material.side=THREE.DoubleSide;
        const materialName=(material.name||'').toLowerCase();
        if('roughness' in material)material.roughness=THREE.MathUtils.clamp(material.roughness??.8,.58,1);
        if('metalness' in material)material.metalness=Math.min(material.metalness??0,.08);
        if(materialName.match(/skin|body|face|arm|leg/)){
          material.roughness=Math.max(material.roughness??.72,.68);
          if(!material.bumpMap){material.bumpMap=skinDetail;material.bumpScale=.012;}
        }else if(materialName.match(/hair|brow|lash/)){
          material.roughness=.82;
          if(!material.bumpMap){material.bumpMap=hairDetail;material.bumpScale=.018;}
        }else if(materialName.match(/cloth|fabric|shirt|short|pant|boot|leather/)){
          material.roughness=.94;
          if(!material.bumpMap){material.bumpMap=fabricDetail;material.bumpScale=.022;}
        }
        material.needsUpdate=true;
      }
    });
    player.add(characterModel);
    // Map imported clips; SupaVoxel may include duplicate copies, so keep the first of each.
    characterMixer=new THREE.AnimationMixer(characterModel);
    for(const clip of gltf.animations){
      const action=characterMixer.clipAction(clip);
      const key=clip.name.toLowerCase().trim();
      if(key.includes('walk')&&!characterActions.Walk)characterActions.Walk=action;
      else if(key.includes('run')&&!characterActions.Run)characterActions.Run=action;
      else if(key.includes('idle')&&!characterActions.Idle)characterActions.Idle=action;
      else if(key.includes('jump start')&&!characterActions.JumpStart)characterActions.JumpStart=action;
      else if((key.includes('jump air')||key.includes('jump_air'))&&!characterActions.JumpAir)characterActions.JumpAir=action;
    }
    function playJumpAir(){
      const air=characterActions.JumpAir;
      if(!air)return;
      // Blend the take-off pose into the relaxed airborne arm pose gradually.
      const transition=0.48;
      if(activeCharacterAction&&activeCharacterAction!==air)activeCharacterAction.fadeOut(transition);
      air.reset();
      air.enabled=true;
      air.setLoop(THREE.LoopRepeat,Infinity);
      air.clampWhenFinished=false;
      air.setEffectiveTimeScale(1.25);
      air.setEffectiveWeight(1);
      air.fadeIn(transition);
      air.play();
      if(airborneArmsAction){
        airborneArmsAction.reset();
        airborneArmsAction.enabled=true;
        airborneArmsAction.setLoop(THREE.LoopRepeat,Infinity);
        airborneArmsAction.setEffectiveTimeScale(0.72);
        airborneArmsAction.setEffectiveWeight(1);
        airborneArmsAction.fadeIn(transition);
        airborneArmsAction.play();
      }
      activeCharacterAction=air;
    }
    // Use the Jump air body pose while borrowing only the relaxed arm tracks
    // from Idle. This keeps the airborne legs/torso intact and lowers the arms.
    if(characterActions.JumpAir&&characterActions.Idle){
      const armTrack=(track)=>/LeftShoulder|LeftArm|LeftForeArm|LeftHand|RightShoulder|RightArm|RightForeArm|RightHand/.test(track.name);
      const jumpClip=characterActions.JumpAir.getClip();
      const bodyTracks=jumpClip.tracks.filter(track=>!armTrack(track));
      const idleArmTracks=characterActions.Idle.getClip().tracks.filter(armTrack);
      if(bodyTracks.length&&idleArmTracks.length){
        characterActions.JumpAir=characterMixer.clipAction(
          new THREE.AnimationClip('JumpAirBody',jumpClip.duration,bodyTracks)
        );
        airborneArmsAction=characterMixer.clipAction(
          new THREE.AnimationClip('JumpAirRelaxedArms',characterActions.Idle.getClip().duration,idleArmTracks)
        );
      }
    }
    characterMixer.addEventListener('finished',(event)=>{
      if(event.action===characterActions.JumpStart&&characterJumping&&characterActions.JumpAir){
        playJumpAir();
      }
    });
    characterReady=true;
    playCharacterAction(characterActions.Idle?'Idle':(characterActions.Walk?'Walk':'Run'),0);
    console.info('Tomb Explorer character loaded:', '/models/woman-base-character-rigged.glb', 'mapped clips:',Object.keys(characterActions),'source clips:',gltf.animations.map(c=>c.name));
  },
  undefined,
  (error)=>{
    console.error('Could not load woman-base-character.glb:', error);
    // Visible fallback keeps the game playable if the model URL is unavailable.
    const fallback=new THREE.Mesh(
      new THREE.CapsuleGeometry(.3,.85,8,16),
      new THREE.MeshStandardMaterial({color:0x9b6847,roughness:.85})
    );
    fallback.position.y=.9;
    fallback.castShadow=true;
    player.add(fallback);
    showToast('Не удалось загрузить 3D-модель. Используется временный персонаж.');
  }
);
player.position.set(0,0,9);
// Three ancient seal fragments hidden in the inner sanctuary.
const runeObjects=[];
const runePositions=[[-1.35,-32.8],[1.35,-36.0],[-.25,-39.1]];
const runeMaterial=new THREE.MeshStandardMaterial({color:0x63b9ae,metalness:.58,roughness:.24,emissive:0x155b55,emissiveIntensity:.9});
const runeGlowMaterial=new THREE.MeshStandardMaterial({color:0xf0c779,metalness:.72,roughness:.2,emissive:0x80501c,emissiveIntensity:.7});
for(let i=0;i<runePositions.length;i++){
  const [x,z]=runePositions[i];
  const group=new THREE.Group();group.position.set(x,entranceFloor,z);scene.add(group);
  cylinder(x,entranceFloor+.13,z,.34,.42,.26,portalStone,8);
  const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.34,1),runeMaterial.clone());
  crystal.position.y=.66;crystal.rotation.y=i*.7;crystal.castShadow=true;group.add(crystal);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.43,.035,8,28),runeGlowMaterial);
  ring.position.y=.64;ring.rotation.x=Math.PI/2;group.add(ring);
  const light=new THREE.PointLight(0x65c9b6,.8,4,2);light.position.set(0,.9,0);group.add(light);
  runeObjects.push({group,crystal,light,found:false,index:i});
}
// The final relic rests on the altar and becomes interactive after all seals are found.
const relicGroup=new THREE.Group();relicGroup.position.set(0,1.48,-41.25);scene.add(relicGroup);
const relic=new THREE.Mesh(new THREE.OctahedronGeometry(.58,1),new THREE.MeshStandardMaterial({color:0xd7ad55,metalness:.78,roughness:.18,emissive:0x4b2e08,emissiveIntensity:.75}));
relic.castShadow=true;relicGroup.add(relic);
const relicRing=new THREE.Mesh(new THREE.TorusGeometry(.78,.045,8,36),runeGlowMaterial);
relicRing.rotation.x=Math.PI/2;relicGroup.add(relicRing);
const relicLight=new THREE.PointLight(0xe9b75c,2.1,9,2);relicLight.position.set(0,.3,0);relicGroup.add(relicLight);

// Camera and input
const keys={};const justPressed={};let yaw=0,pitch=.18,velocityY=0,onGround=true,started=false,paused=false,walking=0,relicFound=false,templeEntered=false,runesFound=0,gameCompleted=false;
let targetPlayerYaw=0;
let cameraDistance=6.5;
const raycaster=new THREE.Raycaster();
const clock=new THREE.Clock();
function showToast(message){toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2800);}
function updateCamera(dt){
 const target=new THREE.Vector3(player.position.x,player.position.y+1.55,player.position.z);
 const offset=new THREE.Vector3(Math.sin(yaw)*cameraDistance*Math.cos(pitch),1.5+Math.sin(pitch)*cameraDistance,Math.cos(yaw)*cameraDistance*Math.cos(pitch));
 const desired=target.clone().add(offset);
 // Skip expensive scene-wide raycasts; camera follows smoothly without testing every jungle mesh.
 camera.position.lerp(desired,1-Math.pow(.001,dt));
 camera.lookAt(target);
}
function onKey(e,down){if(down&&!keys[e.code])justPressed[e.code]=true;keys[e.code]=down;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(down&&e.code==='Escape'&&started&&!gameCompleted){paused=!paused;pauseScreen.classList.toggle('hidden',!paused);if(paused)document.exitPointerLock?.();}}
addEventListener('keydown',e=>onKey(e,true));addEventListener('keyup',e=>onKey(e,false));
renderer.domElement.addEventListener('click',()=>{if(started&&!paused&&document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>{
  if(started&&!paused) showToast(document.pointerLockElement===renderer.domElement?'Мышь управляет камерой. Esc — освободить курсор.':'Нажмите на игровое поле, чтобы включить управление камерой.');
});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&!paused){yaw-=e.movementX*.0025;
  // Natural vertical mouse look: move mouse up to look up, down to look down.
  pitch=THREE.MathUtils.clamp(pitch+e.movementY*.002,-.62,.82);}});
addEventListener('wheel',e=>{cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.006,3.5,10);},{passive:true});
startButton.addEventListener('click',()=>{started=true;startScreen.classList.add('hidden');hud.classList.remove('hidden');renderer.domElement.requestPointerLock?.();showToast('Экспедиция началась. Найдите вход в древний храм.');});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

function updatePlayer(dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const move=new THREE.Vector3();
  if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
  const moving=move.lengthSq()>0;
  const running=!!(keys.ShiftLeft||keys.ShiftRight);
  if(moving){
    move.normalize();
    const speed=running?8:4.6;
    player.position.addScaledVector(move,speed*dt);
    targetPlayerYaw=Math.atan2(move.x,move.z);
    walking+=dt*(running?13.5:8.5);
  }
  // Smoothly rotate the whole character toward the direction of travel.
  const angleDelta=Math.atan2(Math.sin(targetPlayerYaw-player.rotation.y),Math.cos(targetPlayerYaw-player.rotation.y));
  player.rotation.y+=angleDelta*(1-Math.exp(-12*dt));
  // Jump only on a fresh key press, not continuously while Space is held.
  if(justPressed.Space&&onGround){
     velocityY=7.2;onGround=false;characterJumping=true;
     if(characterActions.JumpStart)playCharacterAction('JumpStart',0.08,THREE.LoopOnce,4.0);
     else if(characterActions.JumpAir)playCharacterAction('JumpAir',0.08,THREE.LoopRepeat,1.25);
     else playCharacterAction('Idle',0.08);
   }
  velocityY-=19*dt;player.position.y+=velocityY*dt;
  const groundY=templeGroundHeight(player.position.x,player.position.z);
  if(player.position.y<=groundY){
    player.position.y=groundY;velocityY=0;onGround=true;
    if(characterJumping){
      characterJumping=false;
      landingPulse=1;
      // Stop the temporary idle-pose blend used only while airborne.
      if(airborneArmsAction)airborneArmsAction.fadeOut(0.10);
      playCharacterAction(characterMotion,0.12);
    }
  }
  player.position.x=THREE.MathUtils.clamp(player.position.x,-43,43);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-43,38);
  // Temple wings block side approaches, while the central portal stays open.
  if(player.position.z<-24&&Math.abs(player.position.x)>4.4)player.position.z=-24;
  if(characterReady){
    characterMotion=moving?(running?'Run':'Walk'):'Idle';
    if(!characterJumping)playCharacterAction(characterMotion);
  }
  // Quest progression: enter the temple, recover three seal fragments, claim the relic.
  if(!templeEntered&&player.position.z<-25.2&&Math.abs(player.position.x)<2.45){
    templeEntered=true;
    objective.textContent='Найдите три древние печати внутри храма';
    showToast('Вы вошли в храм. Найдите три светящиеся печати.');
  }
  let nearbyRune=null;
  if(templeEntered&&!gameCompleted){
    for(const rune of runeObjects){
      if(!rune.found&&player.position.distanceTo(rune.group.position)<1.85){nearbyRune=rune;break;}
    }
  }
  if(nearbyRune){
    hint.textContent='E — забрать древнюю печать';
    if(justPressed.KeyE){
      nearbyRune.found=true;runesFound++;nearbyRune.group.visible=false;
      showToast('Древняя печать найдена ('+runesFound+'/3).');
      objective.textContent=runesFound<3?'Найдите древние печати ('+runesFound+'/3)':'Печати собраны — заберите артефакт с алтаря';
    }
  }else if(templeEntered&&runesFound===3&&!relicFound&&player.position.distanceTo(relicGroup.position)<2.35){
    hint.textContent='E — забрать древний артефакт';
    if(justPressed.KeyE){
      relicFound=true;gameCompleted=true;
      objective.textContent='Экспедиция завершена';
      showToast('Вы раскрыли тайну затерянной цивилизации!');
      document.exitPointerLock?.();
      document.querySelector('#win-screen')?.classList.remove('hidden');
    }
  }else if(templeEntered&&!gameCompleted){
    hint.textContent=runesFound<3?'Исследуйте зал · найдите светящиеся печати · E — взаимодействие':'Подойдите к алтарю и заберите артефакт · E';
  }else if(!gameCompleted){
    hint.textContent='WASD — движение · Shift — бег · Мышь — обзор · Пробел — прыжок';
  }
  for(const code in justPressed)delete justPressed[code];
}
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 relic.rotation.y+=dt*.7;relic.position.y=Math.sin(clock.elapsedTime*1.8)*.10;relicGroup.rotation.y+=dt*.22;relicRing.rotation.z+=dt*.42;
 grassWindTime.value=clock.elapsedTime;
 for(const item of tropicalPlantGroups){
   item.plant.rotation.x=item.baseX+Math.sin(clock.elapsedTime*.72+item.phase)*.025;
   item.plant.rotation.z=item.baseZ+Math.cos(clock.elapsedTime*.61+item.phase)*.035;
 }
 waterTex.offset.x=(clock.elapsedTime*.012)%1;waterTex.offset.y=(clock.elapsedTime*.006)%1;
 waterBump.offset.x=waterTex.offset.x;waterBump.offset.y=waterTex.offset.y;
 waterWaveClock.value=clock.elapsedTime;
 waterfallClock.value=clock.elapsedTime;
 fallTexture.offset.y=(clock.elapsedTime*.34)%1;
 waterfall.position.x=fallX+Math.sin(clock.elapsedTime*.65)*.012;
 for(let i=0;i<sprayCount;i++){
   const [x,z,phase,wobble]=sprayBase[i];
   const travel=(clock.elapsedTime*5.2+phase)%fallHeight;
   sprayPositions[i*3]=x+Math.sin(clock.elapsedTime*2.1+wobble)*(.08+travel*.012);
   sprayPositions[i*3+1]=fallTop-travel;
   sprayPositions[i*3+2]=z+Math.cos(clock.elapsedTime*1.7+wobble)*.06;
 }
 sprayGeometry.attributes.position.needsUpdate=true;
 for(let i=0;i<impactCount;i++){
   const [angle,speed,phase,seed]=impactData[i];
   const t=(clock.elapsedTime*.95+phase)%2.4;
   const radius=speed*t*.48;
   impactPositions[i*3]=fallX+Math.cos(angle)*radius;
   impactPositions[i*3+1]=.08+Math.sin(t*Math.PI/2)*(.35+speed*.42);
   impactPositions[i*3+2]=fallZ+Math.sin(angle)*radius;
 }
 impactGeometry.attributes.position.needsUpdate=true;
 fallTexture.offset.y=(clock.elapsedTime*.72)%1;
 innerFallTexture.offset.y=(clock.elapsedTime*.94)%1;
 for(let i=0;i<rivuletMaterials.length;i++)rivuletMaterials[i].map.offset.y=(clock.elapsedTime*(.78+i*.045))%1;
 for(let i=0;i<moteCount;i++){
   const base=moteBase[i],phase=motePhase[i];
   motePositions[i*3]=base[0]+Math.sin(clock.elapsedTime*.22+phase)*.22;
   motePositions[i*3+1]=base[1]+Math.sin(clock.elapsedTime*.48+phase)*.18;
   motePositions[i*3+2]=base[2]+Math.cos(clock.elapsedTime*.19+phase)*.22;
 }
 moteGeometry.attributes.position.needsUpdate=true;
 for(const ring of poolRipples){
   const phase=(clock.elapsedTime*.22+ring.userData.phase)%(Math.PI*2);
   const scale=.35+(phase/(Math.PI*2))*2.4;
   ring.scale.setScalar(scale);
   ring.material.opacity=.20*(1-phase/(Math.PI*2));
 }
 for(const leaf of foliageCanopies){leaf.mesh.rotation.x=leaf.baseX+Math.sin(clock.elapsedTime*.8+leaf.phase)*.018;leaf.mesh.rotation.z=leaf.baseZ+Math.cos(clock.elapsedTime*.7+leaf.phase)*.022;}
 for(const rune of runeObjects){if(!rune.found){rune.crystal.rotation.y+=dt*.65;rune.crystal.position.y=.66+Math.sin(clock.elapsedTime*2.2+rune.index)*.07;rune.group.rotation.y+=dt*.12;}}
 if(started&&!paused){updatePlayer(dt);updateCamera(dt);if(characterMixer)characterMixer.update(dt);}
 else if(!started){camera.position.set(0,5,19);camera.lookAt(0,2,-16);}
 if(characterModel){

   const idleBreath=started&&!paused&&onGround&&!characterJumping&&characterMotion==='Idle';
   characterModel.position.y=characterBaseY+(idleBreath?Math.sin(clock.elapsedTime*2.1)*.006:0);
   const targetLean=characterJumping?-.07:0;
   characterModel.rotation.x+=(targetLean-characterModel.rotation.x)*(1-Math.exp(-9*dt));
   landingPulse=Math.max(0,landingPulse-dt*4.5);
   const base=characterModel.userData.baseScale;
   if(base){const squash=1-landingPulse*.035;characterModel.scale.set(base.x*(1+landingPulse*.012),base.y*squash,base.z*(1+landingPulse*.012));}
 }
 renderer.render(scene,camera);
}
updateCamera(0.016);animate();
const hideLoading=()=>{loading.style.opacity='0';setTimeout(()=>loading.remove(),850);};
setTimeout(hideLoading,1800);
if(characterReady)hideLoading();
