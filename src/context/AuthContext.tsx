import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '@/lib/api';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  full_name: string;
  bio: string;
  avatar_url: string;
  avatar_frame: string;
  active_mascot?: string;
  preferred_language: 'en' | 'hi';
  role: 'student' | 'admin';
  skill_level?: 'beginner' | 'intermediate' | 'advanced';
  email_verified: boolean;
  must_rotate_password?: boolean;
  created_at: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (email: string, password: string, portal?: 'student' | 'admin') => Promise<void>;
  loginWithToken: (token: string) => Promise<void>;
  register: (payload: {
    email: string;
    username?: string;
    fullName: string;
    password: string;
    confirmPassword?: string;
    preferredLanguage: 'en' | 'hi';
  }) => Promise<{ verificationNote?: string; devVerificationToken?: string }>;
  logout: () => void;
  updateLanguage: (lang: 'en' | 'hi') => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest<{ user: UserProfile }>('/auth/me');
      setUser(res.user);
    } catch {
      setAuthToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string, portal: 'student' | 'admin' = 'student') => {
    const endpoint = portal === 'admin' ? '/auth/admin/login' : '/auth/login';
    const res = await apiRequest<{ token: string; user: UserProfile }>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ email, password, portal }),
    });
    setAuthToken(res.token);
    setUser(res.user);
  };

  const loginWithToken = async (token: string) => {
    setAuthToken(token);
    await refreshUser();
  };

  const register = async (payload: {
    email: string;
    username?: string;
    fullName: string;
    password: string;
    confirmPassword?: string;
    preferredLanguage: 'en' | 'hi';
  }) => {
    const res = await apiRequest<{
      token: string;
      user: UserProfile;
      verificationNote?: string;
      devVerificationToken?: string;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    setUser(res.user);
    return { verificationNote: res.verificationNote, devVerificationToken: res.devVerificationToken };
  };

  const logout = () => {
    void apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setUser(null);
  };

  const updateLanguage = async (lang: 'en' | 'hi') => {
    const res = await apiRequest<{ user: UserProfile }>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify({ preferredLanguage: lang }),
    });
    setUser(res.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, login, loginWithToken, register, logout, updateLanguage }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
