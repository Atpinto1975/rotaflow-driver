
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { useApp } from '../context/AppContext';

export default function DeliveryDetailsScreen({ navigation }){
  const { deliveries, optimizedRoute } = useApp();
  const pending = deliveries.filter(d=> (d.status||'pending')!=='done');
  const next = optimizedRoute?.[0] ?? pending[0];

  const call = ()=> { if(next?.phone) Linking.openURL(`tel:${next.phone}`); };

  if(!next){
    return (<View style={styles.container}><Text style={styles.title}>Sem entregas pendentes 🎉</Text></View>);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Detalhes da Entrega</Text>
      <View style={styles.card}>
        <Text style={styles.name}>{next.name}</Text>
        <Text style={styles.line}>{next.address}</Text>
        {!!next.note && <Text style={styles.line}>Nota: {next.note}</Text>}
        <View style={{flexDirection:'row', gap:12, marginTop:12}}>
          <TouchableOpacity style={[styles.btn,{backgroundColor:'#0f766e'}]} onPress={()=>navigation.navigate('ConfirmDelivery',{ id: next.id })}>
            <Text style={styles.btnText}>Entregar agora</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn,{backgroundColor:'#111827'}]} onPress={call}>
            <Text style={styles.btnText}>Telefonar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:'#fff',padding:16},
  title:{fontSize:22,fontWeight:'700',marginBottom:8},
  card:{backgroundColor:'#f3f4f6',padding:16,borderRadius:12},
  name:{fontSize:18,fontWeight:'700',marginBottom:6},
  line:{color:'#4b5563',marginTop:2},
  btn:{paddingVertical:12,paddingHorizontal:16,borderRadius:12},
  btnText:{color:'#fff',fontWeight:'600'}
});
