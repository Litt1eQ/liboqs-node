import {
  getVersion,
  isSupported,
  secureRandom,
  configure,
  getConfiguration,
  resetConfiguration,
  secureClear,
  timingSafeEqual,
  bufferToHex,
  hexToBuffer,
  bufferToBase64,
  base64ToBuffer,
  getSystemInfo,
  benchmark,
} from '../../src/lib/utils';

describe('Utils', () => {
  describe('Version and Support', () => {
    test('getVersion should return string', () => {
      const version = getVersion();
      expect(typeof version).toBe('string');
      expect(version.length).toBeGreaterThan(0);
    });

    test('isSupported should return boolean', () => {
      expect(typeof isSupported('Kyber768')).toBe('boolean');
      expect(typeof isSupported('NonExistentAlgorithm')).toBe('boolean');
      expect(isSupported('NonExistentAlgorithm')).toBe(false);
    });
  });

  describe('Random Number Generation', () => {
    test('secureRandom should generate correct length', () => {
      const lengths = [1, 16, 32, 64, 256, 1024];

      lengths.forEach(length => {
        const random = secureRandom(length);
        expect(Buffer.isBuffer(random)).toBe(true);
        expect(random).toHaveLength(length);
      });
    });

    test('secureRandom should generate different values', () => {
      const random1 = secureRandom(32);
      const random2 = secureRandom(32);
      expect(random1).not.toEqual(random2);
    });

    test('secureRandom should reject invalid lengths', () => {
      expect(() => secureRandom(0)).toThrow();
      expect(() => secureRandom(-1)).toThrow();
      expect(() => secureRandom(1048577)).toThrow(); // > 1MB
    });
  });

  describe('Configuration', () => {
    afterEach(() => {
      resetConfiguration();
    });

    test('getConfiguration should return default config', () => {
      const config = getConfiguration();
      expect(config).toHaveProperty('validateAlgorithms', true);
      expect(config).toHaveProperty('secureMemory', true);
    });

    test('configure should update settings', () => {
      configure({ validateAlgorithms: false });
      const config = getConfiguration();
      expect(config.validateAlgorithms).toBe(false);
      expect(config.secureMemory).toBe(true); // Should remain unchanged
    });

    test('resetConfiguration should restore defaults', () => {
      configure({ validateAlgorithms: false, secureMemory: false });
      resetConfiguration();
      const config = getConfiguration();
      expect(config.validateAlgorithms).toBe(true);
      expect(config.secureMemory).toBe(true);
    });
  });

  describe('Buffer Operations', () => {
    test('secureClear should clear buffer', () => {
      const buffer = Buffer.from('sensitive data');
      const originalData = Buffer.from(buffer);

      secureClear(buffer);

      // Buffer should be different from original
      expect(buffer).not.toEqual(originalData);
    });

    test('secureClear should respect secureMemory setting', () => {
      configure({ secureMemory: false });
      const buffer = Buffer.from('test data');

      // Should not throw even with secureMemory disabled
      expect(() => secureClear(buffer)).not.toThrow();
    });

    test('timingSafeEqual should work correctly', () => {
      const buffer1 = Buffer.from('hello');
      const buffer2 = Buffer.from('hello');
      const buffer3 = Buffer.from('world');
      const buffer4 = Buffer.from('hell'); // Different length

      expect(timingSafeEqual(buffer1, buffer2)).toBe(true);
      expect(timingSafeEqual(buffer1, buffer3)).toBe(false);
      expect(timingSafeEqual(buffer1, buffer4)).toBe(false);
    });

    test('timingSafeEqual should handle empty buffers', () => {
      const empty1 = Buffer.alloc(0);
      const empty2 = Buffer.alloc(0);
      const nonEmpty = Buffer.from('x');

      expect(timingSafeEqual(empty1, empty2)).toBe(true);
      expect(timingSafeEqual(empty1, nonEmpty)).toBe(false);
    });
  });

  describe('Encoding/Decoding', () => {
    const testData = Buffer.from('Hello, World!');
    const hexString = '48656c6c6f2c20576f726c6421';
    const base64String = 'SGVsbG8sIFdvcmxkIQ==';

    test('bufferToHex should convert correctly', () => {
      expect(bufferToHex(testData)).toBe(hexString);
    });

    test('hexToBuffer should convert correctly', () => {
      expect(hexToBuffer(hexString)).toEqual(testData);
    });

    test('hex round trip should work', () => {
      const original = secureRandom(32);
      const hex = bufferToHex(original);
      const restored = hexToBuffer(hex);
      expect(restored).toEqual(original);
    });

    test('hexToBuffer should reject invalid hex', () => {
      expect(() => hexToBuffer('invalid')).toThrow();
      expect(() => hexToBuffer('123')).toThrow(); // Odd length
      expect(() => hexToBuffer('1g23')).toThrow(); // Invalid character
    });

    test('bufferToBase64 should convert correctly', () => {
      expect(bufferToBase64(testData)).toBe(base64String);
    });

    test('base64ToBuffer should convert correctly', () => {
      expect(base64ToBuffer(base64String)).toEqual(testData);
    });

    test('base64 round trip should work', () => {
      const original = secureRandom(32);
      const base64 = bufferToBase64(original);
      const restored = base64ToBuffer(base64);
      expect(restored).toEqual(original);
    });

    test('base64ToBuffer should reject invalid base64', () => {
      expect(() => base64ToBuffer('invalid!')).toThrow();
    });
  });

  describe('System Information', () => {
    test('getSystemInfo should return complete info', () => {
      const info = getSystemInfo();

      expect(info).toHaveProperty('nodeVersion');
      expect(info).toHaveProperty('platform');
      expect(info).toHaveProperty('arch');
      expect(info).toHaveProperty('liboqsVersion');
      expect(info).toHaveProperty('memoryUsage');

      expect(typeof info.nodeVersion).toBe('string');
      expect(typeof info.platform).toBe('string');
      expect(typeof info.arch).toBe('string');
      expect(typeof info.liboqsVersion).toBe('string');
      expect(typeof info.memoryUsage).toBe('object');
    });
  });

  describe('Benchmark', () => {
    test('benchmark should measure sync operations', async () => {
      const operation = (): void => {
        // Simple CPU-bound operation
        for (let i = 0; i < 1000; i++) {
          // Perform some computation
          Math.sqrt(i);
        }
      };

      const result = await benchmark(operation, 10);

      expect(result).toHaveProperty('iterations', 10);
      expect(result).toHaveProperty('totalTimeMs');
      expect(result).toHaveProperty('averageTimeMs');
      expect(result).toHaveProperty('minTimeMs');
      expect(result).toHaveProperty('maxTimeMs');
      expect(result).toHaveProperty('operationsPerSecond');

      expect(result.totalTimeMs).toBeGreaterThan(0);
      expect(result.averageTimeMs).toBeGreaterThan(0);
      expect(result.minTimeMs).toBeGreaterThanOrEqual(0);
      expect(result.maxTimeMs).toBeGreaterThanOrEqual(result.minTimeMs);
      expect(result.operationsPerSecond).toBeGreaterThan(0);
    });

    test('benchmark should measure async operations', async () => {
      const operation = async () => {
        await new Promise(resolve => setTimeout(resolve, 1));
      };

      const result = await benchmark(operation, 5);

      expect(result.iterations).toBe(5);
      expect(result.totalTimeMs).toBeGreaterThan(5); // At least 5ms total
      expect(result.averageTimeMs).toBeGreaterThan(1); // At least 1ms average
    });

    test('benchmark should handle default iterations', async () => {
      const operation = (): void => {
        Math.random();
      };
      const result = await benchmark(operation);

      expect(result.iterations).toBe(1000); // Default value
    });
  });
});
