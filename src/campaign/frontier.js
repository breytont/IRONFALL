// Main road bands define the four junctions and both mission clearings.
function frontierRoads(){
  return {x:[.29,.71],y:[.28,.72],wx:[108,108],wy:[108,108],bend:0};
}
const operationRoutes=[
  ['forest','desert'],
  ['industrial','city'],
  ['coast','fort']
];
const operationNames={forest:'Verdant Frontier',desert:'Saffron Wastes',industrial:'Redline Industrial',
  city:'Ashgate City',coast:'Breakwater Port',fort:'Ironwall Fortress'};
function createFrontier(map='forest'){
  const layout=map==='desert'?{...frontierRoads(),x:[.23,.76],y:[.32,.76],bend:32}:map==='forest'?frontierRoads():undefined;
  const network=battlefieldRoadPlan(map,W,H,layout);
  if(['industrial','coast','fort'].includes(map)){
    const y=network.yb[1].center;
    const depot={x:network.xb[2].center,y},lz={x:network.xb[0].center,y};
    const available=(q,r)=>dist(q,depot)>r+125&&dist(q,lz)>r+88;
    network.frontier={available};
    return {network,depot,lz,available};
  }
  const {xb,yb}=network;
  const west=xb[0].center,east=xb.at(-1).center,north=yb[0].center,south=yb.at(-1).center;
  const uplink={x:W/2,y:north},lz={x:W/2,y:south};
  // Keep the same open intersections and cover distribution as the R10 layout.
  const crossings=[west,east].flatMap(x=>[north,south].map(y=>({x,y})));
  const available=(q,r)=>dist(q,uplink)>r+OBJECTIVE_CONFIG.holdRadius&&
    dist(q,lz)>r+84&&crossings.every(c=>dist(q,c)>r+84);
  network.frontier={available};
  return {network,uplink,lz,available};
}
