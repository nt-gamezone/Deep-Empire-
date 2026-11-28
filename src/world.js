import * as THREE from "three";

export function createWorld(scene) {
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({ color: 0x17617a, roughness: 0.42, metalness: 0.08 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.8;
  scene.add(ocean);

  const islandGroup = new THREE.Group();
  scene.add(islandGroup);

  // Layered, irregular island terrain built from a radial height function.
  const geo = new THREE.PlaneGeometry(43, 37, 90, 80);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const nx = x / 21.5, nz = y / 18.5;
    const r = Math.sqrt(nx * nx + nz * nz);
    const edge = Math.max(0, 1 - r);
    const noise = Math.sin(x * 0.48) * Math.cos(y * 0.37) * 0.22 + Math.sin(x * .19 + y * .23) * .18;
    pos.setZ(i, -1.0 + Math.max(0, edge) * 5.0 + noise * edge);
  }
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: 0x658b50, roughness: 1, flatShading: true
  }));
  terrain.position.y = 0;
  terrain.receiveShadow = true;
  islandGroup.add(terrain);

  // Sandy beach ring.
  const beach = new THREE.Mesh(new THREE.CylinderGeometry(17.7, 19.5, 1.15, 64, 1, false), new THREE.MeshStandardMaterial({color:0xc6ae78, roughness:1}));
  beach.scale.set(1.16, 1, .98); beach.position.y = -0.42; beach.receiveShadow = true; islandGroup.add(beach);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(18.8, 20.4, 1.2, 64), new THREE.MeshStandardMaterial({color:0x8c7957, roughness:1}));
  base.scale.set(1.16,1,.98); base.position.y=-.95; islandGroup.add(base);

  // Hills and decorative vegetation.
  const hillMat = new THREE.MeshStandardMaterial({color:0x557b43, roughness:1});
  for (let i=0;i<9;i++){
    const a=i*2.399, r=3+(i%3)*2.4;
    const hill=new THREE.Mesh(new THREE.SphereGeometry(1,12,9),hillMat);
    hill.scale.set(3+(i%2),1.1,2.5); hill.position.set(Math.cos(a)*r,2.0,Math.sin(a)*r); islandGroup.add(hill);
  }
  const trunkMat=new THREE.MeshStandardMaterial({color:0x65452b}), leafMat=new THREE.MeshStandardMaterial({color:0x245b3b});
  for(let i=0;i<42;i++){
    const a=i*2.399, r=12.5+(i%5)*.65;
    const x=Math.cos(a)*r, z=Math.sin(a)*r*.83;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,1.5,6),trunkMat);
    trunk.position.set(x,.35,z); islandGroup.add(trunk);
    const crown=new THREE.Mesh(new THREE.ConeGeometry(.85,2.2,7),leafMat);
    crown.position.set(x,1.95,z); crown.rotation.z=(i%3)*.12; islandGroup.add(crown);
  }

  // Small rock formations around the shore.
  const rockMat=new THREE.MeshStandardMaterial({color:0x687b7d});
  for(let i=0;i<22;i++){
    const a=i*2.7, r=20+(i%4)*1.7;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.5+(i%3)*.22,0),rockMat);
    rock.position.set(Math.cos(a)*r,-.45,Math.sin(a)*r*.86); rock.rotation.set(i,i*.4,0); islandGroup.add(rock);
  }

  return { islandGroup, ocean };
}

