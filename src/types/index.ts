/**
 * Post-quantum cryptography algorithms supported by liboqs
 */

// Common types
export interface KeyPair {
  publicKey: Buffer;
  secretKey: Buffer;
}

export interface EncapsulationResult {
  ciphertext: Buffer;
  sharedSecret: Buffer;
}

export interface AlgorithmDetails {
  algorithm: string;
  publicKeyLength: number;
  secretKeyLength: number;
  claimedNistLevel: number;
}

export interface KemAlgorithmDetails extends AlgorithmDetails {
  ciphertextLength: number;
  sharedSecretLength: number;
  isIndCca: boolean;
}

export interface SigAlgorithmDetails extends AlgorithmDetails {
  signatureLength: number;
  isEufCma: boolean;
}

// Known KEM algorithms (subset - actual list determined at runtime)
export type KemAlgorithm =
  | 'Kyber512'
  | 'Kyber768'
  | 'Kyber1024'
  | 'ML-KEM-512'
  | 'ML-KEM-768'
  | 'ML-KEM-1024'
  | 'BIKE-L1'
  | 'BIKE-L3'
  | 'Classic-McEliece-348864'
  | 'Classic-McEliece-348864f'
  | 'Classic-McEliece-460896'
  | 'Classic-McEliece-460896f'
  | 'Classic-McEliece-6688128'
  | 'Classic-McEliece-6688128f'
  | 'Classic-McEliece-6960119'
  | 'Classic-McEliece-6960119f'
  | 'Classic-McEliece-8192128'
  | 'Classic-McEliece-8192128f'
  | 'HQC-128'
  | 'HQC-192'
  | 'HQC-256'
  | string; // Allow other algorithms not explicitly listed

// Known Signature algorithms (subset - actual list determined at runtime)
export type SigAlgorithm =
  | 'Dilithium2'
  | 'Dilithium3'
  | 'Dilithium5'
  | 'ML-DSA-44'
  | 'ML-DSA-65'
  | 'ML-DSA-87'
  | 'Falcon-512'
  | 'Falcon-1024'
  | 'SPHINCS+-Haraka-128f-robust'
  | 'SPHINCS+-Haraka-128f-simple'
  | 'SPHINCS+-Haraka-128s-robust'
  | 'SPHINCS+-Haraka-128s-simple'
  | 'SPHINCS+-Haraka-192f-robust'
  | 'SPHINCS+-Haraka-192f-simple'
  | 'SPHINCS+-Haraka-192s-robust'
  | 'SPHINCS+-Haraka-192s-simple'
  | 'SPHINCS+-Haraka-256f-robust'
  | 'SPHINCS+-Haraka-256f-simple'
  | 'SPHINCS+-Haraka-256s-robust'
  | 'SPHINCS+-Haraka-256s-simple'
  | 'SPHINCS+-SHA256-128f-robust'
  | 'SPHINCS+-SHA256-128f-simple'
  | 'SPHINCS+-SHA256-128s-robust'
  | 'SPHINCS+-SHA256-128s-simple'
  | 'SPHINCS+-SHA256-192f-robust'
  | 'SPHINCS+-SHA256-192f-simple'
  | 'SPHINCS+-SHA256-192s-robust'
  | 'SPHINCS+-SHA256-192s-simple'
  | 'SPHINCS+-SHA256-256f-robust'
  | 'SPHINCS+-SHA256-256f-simple'
  | 'SPHINCS+-SHA256-256s-robust'
  | 'SPHINCS+-SHA256-256s-simple'
  | 'SPHINCS+-SHAKE256-128f-robust'
  | 'SPHINCS+-SHAKE256-128f-simple'
  | 'SPHINCS+-SHAKE256-128s-robust'
  | 'SPHINCS+-SHAKE256-128s-simple'
  | 'SPHINCS+-SHAKE256-192f-robust'
  | 'SPHINCS+-SHAKE256-192f-simple'
  | 'SPHINCS+-SHAKE256-192s-robust'
  | 'SPHINCS+-SHAKE256-192s-simple'
  | 'SPHINCS+-SHAKE256-256f-robust'
  | 'SPHINCS+-SHAKE256-256f-simple'
  | 'SPHINCS+-SHAKE256-256s-robust'
  | 'SPHINCS+-SHAKE256-256s-simple'
  | string; // Allow other algorithms not explicitly listed

// Security levels - exported for future use
export enum NistLevel {
  // eslint-disable-next-line no-unused-vars
  Level1 = 1,
  // eslint-disable-next-line no-unused-vars
  Level2 = 2,
  // eslint-disable-next-line no-unused-vars
  Level3 = 3,
  // eslint-disable-next-line no-unused-vars
  Level4 = 4,
  // eslint-disable-next-line no-unused-vars
  Level5 = 5,
}

// Error types
export class LibOQSError extends Error {
  constructor(
    message: string,
    // eslint-disable-next-line no-unused-vars
    public readonly algorithm?: string
  ) {
    super(message);
    this.name = 'LibOQSError';
  }
}

export class AlgorithmNotSupportedError extends LibOQSError {
  constructor(algorithm: string) {
    super(`Algorithm '${algorithm}' is not supported or not enabled`, algorithm);
    this.name = 'AlgorithmNotSupportedError';
  }
}

export class InvalidKeyLengthError extends LibOQSError {
  constructor(expected: number, actual: number) {
    super(`Invalid key length: expected ${expected}, got ${actual}`);
    this.name = 'InvalidKeyLengthError';
  }
}

export class CryptographicOperationError extends LibOQSError {
  constructor(operation: string, algorithm?: string) {
    super(`${operation} failed${algorithm ? ` for algorithm ${algorithm}` : ''}`, algorithm);
    this.name = 'CryptographicOperationError';
  }
}

// Configuration options
export interface LibOQSOptions {
  /**
   * Enable/disable automatic algorithm validation
   * @default true
   */
  validateAlgorithms?: boolean;

  /**
   * Enable/disable secure memory clearing
   * @default true
   */
  secureMemory?: boolean;
}
