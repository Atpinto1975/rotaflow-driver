
export function haversineKm(a,b){
  const R=6371; const toRad=v=>v*Math.PI/180;
  const dLat=toRad(b.lat-a.lat); const dLon=toRad(b.lng-a.lng);
  const lat1=toRad(a.lat); const lat2=toRad(b.lat);
  const h=Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}

export function optimizeRouteNN(origin, stops){
  const remaining=[...stops]; const route=[];
  let current={lat:origin.latitude, lng:origin.longitude};
  while(remaining.length>0){
    const urgent=remaining.filter(x=> (x.priority||'').toLowerCase()==='urgent');
    const pool=urgent.length? urgent: remaining;
    let best=null, bestDist=Infinity;
    for(const s of pool){
      const d=haversineKm(current,{lat:s.latitude,lng:s.longitude});
      if(d<bestDist){bestDist=d; best=s;}
    }
    route.push(best); current={lat:best.latitude,lng:best.longitude};
    const idx=remaining.findIndex(r=>r.id===best.id); remaining.splice(idx,1);
  }
  return route;
}

export function twoOpt(route){
  const r=[...route]; const n=r.length; let improved=true;
  const dist=(i,j)=>haversineKm({lat:r[i].latitude,lng:r[i].longitude},{lat:r[j].latitude,lng:r[j].longitude});
  while(improved){
    improved=false;
    for(let i=0;i<n-2;i++){
      for(let k=i+2;k<n;k++){
        const d1=dist(i,i+1)+dist(k,(k+1)%n);
        const d2=dist(i,k)+dist(i+1,(k+1)%n);
        if(d2+1e-9<d1){
          const seg=r.slice(i+1,k+1).reverse();
          r.splice(i+1,seg.length,...seg); improved=true;
        }
      }
    }
  }
  return r;
}

export function optimizeRoute(origin, stops, {applyTwoOpt=true, speedKmh=25}={}){
  if(!stops||stops.length===0) return {ordered:[], totalKm:0, estimatedMinutes:0};
  let ordered=optimizeRouteNN(origin, stops);
  if(applyTwoOpt && ordered.length>=4) ordered=twoOpt(ordered);
  let totalKm=0; let prev={lat:origin.latitude,lng:origin.longitude};
  for(const s of ordered){ const cur={lat:s.latitude,lng:s.longitude}; totalKm+=haversineKm(prev,cur); prev=cur; }
  const estimatedMinutes=Math.round((totalKm/speedKmh)*60);
  return { ordered, totalKm:Number(totalKm.toFixed(2)), estimatedMinutes };
}
