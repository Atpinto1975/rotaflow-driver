
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import * as Location from 'expo-location';
import Constants from 'expo-constants';
import { useApp } from '../context/AppContext';

export default function RouteScreen({ navigation }){
  const { deliveries, optimizedRoute, routeStats, recomputeRoute } = useApp();
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const mapRef = useRef(null);
  const GOOGLE_MAPS_API_KEY = (Constants?.manifest?.extra?.googleMapsApiKey || Constants?.expoConfig?.extra?.googleMapsApiKey || process.env.GOOGLE_MAPS_API_KEY);

  useEffect(()=>{(async()=>{
    const { status } = await Location.requestForegroundPermissionsAsync();
    if(status!== 'granted'){ setErrorMsg('Permissão de localização negada'); return; }
    const loc = await Location.getCurrentPositionAsync({});
    const origin={ latitude: loc.coords.latitude, longitude: loc.coords.longitude };
    setLocation(origin);
    recomputeRoute(origin);
  })();},[deliveries.length]);

  if(!location){
    return (<View style={[styles.container,{alignItems:'center',justifyContent:'center'}]}>
      <ActivityIndicator size="large" color="#0f766e" />
      {!!errorMsg && <Text style={{marginTop:12}}>{errorMsg}</Text>}
    </View>);
  }

  const origin = location;
  const ordered = optimizedRoute.length ? optimizedRoute : deliveries.filter(d=> (d.status||'pending')!=='done');
  const points = ordered.map(d=> ({ latitude: d.latitude, longitude: d.longitude }));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rota (IA)</Text>
      <MapView ref={mapRef} style={styles.map} initialRegion={{...origin, latitudeDelta:0.05, longitudeDelta:0.05}} showsUserLocation followsUserLocation>
        {ordered.map(d=> (<Marker key={d.id} coordinate={{latitude:d.latitude, longitude:d.longitude}} title={d.name} description={d.address} />))}
        {GOOGLE_MAPS_API_KEY ? (
          points.map((dest, idx)=> idx===0? null : (
            <MapViewDirections key={`dir-${idx}`} origin={idx===1? origin : points[idx-1]} destination={dest} apikey={GOOGLE_MAPS_API_KEY} strokeWidth={4} strokeColor="#0f766e" />
          ))
        ) : (
          <Polyline coordinates={[origin, ...points]} strokeColor="#0f766e" strokeWidth={4} />
        )}
      </MapView>
      <View style={styles.stats}><Text style={styles.statItem}>≈ {routeStats.totalKm} km</Text><Text style={styles.dot}>•</Text><Text style={styles.statItem}>≈ {routeStats.estimatedMinutes} min</Text></View>
      <View style={{flexDirection:'row', gap:12}}>
        <TouchableOpacity style={[styles.cta,{flex:1}]} onPress={()=>recomputeRoute(origin)}><Text style={styles.ctaText}>Recalcular (IA)</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.ctaSecondary,{flex:1}]} onPress={()=>navigation.navigate('DeliveryDetails')}><Text style={styles.ctaSecondaryText}>Próxima entrega</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:'#fff',padding:16},
  title:{fontSize:22,fontWeight:'700',marginBottom:8},
  map:{flex:1,borderRadius:12},
  stats:{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:8,marginTop:8},
  statItem:{color:'#111827',fontWeight:'600'},
  dot:{color:'#9ca3af'},
  cta:{backgroundColor:'#0f766e',paddingVertical:14,borderRadius:12,marginTop:12},
  ctaText:{color:'#fff',textAlign:'center',fontWeight:'600',fontSize:16},
  ctaSecondary:{backgroundColor:'#111827',paddingVertical:14,borderRadius:12,marginTop:12},
  ctaSecondaryText:{color:'#fff',textAlign:'center',fontWeight:'600',fontSize:16}
});
