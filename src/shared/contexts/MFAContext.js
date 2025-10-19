import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MFAVerification from '../components/MFAVerification';
import { errorHandler } from '../utilities/errorHandler';

const MFAContext = createContext({
  mfaRequired: false,
  mfaVerified: false,
  showMFAModal: false,
  requireMFA: () => {},
  verifyMFA: () => {},
  clearMFAStatus: () => {},
});

export const useMFA = () => {
  const context = useContext(MFAContext);
  if (!context) {
    throw new Error('useMFA must be used within an MFAProvider');
  }
  return context;
};

export const MFAProvider = ({ children }) => {
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaVerified, setMfaVerified] = useState(false);
  const [showMFAModal, setShowMFAModal] = useState(false);
  const [mfaConfig, setMfaConfig] = useState({
    title: 'Multi-Factor Authentication',
    subtitle: 'Please enter your verification code to continue',
    requireMFA: false,
    onSuccess: null,
    userId: null,
  });

  useEffect(() => {
    checkMFAStatus();
  }, []);

  const checkMFAStatus = async () => {
    try {
      const mfaToken = await AsyncStorage.getItem('mfaToken');
      const tokenExpiry = await AsyncStorage.getItem('mfaTokenExpiry');
      
      if (mfaToken && tokenExpiry) {
        const expiryTime = new Date(tokenExpiry);
        const now = new Date();
        
        if (now < expiryTime) {
          setMfaVerified(true);
        } else {
          // Token expired, clear it
          await AsyncStorage.multiRemove(['mfaToken', 'mfaTokenExpiry']);
          setMfaVerified(false);
        }
      } else {
        setMfaVerified(false);
      }
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'check MFA status');
      setMfaVerified(false);
    }
  };

  const requireMFA = async (options = {}) => {
    const {
      title = 'Multi-Factor Authentication',
      subtitle = 'Please enter your verification code to continue',
      requireMFA: forceRequired = false,
      onSuccess = null,
      userId = null,
    } = options;

    // Check if user has MFA enabled
    const userMFARequired = await checkUserMFARequirement(userId);
    
    if (!userMFARequired && !forceRequired) {
      // MFA not required for this user/action
      onSuccess?.(true);
      return true;
    }

    // Check if already verified within session
    if (mfaVerified && !forceRequired) {
      onSuccess?.(true);
      return true;
    }

    // Show MFA verification modal
    setMfaConfig({
      title,
      subtitle,
      requireMFA: forceRequired,
      onSuccess,
      userId,
    });
    setMfaRequired(true);
    setShowMFAModal(true);
    
    return false; // Indicates MFA verification is pending
  };

  const checkUserMFARequirement = async (userId) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return false;

      const response = await fetch('/api/mfa/required', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      const result = await response.json();
      return result.required || false;
    } catch (error) {
      const fetchError = errorHandler.handleFetchError(error, 'check user MFA requirement');
      return false;
    }
  };

  const verifyMFA = async (verificationResult) => {
    try {
      // Store MFA verification token
      if (verificationResult.mfaToken) {
        await AsyncStorage.setItem('mfaToken', verificationResult.mfaToken);
        
        // Set expiry time (default 30 minutes)
        const expiryTime = new Date();
        expiryTime.setMinutes(expiryTime.getMinutes() + 30);
        await AsyncStorage.setItem('mfaTokenExpiry', expiryTime.toISOString());
      }

      setMfaVerified(true);
      setMfaRequired(false);
      setShowMFAModal(false);

      // Call success callback
      if (mfaConfig.onSuccess) {
        mfaConfig.onSuccess(verificationResult);
      }

      return true;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'store MFA verification');
      return false;
    }
  };

  const clearMFAStatus = async () => {
    try {
      await AsyncStorage.multiRemove(['mfaToken', 'mfaTokenExpiry']);
      setMfaVerified(false);
      setMfaRequired(false);
      setShowMFAModal(false);
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'clear MFA status');
    }
  };

  const handleMFAClose = () => {
    if (!mfaConfig.requireMFA) {
      setShowMFAModal(false);
      setMfaRequired(false);
    }
  };

  const contextValue = {
    mfaRequired,
    mfaVerified,
    showMFAModal,
    requireMFA,
    verifyMFA,
    clearMFAStatus,
    checkMFAStatus,
  };

  return (
    <MFAContext.Provider value={contextValue}>
      {children}
      
      <MFAVerification
        visible={showMFAModal}
        onClose={handleMFAClose}
        onVerificationSuccess={verifyMFA}
        userId={mfaConfig.userId}
        requireMFA={mfaConfig.requireMFA}
        title={mfaConfig.title}
        subtitle={mfaConfig.subtitle}
      />
    </MFAContext.Provider>
  );
};

// Higher-order component for MFA protection
export const withMFA = (Component, mfaOptions = {}) => {
  return function MFAProtectedComponent(props) {
    const { requireMFA, mfaVerified } = useMFA();
    const [isVerifying, setIsVerifying] = useState(false);

    useEffect(() => {
      const checkMFA = async () => {
        if (!mfaVerified) {
          setIsVerifying(true);
          const verified = await requireMFA({
            ...mfaOptions,
            onSuccess: () => setIsVerifying(false),
          });
          
          if (verified) {
            setIsVerifying(false);
          }
        }
      };

      checkMFA();
    }, [requireMFA, mfaVerified]);

    if (isVerifying || !mfaVerified) {
      return null; // MFA modal will handle the UI
    }

    return <Component {...props} />;
  };
};

// Hook for MFA-protected actions
export const useMFAProtectedAction = () => {
  const { requireMFA } = useMFA();

  const executeWithMFA = async (action, mfaOptions = {}) => {
    return new Promise((resolve, reject) => {
      requireMFA({
        ...mfaOptions,
        onSuccess: async (result) => {
          try {
            const actionResult = await action();
            resolve(actionResult);
          } catch (error) {
            const appError = errorHandler.handleApiError(error, 'execute MFA protected action');
            reject(appError);
          }
        },
      });
    });
  };

  return { executeWithMFA };
};

export default MFAProvider;