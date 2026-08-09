// Arquivo: supabase.js
// Aqui fica EXCLUSIVAMENTE a configuração do nosso banco de dados.

export const getSupabase = () => {
    if (typeof window !== 'undefined' && window.supabase) {
      return window.supabase.createClient(
        'https://perjhxqgcdccmfyazubi.supabase.co',
        'sb_publishable_RI4q9ohUCr3TCzCqQ8XjBA_HsHLptHH'
      );
    }
    return null;
  };
  
  export const supabaseClient = getSupabase();