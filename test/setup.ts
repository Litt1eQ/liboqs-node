/**
 * Jest test setup file
 * This file is loaded before all test files
 */

// Increase test timeout for cryptographic operations
jest.setTimeout(30000);

// Mock console.warn to reduce noise in tests unless specifically testing warnings
const originalWarn = console.warn;
beforeAll(() => {
  console.warn = jest.fn();
});

afterAll(() => {
  console.warn = originalWarn;
});

// Global test utilities
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeBuffer(): R;
      toHaveLength(length: number): R;
    }
  }
}

// Custom Jest matchers for Buffer testing
expect.extend({
  toBeBuffer(received: any) {
    const pass = Buffer.isBuffer(received);
    if (pass) {
      return {
        message: () => `expected ${received} not to be a Buffer`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a Buffer`,
        pass: false,
      };
    }
  },
});

// Export common test utilities
export const TEST_MESSAGE = Buffer.from('Hello, quantum world! This is a test message.');
export const EMPTY_BUFFER = Buffer.alloc(0);

/**
 * Skip test if the algorithm is not available
 */
export function skipIfAlgorithmNotAvailable(algorithm: string, isSupported: (alg: string) => boolean): void {
  if (!isSupported(algorithm)) {
    console.warn(`Skipping tests for ${algorithm} - algorithm not available in current liboqs build`);
    pending(`${algorithm} not available`);
  }
}

/**
 * Generate test data of specified length
 */
export function generateTestData(length: number): Buffer {
  const data = Buffer.alloc(length);
  for (let i = 0; i < length; i++) {
    data[i] = i % 256;
  }
  return data;
}

/**
 * Common test timeout values
 */
export const TIMEOUTS = {
  FAST: 5000,
  NORMAL: 15000,
  SLOW: 30000,
};