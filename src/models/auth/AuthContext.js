import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { errorHandler } from '../../shared/utilities/errorHandler';
import UserModel from './UserModel';
import { validateLogin, getUserByEmail } from '../../shared/utils/userSeeder';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  const userModel = new UserModel();

  useEffect(() => {
    // Load user from AsyncStorage on app start
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      setLoading(true);
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'load user', context: 'AuthContext' });
    } finally {
      setLoading(false);
      setIsInitialized(true);
    }
  };

  const checkAuthStatus = async () => {
    return loadUser();
  };

  // Enhanced login function with role-based authentication
  const login = async (email, password) => {
    try {
      setLoading(true);
      
      // If called with userData object (old way), handle it
      if (typeof email === 'object' && email !== null) {
        const userData = email;
        setUser(userData);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        return userData;
      }
      
      // New email/password authentication
      if (typeof email === 'string' && password) {
        // First try API authentication
        const authenticatedUser = await userModel.authenticate(email, password);
        
        if (authenticatedUser) {
          setUser(authenticatedUser);
          await AsyncStorage.setItem('user', JSON.stringify(authenticatedUser));
          return authenticatedUser;
        }

        // Fallback to seeded user validation
        const seededUser = validateLogin(email, password);
        if (seededUser) {
          setUser(seededUser);
          await AsyncStorage.setItem('user', JSON.stringify(seededUser));
          return seededUser;
        }
      }

      return null;
    } catch (error) {
      errorHandler.logError(error, { operation: 'login user', email: typeof email === 'string' ? email : 'object', context: 'AuthContext' });
      return null;
    } finally {
      setLoading(false);
    }
  };

  // New register function
  const register = async (userData) => {
    try {
      setLoading(true);
      
      const registeredUser = await userModel.register(userData);
      
      if (registeredUser) {
        setUser(registeredUser);
        await AsyncStorage.setItem('user', JSON.stringify(registeredUser));
        return registeredUser;
      }

      return null;
    } catch (error) {
      errorHandler.logError(error, { operation: 'register user', email: userData?.email, context: 'AuthContext' });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Quick login with role
  const quickLogin = async (role) => {
    try {
      setLoading(true);
      
      // Find user by role from seeded users
      const { GENERATED_USERS } = require('../../shared/utils/userSeeder');
      const users = Object.values(GENERATED_USERS);
      const roleUser = users.find(u => u.role === role);
      
      if (roleUser) {
        const authenticatedUser = await login(roleUser.email, 'demo123');
        return authenticatedUser;
      }

      return null;
    } catch (error) {
      errorHandler.logError(error, { operation: 'quick login', role, context: 'AuthContext' });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      await AsyncStorage.removeItem('user');
    } catch (error) {
      errorHandler.logError(error, { operation: 'logout user', context: 'AuthContext' });
      throw error;
    }
  };

  const updateUser = async (userData) => {
    try {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Update in UserModel if available
      if (userModel && updatedUser.id) {
        userModel.setAll(updatedUser);
        await userModel.save();
      }
      
      return updatedUser;
    } catch (error) {
      errorHandler.logError(error, { operation: 'update user', context: 'AuthContext' });
      throw error;
    }
  };

  // Check if user has specific permission
  const hasPermission = (permission) => {
    try {
      if (!user) return false;
      
      // Check direct permissions
      if (user.permissions && user.permissions[permission]) {
        return true;
      }
      
      // Check role-based permissions using UserModel
      userModel.setAll(user);
      return userModel.hasPermission(permission);
    } catch (error) {
      errorHandler.logError(error, { operation: 'check permission', permission, context: 'AuthContext' });
      return false;
    }
  };

  // Get user role display name
  const getRoleDisplayName = () => {
    try {
      if (!user) return 'Unknown';
      
      userModel.setAll(user);
      return userModel.getRoleDisplayName();
    } catch (error) {
      errorHandler.logError(error, { operation: 'get role display name', context: 'AuthContext' });
      return user?.role || 'Unknown';
    }
  };

  // Check if user is active
  const isUserActive = () => {
    return user?.isActive || false;
  };

  // Get user initials
  const getUserInitials = () => {
    try {
      if (!user) return '?';
      
      userModel.setAll(user);
      return userModel.getInitials();
    } catch (error) {
      errorHandler.logError(error, { operation: 'get user initials', context: 'AuthContext' });
      return '?';
    }
  };

  // Get user display name
  const getUserDisplayName = () => {
    try {
      if (!user) return 'Unknown User';
      
      userModel.setAll(user);
      return userModel.getDisplayName();
    } catch (error) {
      errorHandler.logError(error, { operation: 'get user display name', context: 'AuthContext' });
      return 'Unknown User';
    }
  };

  const value = {
    user,
    loading,
    isLoading: loading, // Alias for compatibility
    isInitialized,
    login,
    register,
    quickLogin,
    logout,
    updateUser,
    checkAuthStatus,
    hasPermission,
    getRoleDisplayName,
    isUserActive,
    getUserInitials,
    getUserDisplayName,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;