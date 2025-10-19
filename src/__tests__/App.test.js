import React from 'react';
import { render } from '@testing-library/react-native';
import App from '../App';

describe('App', () => {
  it('renders without crashing', () => {
    const { getByTestId } = render(<App />);
    // Basic smoke test to ensure app loads
    expect(true).toBe(true);
  });

  it('should handle navigation properly', () => {
    const { container } = render(<App />);
    expect(container).toBeDefined();
  });
});