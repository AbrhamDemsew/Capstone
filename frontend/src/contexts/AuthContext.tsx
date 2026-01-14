import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  faydaId: string;
  name: string;
  hasVoted: boolean;
  isAdmin: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (faydaId: string, phone: string) => Promise<boolean>;
  logout: () => void;
  setHasVoted: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simulated user database
const mockUsers: Record<string, User> = {
  'FYD-1234-5678': { faydaId: 'FYD-1234-5678', name: 'Abebe Kebede', hasVoted: false, isAdmin: false },
  'FYD-8765-4321': { faydaId: 'FYD-8765-4321', name: 'Tigist Haile', hasVoted: false, isAdmin: false },
  'ADMIN-001': { faydaId: 'ADMIN-001', name: 'Election Officer', hasVoted: false, isAdmin: true },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = async (faydaId: string, phone: string): Promise<boolean> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Check if user exists in mock database
    const mockUser = mockUsers[faydaId];
    if (mockUser && phone.length >= 9) {
      setUser(mockUser);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  const setHasVoted = () => {
    if (user) {
      setUser({ ...user, hasVoted: true });
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      logout,
      setHasVoted,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
