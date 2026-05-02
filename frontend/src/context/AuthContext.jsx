import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoleAndSetUser = async (sessionUser) => {
      if (!sessionUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const { data } = await supabase.from('users').select('role').eq('id', sessionUser.id).single();
        setUser({ ...sessionUser, role: data?.role || 'civilian' });
      } catch (err) {
        setUser({ ...sessionUser, role: 'civilian' });
      }
      setLoading(false);
    };

    // Check active sessions
    supabase.auth.getSession().then(({ data: { session } }) => {
      fetchRoleAndSetUser(session?.user);
    });

    // Listen for auth changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      fetchRoleAndSetUser(session?.user);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const signUp = (data) => supabase.auth.signUp(data);
  const signIn = (data) => supabase.auth.signInWithPassword(data);
  const signOut = () => supabase.auth.signOut();

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
