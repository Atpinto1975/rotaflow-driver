
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';

export default function HomeScreen({ navigation }){
  const { user, deliveries } = useApp();
  const pending = deliveries.filter(d=> (d.status||'pending')==='pending').length;
  const done = deliveries.filter(d=> d.status==='done').length;
  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Olá, {user?.name ?? 'Estafeta'}.</Text>
      <View style={styles.statsRow}>
        <Stat label="Entregues" value={done} />
        <Stat label="Pendentes" value={pending} />
      </View>
      <TouchableOpacity style={styles.btn} onPress={()=>navigation.navigate('Route')}>
        <Text style={styles.btnText}>Iniciar Rota</Text>
      </TouchableOpacity>
    </View>
  );
}
function Stat({label, value}){ return (<View style={styles.statBox}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>); }
const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:'#fff',padding:24},
  greeting:{fontSize:24,fontWeight:'700',marginBottom:16},
  statsRow:{flexDirection:'row',justifyContent:'space-between',marginBottom:24},
  statBox:{alignItems:'center',flex:1},
  statValue:{fontSize:22,fontWeight:'700'},
  statLabel:{color:'#6b7280',marginTop:4},
  btn:{backgroundColor:'#0f766e',paddingVertical:14,borderRadius:12},
  btnText:{color:'#fff',textAlign:'center',fontSize:16,fontWeight:'600'}
});
