import { KEM, getEnabledKems, isKemSupported, getKemDetails } from '../../src/lib/kem';
import { AlgorithmNotSupportedError, InvalidKeyLengthError } from '../../src/types';
import { skipIfAlgorithmNotAvailable, TIMEOUTS } from '../setup';

describe('KEM (Key Encapsulation Mechanism)', () => {
  const availableKems: string[] = getEnabledKems();

  describe('Static Functions', () => {
    test('getEnabledKems should return array of strings', () => {
      expect(Array.isArray(availableKems)).toBe(true);
      expect(availableKems.length).toBeGreaterThan(0);
      availableKems.forEach(alg => {
        expect(typeof alg).toBe('string');
      });
    });

    test('isKemSupported should work correctly', () => {
      if (availableKems.length > 0) {
        expect(isKemSupported(availableKems[0]!)).toBe(true);
      }
      expect(isKemSupported('NonExistentAlgorithm')).toBe(false);
    });

    test('getKemDetails should return correct structure', () => {
      if (availableKems.length > 0) {
        const details = getKemDetails(availableKems[0]!);
        expect(details).toHaveProperty('algorithm');
        expect(details).toHaveProperty('publicKeyLength');
        expect(details).toHaveProperty('secretKeyLength');
        expect(details).toHaveProperty('ciphertextLength');
        expect(details).toHaveProperty('sharedSecretLength');
        expect(details).toHaveProperty('claimedNistLevel');
        expect(details).toHaveProperty('isIndCca');

        expect(typeof details.algorithm).toBe('string');
        expect(typeof details.publicKeyLength).toBe('number');
        expect(typeof details.secretKeyLength).toBe('number');
        expect(typeof details.ciphertextLength).toBe('number');
        expect(typeof details.sharedSecretLength).toBe('number');
        expect(typeof details.claimedNistLevel).toBe('number');
        expect(typeof details.isIndCca).toBe('boolean');
      }
    });

    test('getKemDetails should throw for unsupported algorithm', () => {
      expect(() => getKemDetails('NonExistentAlgorithm')).toThrow(AlgorithmNotSupportedError);
    });
  });

  describe('KEM Class', () => {
    let testAlgorithm: string;
    let kem: KEM;

    beforeAll(() => {
      testAlgorithm = availableKems[0] || 'BIKE-L1';
      if (testAlgorithm) {
        kem = new KEM(testAlgorithm);
      }
    });

    test('constructor should work with valid algorithm', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);
      expect(kem).toBeInstanceOf(KEM);
      expect(kem.getAlgorithmName()).toBe(testAlgorithm);
    });

    test('constructor should throw with invalid algorithm', () => {
      expect(() => new KEM('NonExistentAlgorithm')).toThrow(AlgorithmNotSupportedError);
    });

    test('getAlgorithmDetails should return correct information', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);
      const details = kem.getAlgorithmDetails();
      expect(details.algorithm).toBe(testAlgorithm);
      expect(details.publicKeyLength).toBeGreaterThan(0);
      expect(details.secretKeyLength).toBeGreaterThan(0);
      expect(details.ciphertextLength).toBeGreaterThan(0);
      expect(details.sharedSecretLength).toBeGreaterThan(0);
    });

    test('generateKeypairSync should generate valid keypair', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);
      const keyPair = kem.generateKeypairSync();

      expect(keyPair).toHaveProperty('publicKey');
      expect(keyPair).toHaveProperty('secretKey');
      expect(keyPair.publicKey).toBeBuffer();
      expect(keyPair.secretKey).toBeBuffer();

      const details = kem.getAlgorithmDetails();
      expect(keyPair.publicKey).toHaveLength(details.publicKeyLength);
      expect(keyPair.secretKey).toHaveLength(details.secretKeyLength);
    });

    test(
      'generateKeypair should generate valid keypair (async)',
      async () => {
        skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);
        const keyPair = await kem.generateKeypair();

        expect(keyPair).toHaveProperty('publicKey');
        expect(keyPair).toHaveProperty('secretKey');
        expect(keyPair.publicKey).toBeBuffer();
        expect(keyPair.secretKey).toBeBuffer();

        const details = kem.getAlgorithmDetails();
        expect(keyPair.publicKey).toHaveLength(details.publicKeyLength);
        expect(keyPair.secretKey).toHaveLength(details.secretKeyLength);
      },
      TIMEOUTS.NORMAL
    );

    test('encapsulate/decapsulate cycle should work', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);
      const keyPair = kem.generateKeypairSync();

      const encapResult = kem.encapsulateSync(keyPair.publicKey);
      expect(encapResult).toHaveProperty('ciphertext');
      expect(encapResult).toHaveProperty('sharedSecret');
      expect(encapResult.ciphertext).toBeBuffer();
      expect(encapResult.sharedSecret).toBeBuffer();

      const decappedSecret = kem.decapsulateSync(encapResult.ciphertext, keyPair.secretKey);
      expect(decappedSecret).toBeBuffer();
      expect(decappedSecret).toEqual(encapResult.sharedSecret);
    });

    test(
      'async encapsulate/decapsulate cycle should work',
      async () => {
        skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);
        const keyPair = await kem.generateKeypair();

        const encapResult = await kem.encapsulate(keyPair.publicKey);
        expect(encapResult).toHaveProperty('ciphertext');
        expect(encapResult).toHaveProperty('sharedSecret');

        const decappedSecret = await kem.decapsulate(encapResult.ciphertext, keyPair.secretKey);
        expect(decappedSecret).toEqual(encapResult.sharedSecret);
      },
      TIMEOUTS.NORMAL
    );

    test('encapsulate should reject invalid public key length', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);
      const invalidKey = Buffer.alloc(10); // Wrong length
      expect(() => kem.encapsulateSync(invalidKey)).toThrow(InvalidKeyLengthError);
    });

    test('decapsulate should reject invalid key lengths', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);
      const keyPair = kem.generateKeypairSync();
      const encapResult = kem.encapsulateSync(keyPair.publicKey);

      const invalidSecret = Buffer.alloc(10);
      const invalidCiphertext = Buffer.alloc(10);

      expect(() => kem.decapsulateSync(encapResult.ciphertext, invalidSecret)).toThrow(
        InvalidKeyLengthError
      );
      expect(() => kem.decapsulateSync(invalidCiphertext, keyPair.secretKey)).toThrow(
        InvalidKeyLengthError
      );
    });

    test('different keypairs should produce different shared secrets', () => {
      skipIfAlgorithmNotAvailable(testAlgorithm, isKemSupported);

      const keyPair1 = kem.generateKeypairSync();
      const keyPair2 = kem.generateKeypairSync();

      const encapResult1 = kem.encapsulateSync(keyPair1.publicKey);
      const encapResult2 = kem.encapsulateSync(keyPair2.publicKey);

      // Different public keys should produce different ciphertexts and secrets
      expect(encapResult1.ciphertext).not.toEqual(encapResult2.ciphertext);
      expect(encapResult1.sharedSecret).not.toEqual(encapResult2.sharedSecret);
    });
  });

  // Test multiple algorithms if available
  describe.each(availableKems.slice(0, 3).filter(Boolean))('Algorithm: %s', algorithm => {
    test(`${algorithm} basic functionality`, () => {
      const kemInstance = new KEM(algorithm);
      const keyPair = kemInstance.generateKeypairSync();
      const encapResult = kemInstance.encapsulateSync(keyPair.publicKey);
      const decappedSecret = kemInstance.decapsulateSync(encapResult.ciphertext, keyPair.secretKey);

      expect(decappedSecret).toEqual(encapResult.sharedSecret);
    });
  });
});
