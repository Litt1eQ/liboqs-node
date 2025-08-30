/**
 * Advanced Usage Example
 * 
 * This example demonstrates advanced features including:
 * - Algorithm discovery and comparison
 * - Error handling
 * - Performance benchmarking
 * - Utility functions
 * - Configuration management
 */

const {
  KEM,
  Signature,
  getEnabledKems,
  getEnabledSigs,
  getKemDetails,
  getSigDetails,
  getVersion,
  isSupported,
  secureRandom,
  configure,
  getConfiguration,
  getSystemInfo,
  benchmark,
  timingSafeEqual,
  bufferToHex,
  hexToBuffer,
  AlgorithmNotSupportedError,
  InvalidKeyLengthError,
} = require('../lib/index');

async function systemInformation() {
  console.log('🖥️  System Information\n');

  const systemInfo = getSystemInfo();
  
  console.log('📋 Environment:');
  console.log(`  Node.js version:     ${systemInfo.nodeVersion}`);
  console.log(`  Platform:            ${systemInfo.platform}`);
  console.log(`  Architecture:        ${systemInfo.arch}`);
  console.log(`  liboqs version:      ${systemInfo.liboqsVersion}`);
  console.log(`  Memory usage:        ${Math.round(systemInfo.memoryUsage.rss / 1024 / 1024)} MB RSS`);
  console.log();

  const config = getConfiguration();
  console.log('⚙️  Configuration:');
  console.log(`  Validate algorithms: ${config.validateAlgorithms}`);
  console.log(`  Secure memory:       ${config.secureMemory}`);
  console.log();
}

async function algorithmDiscovery() {
  console.log('🔍 Algorithm Discovery\n');

  const kems = getEnabledKems();
  const sigs = getEnabledSigs();

  console.log(`📊 Available algorithms:`);
  console.log(`  KEMs: ${kems.length} algorithms`);
  console.log(`  Signatures: ${sigs.length} algorithms`);
  console.log();

  // Show algorithm details by security level
  console.log('🛡️  Algorithms by NIST Security Level:');
  
  const kemsByLevel = {};
  const sigsByLevel = {};

  for (const alg of kems.slice(0, 10)) { // Limit to first 10 for brevity
    try {
      const details = getKemDetails(alg);
      const level = details.claimedNistLevel;
      if (!kemsByLevel[level]) kemsByLevel[level] = [];
      kemsByLevel[level].push(alg);
    } catch (error) {
      // Skip if details not available
    }
  }

  for (const alg of sigs.slice(0, 10)) { // Limit to first 10 for brevity
    try {
      const details = getSigDetails(alg);
      const level = details.claimedNistLevel;
      if (!sigsByLevel[level]) sigsByLevel[level] = [];
      sigsByLevel[level].push(alg);
    } catch (error) {
      // Skip if details not available
    }
  }

  for (let level = 1; level <= 5; level++) {
    console.log(`\n  Level ${level}:`);
    if (kemsByLevel[level]) {
      console.log(`    KEMs: ${kemsByLevel[level].join(', ')}`);
    }
    if (sigsByLevel[level]) {
      console.log(`    Signatures: ${sigsByLevel[level].join(', ')}`);
    }
    if (!kemsByLevel[level] && !sigsByLevel[level]) {
      console.log(`    No algorithms available`);
    }
  }
  console.log();
}

async function errorHandlingDemo() {
  console.log('❌ Error Handling Demonstration\n');

  console.log('Testing various error conditions...\n');

  // Test 1: Unsupported algorithm
  try {
    console.log('1. Testing unsupported algorithm...');
    const kem = new KEM('NonExistentAlgorithm');
  } catch (error) {
    if (error instanceof AlgorithmNotSupportedError) {
      console.log(`   ✅ Caught AlgorithmNotSupportedError: ${error.message}`);
    } else {
      console.log(`   ❌ Unexpected error: ${error.message}`);
    }
  }

  // Test 2: Invalid key length
  try {
    console.log('2. Testing invalid key length...');
    const availableKems = getEnabledKems();
    if (availableKems.length > 0) {
      const kem = new KEM(availableKems[0]);
      const invalidKey = Buffer.alloc(10); // Wrong length
      kem.encapsulateSync(invalidKey);
    }
  } catch (error) {
    if (error instanceof InvalidKeyLengthError) {
      console.log(`   ✅ Caught InvalidKeyLengthError: ${error.message}`);
    } else {
      console.log(`   ❌ Unexpected error: ${error.message}`);
    }
  }

  // Test 3: Invalid input validation
  try {
    console.log('3. Testing input validation...');
    secureRandom(-1); // Invalid length
  } catch (error) {
    console.log(`   ✅ Caught validation error: ${error.message}`);
  }

  console.log('4. Testing graceful algorithm checking...');
  const testAlgorithms = ['Kyber768', 'NonExistent', 'Dilithium3', 'FakeAlg'];
  testAlgorithms.forEach(alg => {
    const supported = isSupported(alg);
    console.log(`   ${alg}: ${supported ? '✅ Supported' : '❌ Not supported'}`);
  });

  console.log();
}

