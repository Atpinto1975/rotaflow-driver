
import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchDeliveries } from '../services/supabase';
import { optimizeRoute } from '../lib/tsp';

const AppContext = createContext(null);

export function AppProvider({ children }){
  const [user, setUser] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [optimizedRoute, setOptimizedRoute] = useState([]);
  const [routeStats, setRouteStats] = useState({ totalKm:0, estimatedMinutes:0 });

  async function load(){
    const data = await fetchDeliveries();
    setDeliveries(data);
  }

  function recomputeRoute(origin){
    const pending = deliveries.filter(d => (d.status || 'pending') !== 'done');
    const { ordered, totalKm, estimatedMinutes } = optimizeRoute(origin, pending, { applyTwoOpt:true });
    setOptimizedRoute(ordered);
    setRouteStats({ totalKm, estimatedMinutes });
  }

  useEffect(()=>{
    load();
    const id = setInterval(load, 10000);
    return ()=> clearInterval(id);
  },[]);

  return (
    <AppContext.Provider value={{ user,setUser, deliveries,setDeliveries, optimizedRoute,setOptimizedRoute, routeStats, recomputeRoute }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(){ return useContext(AppContext); }
