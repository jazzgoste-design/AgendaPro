import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;
let supabaseConfig: { url: string; anonKey: string } | null = null;

async function fetchSupabaseConfig(): Promise<{ url: string; anonKey: string } | null> {
  if (supabaseConfig) return supabaseConfig;
  
  try {
    const response = await fetch('/api/config/supabase');
    if (!response.ok) return null;
    
    const config = await response.json();
    if (config.url && config.anonKey) {
      supabaseConfig = config;
      return config;
    }
    return null;
  } catch (error) {
    console.warn('Failed to fetch Supabase config:', error);
    return null;
  }
}

export async function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (supabaseInstance) {
    return supabaseInstance;
  }
  
  const config = await fetchSupabaseConfig();
  if (!config) {
    return null;
  }
  
  try {
    supabaseInstance = createClient(config.url, config.anonKey);
    return supabaseInstance;
  } catch (error) {
    console.warn('Failed to initialize Supabase client:', error);
    return null;
  }
}

export const supabase = {
  auth: {
    getSession: async () => {
      const client = await getSupabaseClient();
      if (!client) return { data: { session: null }, error: null };
      return client.auth.getSession();
    },
    onAuthStateChange: (callback: (event: string, session: unknown) => void) => {
      getSupabaseClient().then(client => {
        if (client) {
          client.auth.onAuthStateChange(callback as any);
        }
      });
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
    updateUser: async (params: { password: string }) => {
      const client = await getSupabaseClient();
      if (!client) {
        return { data: null, error: { message: 'Supabase not configured' } };
      }
      return client.auth.updateUser(params);
    },
    getUser: async () => {
      const client = await getSupabaseClient();
      if (!client) return { data: { user: null }, error: null };
      return client.auth.getUser();
    },
  },
};
