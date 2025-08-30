import { Signature, getEnabledSigs, isSigSupported, getSigDetails } from '../../src/lib/signature';
import { AlgorithmNotSupportedError, InvalidKeyLengthError } from '../../src/types';
import { TEST_MESSAGE, skipIfAlgorithmNotAvailable, TIMEOUTS } from '../setup';

describe('Signature (Digital Signatures)', () => {
  const availableSigs: string[] = getEnabledSigs();

  describe('Static Functions', () => {
    test('getEnabledSigs should return array of strings', () => {
      expect(Array.isArray(availableSigs)).toBe(true);
      expect(availableSigs.length).toBeGreaterThan(0);
      availableSigs.forEach(alg => {
        expect(typeof alg).toBe('string');
      });
    });

    test('isSigSupported should work correctly', () => {
      if (availableSigs.length > 0) {
        expect(isSigSupported(availableSigs[0]!)).toBe(true);
      }
      expect(isSigSupported('NonExistentAlgorithm')).toBe(false);
    });

    test('getSigDetails should return correct structure', () => {
      if (availableSigs.length > 0) {
        const details = getSigDetails(availableSigs[0]!);
        expect(details).toHaveProperty('algorithm');
        expect(details).toHaveProperty('publicKeyLength');
        expect(details).toHaveProperty('secretKeyLength');
        expect(details).toHaveProperty('signatureLength');
        expect(details).toHaveProperty('claimedNistLevel');
        expect(details).toHaveProperty('isEufCma');

        expect(typeof details.algorithm).toBe('string');
        expect(typeof details.publicKeyLength).toBe('number');
        expect(typeof details.secretKeyLength).toBe('number');
        expect(typeof details.signatureLength).toBe('number');
        expect(typeof details.claimedNistLevel).toBe('number');
        expect(typeof details.isEufCma).toBe('boolean');
      }
    });

    test('getSigDetails should throw for unsupported algorithm', () => {
      expect(() => getSigDetails('NonExistentAlgorithm')).toThrow(AlgorithmNotSupportedError);
    });
  });

  describe('Signature Class', () => {
    let testAlgorithm: string;
    let sig: Signature;

    beforeAll(() => {
      testAlgorithm = availableSigs[0] || 'Dilithium2';
      if (testAlgorithm) {
        sig = new Signature(testAlgorithm);
      }
    });

    test('constructor should work with valid algorithm', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      expect(sig).toBeInstanceOf(Signature);
      expect(sig.getAlgorithmName()).toBe(testAlgorithm);
    });

    test('constructor should throw with invalid algorithm', () => {
      expect(() => new Signature('NonExistentAlgorithm')).toThrow(AlgorithmNotSupportedError);
    });

    test('getAlgorithmDetails should return correct information', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const details = sig.getAlgorithmDetails();
      expect(details.algorithm).toBe(testAlgorithm);
      expect(details.publicKeyLength).toBeGreaterThan(0);
      expect(details.secretKeyLength).toBeGreaterThan(0);
      expect(details.signatureLength).toBeGreaterThan(0);
    });

    test('generateKeypairSync should generate valid keypair', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const keyPair = sig.generateKeypairSync();

      expect(keyPair).toHaveProperty('publicKey');
      expect(keyPair).toHaveProperty('secretKey');
      expect(keyPair.publicKey).toBeBuffer();
      expect(keyPair.secretKey).toBeBuffer();

      const details = sig.getAlgorithmDetails();
      expect(keyPair.publicKey).toHaveLength(details.publicKeyLength);
      expect(keyPair.secretKey).toHaveLength(details.secretKeyLength);
    });

    test(
      'generateKeypair should generate valid keypair (async)',
      async () => {
        skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
        const keyPair = await sig.generateKeypair();

        expect(keyPair).toHaveProperty('publicKey');
        expect(keyPair).toHaveProperty('secretKey');
        expect(keyPair.publicKey).toBeBuffer();
        expect(keyPair.secretKey).toBeBuffer();

        const details = sig.getAlgorithmDetails();
        expect(keyPair.publicKey).toHaveLength(details.publicKeyLength);
        expect(keyPair.secretKey).toHaveLength(details.secretKeyLength);
      },
      TIMEOUTS.NORMAL
    );

    test('sign/verify cycle should work', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const keyPair = sig.generateKeypairSync();

      const signature = sig.signSync(TEST_MESSAGE, keyPair.secretKey);
      expect(signature).toBeBuffer();
      expect(signature.length).toBeGreaterThan(0);

      const isValid = sig.verifySync(TEST_MESSAGE, signature, keyPair.publicKey);
      expect(isValid).toBe(true);
    });

    test(
      'async sign/verify cycle should work',
      async () => {
        skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
        const keyPair = await sig.generateKeypair();

        const signature = await sig.sign(TEST_MESSAGE, keyPair.secretKey);
        expect(signature).toBeBuffer();

        const isValid = await sig.verify(TEST_MESSAGE, signature, keyPair.publicKey);
        expect(isValid).toBe(true);
      },
      TIMEOUTS.NORMAL
    );

    test('signWithNewKeySync should work', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const result = sig.signWithNewKeySync(TEST_MESSAGE);

      expect(result).toHaveProperty('signature');
      expect(result).toHaveProperty('keyPair');
      expect(result.signature).toBeBuffer();
      expect(result.keyPair.publicKey).toBeBuffer();
      expect(result.keyPair.secretKey).toBeBuffer();

      const isValid = sig.verifySync(TEST_MESSAGE, result.signature, result.keyPair.publicKey);
      expect(isValid).toBe(true);
    });

    test(
      'signWithNewKey should work (async)',
      async () => {
        skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
        const result = await sig.signWithNewKey(TEST_MESSAGE);

        expect(result).toHaveProperty('signature');
        expect(result).toHaveProperty('keyPair');

        const isValid = await sig.verify(TEST_MESSAGE, result.signature, result.keyPair.publicKey);
        expect(isValid).toBe(true);
      },
      TIMEOUTS.NORMAL
    );

    test('verify should return false for invalid signature', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const keyPair = sig.generateKeypairSync();
      const signature = sig.signSync(TEST_MESSAGE, keyPair.secretKey);

      // Corrupt the signature
      signature[0] = (signature[0] ?? 0) ^ 0xff;

      const isValid = sig.verifySync(TEST_MESSAGE, signature, keyPair.publicKey);
      expect(isValid).toBe(false);
    });

    test('verify should return false for wrong message', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const keyPair = sig.generateKeypairSync();
      const signature = sig.signSync(TEST_MESSAGE, keyPair.secretKey);

      const wrongMessage = Buffer.from('This is a different message');
      const isValid = sig.verifySync(wrongMessage, signature, keyPair.publicKey);
      expect(isValid).toBe(false);
    });

    test('verify should return false for wrong public key', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const keyPair1 = sig.generateKeypairSync();
      const keyPair2 = sig.generateKeypairSync();

      const signature = sig.signSync(TEST_MESSAGE, keyPair1.secretKey);
      const isValid = sig.verifySync(TEST_MESSAGE, signature, keyPair2.publicKey);
      expect(isValid).toBe(false);
    });

    test('sign should reject invalid secret key length', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const invalidKey = Buffer.alloc(10); // Wrong length
      expect(() => sig.signSync(TEST_MESSAGE, invalidKey)).toThrow(InvalidKeyLengthError);
    });

    test('verify should reject invalid public key length', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const keyPair = sig.generateKeypairSync();
      const signature = sig.signSync(TEST_MESSAGE, keyPair.secretKey);
      const invalidKey = Buffer.alloc(10); // Wrong length

      expect(() => sig.verifySync(TEST_MESSAGE, signature, invalidKey)).toThrow(
        InvalidKeyLengthError
      );
    });

    test('empty message should work', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const keyPair = sig.generateKeypairSync();
      const emptyMessage = Buffer.alloc(0);

      const signature = sig.signSync(emptyMessage, keyPair.secretKey);
      const isValid = sig.verifySync(emptyMessage, signature, keyPair.publicKey);
      expect(isValid).toBe(true);
    });

    test('large message should work', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isSigSupported);
      const keyPair = sig.generateKeypairSync();
      const largeMessage = Buffer.alloc(10000, 'A');

      const signature = sig.signSync(largeMessage, keyPair.secretKey);
      const isValid = sig.verifySync(largeMessage, signature, keyPair.publicKey);
      expect(isValid).toBe(true);
    });
  });

  // Test multiple algorithms if available
  describe.each(availableSigs.slice(0, 3).filter(Boolean))('Algorithm: %s', algorithm => {
    test(`${algorithm} basic functionality`, () => {
      const sigInstance = new Signature(algorithm);
      const keyPair = sigInstance.generateKeypairSync();
      const signature = sigInstance.signSync(TEST_MESSAGE, keyPair.secretKey);
      const isValid = sigInstance.verifySync(TEST_MESSAGE, signature, keyPair.publicKey);

      expect(isValid).toBe(true);
    });
  });
});
