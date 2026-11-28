export class GameState {
  constructor(){
    this.resources={gold:500,wood:300,steel:150,energy:100};
    this.researched=new Set();
    this.elapsed=0;
  }
  spend(cost){
    for(const [key,value] of Object.entries(cost)) if((this.resources[key]??0)<value) return false;
    for(const [key,value] of Object.entries(cost)) this.resources[key]-=value;
    return true;
  }
  tick(buildings){
    this.elapsed++;
    if(this.elapsed%60!==0)return;
    this.resources.gold+=5+buildings.filter(b=>b.userData.buildingType==="townhall").length*2;
    this.resources.wood+=buildings.filter(b=>b.userData.buildingType==="lumber").length*4;
    this.resources.steel+=buildings.filter(b=>b.userData.buildingType==="factory").length*2;
    if(this.researched.has("economy"))this.resources.gold+=5;
    for(const key of Object.keys(this.resources))this.resources[key]=Math.min(99999,this.resources[key]);
    document.getElementById("gold").textContent=Math.floor(this.resources.gold);
    document.getElementById("wood").textContent=Math.floor(this.resources.wood);
    document.getElementById("steel").textContent=Math.floor(this.resources.steel);
    document.getElementById("energy").textContent=Math.floor(this.resources.energy);
  }
}
