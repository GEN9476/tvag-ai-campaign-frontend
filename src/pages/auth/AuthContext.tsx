import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import type { ReactNode } from 'react';

interface AuthContextType {
  user: string | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(() => {
  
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
    //   const response = await api.post('/auth/login', { email, password });
    //   const userData = response.data.user.full_name || response.data.user.email;
    //   setToken(response.data.access_token);
    //   setUser(userData);
      toast.success('Login successful!');
    } catch (error: any) { 
      setToken(null);
      setUser(null);
      toast.error('Invalid email or password');
      throw new Error(
        error?.response?.data?.detail || 'Login failed. Please try again.'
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