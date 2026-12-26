import * as THREE from 'three';

const scene=new THREE.Scene();scene.background=new THREE.Color(0x88b9df);scene.fog=new THREE.FogExp2(0x91b7d1,.0038);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,1000);camera.position.set(0,7,14);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(renderer.domElement);

const hemi=new THREE.HemisphereLight(0xbfdcff,0x3d4a32,1.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1c4,3.4);sun.position.set(-60,90,35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;sun.shadow.bias=-.0002;scene.add(sun);

const mat=(c,rough=1)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:.05});
const ground=new THREE.Mesh(new THREE.BoxGeometry(180,.8,180),mat(0x4f7f3f));ground.position.y=-.5;ground.receiveShadow=true;scene.add(ground);

function box(w,h,d,m,x,y,z,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o}
// voxel road grid
for(let i=-70;i<=70;i+=20){const r=box(180,.12,11,mat(0x31363b),0,.02,i,false);r.receiveShadow=true;const r2=box(11,.12,180,mat(0x31363b),i,.021,0,false);r2.receiveShadow=true;for(let j=-85;j<85;j+=8){box(.12,.13,3,mat(0xe9dfb7),j,.09,i,false);box(.12,.13,3,mat(0xe9dfb7),i,.09,j,false)}}

const buildings=[];
function building(x,z,w,d,h,color){box(w,h,d,mat(color),x,h/2,z);for(let yy=3;yy<h-1;yy+=3.3)for(let xx=x-w/2+1.5;xx<x+w/2;xx+=3){box(1.5,1.5,.12,mat(0x74b6d1,.2),xx,yy,z+d/2+.07,false);box(1.5,1.5,.12,mat(0x74b6d1,.2),xx,yy,z-d/2-.07,false)}const door=box(2.2,3.2,.15,mat(0x40291c),x,1.6,z+d/2+.1,false);door.userData.door=true;buildings.push({door});}
building(-38,-38,16,14,18,0x6f7e8a);building(-38,38,15,16,24,0x9b9b8d);building(38,-38,18,15,30,0x777c87);building(38,38,14,18,20,0x8b7d67);building(-65,18,12,20,14,0x777d73);building(65,-18,15,20,27,0x858f9b);

// player
const player=new THREE.Group();const body=box(.9,1.5,.55,mat(0x2c66aa),0,2.15,0);player.add(body);const head=box(.75,.75,.75,mat(0xd6a16e),0,3.45,0);player.add(head);const legL=box(.36,.95,.42,mat(0x26384d),-.25,.55,0);const legR=legL.clone();legR.position.x=.25;player.add(legL,legR);const armL=box(.28,1.25,.28,mat(0xd6a16e),-.7,2.1,0);const armR=armL.clone();armR.position.x=.7;player.add(armL,armR);scene.add(player);

const npcs=[],zombies=[];
function humanoid(x,z,color,infected=false){const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.BoxGeometry(.8,1.35,.5),mat(color));torso.position.y=1.8;torso.castShadow=true;g.add(torso);const hd=new THREE.Mesh(new THREE.BoxGeometry(.65,.65,.65),mat(infected?0x78945a:0xc69a73));hd.position.y=3.05;hd.castShadow=true;g.add(hd);for(const sx of [-.28,.28]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.28,.85,.32),mat(infected?0x4b6637:0x28384a));leg.position.set(sx,.55,0);leg.castShadow=true;leg.userData.leg=true;g.add(leg)}for(const sx of [-.55,.55]){const arm=new THREE.Mesh(new THREE.BoxGeometry(.22,1.15,.22),mat(infected?0x78945a:color));arm.position.set(sx,1.75,0);arm.castShadow=true;g.add(arm)}g.position.set(x,.05,z);g.userData={infected,dir:Math.random()*6.28,step:Math.random()*6};scene.add(g);(infected?zombies:npcs).push(g);return g}
for(let i=0;i<10;i++)humanoid(-75+Math.random()*150,-75+Math.random()*150,[0xd85252,0x4b88b8,0xd3a52e][i%3]);
for(let i=0;i<7;i++)humanoid(-60+Math.random()*120,-60+Math.random()*120,0x78945a,true);

