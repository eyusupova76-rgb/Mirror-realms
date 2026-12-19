import * as THREE from 'three';
import './style.css';

const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();
if (tg?.themeParams?.bg_color) document.documentElement.style.setProperty('--tg-bg', tg.themeParams.bg_color);

const sceneRoot = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#e9edf1');
scene.fog = new THREE.Fog('#e9edf1', 18, 42);

const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 3.4, 7.5);

const renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
sceneRoot.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0xb6c0cc, 2.0));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(-5, 9, 5); keyLight.castShadow = true; scene.add(keyLight);
const fillLight = new THREE.PointLight(0xdce8ff, 55, 18); fillLight.position.set(4, 5, -3); scene.add(fillLight);

const mat = (color, roughness=0.8, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const floorMat = mat('#f5f6f7');
const wallMat = mat('#ffffff');
const trimMat = mat('#dce0e5');
const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat);
floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; scene.add(floor);

function wall(w,h,x,y,z,ry=0){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,0.22), wallMat);
  m.position.set(x,y,z); m.rotation.y=ry; m.receiveShadow=true; m.castShadow=true; scene.add(m); return m;
}
// Open-front gallery room, with side walls and rear wall
wall(16,5.5,0,2.75,-7.5);
wall(15,5.5,-8,2.75,0,Math.PI/2);
wall(15,5.5,8,2.75,0,Math.PI/2);
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(16,15), mat('#fafbfc'));
ceiling.rotation.x=Math.PI/2; ceiling.position.set(0,5.5,0); scene.add(ceiling);
// Minimal gallery light rails
for(let x=-5;x<=5;x+=2.5){
  const rail=new THREE.Mesh(new THREE.BoxGeometry(.045,.045,12),mat('#c7cdd4',.35,.45));
  rail.position.set(x,5.25,-1); scene.add(rail);
  const lamp=new THREE.SpotLight(0xffffff,85,9,Math.PI/5,.5,1.4);
  lamp.position.set(x,5.05,-1); lamp.target.position.set(x,1.2,-3); scene.add(lamp,lamp.target);
}
for(let x=-7.7;x<=7.7;x+=1.1){
  const base=new THREE.Mesh(new THREE.BoxGeometry(.035,.12,14.8),trimMat);
  base.position.set(x,.06,0); scene.add(base);
}

const paintings=[];
function makePainting(texture, x, y, z, rotationY=0, width=1.55, height=1.9){
  const group=new THREE.Group(); group.position.set(x,y,z); group.rotation.y=rotationY; scene.add(group);
  const frame=new THREE.Mesh(new THREE.BoxGeometry(width+.18,height+.18,.12),mat('#b8a17d',.38,.35));
  frame.castShadow=true; group.add(frame);
  const backing=new THREE.Mesh(new THREE.BoxGeometry(width,height,.04),mat('#252a34'));
  backing.position.z=.075; group.add(backing);
  const picture=new THREE.Mesh(new THREE.PlaneGeometry(width-.08,height-.08),new THREE.MeshBasicMaterial({map:texture}));
  picture.position.z=.102; group.add(picture);
  paintings.push(group); return group;
}
function placeholderTexture(color, label){
  const c=document.createElement('canvas'); c.width=512;c.height=640;
  const ctx=c.getContext('2d'); ctx.fillStyle=color;ctx.fillRect(0,0,512,640);
  ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(250,260,145,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#555b65';ctx.font='bold 30px sans-serif';ctx.textAlign='center';ctx.fillText(label,256,560);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const artColors=['#f4dce4','#dce5ed','#e8dfd4','#e3e9e6','#e8e0ef','#f0e7dc'];
for(let i=0;i<6;i++){
  const side=i<3? -1:1, idx=i%3;
  const tex=placeholderTexture(artColors[i],`ARTWORK 0${i+1}`);
  if(side===-1) makePainting(tex,-7.86,2.45,-5.4+idx*4.2,Math.PI/2);
  else makePainting(tex,7.86,2.45,-5.4+idx*4.2,-Math.PI/2);
}
for(let i=0;i<3;i++) makePainting(placeholderTexture(artColors[i+2],`GALLERY 0${i+1}`),-5.1+i*5.1,2.45,-7.36,0,1.5,1.8);

// Four stylized temporary 3D avatars. Replace with rigged GLB models in the next production pass.
const avatarSpecs=[
 {name:'Hana',hair:'#f4a9c1',coat:'#fff7f8',accent:'#f08eae'},
 {name:'Yuki',hair:'#454650',coat:'#f7f8fa',accent:'#dce5ed'},
 {name:'Ren',hair:'#f3eee5',coat:'#333640',accent:'#ed9a4b'},
 {name:'Sora',hair:'#f8f8fa',coat:'#eaf1f6',accent:'#b9d7e9'}
];
const avatars=[];
function createAvatar(spec){
 const g=new THREE.Group();
 const skin=mat('#f5d6c8'), hair=mat(spec.hair), coat=mat(spec.coat), accent=mat(spec.accent);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.55,4,8),coat);body.position.y=.92;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.39,24,18),skin);head.position.y=1.72;head.scale.set(1,.94,.88);head.castShadow=true;g.add(head);
 const fringe=new THREE.Mesh(new THREE.SphereGeometry(.4,20,14),hair);fringe.position.set(0,1.91,.08);fringe.scale.set(1,.55,.92);g.add(fringe);
 for(const x of [-.15,.15]){
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,12,10),mat('#4b3033'));eye.position.set(x,1.73,.345);g.add(eye);
 }
 for(const x of [-.17,.17]){
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.34,3,6),coat);leg.position.set(x,.32,0);g.add(leg);
  const shoe=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),accent);shoe.position.set(x,.12,.07);shoe.scale.set(1,.65,1.3);g.add(shoe);
 }
 const earMat=spec.name==='Hana'?accent:coat;
 if(spec.name==='Hana'||spec.name==='Yuki'){
  for(const x of [-.22,.22]){
   const ear=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.42,4,8),earMat);
   ear.position.set(x,2.25,0);ear.rotation.z=x<0?-.18:.18;g.add(ear);
  }
 } else {
  const hood=new THREE.Mesh(new THREE.SphereGeometry(.43,20,16),coat);hood.position.set(0,1.95,-.03);hood.scale.set(1.05,.9,.9);g.add(hood);
  // keep face visible by placing hood behind the head
 }
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 return g;
}
avatarSpecs.forEach((s,i)=>{const a=createAvatar(s);a.visible=i===0;a.position.set(0,0,1);scene.add(a);avatars.push(a);});
let activeAvatar=0;

