
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://mkjhieglgmkccpbfdxpl.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ramhpZWdsZ21rY2NwYmZkeHBsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxMDUyNDYsImV4cCI6MjA4NzY4MTI0Nn0.Tj9iBZcSVs0d1hFRUEpQ-VZA9Iv3D-tswgSuy9ZQGR4'
);

export async function fetchDeliveries(){
  const { data, error } = await supabase.from('deliveries').select('*').order('created_at',{ascending:true});
  if(error) throw error; return data;
}

export async function updateDeliveryStatus(id, status){
  const { data, error } = await supabase.from('deliveries').update({status}).eq('id', id).select('*').single();
  if(error) throw error; return data;
}

export async function savePOD({ deliveryId, photoUri, signatureBase64, pin}){
  const { data, error } = await supabase.from('pods').insert({ delivery_id: deliveryId, photo_uri: photoUri ?? null, signature_base64: signatureBase64 ?? null, pin: pin ?? null }).select('*').single();
  if(error) throw error; return data;
}
