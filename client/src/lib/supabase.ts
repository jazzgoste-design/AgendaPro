// Simplified auth client for local authentication
export const supabase = {
  auth: {
    getSession: async () => {
      return { data: { session: null }, error: null };
    },
    onAuthStateChange: (_callback: (event: string, session: unknown) => void) => {
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
    updateUser: async (params: { password: string }) => {
      try {
        const response = await fetch('/api/auth/update-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: params.password }),
          credentials: 'include',
        });
        
        if (!response.ok) {
          const error = await response.json();
          return { data: null, error: { message: error.message || 'Failed to update password' } };
        }
        
        return { data: { user: {} }, error: null };
      } catch (error) {
        return { data: null, error: { message: 'Failed to update password' } };
      }
    },
  },
};
