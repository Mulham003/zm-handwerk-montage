import React, { createContext, useState, useContext } from 'react';
import { isAdmin, loginAdmin, logoutAdmin } from '@/lib/auth';

// Lokale Admin-Authentifizierung (localStorage) – ersetzt die Base44-Auth.
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => isAdmin());

  const login = (password) => {
    const ok = loginAdmin(password);
    if (ok) setIsAuthenticated(true);
    return ok;
  };

  const logout = () => {
    logoutAdmin();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{
      user: isAuthenticated ? { email: 'admin', role: 'admin' } : null,
      isAuthenticated,
      isLoadingAuth: false,
      authChecked: true,
      authError: null,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
