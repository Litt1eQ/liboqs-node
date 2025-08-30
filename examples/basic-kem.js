/**
 * Basic Key Encapsulation Mechanism (KEM) Example
 * 
 * This example demonstrates the basic usage of post-quantum
 * key encapsulation for secure key exchange.
 */

const { KEM, getEnabledKems, isKemSupported } = require('../lib/index');

async function basicKemExample() {
  console.log('🔐 Post-Quantum Key Encapsulation Example\n');

  // Show available KEM algorithms
  const availableKems = getEnabledKems();
  console.log('📋 Available KEM algorithms:');
  availableKems.slice(0, 5).forEach(alg => console.log(`  - ${alg}`));
  if (availableKems.length > 5) {
    console.log(`  ... and ${availableKems.length - 5} more`);
  }
  console.log();

  // Use Kyber768 (NIST Level 3 security)
  const algorithm = 'Kyber768';
  
  if (!isKemSupported(algorithm)) {
    console.log(`❌ ${algorithm} is not supported in this build.`);
    console.log('Using the first available algorithm instead.');
    algorithm = availableKems[0];
  }

  console.log(`🚀 Using algorithm: ${algorithm}\n`);

  try {
    // Initialize KEM instance
    const kem = new KEM(algorithm);
    
    // Get algorithm details
    const details = kem.getAlgorithmDetails();
    console.log('📊 Algorithm Details:');
    console.log(`  Public key length:  ${details.publicKeyLength} bytes`);
    console.log(`  Secret key length:  ${details.secretKeyLength} bytes`);
    console.log(`  Ciphertext length:  ${details.ciphertextLength} bytes`);
    console.log(`  Shared secret length: ${details.sharedSecretLength} bytes`);
    console.log(`  NIST security level: ${details.claimedNistLevel}`);
    console.log();

    // Step 1: Alice generates a key pair
    console.log('👤 Alice: Generating key pair...');
    const aliceKeyPair = await kem.generateKeypair();
    console.log('✅ Alice: Key pair generated');

    // Step 2: Alice sends her public key to Bob (over any channel)
    console.log('📤 Alice: Sending public key to Bob');
    const alicePublicKey = aliceKeyPair.publicKey;

    // Step 3: Bob receives Alice's public key and encapsulates a shared secret
    console.log('👤 Bob: Received Alice\'s public key');
    console.log('🔒 Bob: Encapsulating shared secret...');
    const encapsulationResult = await kem.encapsulate(alicePublicKey);
    const { ciphertext, sharedSecret: bobSharedSecret } = encapsulationResult;
    console.log('✅ Bob: Shared secret encapsulated');

    // Step 4: Bob sends the ciphertext to Alice (over any channel)
    console.log('📤 Bob: Sending ciphertext to Alice');

    // Step 5: Alice receives the ciphertext and decapsulates to get the shared secret
    console.log('👤 Alice: Received ciphertext from Bob');
    console.log('🔓 Alice: Decapsulating shared secret...');
    const aliceSharedSecret = await kem.decapsulate(ciphertext, aliceKeyPair.secretKey);
    console.log('✅ Alice: Shared secret decapsulated');

    // Step 6: Verify both parties have the same shared secret
    const secretsMatch = aliceSharedSecret.equals(bobSharedSecret);
    console.log();
    console.log('🎉 Key Exchange Results:');
    console.log(`  Secrets match: ${secretsMatch ? '✅ YES' : '❌ NO'}`);
    console.log(`  Shared secret: ${aliceSharedSecret.toString('hex').substring(0, 32)}... (${aliceSharedSecret.length} bytes)`);

    if (secretsMatch) {
      console.log('\n🔒 Key exchange successful! Both parties now have the same secret key.');
      console.log('This shared secret can now be used for symmetric encryption.');
    } else {
      console.log('\n❌ Key exchange failed! Secrets do not match.');
    }

  } catch (error) {
    console.error('❌ Error during KEM operations:', error.message);
    process.exit(1);
  }
}

// Performance demonstration
async function performanceDemo() {
  console.log('\n⚡ Performance Demonstration\n');

  const algorithm = 'Kyber768';
  const kem = new KEM(algorithm);
  const iterations = 100;

  console.log(`Running ${iterations} iterations of each operation...\n`);

  // Benchmark key generation
  console.log('⏱️  Benchmarking key generation...');
  const keygenStart = process.hrtime.bigint();
  for (let i = 0; i < iterations; i++) {
    kem.generateKeypairSync();
  }
  const keygenEnd = process.hrtime.bigint();
  const keygenMs = Number(keygenEnd - keygenStart) / 1_000_000;
  const keygenPerSec = (iterations / keygenMs) * 1000;

  // Benchmark encapsulation
  console.log('⏱️  Benchmarking encapsulation...');
  const { publicKey, secretKey } = kem.generateKeypairSync();
  const encapStart = process.hrtime.bigint();
  let lastCiphertext, lastSharedSecret;
  for (let i = 0; i < iterations; i++) {
    const result = kem.encapsulateSync(publicKey);
    lastCiphertext = result.ciphertext;
    lastSharedSecret = result.sharedSecret;
  }
  const encapEnd = process.hrtime.bigint();
  const encapMs = Number(encapEnd - encapStart) / 1_000_000;
  const encapPerSec = (iterations / encapMs) * 1000;

  // Benchmark decapsulation
  console.log('⏱️  Benchmarking decapsulation...');
  const decapStart = process.hrtime.bigint();
  for (let i = 0; i < iterations; i++) {
    kem.decapsulateSync(lastCiphertext, secretKey);
  }
  const decapEnd = process.hrtime.bigint();
  const decapMs = Number(decapEnd - decapStart) / 1_000_000;
  const decapPerSec = (iterations / decapMs) * 1000;

  console.log('\n📈 Performance Results:');
  console.log(`  Key generation: ${keygenPerSec.toFixed(1)} ops/sec`);
  console.log(`  Encapsulation:  ${encapPerSec.toFixed(1)} ops/sec`);
  console.log(`  Decapsulation:  ${decapPerSec.toFixed(1)} ops/sec`);
}

// Run the example
async function main() {
  try {
    await basicKemExample();
    await performanceDemo();
  } catch (error) {
    console.error('Example failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  basicKemExample,
  performanceDemo
};