async function securityUtilities() {
  console.log('🔐 Security Utilities\n');

  // Secure random number generation
  console.log('1. Secure random number generation:');
  const random32 = secureRandom(32);
  const random16 = secureRandom(16);
  console.log(`   32 bytes: ${bufferToHex(random32).substring(0, 32)}...`);
  console.log(`   16 bytes: ${bufferToHex(random16)}`);
  console.log();

  // Timing-safe comparison
  console.log('2. Timing-safe buffer comparison:');
  const secret1 = Buffer.from('supersecret');
  const secret2 = Buffer.from('supersecret');
  const secret3 = Buffer.from('different!!');
  
  console.log(`   secret1 == secret2: ${timingSafeEqual(secret1, secret2)}`);
  console.log(`   secret1 == secret3: ${timingSafeEqual(secret1, secret3)}`);
  console.log();

  // Encoding utilities
  console.log('3. Encoding utilities:');
  const testData = Buffer.from('Hello, quantum world!');
  const hex = bufferToHex(testData);
  const recovered = hexToBuffer(hex);
  
  console.log(`   Original: ${testData.toString()}`);
  console.log(`   Hex:      ${hex}`);
  console.log(`   Recovered: ${recovered.toString()}`);
  console.log(`   Round-trip valid: ${testData.equals(recovered)}`);
  console.log();
}

async function performanceBenchmarking() {
  console.log('⚡ Performance Benchmarking\n');

  const availableKems = getEnabledKems();
  const availableSigs = getEnabledSigs();

  if (availableKems.length === 0 || availableSigs.length === 0) {
    console.log('❌ No algorithms available for benchmarking');
    return;
  }

  // Benchmark different KEM algorithms
  console.log('🔑 KEM Performance Comparison:');
  const kemAlgorithms = availableKems.slice(0, 3); // Test first 3 algorithms
  
  for (const algorithm of kemAlgorithms) {
    console.log(`\n  Testing ${algorithm}:`);
    
    try {
      const kem = new KEM(algorithm);
      
      // Benchmark key generation
      const keygenStats = await benchmark(
        () => kem.generateKeypairSync(),
        100
      );
      
      // Benchmark encapsulation
      const { publicKey, secretKey } = kem.generateKeypairSync();
      const encapStats = await benchmark(
        () => kem.encapsulateSync(publicKey),
        100
      );
      
      // Benchmark decapsulation
      const { ciphertext } = kem.encapsulateSync(publicKey);
      const decapStats = await benchmark(
        () => kem.decapsulateSync(ciphertext, secretKey),
        100
      );
      
      console.log(`    Keygen:      ${keygenStats.operationsPerSecond.toFixed(1)} ops/sec`);
      console.log(`    Encapsulate: ${encapStats.operationsPerSecond.toFixed(1)} ops/sec`);
      console.log(`    Decapsulate: ${decapStats.operationsPerSecond.toFixed(1)} ops/sec`);
      
    } catch (error) {
      console.log(`    Error: ${error.message}`);
    }
  }

  // Benchmark signature algorithms
  console.log('\n✍️  Signature Performance Comparison:');
  const sigAlgorithms = availableSigs.slice(0, 2); // Test first 2 algorithms
  
  for (const algorithm of sigAlgorithms) {
    console.log(`\n  Testing ${algorithm}:`);
    
    try {
      const sig = new Signature(algorithm);
      const message = Buffer.from('Benchmark message');
      
      // Benchmark key generation
      const keygenStats = await benchmark(
        () => sig.generateKeypairSync(),
        50
      );
      
      // Benchmark signing
      const { publicKey, secretKey } = sig.generateKeypairSync();
      const signStats = await benchmark(
        () => sig.signSync(message, secretKey),
        50
      );
      
      // Benchmark verification
      const signature = sig.signSync(message, secretKey);
      const verifyStats = await benchmark(
        () => sig.verifySync(message, signature, publicKey),
        50
      );
      
      console.log(`    Keygen:  ${keygenStats.operationsPerSecond.toFixed(1)} ops/sec`);
      console.log(`    Sign:    ${signStats.operationsPerSecond.toFixed(1)} ops/sec`);
      console.log(`    Verify:  ${verifyStats.operationsPerSecond.toFixed(1)} ops/sec`);
      
    } catch (error) {
      console.log(`    Error: ${error.message}`);
    }
  }
  console.log();
}

async function configurationDemo() {
  console.log('⚙️  Configuration Management\n');

  console.log('Current configuration:');
  const currentConfig = getConfiguration();
  console.log(`  validateAlgorithms: ${currentConfig.validateAlgorithms}`);
  console.log(`  secureMemory: ${currentConfig.secureMemory}`);
  console.log();

  console.log('Modifying configuration...');
  configure({
    validateAlgorithms: false,
    secureMemory: false
  });

  const newConfig = getConfiguration();
  console.log('New configuration:');
  console.log(`  validateAlgorithms: ${newConfig.validateAlgorithms}`);
  console.log(`  secureMemory: ${newConfig.secureMemory}`);
  console.log();

  // Reset to defaults
  console.log('Resetting to defaults...');
  configure({
    validateAlgorithms: true,
    secureMemory: true
  });
  console.log('Configuration reset to defaults.');
  console.log();
}