const player={x:0,z:1,yaw:0};
let camYaw=0, camPitch=.25, camDistance=5.2;
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
let drag=null;
renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 camYaw-=dx*.006;camPitch=Math.max(-.05,Math.min(.85,camPitch+dy*.004));
 drag.x=e.clientX;drag.y=e.clientY;
});
renderer.domElement.addEventListener('pointerup',()=>drag=null);
renderer.domElement.addEventListener('wheel',e=>{camDistance=Math.max(2.5,Math.min(9,camDistance+e.deltaY*.005));},{passive:true});

let joy={x:0,y:0};const joyEl=document.querySelector('#joystick'),stick=document.querySelector('#stick');
function joyMove(e){
 const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 const dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy),max=23,scale=len>max?max/len:1;
 joy.x=dx*scale/max;joy.y=dy*scale/max;
 stick.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;
}
joyEl.addEventListener('pointerdown',e=>{joyEl.setPointerCapture(e.pointerId);joyMove(e);});
joyEl.addEventListener('pointermove',e=>{if(e.buttons)joyMove(e);});
function resetJoy(){joy={x:0,y:0};stick.style.transform='translate(0,0)';}
joyEl.addEventListener('pointerup',resetJoy);joyEl.addEventListener('pointercancel',resetJoy);

document.querySelectorAll('.character').forEach(btn=>btn.addEventListener('click',()=>{
 activeAvatar=Number(btn.dataset.character);
 avatars.forEach((a,i)=>a.visible=i===activeAvatar);
 document.querySelectorAll('.character').forEach(b=>b.classList.toggle('active',b===btn));
 showToast(`${avatarSpecs[activeAvatar].name} tanlandi`);
}));

function showToast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2200);}
const input=document.querySelector('#imageInput');
document.querySelector('#uploadBtn').addEventListener('click',()=>input.click());
input.addEventListener('change',async()=>{
 const selected=[...input.files].slice(0,12);
 for(const file of selected){
  if(!file.type.startsWith('image/'))continue;
  const url=URL.createObjectURL(file);
  const tex=await new THREE.TextureLoader().loadAsync(url);tex.colorSpace=THREE.SRGBColorSpace;
  const n=paintings.length, side=n%2===0?-1:1, slot=Math.floor(n/2)%3;
  if(side===-1)makePainting(tex,-7.86,2.45,-5.4+slot*4.2,Math.PI/2,1.55,1.9);
  else makePainting(tex,7.86,2.45,-5.4+slot*4.2,-Math.PI/2,1.55,1.9);
 }
 input.value='';
 showToast(`${selected.length} ta rasm muzeyga qo‘shildi`);
});

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 let forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;
 let strafe=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;
 const len=Math.hypot(forward,strafe)||1;forward/=len;strafe/=len;
 const speed=3.0*dt;
 player.x+=(-Math.sin(camYaw)*forward+Math.cos(camYaw)*strafe)*speed;
 player.z+=(-Math.cos(camYaw)*forward-Math.sin(camYaw)*strafe)*speed;
 player.x=THREE.MathUtils.clamp(player.x,-6.8,6.8);
 player.z=THREE.MathUtils.clamp(player.z,-6.5,6.5);
 const avatar=avatars[activeAvatar];avatar.position.set(player.x,0,player.z);
 if(Math.abs(forward)+Math.abs(strafe)>.05){avatar.rotation.y=Math.atan2(strafe,forward)+camYaw;avatar.position.y=Math.abs(Math.sin(performance.now()*.012))*.035;}
 const target=new THREE.Vector3(player.x,1.25,player.z);
 const horizontal=camDistance*Math.cos(camPitch);
 camera.position.set(player.x+Math.sin(camYaw)*horizontal,1.25+camDistance*Math.sin(camPitch),player.z+Math.cos(camYaw)*horizontal);
 camera.lookAt(target);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
