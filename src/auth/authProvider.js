
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../utils/api';

// Create authentication context
export const AuthContext = createContext({
  token: null,
  user: null,
  isLoading: true,
  login: () => {},
  logout: () => {},
  isAuthenticated: () => false,
  refreshUserData: () => {}
});

/**
 * Extracts user information from JWT token
 * @param {string} token - JWT token
 * @returns {Object|null} Decoded user data or null if invalid
 */
const getUserFromToken = (token) => {
  if (!token) return null;
  
  try {
    const decoded = jwtDecode(token);
    console.log('Decoded token:', decoded); // Debug log
    
    // Extract user data from token based on your API response structure
    const userData = {
      id: decoded.utilisateur?.id || null,
      email: decoded.utilisateur?.email || '',
      nom: decoded.utilisateur?.nom || 'Utilisateur',
      role: decoded.utilisateur?.role || 'user',
      // Add other user properties as needed
    };
    
    console.log('Extracted user data:', userData); // Debug log
    return userData;
    
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('jwt_token'));
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user data when token changes
  const refreshUserData = useCallback(async () => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      // Set initial user data from token
      const userFromToken = getUserFromToken(token);
      setUser(userFromToken);
      
      // Fetch complete user data from API if needed
      if (userFromToken?.id) {
        const response = await api.get(`/utilisateurs/${userFromToken.id}`);
        setUser(prev => ({
          ...prev,
          ...response.data,
          // Ensure critical fields are not overridden
          id: userFromToken.id,
          role: userFromToken.role
        }));
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      // Keep the token but handle the error appropriately
      if (error.response?.status === 401) {
        // Token might be invalid, log out
        localStorage.removeItem('jwt_token');
        setToken(null);
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  // Handle token changes and initial load
  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  // Sync token across tabs
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === 'jwt_token') {
        setToken(event.newValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = async (newToken) => {
    if (!newToken) return;
    
    try {
      localStorage.setItem('jwt_token', newToken);
      setToken(newToken);
      await refreshUserData();
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      logout();
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('jwt_token');
    setToken(null);
    setUser(null);
    // Optionally redirect to login page
  };

  const isAuthenticated = useCallback(() => {
    if (!token) return false;
    
    try {
      const decoded = jwtDecode(token);
      return decoded.exp * 1000 > Date.now();
    } catch (error) {
      return false;
    }
  }, [token]);

  // Context value
  const contextValue = {
    token,
    user,
    isLoading,
    login,
    logout,
    isAuthenticated,
    refreshUserData
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