// under-construction buildings and robots
const robot=new THREE.Group();
for(const [x,y,z,w,h,d,c] of [[0,3,0,5,6,4,0x6a7782],[0,7,0,3,4,3,0x7e8d99],[-3,3,0,1.4,5,1.4,0x596875],[3,3,0,1.4,5,1.4,0x596875],[-2,.8,0,2,2.5,2,0x4f5c66],[2,.8,0,2,2.5,2,0x4f5c66]]){const p=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,.35));p.position.set(x,y,z);p.castShadow=true;p.receiveShadow=true;robot.add(p)}for(const x of [-1.5,1.5]){const eye=new THREE.Mesh(new THREE.BoxGeometry(.7,.35,.15),new THREE.MeshBasicMaterial({color:0xff3b24}));eye.position.set(x,7.2,1.55);robot.add(eye)}robot.position.set(18,.1,-18);scene.add(robot);

// crane construction and block stacks
for(let i=0;i<6;i++)box(2,2,2,mat(0xb0a46e),-14+i*3,1,-52,false);

const keys={};let yaw=0,pitch=-.22,inMecha=false,selected=0,storm=false,autoWeather=0,rain;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code.startsWith('Digit'))select(+e.code.slice(-1)-1);if(e.code==='KeyE')toggleMecha();if(e.code==='KeyF')useTool();if(e.code==='KeyV')pitch=pitch===-.22?-1.0:-.22});addEventListener('keyup',e=>keys[e.code]=false);
let dragging=false;addEventListener('pointerdown',e=>{if(e.target.closest('#hud')&&e.target.closest('.slot'))return;dragging=true});addEventListener('pointerup',()=>dragging=false);addEventListener('pointermove',e=>{if(dragging){yaw-=e.movementX*.0025;pitch-=e.movementY*.002;pitch=Math.max(-1.2,Math.min(.35,pitch))}});
function select(i){selected=(i+5)%5;document.querySelectorAll('.slot').forEach((s,j)=>s.classList.toggle('selected',j===selected));}
document.querySelectorAll('.slot').forEach(s=>s.onclick=()=>select(+s.dataset.slot));
function toggleMecha(){const d=player.position.distanceTo(robot.position);if(!inMecha&&d<14){inMecha=true;player.visible=false;document.getElementById('mechaStatus').textContent='ON';showMsg('ROBOT gigante ativado — lasers: 5')}else if(inMecha){inMecha=false;player.visible=true;player.position.copy(robot.position).add(new THREE.Vector3(7,0,7));document.getElementById('mechaStatus').textContent='OFF';showMsg('Você saiu do robô')}else showMsg('Aproxime-se do robô gigante')}
function showMsg(t){const m=document.getElementById('msg');m.textContent=t;m.classList.add('show');clearTimeout(showMsg.t);showMsg.t=setTimeout(()=>m.classList.remove('show'),2200)}

const effects=[];function addEffect(pos,type){const g=new THREE.Group();if(type===4){for(const sx of [-1,1]){const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,35,10),new THREE.MeshBasicMaterial({color:0xff2727,transparent:true,opacity:.8}));beam.position.set(sx,17,0);beam.rotation.x=Math.PI/2;g.add(beam)}g.position.copy(pos)}else if(type===3){for(let i=0;i<15;i++){const p=new THREE.Mesh(new THREE.ConeGeometry(.7,2.5,8),new THREE.MeshBasicMaterial({color:0x9bdedc,wireframe:true,transparent:true,opacity:.55}));p.position.set((i%5-2)*1.3,i*.7,(Math.floor(i/5)-1)*1.3);g.add(p)}g.position.copy(pos)}else{const c=[0x5dd64b,0x72ff99,0x62ccff,0xffffff,0xff3a20][type];for(let i=0;i<45;i++){const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.18+i*.015,0),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8}));p.position.set((Math.random()-0.5)*8,Math.random()*5,(Math.random()-0.5)*8);p.userData.v=1+Math.random()*3;g.add(p)}g.position.copy(pos)}g.userData.life=type===3?5:2.5;scene.add(g);effects.push(g)}
function useTool(){const pos=inMecha?robot.position.clone():player.position.clone();addEffect(pos,selected);if(selected===4&&inMecha){for(const z of zombies){if(z.position.distanceTo(pos)<18)z.userData.health=(z.userData.health||3)-3}}if(selected===0){for(const z of zombies)if(z.position.distanceTo(pos)<12)scene.remove(z)}showMsg(['Bomba nuclear detonada!','Nuvem ácida lançada!','Congelamento ativado!','Tornado criado!','Laser disparado!'][selected])}

