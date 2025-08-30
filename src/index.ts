/**
 * liboqs-node - Node.js bindings for Open Quantum Safe (OQS) liboqs library
 * 
 * This library provides access to post-quantum cryptographic algorithms
 * including key encapsulation mechanisms (KEMs) and digital signatures.
 * 
 * @example
 * ```typescript
 * import { KEM, Signature, getVersion, getEnabledKems } from 'liboqs-node';
 * 
 * // Key Encapsulation Example
 * const kem = new KEM('Kyber768');
 * const { publicKey, secretKey } = kem.generateKeypairSync();
 * const { ciphertext, sharedSecret } = kem.encapsulateSync(publicKey);
 * const decryptedSecret = kem.decapsulateSync(ciphertext, secretKey);
 * 
 * // Digital Signature Example
 * const sig = new Signature('Dilithium3');
 * const keyPair = sig.generateKeypairSync();
 * const message = Buffer.from('Hello, quantum world!');
 * const signature = sig.signSync(message, keyPair.secretKey);
 * const isValid = sig.verifySync(message, signature, keyPair.publicKey);
 * ```
 */

// Import classes for version info and default export
import { KEM, getEnabledKems } from './lib/kem';
import { Signature, getEnabledSigs } from './lib/signature';
import { getVersion, isSupported, secureRandom } from './lib/utils';

// Export main classes
export { KEM, getEnabledKems, isKemSupported, getKemDetails } from './lib/kem';
export {
  Signature,
  getEnabledSigs,
  isSigSupported,
  getSigDetails,
} from './lib/signature';
export {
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
} from './lib/utils';

// Export all types
export * from './types';

// Re-export commonly used types for convenience
export type {
  KeyPair,
  EncapsulationResult,
  AlgorithmDetails,
  KemAlgorithmDetails,
  SigAlgorithmDetails,
  KemAlgorithm,
  SigAlgorithm,
  LibOQSOptions,
} from './types';

/**
 * Library version information
 */
export const VERSION = {
  /**
   * liboqs-node package version
   */
  PACKAGE: require('../package.json').version,
  
  /**
   * liboqs library version
   */
  LIBOQS: getVersion(),
};

/**
 * Default export containing main classes for convenience
 */
export default {
  KEM,
  Signature,
  getVersion,
  getEnabledKems,
  getEnabledSigs,
  isSupported,
  secureRandom,
  VERSION,
};