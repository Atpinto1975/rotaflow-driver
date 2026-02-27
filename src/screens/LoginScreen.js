
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useApp } from '../context/AppContext';

export default function LoginScreen({ navigation }){
  const { setUser } = useApp();
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const onLogin=()=>{ if(!email||!password) return Alert.alert('Erro','Preenche email e password.'); setUser({id:'driver-123', name:'João'}); navigation.replace('Home'); };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>RotaFlow</Text>
      <TextInput placeholder="Email" style={styles.input} value={email} onChangeText={setEmail} />
      <TextInput placeholder="Password" secureTextEntry style={styles.input} value={password} onChangeText={setPassword} />
      <TouchableOpacity style={styles.btn} onPress={onLogin}><Text style={styles.btnText}>Entrar</Text></TouchableOpacity>
    </View>
  );
}
const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',padding:24},
  title:{fontSize:32,fontWeight:'700',marginBottom:24},
  input:{width:'100%',borderWidth:1,borderColor:'#e5e7eb',borderRadius:12,padding:14,marginBottom:12},
  btn:{backgroundColor:'#0f766e',paddingVertical:14,borderRadius:12,width:'100%',marginTop:8},
  btnText:{color:'#fff',textAlign:'center',fontSize:16,fontWeight:'600'}
});
