'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function assert(ok,message){if(!ok)throw new Error(message);console.log(message+': PASS');}
const checks=[
  ['function buildVehicleModel(type)','Procedural vehicle factory'],
  ['ODYSSEY_SCOUT_BUGGY','Human scout buggy model'],
  ['VEYRIAN_SKIMMER','Veyrian skimmer model'],
  ['core:new THREE.IcosahedronGeometry','Shared skimmer core geometry'],
  ["createVehicle('warthog','player'","Player buggy spawn"],
  ["createVehicle('skimmer','enemy'","Enemy skimmer spawn"],
  ['function createFixedTurret(x,z)','Fixed turret factory'],
  ['emplacement:true','Fixed turret collision footprint'],
  ['function mountVehicle(v)','Vehicle mount flow'],
  ['function exitVehicle(destroyed=false)','Safe vehicle dismount'],
  ['function mountTurret(t)','Turret mount flow'],
  ['function exitTurret()','Turret dismount flow'],
  ['function updateVehicleDriving(dt)','Vehicle driving update'],
  ['function updateMountedTurret(dt)','Turret camera update'],
  ['function fireMountedVehicleGun()','Mounted vehicle weapon'],
  ['function fireMountedTurret()','Mounted turret weapon'],
  ['function damageVehicle(v,amount)','Vehicle damage model'],
  ['raycaster.intersectObjects(vehicles.filter','Vehicle hitscan targeting'],
  ['if(wave>=3&&!v.active)','Wave-three skimmer activation'],
  ['function getPlayerCombatTarget()','Mounted-player target resolver'],
  ['function buildInteractiveFacilitiesForMap(mapId)','Interactive facility builder'],
  ['root:doorRoot,left,right,colliders:doorColliders','Blast door stores its declared doorRoot reference'],
  ['buildInteractiveFacilitiesForMap(id);','Facilities built for every selectable map'],
  ['function toggleFacilityDoor(door)','Blast door interaction'],
  ['function toggleCargoLift(lift)','Cargo lift interaction'],
  ['interactiveStructures:interactiveStructures.slice()','Facility snapshots'],
  ['snapshot.interactiveStructures','Facility snapshot restore'],
  ['if(c.active===false)continue;c._gridId=i','Inactive panel broadphase filtering'],
  ['c.active!==false&&c._queryStamp!==stamp','Inactive panel nearby collision filtering'],
  ['if(c.active===false)continue;\n    const box=new THREE.Box3','Open door does not block hitscan'],
  ['player.groundY=item.y+.37','Lift carries standing player'],
  ['buildColliderGrid();rebuildTacticalNodes();','Vehicle collision grid rebuild'],
  ['if(!interactNearby())performMeleeAttack()','E interaction with melee fallback'],
  ['if(player.vehicle)updateVehicleDriving(dt);else if(player.mountedTurret)updateMountedTurret(dt);else movePlayer(dt)','Infantry / vehicle / turret control routing'],
  ['class="vehicleHealth"','Vehicle HUD health bar'],
  ['越野車機槍','Vehicle controls documented'],
  ['固定砲塔','Turret controls documented']
];
for(const [needle,label] of checks)assert(html.includes(needle),label);
// Execute the production map-builder in isolation. String-only checks missed the
// previous shorthand {root}, which raised ReferenceError during real startup.
const builderStart=html.indexOf('function buildInteractiveFacilitiesForMap(mapId){');
const builderEnd=html.indexOf('\nfunction toggleFacilityDoor',builderStart);
assert(builderStart>=0&&builderEnd>builderStart,'Interactive facility builder source can be isolated');
const builderSource=html.slice(builderStart,builderEnd);
class StubGroup{
  constructor(){this.name='';this.children=[];this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}};}
  add(...items){this.children.push(...items);}
}
const runtime={
  THREE:{Group:StubGroup},
  interactiveStructures:[],
  colliders:[],
  worldRoot:new StubGroup(),
  mapSpawn:{x:0,z:0},
  facilityShared:{box:{},dark:{},armor:{},trim:{},glow:{},glass:{}},
  findFacilitySite(){return {x:4,z:-8};},
  facilityMesh(parent){const mesh={parent};parent.add(mesh);return mesh;}
};
vm.runInNewContext(`${builderSource}\nbuildInteractiveFacilitiesForMap('frontier');`,runtime);
assert(runtime.interactiveStructures.length===2,'Facility builder executes and creates door + lift without ReferenceError');
assert(runtime.interactiveStructures[0].root.name==='ODYSSEY_INTERACTIVE_BLAST_DOOR','Built blast door holds the actual doorRoot object');
assert(runtime.interactiveStructures[1].root.name==='ODYSSEY_CARGO_LIFT','Built cargo lift holds the actual liftRoot object');
assert(!html.includes('id="vehicleHealth"'),'Vehicle HUD has no duplicate health-bar ID');
console.log('Mechanised warfare regression checks: ALL PASSED');
