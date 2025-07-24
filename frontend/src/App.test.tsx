import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders backend api test header', () => {
  render(<App />);
  const headerElement = screen.getByText(/backend api test/i);
  expect(headerElement).toBeInTheDocument();
});
