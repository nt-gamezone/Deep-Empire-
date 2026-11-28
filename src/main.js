import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createWorld, makeBuilding, makeUnit } from "./world.js";
import { GameState } from "./systems.js";

const wrap=document.getElementById("scene-wrap");
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8bb9c9);scene.fog=new THREE.Fog(0x8bb9c9,55,130);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,500);
camera.position.set(43,39,48);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
wrap.prepend(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;controls.dampingFactor=.06;controls.maxPolarAngle=Math.PI*.47;controls.minDistance=22;controls.maxDistance=95;
scene.add(new THREE.HemisphereLight(0xd7efff,0x40553a,2.0));
const sun=new THREE.DirectionalLight(0xffe0b0,2.5);sun.position.set(-25,45,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;scene.add(sun);
const {islandGroup}=createWorld(scene);
const state=new GameState();
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const ground=new THREE.Mesh(new THREE.PlaneGeometry(38,32),new THREE.MeshBasicMaterial({visible:false}));ground.rotation.x=-Math.PI/2;ground.position.y=.12;scene.add(ground);
const buildings=[],units=[];let selected="townhall",mode="build",paused=false,day=true,dayCount=1,minute=480;
const ghost=makeBuilding("townhall");ghost.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.45;}});ghost.visible=false;scene.add(ghost);
const costs={townhall:{gold:100,wood:50},house:{gold:60,wood:30},lumber:{gold:80,wood:20},factory:{gold:120,wood:40},port:{gold:150,wood:60},airbase:{gold:180,wood:80}};
const unitCosts={patrol:{gold:100,steel:30},frigate:{gold:220,steel:80},fighter:{gold:250,steel:60},tank:{gold:180,steel:70}};
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2100);}
function updateHUD(){for(const k of ["gold","wood","steel","energy"])document.getElementById(k).textContent=Math.floor(state.resources[k]);document.getElementById("territoryProgress").style.width=Math.min(100,15+buildings.length*8)+"%";}
function setMission(title,desc){document.getElementById("missionTitle").textContent=title;document.getElementById("missionText").textContent=desc;}
function setMode(next){mode=next;document.querySelectorAll(".bottom-dock").forEach(x=>x.classList.add("hidden"));document.getElementById(({build:"buildDock",army:"armyDock",research:"researchDock",world:"worldDock"})[next]).classList.remove("hidden");ghost.visible=next==="build";}
function chooseBuilding(type,button){selected=type;ghost.traverse(o=>{if(o.isMesh)ghost.remove(o);});const fresh=makeBuilding(type);ghost.add(...fresh.children);ghost.userData.buildingType=type;document.querySelectorAll("#buildDock .build-card").forEach(b=>b.classList.toggle("selected",b===button));}
document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".nav-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");setMode(b.dataset.tab);}));
document.querySelectorAll("#buildDock [data-building]").forEach(b=>b.addEventListener("click",()=>chooseBuilding(b.dataset.building,b)));
document.querySelectorAll("#armyDock [data-unit]").forEach(b=>b.addEventListener("click",()=>deployUnit(b.dataset.unit)));
document.querySelectorAll("[data-research]").forEach(b=>b.addEventListener("click",()=>{const r=b.dataset.research;if(state.researched.has(r)){toast("TECHNOLOGY ALREADY RESEARCHED");return;}const cost={gold:r==="economy"?200:r==="naval"?250:300,steel:r==="economy"?0:r==="naval"?80:100};if(!state.spend(cost)){toast("NOT ENOUGH RESOURCES");return;}state.researched.add(r);toast("RESEARCH COMPLETE: "+r.toUpperCase());updateHUD();b.disabled=true;b.style.opacity=.45;}));
function placeBuilding(x,z){const c=costs[selected];if(!state.spend(c)){toast("NOT ENOUGH RESOURCES");return;}const b=makeBuilding(selected);b.position.set(x,.25,z);scene.add(b);buildings.push(b);updateHUD();if(selected==="townhall")setMission("EMPIRE ESTABLISHED","Your capital is ready. Build an economy and expand your forces.");else if(buildings.length>=4)setMission("GROWING POWER","Your island is developing. Establish a port and an airbase.");toast(selected.toUpperCase()+" CONSTRUCTED");}
function deployUnit(type){const c=unitCosts[type];if(!state.spend(c)){toast("NOT ENOUGH RESOURCES");return;}const u=makeUnit(type);const angle=units.length*1.8;u.position.set(type==="fighter"?Math.cos(angle)*7:Math.cos(angle)*20,type==="fighter"?7:.15,type==="fighter"?Math.sin(angle)*7:Math.sin(angle)*18);if(type==="fighter")u.rotation.y=-angle;scene.add(u);units.push({mesh:u,type,angle});updateHUD();toast(type.toUpperCase()+" DEPLOYED");}
function onPointerMove(e){const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObject(ground)[0];if(hit&&ghost.visible){const p=hit.point;ghost.position.set(Math.round(p.x/3)*3,.25,Math.round(p.z/3)*3);ghost.visible=true;}}
function onPointerDown(e){if(e.target.closest("button"))return;const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObject(ground)[0];if(hit&&mode==="build"){const p=hit.point;if(Math.abs(p.x)<16&&Math.abs(p.z)<14)placeBuilding(Math.round(p.x/3)*3,Math.round(p.z/3)*3);else toast("BUILD WITHIN YOUR ISLAND");}}
renderer.domElement.addEventListener("pointermove",onPointerMove);renderer.domElement.addEventListener("pointerdown",onPointerDown);
document.getElementById("pauseBtn").onclick=()=>{paused=!paused;document.getElementById("pauseBtn").textContent=paused?"▶":"Ⅱ";toast(paused?"GAME PAUSED":"GAME RESUMED");};
document.getElementById("dayBtn").onclick=()=>{day=!day;sun.intensity=day?2.5:.55;scene.background.set(day?0x8bb9c9:0x07172b);scene.fog.color.set(day?0x8bb9c9:0x07172b);sun.color.set(day?0xffe0b0:0x6688cc);toast(day?"DAYTIME":"NIGHTTIME");};
document.getElementById("cameraBtn").onclick=()=>{camera.position.set(43,39,48);controls.target.set(0,0,0);controls.update();};
document.getElementById("attackBtn").onclick=()=>{if(units.length===0){toast("DEPLOY MILITARY UNITS FIRST");return;}if(state.resources.gold<50){toast("NEED 50 GOLD FOR AN EXPEDITION");return;}state.resources.gold-=50;updateHUD();toast("EXPEDITION LAUNCHED · ENEMY ISLAND SCANNED");setMission("ENEMY CONTACT","An enemy fleet has been detected beyond the eastern reef.");};
document.getElementById("exploreBtn").onclick=()=>{if(!state.spend({gold:100})){toast("NOT ENOUGH GOLD");return;}updateHUD();toast("SCOUT SHIP SENT · NORTHWATCH DISCOVERED");};
function animate(){requestAnimationFrame(animate);controls.update();if(!paused){state.tick(buildings);minute+=.08;if(minute>=1440){minute=0;dayCount++;}if(Math.floor(minute)%60===0){document.getElementById("clock").textContent=`DAY ${String(dayCount).padStart(2,"0")} · ${String(Math.floor(minute/60)).padStart(2,"0")}:${String(Math.floor(minute%60)).padStart(2,"0")}`;}}units.forEach(u=>{if(u.type==="fighter"){u.angle+=.002;u.mesh.position.x=Math.cos(u.angle)*8;u.mesh.position.z=Math.sin(u.angle)*8;u.mesh.rotation.y=-u.angle;}});renderer.render(scene,camera);}
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
updateHUD();setMode("build");animate();setTimeout(()=>{const l=document.getElementById("loading");l.style.opacity="0";setTimeout(()=>l.remove(),550);},1300);
