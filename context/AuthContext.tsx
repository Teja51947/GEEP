
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types';
import * as api from '../services/apiService';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  streakCount: number;
  login: (email: string, pass: string) => Promise<boolean>;
  signup: (name: string, email: string, role: UserRole, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [streakCount, setStreakCount] = useState(0);

  const handleStreakCheck = async (user: User): Promise<{ updatedUser: User; streak: number }> => {
    if (user.role !== UserRole.Student) {
      return { updatedUser: user, streak: 0 };
    }

    const today = new Date().toISOString().split('T')[0];
    const streakKey = `streak-${user.id}`;
    
    const storedStreak = localStorage.getItem(streakKey);
    let streakData = { count: 0, lastLogin: '' };

    if (storedStreak) {
        try {
            streakData = JSON.parse(storedStreak);
        } catch (e) {
            console.error("Failed to parse streak data", e);
        }
    }

    let currentStreak = streakData.count;
    let userToUpdate = user;

    if (streakData.lastLogin !== today) {
        const lastLoginDate = new Date(streakData.lastLogin);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (streakData.lastLogin && lastLoginDate.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0]) {
            // Streak continues
            currentStreak++;
            const bonusPoints = 5; 
            userToUpdate = await api.awardBonusPoints(user.id, bonusPoints);
        } else {
            // Streak broken, reset to 1 for today's login
            currentStreak = 1;
        }

        localStorage.setItem(streakKey, JSON.stringify({ count: currentStreak, lastLogin: today }));
    }
    
    return { updatedUser: userToUpdate, streak: currentStreak };
};

  const initAuth = useCallback(async () => {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    if (token && userId) {
      try {
        const fetchedUser = await api.fetchMe(userId);
        if (fetchedUser) {
           const { updatedUser, streak } = await handleStreakCheck(fetchedUser);
           setUser(updatedUser);
           setStreakCount(streak);
        } else {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userId');
        }
      } catch (error) {
        console.error("Failed to fetch user", error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('userId');
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const login = async (email: string, pass: string) => {
    try {
      setLoading(true);
      const data = await api.login(email, pass);
      if (data) {
        const { updatedUser, streak } = await handleStreakCheck(data.user);
        setUser(updatedUser);
        setStreakCount(streak);
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('userId', data.user.id);
        setLoading(false);
        return true;
      }
      setLoading(false);
      return false;
    } catch (error) {
      console.error(error);
      setLoading(false);
      return false;
    }
  };

  const signup = async (name: string, email: string, role: UserRole, password: string) => {
    try {
        setLoading(true);
        const data = await api.signup(name, email, role, password);
        if (data) {
            setUser(data.user);
            // On signup, start streak at 1
            if (data.user.role === UserRole.Student) {
              const today = new Date().toISOString().split('T')[0];
              const streakKey = `streak-${data.user.id}`;
              localStorage.setItem(streakKey, JSON.stringify({ count: 1, lastLogin: today }));
              setStreakCount(1);
            }
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userId', data.user.id);
            setLoading(false);
            return true;
        }
        setLoading(false);
        return false;
    } catch (error) {
        console.error(error);
        setLoading(false);
        return false;
    }
  }

  const logout = () => {
    setUser(null);
    setStreakCount(0);
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, streakCount, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};