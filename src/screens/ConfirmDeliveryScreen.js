
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, TextInput, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Signature from 'react-native-signature-canvas';
import { savePOD, updateDeliveryStatus } from '../services/supabase';
import { useApp } from '../context/AppContext';

export default function ConfirmDeliveryScreen({ route, navigation }){
  const { deliveries, setDeliveries } = useApp();
  const deliveryId = route?.params?.id;
  const [photoUri, setPhotoUri] = useState(null);
  const [signature, setSignature] = useState(null);
  const [pin, setPin] = useState('');
  const [showSignature, setShowSignature] = useState(false);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if(!perm.granted) return;
    const res = await ImagePicker.launchCameraAsync({ quality: 0.5 });
    if(!res.canceled) setPhotoUri(res.assets?.[0]?.uri);
  };

  const handleOK = (sig)=>{ setSignature(sig); setShowSignature(false); };

  const onConfirm = async ()=>{
    try{
      if(!photoUri && !signature && !pin)
        return Alert.alert('Prova em falta','Adiciona foto, assinatura ou PIN.');
      await savePOD({ deliveryId, photoUri, signatureBase64: signature, pin });
      await updateDeliveryStatus(deliveryId, 'done');
      const newList = deliveries.map(d=> d.id===deliveryId? { ...d, status:'done'} : d);
      setDeliveries(newList);
      Alert.alert('Entrega confirmada','Registada com sucesso.',[{ text:'OK', onPress:()=> navigation.replace('Home')}]);
    }catch(e){ Alert.alert('Erro', String(e?.message||e)); }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Confirmação de Entrega</Text>
      <TouchableOpacity style={styles.listItem} onPress={pickPhoto}>
        <Text style={styles.itemText}>Foto</Text>
        {!!photoUri && <Image source={{ uri: photoUri }} style={{ width:64, height:64, borderRadius:8 }} />}
      </TouchableOpacity>
      <TouchableOpacity style={styles.listItem} onPress={()=> setShowSignature(true)}>
        <Text style={styles.itemText}>Assinatura do destinatário</Text>
      </TouchableOpacity>
      <View style={styles.listItem}>
        <Text style={styles.itemText}>Código PIN</Text>
        <TextInput style={styles.pin} value={pin} onChangeText={setPin} keyboardType="number-pad" maxLength={6} placeholder="ex: 482913" />
      </View>
      <TouchableOpacity style={styles.confirm} onPress={onConfirm}>
        <Text style={styles.confirmText}>Confirmar Entrega</Text>
      </TouchableOpacity>
      {showSignature && (
        <View style={styles.signatureWrap}>
          <Signature onOK={handleOK} onEmpty={()=> setShowSignature(false)} descriptionText="Assina aqui" clearText="Limpar" confirmText="Usar assinatura" webStyle=".m-signature-pad--footer {display:flex; justify-content:space-between;}" />
        </View>
      )}
    </View>
  );
}

const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:'#fff',padding:16},
  title:{fontSize:22,fontWeight:'700',marginBottom:8},
  listItem:{backgroundColor:'#f3f4f6',padding:16,borderRadius:12,marginBottom:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  itemText:{fontSize:16},
  pin:{backgroundColor:'#fff',borderWidth:1,borderColor:'#e5e7eb',borderRadius:8,paddingHorizontal:12,paddingVertical:8,width:120,textAlign:'center'},
  confirm:{backgroundColor:'#0f766e',paddingVertical:14,borderRadius:12,marginTop:12},
  confirmText:{color:'#fff',textAlign:'center',fontWeight:'600',fontSize:16},
  signatureWrap:{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'white'}
});
