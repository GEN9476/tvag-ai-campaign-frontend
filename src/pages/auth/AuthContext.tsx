import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import type { ReactNode } from 'react';
import { userService } from '../../api/userService';
import type { UserDataObject, LoginResponse } from '../../types/user';
import axios from 'axios';

interface AuthContextType {
  user: Omit<UserDataObject, 'passwordHash'> | null;
  token: string | null;
  login: (email: string, password: string) => Promise<LoginResponse>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  isTokenValid: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Omit<UserDataObject, 'passwordHash'> | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('jwt'));
  const [isLoading, setIsLoading] = useState(true);
  const [isTokenValid, setIsTokenValid] = useState(false);
  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setIsTokenValid(false);
    localStorage.removeItem('jwt');
    localStorage.removeItem('user');
  };

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => {
        if (response.config.headers?.Authorization && token) {
          setIsTokenValid(true);
        }
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          handleLogout();
          toast.error('Session expired. Please login again.');
        }
        return Promise.reject(error);
      }
    );
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [token]);

  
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
          
          try {
            await axios.get(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/clients`, {
              headers: {
                'Authorization': `Bearer ${savedToken}`,
                'Content-Type': 'application/json'
              }
            });
            setIsTokenValid(true);
          } catch (apiError: any) {
            if (apiError.response?.status === 401) {
              handleLogout();
            } else {
              setIsTokenValid(true);
            }
          }
        } catch (error) {
          handleLogout();
        }
      } else {
        setIsTokenValid(false);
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
      setIsTokenValid(true);
      toast.success('Login successful!');
      return response;
    } catch (error: any) { 
      handleLogout();
      toast.error('Invalid email or password');
      throw new Error(
        error?.response?.data?.message || 'Login failed. Please try again.'
      );
    }
  };

  const logout = () => {
    handleLogout();
    toast.success('Logged out successfully!');
  };

  const isAuthenticated = !!token && isTokenValid;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, isLoading, isTokenValid }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
} 