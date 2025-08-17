import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

const readStored = () => {
  try {
    const raw = localStorage.getItem('rw_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStored());

  useEffect(() => {
    if (user) localStorage.setItem('rw_user', JSON.stringify(user));
    else localStorage.removeItem('rw_user');
  }, [user]);

  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
