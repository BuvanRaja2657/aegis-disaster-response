import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://your-project.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "your-anon-key";

const isMock = supabaseUrl === "https://your-project.supabase.co";

if (isMock) {
  console.warn("SYSTEM ALERT: Supabase keys not detected. Initializing local Demo/Offline Mode.");
}

let mockUser = null;
let listeners = [];

// A lightweight mock of Supabase to allow UI demonstration without a real cloud backend
const mockSupabase = {
  auth: {
    onAuthStateChange: (cb) => {
      listeners.push(cb);
      // Fire immediately if we have a mock user in local storage
      const stored = localStorage.getItem('mock_user');
      if (stored) {
        mockUser = JSON.parse(stored);
        setTimeout(() => cb('SIGNED_IN', { user: mockUser }), 100);
      }
      return { data: { subscription: { unsubscribe: () => { listeners = listeners.filter(l => l !== cb); } } } };
    },
    signUp: async ({ email, password, options }) => {
      mockUser = { id: 'mock-user-123', email, user_metadata: { full_name: options?.data?.full_name || 'Demo Operator' } };
      localStorage.setItem('mock_user', JSON.stringify(mockUser));
      listeners.forEach(cb => cb('SIGNED_IN', { user: mockUser }));
      return { data: { user: mockUser, session: { user: mockUser } }, error: null };
    },
    signInWithPassword: async ({ email, password }) => {
      const stored = localStorage.getItem('mock_user');
      mockUser = stored ? JSON.parse(stored) : { id: 'mock-user-123', email, user_metadata: { full_name: 'Demo Operator' } };
      localStorage.setItem('mock_user', JSON.stringify(mockUser));
      listeners.forEach(cb => cb('SIGNED_IN', { user: mockUser }));
      return { data: { user: mockUser, session: { user: mockUser } }, error: null };
    },
    signOut: async () => {
      mockUser = null;
      localStorage.removeItem('mock_user');
      listeners.forEach(cb => cb('SIGNED_OUT', null));
      return { error: null };
    },
    updateUser: async ({ data }) => {
      if (mockUser) mockUser.user_metadata = { ...mockUser.user_metadata, ...data };
      localStorage.setItem('mock_user', JSON.stringify(mockUser));
      return { data: { user: mockUser }, error: null };
    },
    getSession: async () => {
      const stored = localStorage.getItem('mock_user');
      if (stored) mockUser = JSON.parse(stored);
      return { data: { session: mockUser ? { user: mockUser } : null }, error: null };
    }
  },
  from: (table) => ({
    select: () => ({
      eq: () => ({
        single: async () => {
          if (table === 'users') {
            // Default to responder to show the 3D maps, unless email is civilian@test.com
            const role = mockUser?.email?.includes('civilian') ? 'civilian' : 'responder';
            return { data: { role }, error: null };
          }
          if (table === 'user_settings') return { data: { language_preference: 'English (US)', dark_mode: true }, error: null };
          return { data: null, error: null };
        },
        then: function(resolve) {
          if (table === 'active_disasters') {
            resolve({ data: [
              { id: 1, type: 'earthquake', severity: 'High', lat: 34.05, lng: -118.24, radius_km: 50, location: 'Los Angeles Fault', status: 'active' },
              { id: 2, type: 'hurricane', severity: 'Medium', lat: 25.76, lng: -80.19, radius_km: 200, location: 'Miami Coast', status: 'active' }
            ], error: null });
          } else {
            resolve({ data: [], error: null });
          }
        }
      })
    }),
    upsert: async () => ({ error: null }),
    insert: async () => ({ error: null })
  }),
  channel: () => ({
    on: () => ({
      subscribe: () => ({})
    })
  }),
  removeChannel: () => {}
};

export const supabase = isMock ? mockSupabase : createClient(supabaseUrl, supabaseAnonKey);
