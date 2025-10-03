import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import type { ReactNode } from 'react';
import { userService } from '../../api/userService';
import type { UserDataObject, LoginResponse } from '../../types/user';

interface AuthContextType {
  user: Omit<UserDataObject, 'passwordHash'> | null;
  token: string | null;
  login: (email: string, password: string) => Promise<LoginResponse>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Omit<UserDataObject, 'passwordHash'> | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('jwt'));
  const [isLoading, setIsLoading] = useState(true);

  
  useEffect(() => {
    const validateToken = async () => {
      const savedToken = localStorage.getItem('jwt');
      if (savedToken) {
        try {
          
          setToken(savedToken);
          const savedUser = localStorage.getItem('user');
          if (savedUser) {
            setUser(JSON.parse(savedUser));
          }
        } catch (error) {
          
          localStorage.removeItem('jwt');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    validateToken();
  }, []);

  useEffect(() => {
    if (token) {
      localStorage.setItem('jwt', token);
    } else {
      localStorage.removeItem('jwt');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    try {
      const response = await userService.login(email, password);
      setToken(response.token);
      setUser(response.user);
      toast.success('Login successful!');
      return response;
    } catch (error: any) { 
      setToken(null);
      setUser(null);
      toast.error('Invalid email or password');
      throw new Error(
        error?.response?.data?.message || 'Login failed. Please try again.'
      );
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully!');
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
} 