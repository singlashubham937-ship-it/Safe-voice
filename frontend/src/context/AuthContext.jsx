import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const SAVED_ACCOUNTS_KEY = 'sv_saved_accounts';
const ACTIVE_TOKEN_KEY = 'token';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem(ACTIVE_TOKEN_KEY));
  const [loading, setLoading] = useState(true);
  const [savedAccounts, setSavedAccounts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem(ACTIVE_TOKEN_KEY, token);
      fetchUser();
    } else {
      localStorage.removeItem(ACTIVE_TOKEN_KEY);
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const { data } = await axios.get('http://localhost:3001/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(data);
    } catch (err) {
      console.error('Failed to fetch user', err);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  // Save the account to the saved accounts list and set it as active
  const login = (userData, userToken) => {
    setToken(userToken);
    setUser(userData);

    // Add or update in saved accounts list
    setSavedAccounts(prev => {
      const exists = prev.find(a => a.id === userData.id);
      let updated;
      if (exists) {
        updated = prev.map(a => a.id === userData.id ? { ...userData, token: userToken } : a);
      } else {
        updated = [...prev, { ...userData, token: userToken }];
      }
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Sign out from active session, keep in saved accounts list
  const logout = () => {
    setToken(null);
    setUser(null);
  };

  // Switch to a different saved account
  const switchAccount = (accountId) => {
    const account = savedAccounts.find(a => a.id === accountId);
    if (account) {
      setToken(account.token);
      setUser(account);
      localStorage.setItem(ACTIVE_TOKEN_KEY, account.token);
    }
  };

  // Remove an account from the saved list
  const removeAccount = (accountId) => {
    setSavedAccounts(prev => {
      const updated = prev.filter(a => a.id !== accountId);
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
      return updated;
    });
    // If we removed the active account, log out
    if (user?.id === accountId) {
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, savedAccounts, switchAccount, removeAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