async function hybridCryptographyExample() {
  console.log('🔄 Hybrid Cryptography Example\n');
  
  const availableKems = getEnabledKems();
  const availableSigs = getEnabledSigs();
  
  if (availableKems.length === 0 || availableSigs.length === 0) {
    console.log('❌ Not enough algorithms available for hybrid example');
    return;
  }

  console.log('Demonstrating hybrid key establishment + authentication...\n');

  // Use KEM for key exchange and signatures for authentication
  const kem = new KEM(availableKems[0]);
  const sig = new Signature(availableSigs[0]);

  console.log(`Using ${kem.getAlgorithmName()} for key exchange`);
  console.log(`Using ${sig.getAlgorithmName()} for authentication\n`);

  // Alice's setup
  console.log('👤 Alice: Setting up identity and keys...');
  const aliceSigningKeys = await sig.generateKeypair();
  const aliceKemKeys = await kem.generateKeypair();
  console.log('✅ Alice: Identity and KEM keys generated');

  // Bob's setup
  console.log('👤 Bob: Setting up identity and keys...');  
  const bobSigningKeys = await sig.generateKeypair();
  console.log('✅ Bob: Identity keys generated');

  // Step 1: Alice signs her KEM public key
  console.log('\n📝 Alice: Signing KEM public key for authentication...');
  const aliceKemPubKeySig = await sig.sign(aliceKemKeys.publicKey, aliceSigningKeys.secretKey);
  console.log('✅ Alice: KEM public key signed');

  // Step 2: Alice sends Bob her signed KEM public key + signing public key
  console.log('📤 Alice: Sending signed KEM public key to Bob');

  // Step 3: Bob verifies Alice's signature on her KEM public key
  console.log('🔍 Bob: Verifying Alice\'s signature on KEM public key...');
  const isAliceKeyValid = await sig.verify(
    aliceKemKeys.publicKey, 
    aliceKemPubKeySig, 
    aliceSigningKeys.publicKey
  );
  
  if (!isAliceKeyValid) {
    console.log('❌ Bob: Alice\'s KEM key signature is invalid!');
    return;
  }
  console.log('✅ Bob: Alice\'s KEM key signature verified');

  // Step 4: Bob encapsulates a shared secret using Alice's verified KEM key
  console.log('🔒 Bob: Encapsulating shared secret...');
  const encapResult = await kem.encapsulate(aliceKemKeys.publicKey);
  console.log('✅ Bob: Shared secret encapsulated');

  // Step 5: Bob signs the ciphertext for integrity
  console.log('📝 Bob: Signing ciphertext...');
  const ciphertextSignature = await sig.sign(encapResult.ciphertext, bobSigningKeys.secretKey);
  console.log('✅ Bob: Ciphertext signed');

  // Step 6: Bob sends Alice the signed ciphertext + his signing public key
  console.log('📤 Bob: Sending signed ciphertext to Alice');

  // Step 7: Alice verifies Bob's signature on the ciphertext
  console.log('🔍 Alice: Verifying Bob\'s signature on ciphertext...');
  const isCiphertextValid = await sig.verify(
    encapResult.ciphertext,
    ciphertextSignature,
    bobSigningKeys.publicKey
  );
  
  if (!isCiphertextValid) {
    console.log('❌ Alice: Bob\'s ciphertext signature is invalid!');
    return;
  }
  console.log('✅ Alice: Bob\'s ciphertext signature verified');

  // Step 8: Alice decapsulates the shared secret
  console.log('🔓 Alice: Decapsulating shared secret...');
  const aliceSharedSecret = await kem.decapsulate(encapResult.ciphertext, aliceKemKeys.secretKey);
  console.log('✅ Alice: Shared secret decapsulated');

  // Verify secrets match
  const secretsMatch = aliceSharedSecret.equals(encapResult.sharedSecret);
  
  console.log('\n🎉 Hybrid Cryptography Results:');
  console.log(`  Key exchange successful: ${secretsMatch ? '✅ YES' : '❌ NO'}`);
  console.log(`  Alice authenticated Bob: ✅ YES`);
  console.log(`  Bob authenticated Alice: ✅ YES`);
  console.log(`  Ciphertext integrity verified: ✅ YES`);
  
  if (secretsMatch) {
    console.log('\n🔐 Secure authenticated key establishment completed!');
    console.log('Both parties have the same secret and verified each other\'s identities.');
  }
  console.log();
}

// Run all examples
async function main() {
  try {
    await systemInformation();
    await algorithmDiscovery();
    await errorHandlingDemo();
    await securityUtilities();
    await configurationDemo();
    await performanceBenchmarking();
    await hybridCryptographyExample();
    
    console.log('🎉 Advanced example completed successfully!');
  } catch (error) {
    console.error('Advanced example failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  systemInformation,
  algorithmDiscovery,
  errorHandlingDemo,
  securityUtilities,
  performanceBenchmarking,
  configurationDemo,
  hybridCryptographyExample
};