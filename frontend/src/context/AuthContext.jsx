import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { getMe } from '../api/authApi';

const AuthContext = createContext(null);

// The stored user is the AuthResponse without the token fields
const withoutToken = (authResponse) => {
  const userData = { ...authResponse };
  delete userData.token;
  delete userData.type;
  return userData;
};

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || null;
  } catch {
    return null;
  }
};

// Holds the logged-in user (AuthResponse from auth-service, minus the token) and the JWT
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const saveLogin = useCallback((authResponse) => {
    const userData = withoutToken(authResponse);
    localStorage.setItem('token', authResponse.token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  // Re-read the user (e.g. energy credit after paying a bill or redeeming a voucher)
  const refreshUser = useCallback(async () => {
    try {
      const userData = withoutToken(await getMe());
      setUser((prev) => {
        const merged = { ...prev, ...userData };
        localStorage.setItem('user', JSON.stringify(merged));
        return merged;
      });
    } catch {
      /* keep the current user if /me fails */
    }
  }, []);

  const value = useMemo(() => ({ user, saveLogin, logout, refreshUser }), [user, saveLogin, logout, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
