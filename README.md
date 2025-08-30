# liboqs-node

[![CI](https://github.com/Litt1eQ/liboqs-node/workflows/CI/badge.svg)](https://github.com/Litt1eQ/liboqs-node/actions)
[![npm version](https://badge.fury.io/js/liboqs-node.svg)](https://www.npmjs.com/package/liboqs-node)
[![codecov](https://codecov.io/gh/Litt1eQ/liboqs-node/branch/main/graph/badge.svg)](https://codecov.io/gh/Litt1eQ/liboqs-node)

Node.js bindings for the [Open Quantum Safe (OQS) liboqs library](https://github.com/open-quantum-safe/liboqs), providing access to post-quantum cryptographic algorithms.

## Features

🔐 **Post-Quantum Cryptography**: Access to quantum-resistant cryptographic algorithms  
🔑 **Key Encapsulation**: Support for post-quantum key exchange mechanisms (KEMs)  
✍️ **Digital Signatures**: Post-quantum digital signature algorithms  
🚀 **High Performance**: Native C++ implementation with TypeScript bindings  
🛡️ **Type Safe**: Full TypeScript support with comprehensive type definitions  
🧪 **Well Tested**: Extensive test suite with >95% code coverage  
🌍 **Cross Platform**: Supports Linux, macOS, and Windows  

## Supported Algorithms

### Key Encapsulation Mechanisms (KEMs)
- **CRYSTALS-Kyber**: `Kyber512`, `Kyber768`, `Kyber1024`
- **ML-KEM**: `ML-KEM-512`, `ML-KEM-768`, `ML-KEM-1024` (NIST standardized)
- **Classic McEliece**: Various parameter sets
- **BIKE**: `BIKE-L1`, `BIKE-L3`
- **HQC**: `HQC-128`, `HQC-192`, `HQC-256`

### Digital Signatures
- **CRYSTALS-Dilithium**: `Dilithium2`, `Dilithium3`, `Dilithium5`
- **ML-DSA**: `ML-DSA-44`, `ML-DSA-65`, `ML-DSA-87` (NIST standardized)
- **Falcon**: `Falcon-512`, `Falcon-1024`
- **SPHINCS+**: Multiple variants with different hash functions

*Algorithm availability depends on your liboqs build configuration.*

## Installation

### Prerequisites

1. **Node.js 14+** (recommended: 18+)
2. **C++ compiler** (GCC, Clang, or MSVC)
3. **liboqs library** ([installation guide](https://github.com/open-quantum-safe/liboqs#building))

### Install liboqs

#### macOS
```bash
brew install liboqs
```

Other platforms:
See [installation guide](https://github.com/open-quantum-safe/liboqs#building)

### Install the package

```bash
npm install https://github.com/Litt1eQ/liboqs-node
```

## Quick Start

### Key Encapsulation (KEM)

```typescript
import { KEM } from 'liboqs-node';

// Initialize a KEM instance
const kem = new KEM('Kyber768');

// Generate key pair
const { publicKey, secretKey } = kem.generateKeypairSync();

// Encapsulate a shared secret
const { ciphertext, sharedSecret } = kem.encapsulateSync(publicKey);

// Decapsulate to recover the shared secret
const recoveredSecret = kem.decapsulateSync(ciphertext, secretKey);

console.log('Secrets match:', sharedSecret.equals(recoveredSecret));
```

### Digital Signatures

```typescript
import { Signature } from 'liboqs-node';

// Initialize a signature instance
const sig = new Signature('Dilithium3');

// Generate key pair
const { publicKey, secretKey } = sig.generateKeypairSync();

// Sign a message
const message = Buffer.from('Hello, quantum world!');
const signature = sig.signSync(message, secretKey);

// Verify the signature
const isValid = sig.verifySync(message, signature, publicKey);

console.log('Signature valid:', isValid);
```

### Async/Await Support

```typescript
import { KEM, Signature } from 'liboqs-node';

async function example() {
  const kem = new KEM('ML-KEM-768');
  
  // All operations support async/await
  const keyPair = await kem.generateKeypair();
  const encapResult = await kem.encapsulate(keyPair.publicKey);
  const sharedSecret = await kem.decapsulate(encapResult.ciphertext, keyPair.secretKey);
  
  console.log('Shared secret length:', sharedSecret.length);
}

example().catch(console.error);
```

## API Reference

### KEM Class

```typescript
class KEM {
  constructor(algorithm: string)
  
  // Sync methods
  generateKeypairSync(): KeyPair
  encapsulateSync(publicKey: Buffer): EncapsulationResult  
  decapsulateSync(ciphertext: Buffer, secretKey: Buffer): Buffer
  
  // Async methods
  generateKeypair(): Promise<KeyPair>
  encapsulate(publicKey: Buffer): Promise<EncapsulationResult>
  decapsulate(ciphertext: Buffer, secretKey: Buffer): Promise<Buffer>
  
  // Info methods
  getAlgorithmName(): string
  getAlgorithmDetails(): KemAlgorithmDetails
}
```

### Signature Class

```typescript
class Signature {
  constructor(algorithm: string)
  
  // Sync methods
  generateKeypairSync(): KeyPair
  signSync(message: Buffer, secretKey: Buffer): Buffer
  verifySync(message: Buffer, signature: Buffer, publicKey: Buffer): boolean
  signWithNewKeySync(message: Buffer): { signature: Buffer; keyPair: KeyPair }
  
  // Async methods
  generateKeypair(): Promise<KeyPair>
  sign(message: Buffer, secretKey: Buffer): Promise<Buffer>
  verify(message: Buffer, signature: Buffer, publicKey: Buffer): Promise<boolean>
  signWithNewKey(message: Buffer): Promise<{ signature: Buffer; keyPair: KeyPair }>
  
  // Info methods
  getAlgorithmName(): string
  getAlgorithmDetails(): SigAlgorithmDetails
}
```

### Utility Functions

```typescript
// Algorithm discovery
getEnabledKems(): string[]
getEnabledSigs(): string[]
isSupported(algorithm: string): boolean

// Algorithm details
getKemDetails(algorithm: string): KemAlgorithmDetails
getSigDetails(algorithm: string): SigAlgorithmDetails

// Utilities
getVersion(): string
secureRandom(length: number): Buffer
getSystemInfo(): SystemInfo
```

## Advanced Usage

### Error Handling

```typescript
import { 
  KEM, 
  AlgorithmNotSupportedError,
  InvalidKeyLengthError,
  CryptographicOperationError 
} from 'liboqs-node';

try {
  const kem = new KEM('NonExistentAlgorithm');
} catch (error) {
  if (error instanceof AlgorithmNotSupportedError) {
    console.log('Algorithm not supported:', error.algorithm);
  }
}
```

### Performance Benchmarking

```typescript
import { KEM, benchmark } from 'liboqs-node';

const kem = new KEM('Kyber768');

async function benchmarkKem() {
  const keygenStats = await benchmark(
    () => kem.generateKeypairSync(),
    1000
  );
  
  console.log(`Keygen: ${keygenStats.operationsPerSecond.toFixed(2)} ops/sec`);
}
```

### Configuration

```typescript
import { configure, getConfiguration } from 'liboqs-node';

// Configure global options
configure({
  validateAlgorithms: true,
  secureMemory: true
});

console.log('Current config:', getConfiguration());
```

## Examples

See the [examples/](./examples/) directory for complete working examples:

- [Basic KEM Usage](./examples/basic-kem.js)
- [Basic Signatures](./examples/basic-signature.js)
- [Advanced Usage](./examples/advanced.js)

## Development

### Setup

```bash
# Clone the repository
git clone https://github.com/Litt1eQ/liboqs-node.git
cd liboqs-node

# Run the development setup script
./scripts/dev-setup.sh

# Or manual setup:
npm install
npm run build
npm test
```

### Available Scripts

```bash
npm run build         # Build everything
npm run build:native  # Build only native addon  
npm run build:ts      # Build only TypeScript
npm run clean         # Clean build artifacts
npm run test          # Run tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run with coverage
npm run lint          # Lint and fix code
npm run docs          # Generate documentation
```

### Testing

The project includes comprehensive unit and integration tests:

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit

# Run with coverage
npm run test:coverage
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and add tests
4. Ensure all tests pass: `npm test`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

Please read our [Contributing Guidelines](CONTRIBUTING.md) for more details.

## Security

This library implements cryptographic algorithms. Please note:

- ⚠️ **Post-quantum algorithms are relatively new** - use with appropriate caution in production
- 🔍 **Security audit recommended** for production deployments
- 🛡️ **Keep dependencies updated** to receive security fixes
- 📋 **Follow security best practices** when handling keys and sensitive data

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Open Quantum Safe](https://openquantumsafe.org/) for the liboqs library
- The post-quantum cryptography research community
- NIST for standardizing post-quantum algorithms

## Links

- [liboqs library](https://github.com/open-quantum-safe/liboqs)
- [Open Quantum Safe Project](https://openquantumsafe.org/)
- [NIST Post-Quantum Cryptography](https://csrc.nist.gov/Projects/post-quantum-cryptography)
- [Documentation](https://Litt1eQ.github.io/liboqs-node/)
- [Examples](./examples/)

---

Made with ❤️ for a quantum-safe future
