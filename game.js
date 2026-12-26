import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#game'), scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x91a8ad,.006);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,900);
const clock=new THREE.Clock();

scene.background=new THREE.Color(0x92aeb8);
const hemi=new THREE.HemisphereLight(0xbad8ff,0x27351f,1.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe1a3,3.4);sun.position.set(-90,140,70);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=150;sun.shadow.camera.bottom=-150;scene.add(sun);

const mat=(c,r=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:r?0.15:0});
const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,700),mat(0x3d4a38,.95));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
// Roads and avenue grid
for(let i=-300;i<=300;i+=45){box(700,.12,16,mat(0x20272a,.9),0,.06,i);box(16,.13,700,mat(0x20272a,.9),i,.07,0)}
for(let i=-225;i<=225;i+=45){box(700,.13,1.2,mat(0xd6b56a,.8),0,.08,i+6);box(1.2,.14,700,mat(0xd6b56a,.8),i+6,.09,0)}

function building(x,z,w,d,h,accent=0x52636c){
  const base=box(w,h,d,mat(accent,.55),x,h/2,z);
  // windows
  for(let yy=3;yy<h-1;yy+=4)for(let xx=-w/2+2.5;xx<w/2;xx+=4.5){const win=box(2.2,1.5,.12,mat(0x9ac4ce,.25),x+xx,yy,z+d/2+.07);const win2=box(2.2,1.5,.12,mat(0x9ac4ce,.25),x+xx,yy,z-d/2-.07)}
  box(w+.8,.5,d+.8,mat(0x2c383c,.7),x,h+.25,z);return base;
}
building(-135,-115,38,38,38);building(-85,-115,30,38,54);building(-35,-115,36,38,30,0x655f55);
building(75,-120,42,42,62,0x4e6268);building(140,-120,34,34,44);building(210,-120,45,45,30,0x665c50);
building(-220,55,42,42,50);building(-160,55,34,34,34,0x645a50);building(-100,55,44,44,58);building(110,55,45,45,48);building(175,55,36,36,70);building(220,55,38,38,40);
// Rooftop and street details
const streetObjects=[];
for(let i=-270;i<270;i+=90){for(let j of [-23,23]){const trunk=box(.8,3,.8,mat(0x5a3c25,.95),i,1.5,j);const crown=new THREE.Mesh(new THREE.ConeGeometry(3.2,7,7),mat(0x2d5a35,.9));crown.position.set(i,6,j);crown.castShadow=true;scene.add(crown)}}
for(let i=-180;i<=180;i+=90){const pole=box(.25,8,.25,mat(0x333a3b,.7),i,4,31);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.55,8,8),new THREE.MeshBasicMaterial({color:0xffd27a}));lamp.position.set(i,8,31);scene.add(lamp)}

// Avatar
function makePerson(zombie=false,armor=false){
 const g=new THREE.Group(), skin=zombie?0x7eb77a:0xb98a63, cloth=zombie?0x5d713e:(armor?0x26394b:0x345a70);
 const torso=box(1.2,1.7,.7,mat(cloth,.8),0,2.7,0);g.add(torso);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.82,.82,.82),mat(skin,.85));head.position.y=4.15;g.add(head);
 for(const side of [-1,1]){const leg=box(.42,1.55,.46,mat(zombie?0x4b633c:0x202b33,.9),side*.38,.85,0);leg.userData.side=side;g.add(leg);const arm=box(.38,1.55,.38,mat(skin,.85),side*.82,2.65,0);arm.userData.arm=true;g.add(arm)}
 g.userData.legs=g.children.filter(c=>c.geometry&&c.geometry.parameters?.height===1.55&&!c.userData.arm);g.userData.arms=g.children.filter(c=>c.userData.arm);scene.add(g);return g;
}
// player's explicit Minecraft-like low-poly body
const player=makePerson(false,false);player.position.set(0,0,0);

const npcs=[], zombies=[];
for(let i=0;i<8;i++){const n=makePerson(false,i%3==0);n.position.set(-210+i*55,.05,-2+(i%2)*18);n.userData.target=new THREE.Vector3(n.position.x,n.position.y,n.position.z);n.userData.speed=.006+i*.0005;npcs.push(n)}
for(let i=0;i<10;i++){const z=makePerson(true,false);z.position.set(-180+i*38,.05,75+(i%3)*18);z.userData.speed=.018+i*.001;zombies.push(z)}

