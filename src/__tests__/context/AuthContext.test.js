/**
 * AuthContext Tests
 */

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage');

const TestComponent = () => {
  const { user, login, logout } = useAuth();
  return <Text>{user ? user.email : 'No user'}</Text>;
};

describe('AuthContext', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('provides auth context to children', () => {
    const { getByText } = render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(getByText('No user')).toBeTruthy();
  });

  it('loads user from AsyncStorage on mount', async () => {
    const mockUser = { id: 1, email: 'test@example.com' };
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockUser));

    const { getByText } = render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(getByText('test@example.com')).toBeTruthy();
    });
  });

  it('handles logout correctly', async () => {
    AsyncStorage.removeItem.mockResolvedValue();

    const LogoutTest = () => {
      const { user, logout } = useAuth();

      React.useEffect(() => {
        logout();
      }, []);

      return <Text>{user ? 'Logged In' : 'Logged Out'}</Text>;
    };

    const { getByText } = render(
      <AuthProvider>
        <LogoutTest />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(getByText('Logged Out')).toBeTruthy();
    });
  });
});