// rain and lightning
rain=new THREE.Group();const rainGeo=new THREE.BufferGeometry(),pos=[];for(let i=0;i<900;i++)pos.push((Math.random()-0.5)*160,Math.random()*70,(Math.random()-0.5)*160);rainGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rain.add(new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xaad8ff,size:.09,transparent:true,opacity:.75})));scene.add(rain);rain.visible=false;

const clock=new THREE.Clock();let moveVel=new THREE.Vector3(),weatherTime=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  autoWeather+=dt;if(autoWeather>18){autoWeather=0;storm=!storm;rain.visible=storm;document.getElementById('weatherName').textContent=storm?'🌧️ Tempestade':'☀️ Céu claro'}
  if(storm&&Math.random()<.004){scene.background.setHex(Math.random()<.5?0xddeeff:0x6f7b91);sun.intensity=.8}else if(storm){sun.intensity=.65}else{scene.background.setHex(t%40>20?0x88b9df:0x88b9df);sun.intensity=3.4}
  if(rain.visible){const a=rain.children[0].geometry.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]-=38*dt;if(a[i]<0)a[i]=70}}if(rain.children[0]) rain.children[0].geometry.attributes.position.needsUpdate=true;

  const active=inMecha?robot:player;const moving=keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD;const speed=(keys.ShiftLeft?15:8)*dt;
  let forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));let right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let desire=new THREE.Vector3();if(keys.KeyW)desire.add(forward);if(keys.KeyS)desire.sub(forward);if(keys.KeyA)desire.sub(right);if(keys.KeyD)desire.add(right);if(desire.lengthSq())desire.normalize();desire.multiplyScalar(speed);
  const nx=THREE.MathUtils.clamp(active.position.x+desire.x,-82,82),nz=THREE.MathUtils.clamp(active.position.z+desire.z,-82,82);active.position.x=nx;active.position.z=nz;
  if(inMecha){robot.rotation.y=yaw;robot.position.y=.1}else{player.rotation.y=yaw;const walk=moving?Math.sin(t*11)*.28:0;legL.rotation.x=walk;legR.rotation.x=-walk;armL.rotation.x=-walk;armR.rotation.x=walk}

  // NPC and zombie AI
  for(const g of npcs){g.userData.dir+=(Math.random()-.5)*dt*.8;g.position.x+=Math.cos(g.userData.dir)*dt*.9;g.position.z+=Math.sin(g.userData.dir)*dt*.9;g.position.x=Math.max(-82,Math.min(82,g.position.x));g.position.z=Math.max(-82,Math.min(82,g.position.z));g.rotation.y=-g.userData.dir}
  for(const g of zombies){const target=active.position.clone();const dist=g.position.distanceTo(target);if(dist<22&&dist>1){g.lookAt(target.x,g.position.y,target.z);g.position.x+=(target.x-g.position.x)*dt*.55;g.position.z+=(target.z-g.position.z)*dt*.55}g.userData.step+=dt*5;g.children.forEach(c=>{if(c.userData.leg)c.rotation.x=Math.sin(g.userData.step)*.25})}
  // camera: third person or top-down
  if(pitch===-1.0){camera.position.lerp(new THREE.Vector3(active.position.x,38,active.position.z+18),.12);camera.lookAt(active.position.x,0,active.position.z)}else{const desired=new THREE.Vector3(active.position.x+Math.sin(yaw)*12,active.position.y+(inMecha?9:6)+Math.sin(pitch)*8,active.position.z+Math.cos(yaw)*12);camera.position.lerp(desired,.12);camera.lookAt(active.position.x,inMecha?5:2,active.position.z)}
  rain.position.copy(camera.position);rain.position.y=0;
  for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.userData.life-=dt;e.rotation.y+=dt*2;if(e.userData.life<=0){scene.remove(e);effects.splice(i,1)}}
  document.getElementById('zcount').textContent=zombies.length;document.getElementById('clock').textContent=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  renderer.render(scene,camera)
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