export function makeBuilding(type) {
  const group = new THREE.Group();
  const mats = {
    stone: new THREE.MeshStandardMaterial({color:0x9da8a7, roughness:.85}),
    roof: new THREE.MeshStandardMaterial({color:0x8b4936, roughness:.9}),
    wood: new THREE.MeshStandardMaterial({color:0x79583a, roughness:1}),
    metal: new THREE.MeshStandardMaterial({color:0x536c79, metalness:.55, roughness:.45}),
    glass: new THREE.MeshStandardMaterial({color:0x70b8c5, metalness:.2, roughness:.2})
  };
  const add=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;};
  const foundation=add(new THREE.BoxGeometry(3.3,.35,3.1),mats.stone,0,.18,0);
  if(type==="townhall"){
    add(new THREE.BoxGeometry(2.6,2.1,2.4),mats.stone,0,1.35,0);
    add(new THREE.ConeGeometry(1.95,1.5,4),mats.roof,0,3.1,0).rotation.y=Math.PI/4;
    add(new THREE.BoxGeometry(.65,1.2,.12),mats.wood,0,.9,1.22);
    add(new THREE.BoxGeometry(.2,1.5,.15),mats.glass,-.7,1.5,1.22);
    add(new THREE.BoxGeometry(.2,1.5,.15),mats.glass,.7,1.5,1.22);
  } else if(type==="house"){
    add(new THREE.BoxGeometry(2.3,1.5,2.1),mats.stone,0,1.05,0);
    add(new THREE.ConeGeometry(1.9,1.25,4),mats.roof,0,2.35,0).rotation.y=Math.PI/4;
    add(new THREE.BoxGeometry(.5,.9,.1),mats.wood,0,.75,1.08);
  } else if(type==="lumber"){
    add(new THREE.BoxGeometry(2.7,1.5,2.5),mats.wood,0,1.05,0);
    add(new THREE.BoxGeometry(2.9,.18,2.7),mats.roof,0,1.9,0);
    for(let i=0;i<3;i++)add(new THREE.CylinderGeometry(.18,.18,1.3,8),mats.wood,-.7+i*.7,.85,1.3);
  } else if(type==="factory"){
    add(new THREE.BoxGeometry(2.8,1.9,2.5),mats.metal,0,1.2,0);
    add(new THREE.CylinderGeometry(.25,.32,2.5,10),mats.stone,.8,2.8,-.5);
    add(new THREE.CylinderGeometry(.18,.25,1.8,10),mats.stone,-.8,2.45,.6);
    add(new THREE.BoxGeometry(1.1,.65,.1),mats.glass,0,1.3,1.27);
  } else if(type==="port"){
    add(new THREE.BoxGeometry(2.5,1.2,2),mats.wood,0,.9,0);
    add(new THREE.BoxGeometry(.25,3,.25),mats.metal,1.1,2,0);
    add(new THREE.BoxGeometry(1.4,.15,.2),mats.metal,.5,3.3,0);
    add(new THREE.BoxGeometry(1.4,.15,.2),mats.metal,.5,.35,2.2);
  } else if(type==="airbase"){
    add(new THREE.BoxGeometry(3.1,.35,2.6),mats.metal,0,.4,0);
    add(new THREE.BoxGeometry(1.6,1.25,1.7),mats.stone,0,1.15,0);
    add(new THREE.BoxGeometry(1.9,.12,.12),mats.glass,0,1.5,.87);
    add(new THREE.BoxGeometry(5,.08,1.1),mats.stone,0,.1,3.2);
  }
  group.userData.buildingType=type;
  return group;
}

export function makeUnit(type) {
  const g=new THREE.Group();
  const bodyMat=new THREE.MeshStandardMaterial({color:type==="fighter"?0xc8d4d9:0x455e68,metalness:.45,roughness:.45});
  const dark=new THREE.MeshStandardMaterial({color:0x243c49,metalness:.4,roughness:.5});
  const body=new THREE.Mesh(new THREE.BoxGeometry(type==="fighter"?2.6:2.1,.45,type==="fighter"?.65:1.05),bodyMat);
  body.castShadow=true;g.add(body);
  if(type==="fighter"){
    const wing=new THREE.Mesh(new THREE.BoxGeometry(.8,.12,3.4),bodyMat);g.add(wing);
    const tail=new THREE.Mesh(new THREE.ConeGeometry(.25,.9,4),dark);tail.rotation.x=Math.PI/2;tail.position.set(-1.25,.15,0);g.add(tail);
  }else{
    for(let i=0;i<4;i++){const w=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.25,8),dark);w.rotation.z=Math.PI/2;w.position.set(-.6, -.2, -0.5+i*.33);g.add(w);}
    const turret=new THREE.Mesh(new THREE.CylinderGeometry(.3,.35,.3,8),dark);turret.position.y=.35;g.add(turret);
  }
  return g;
}
