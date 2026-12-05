import { expect, vi } from 'vitest';
import '@testing-library/jest-dom';

// Make all vitest globals available globally
global.expect = expect;
global.vi = vi;
global.jest = vi;

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn().mockReturnValue('fake-token'),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock fetch globally
global.fetch = vi.fn();