// Giant controllable mech
const mech=new THREE.Group();scene.add(mech);
function mechBox(w,h,d,m,x,y,z,parent=mech){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
mechBox(13,17,12,mat(0x37434a,.38),0,10,0);mechBox(16,4,15,mat(0x20282c,.45),0,20,0);
mechBox(5,18,5,mat(0x59666a,.5),-7,7,0);mechBox(5,18,5,mat(0x59666a,.5),7,7,0);
mechBox(4,10,4,mat(0x30383c,.5),-7,17,0);mechBox(4,10,4,mat(0x30383c,.5),7,17,0);
mechBox(9,7,9,mat(0x526169,.38),0,25,0);mechBox(4,2,7,mat(0xff5638,.25),-3,25,5);mechBox(4,2,7,mat(0xff5638,.25),3,25,5);
mech.position.set(220,0,210);mech.visible=false;

const keys={}, mobile={};addEventListener('keydown',e=>{keys[e.code]=true;if(e.code.startsWith('Digit'))selectItem(+e.code.slice(-1))});addEventListener('keyup',e=>keys[e.code]=false);
let yaw=0,pitch=-.12,controlled=false,view='third',selected=1,gameStarted=false;
addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){yaw-=e.movementX*.0025;pitch-=e.movementY*.0018;pitch=Math.max(-1.25,Math.min(.55,pitch))}});
canvas.addEventListener('click',()=>gameStarted&&canvas.requestPointerLock());

function selectItem(n){selected=n;document.querySelectorAll('.slot').forEach((e,i)=>e.classList.toggle('active',i===n-1));toast(document.querySelectorAll('.slot')[n-1].dataset.item)}
document.querySelectorAll('.slot').forEach((e,i)=>e.addEventListener('pointerdown',()=>selectItem(i+1)));
document.querySelector('#cameraBtn').addEventListener('click',()=>{view=view==='third'?'first':'third';document.querySelector('#cameraBtn b').textContent=view==='third'?'3ª PESSOA':'1ª PESSOA'});
document.querySelector('#play').addEventListener('click',()=>{gameStarted=true;document.querySelector('#start').style.transform='translateX(-100%)';setTimeout(()=>document.querySelector('#start').style.display='none',600);canvas.requestPointerLock();toast('BEM-VINDO À NEO DISTRICT')});
document.querySelectorAll('.dpad button').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',()=>keys[k]=true);b.addEventListener('pointerup',()=>keys[k]=false)});document.querySelector('#jump').addEventListener('pointerdown',()=>keys.KeyV=true);

function toast(t){const e=document.querySelector('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)}
let playerY=0,vy=0;
addEventListener('keydown',e=>{if(e.code==='KeyE')toggleMech();if(e.code==='Space')shoot();if(e.code==='KeyV'){if(playerY<=.02)vy=7.2}});

function toggleMech(){if(controlled){controlled=false;mech.visible=false;player.position.copy(mech.position.clone().add(new THREE.Vector3(-9,0,0)));toast('SAIU DO ROBÔ')}else if(player.position.distanceTo(mech.position)<18){controlled=true;mech.visible=true;toast('ROBÔ DESTRUIDOR ATIVADO')}}

function shoot(){
 const target=controlled?mech.position:player.position.clone();
 const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
 if(selected===4){atomic(target)}else if(selected===3){freeze(target)}else if(selected===5){laser(target,dir)}else if(selected===2){acid(target)}else{pistol(target,dir)}
}
function pistol(target,dir){const b=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),new THREE.MeshBasicMaterial({color:0xffe6a2}));b.position.copy(target).add(new THREE.Vector3(0,2.7,0));b.userData.vel=dir.multiplyScalar(1.4);scene.add(b);projectiles.push(b)}
const projectiles=[];
function acid(target){blast(target,0x66d45e,9,'TÔXICO')}
function freeze(target){blast(target,0x72dfff,10,'GEO FREEZE')}
function atomic(target){blast(target,0xf1b544,30,'BOMBA ATÔMICA');scene.background.set(0x73594b)}
function laser(target,dir){const beam=box(.12,.12,30,new THREE.MeshBasicMaterial({color:0xff3b27}),target.x+dir.x*15,5,target.z+dir.z*15);beam.rotation.y=yaw;setTimeout(()=>scene.remove(beam),120)}
function blast(pos,c,r,name){toast(name);const ring=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55,wireframe:true}));ring.position.copy(pos).add(new THREE.Vector3(0,2,0));ring.userData.expand=r;scene.add(ring);for(let i=0;i<12;i++){const spark=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),new THREE.MeshBasicMaterial({color:c}));spark.position.copy(pos).add(new THREE.Vector3((Math.random()-1)*r,Math.random()*8,(Math.random()-1)*r));scene.add(spark);setTimeout(()=>scene.remove(spark),700)}setTimeout(()=>scene.remove(ring),900)}

