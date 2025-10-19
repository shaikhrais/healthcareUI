import React from 'react';
import { render } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/models/auth/AuthContext';

// Mock navigation
export const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  reset: jest.fn(),
  dispatch: jest.fn(),
  setParams: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
  removeListener: jest.fn(),
  canGoBack: jest.fn(() => true),
  getState: jest.fn(() => ({})),
  getParent: jest.fn(),
  isFocused: jest.fn(() => true),
  dangerouslyGetState: jest.fn(() => ({})),
  dangerouslyGetParent: jest.fn(),
};

export const mockRoute = {
  key: 'test-route',
  name: 'TestScreen',
  params: {},
};

// Custom render function that includes navigation container and auth provider
export const customRender = (ui, options = {}) => {
  const { navigation = mockNavigation, route = mockRoute, authValue, ...renderOptions } = options;

  const Wrapper = ({ children }) => {
    let content = children;

    if (authValue) {
      // Create a mock auth provider with the provided auth value
      const MockAuthProvider = ({ children: authChildren }) => {
        const mockAuthContext = {
          user: authValue.user || null,
          login: authValue.login || jest.fn(),
          logout: authValue.logout || jest.fn(),
          updateUser: authValue.updateUser || jest.fn(),
          loading: authValue.loading || false,
        };

        return (
          <AuthProvider.__context.Provider value={mockAuthContext}>
            {authChildren}
          </AuthProvider.__context.Provider>
        );
      };

      content = (
        <MockAuthProvider>
          {content}
        </MockAuthProvider>
      );
    } else {
      content = (
        <AuthProvider>
          {content}
        </AuthProvider>
      );
    }

    return (
      <NavigationContainer>
        {content}
      </NavigationContainer>
    );
  };

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Re-export everything from testing-library
export * from '@testing-library/react-native';

// Override render with our custom render
export { customRender as render };