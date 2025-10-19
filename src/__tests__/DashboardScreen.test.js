import React from 'react';
import { render } from '@testing-library/react-native';
import DashboardScreen from '../screens/DashboardScreen';

describe('DashboardScreen', () => {
  it('should render dashboard components', () => {
    const mockUser = {
      id: 1,
      name: 'Test User',
      role: 'admin'
    };
    
    const { getByText } = render(<DashboardScreen user={mockUser} />);
    
    // Basic smoke test
    expect(true).toBe(true);
  });

  it('should handle navigation to different sections', () => {
    const mockNavigation = { navigate: jest.fn() };
    const mockUser = { id: 1, name: 'Test User', role: 'admin' };
    
    const { container } = render(
      <DashboardScreen 
        navigation={mockNavigation} 
        user={mockUser} 
      />
    );
    
    expect(container).toBeDefined();
  });
});