// rain
const rainGeo=new THREE.BufferGeometry(), rainPos=[];for(let i=0;i<900;i++)rainPos.push((Math.random()-1)*350,Math.random()*80,(Math.random()-1)*350);rainGeo.setAttribute('position',new THREE.Float32BufferAttribute(rainPos,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xb6d9ff,size:.18,transparent:true,opacity:.7}));scene.add(rain);let raining=true;

function updateProjectiles(){for(let i=projectiles.length-1;i>=0;i--){const b=projectiles[i];b.position.add(b.userData.vel);if(Math.abs(b.position.x)>350||Math.abs(b.position.z)>350){scene.remove(b);projectiles.splice(i,1)}}}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.033),t=clock.elapsedTime;
 const car=controlled?mech:player;
 let forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);
 const len=Math.hypot(forward,side)||1;forward/=len;side/=len;
 const speed=(keys.ShiftLeft?15:8)*dt;
 if(forward||side){const dx=side*Math.cos(yaw)+forward*Math.sin(yaw),dz=side*-Math.sin(yaw)+forward*Math.cos(yaw);car.position.x+=dx*speed;car.position.z+=dz*speed;car.position.x=Math.max(-330,Math.min(330,car.position.x));car.position.z=Math.max(-330,Math.min(330,car.position.z));if(!controlled){const walk=Math.sin(t*11);player.children.forEach(c=>{if(c.userData.side)c.rotation.x=walk*.65*c.userData.side;if(c.userData.arm)c.rotation.x=-walk*.45*c.userData.side});}}
 // friction / damping and jump integration
 vy-=18*dt;playerY+=vy*dt;if(playerY<0){playerY=0;vy=0}
 if(!controlled)player.position.y=playerY;
 // NPC wandering and mild construction behavior
 npcs.forEach((n,i)=>{n.rotation.y+=.01*Math.sin(t*.2+i);n.position.x+=Math.sin(t*.18+i)*n.userData.speed;n.position.z+=Math.cos(t*.15+i*.7)*n.userData.speed;if(n.position.x>255)n.position.x=-255});
 // zombies pursue player
 zombies.forEach(z=>{const d=z.position.distanceTo(player.position);if(d<65){const dir=player.position.clone().sub(z.position).setY(0).normalize();z.position.addScaledVector(dir,z.userData.speed);z.lookAt(player.position)}});
 // mech patrol/destruction mode when unoccupied
 if(mech.visible&&!controlled){mech.position.x-=.015;if(mech.position.x<-260)mech.position.x=260}
 // rain and daylight cycle
 if(raining){const a=rain.geometry.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]-=1.2;if(a[i]<0)a[i]=80}rain.geometry.attributes.position.needsUpdate=true}
 rain.visible=raining;
 const camTarget=controlled?mech.position.clone().add(new THREE.Vector3(0,22,0)):player.position.clone().add(new THREE.Vector3(0,4,0));
 if(view==='third'){const off=new THREE.Vector3(-Math.sin(yaw)*12,7+pitch*6,-Math.cos(yaw)*12);camera.position.lerp(camTarget.clone().add(off),.09)}else camera.position.lerp(camTarget.clone().add(new THREE.Vector3(0,1,0)),.15);
 camera.lookAt(camTarget.clone().add(new THREE.Vector3(Math.sin(yaw)*20,-pitch*8,Math.cos(yaw)*20)));
 updateProjectiles();
 // map
 const map=document.querySelector('#map'),ctx=map.getContext('2d');ctx.fillStyle='#102025';ctx.fillRect(0,0,190,190);ctx.strokeStyle='#526166';ctx.lineWidth=2;for(let i=20;i<190;i+=28){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,190);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(190,i);ctx.stroke()}zombies.forEach(z=>{ctx.fillStyle='#78a35e';ctx.beginPath();ctx.arc(95+(z.position.x/350)*95,95+(z.position.z/350)*95,2,0,7);ctx.fill()});npcs.forEach(n=>{ctx.fillStyle='#71b9d1';ctx.beginPath();ctx.arc(95+(n.position.x/350)*95,95+(n.position.z/350)*95,2,0,7);ctx.fill()});ctx.fillStyle='#ffc85a';ctx.beginPath();ctx.arc(95+(player.position.x/350)*95,95+(player.position.z/350)*95,4,0,7);ctx.fill();
 if(zombies.some(z=>z.position.distanceTo(player.position)<8)){const hpEl=document.querySelector('#hp');hpEl.textContent=Math.max(0,+hpEl.textContent-1);document.querySelector('#hpBar').style.width=hpEl.textContent+'%';document.querySelector('#damage').style.borderWidth='10px';setTimeout(()=>document.querySelector('#damage').style.borderWidth='0',80)}
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
