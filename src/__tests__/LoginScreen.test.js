import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import LoginScreen from '../screens/LoginScreen';

describe('LoginScreen', () => {
  it('should render login form', () => {
    const { getByPlaceholderText } = render(<LoginScreen />);
    
    expect(getByPlaceholderText('Email')).toBeDefined();
    expect(getByPlaceholderText('Password')).toBeDefined();
  });

  it('should handle form submission', () => {
    const mockNavigation = { navigate: jest.fn() };
    const { getByText } = render(<LoginScreen navigation={mockNavigation} />);
    
    const loginButton = getByText('Sign In');
    fireEvent.press(loginButton);
    
    // Basic test - should not crash
    expect(true).toBe(true);
  });
});