# ExpoJane React Native Testing Framework

## Test Setup Instructions

### Prerequisites
```bash
npm install --save-dev @testing-library/react-native @testing-library/jest-native detox
npm install --save-dev jest-expo react-test-renderer
```

### Jest Configuration (jest.config.js)
```javascript
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
  testMatch: [
    '**/__tests__/**/*.(test|spec).(ts|tsx|js|jsx)',
    '**/*.(test|spec).(ts|tsx|js|jsx)'
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx,js,jsx}',
    '!src/**/*.d.ts',
    '!src/navigation/**',
    '!src/theme/**'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

### Test Utilities (src/test-utils.js)
```javascript
import React from 'react';
import { render } from '@testing-library/react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import { theme } from '../theme';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

const mockNavigation = {
  navigate: mockNavigate,
  goBack: mockGoBack,
  addListener: jest.fn(),
  removeListener: jest.fn(),
  isFocused: () => true,
};

const mockRoute = {
  params: {},
};

const AllTheProviders = ({ children, authValue = null }) => {
  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <AuthContext.Provider value={authValue}>
          {children}
        </AuthContext.Provider>
      </NavigationContainer>
    </PaperProvider>
  );
};

const customRender = (ui, options = {}) => {
  const { authValue, ...renderOptions } = options;
  
  return render(ui, {
    wrapper: ({ children }) => (
      <AllTheProviders authValue={authValue}>
        {children}
      </AllTheProviders>
    ),
    ...renderOptions,
  });
};

export * from '@testing-library/react-native';
export { customRender as render, mockNavigation, mockRoute };
```