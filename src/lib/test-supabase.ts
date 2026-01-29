import { supabase } from './supabase';

export async function testSupabaseConnection() {
  try {
    // Test 1: Basic connection
    const { data, error } = await supabase.from('tenants').select('count');
    
    if (error) {
      console.error('❌ Erro ao conectar com Supabase:', error.message);
      return false;
    }
    
    console.log('✅ Conexão com Supabase estabelecida!');
    console.log('📊 Tabela tenants acessível', data);
    return true;
  } catch (err) {
    console.error('❌ Erro inesperado:', err);
    return false;
  }
}
