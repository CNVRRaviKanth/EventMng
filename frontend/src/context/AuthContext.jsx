import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';
import { getWishlistIds, toggleWishlist } from '../services/eventService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const current = await fetchCurrentUser();
      if (!active) return;
      setUser(current);
      if (current) {
        try {
          const ids = await getWishlistIds();
          if (active) setWishlistIds(ids);
        } catch {
          if (active) setWishlistIds([]);
        }
      }
      setAuthLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (identifier, password, expectedRole) => {
    const res = await loginUser(identifier, password, expectedRole);
    if (res.ok) {
      setUser(res.user);
      try {
        const ids = await getWishlistIds();
        setWishlistIds(ids);
      } catch {
        setWishlistIds([]);
      }
    }
    return res;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await registerUser(payload);
    if (res.ok) {
      setUser(res.user);
      setWishlistIds([]);
    }
    return res;
  }, []);

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
    setWishlistIds([]);
  }, []);

  const toggleUserWishlist = useCallback(
    async (eventId) => {
      if (!user) return false;
      const res = await toggleWishlist(eventId);
      setWishlistIds(res.wishlist_ids || []);
      return Boolean(res.saved);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        wishlistIds,
        login,
        register,
        logout,
        toggleUserWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
