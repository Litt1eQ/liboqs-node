/**
 * Basic Digital Signature Example
 * 
 * This example demonstrates the basic usage of post-quantum
 * digital signatures for message authentication.
 */

const { Signature, getEnabledSigs, isSigSupported } = require('../lib/index');

async function basicSignatureExample() {
  console.log('✍️  Post-Quantum Digital Signature Example\n');

  // Show available signature algorithms
  const availableSigs = getEnabledSigs();
  console.log('📋 Available signature algorithms:');
  availableSigs.slice(0, 5).forEach(alg => console.log(`  - ${alg}`));
  if (availableSigs.length > 5) {
    console.log(`  ... and ${availableSigs.length - 5} more`);
  }
  console.log();

  // Use Dilithium3 (NIST Level 3 security)
  let algorithm = 'Dilithium3';
  
  if (!isSigSupported(algorithm)) {
    console.log(`❌ ${algorithm} is not supported in this build.`);
    console.log('Using the first available algorithm instead.');
    algorithm = availableSigs[0];
  }

  console.log(`🚀 Using algorithm: ${algorithm}\n`);

  try {
    // Initialize signature instance
    const sig = new Signature(algorithm);
    
    // Get algorithm details
    const details = sig.getAlgorithmDetails();
    console.log('📊 Algorithm Details:');
    console.log(`  Public key length:   ${details.publicKeyLength} bytes`);
    console.log(`  Secret key length:   ${details.secretKeyLength} bytes`);
    console.log(`  Signature length:    ${details.signatureLength} bytes`);
    console.log(`  NIST security level: ${details.claimedNistLevel}`);
    console.log(`  EUF-CMA secure:      ${details.isEufCma ? '✅' : '❌'}`);
    console.log();

    // Step 1: Alice generates a signing key pair
    console.log('👤 Alice: Generating signing key pair...');
    const aliceKeyPair = await sig.generateKeypair();
    console.log('✅ Alice: Key pair generated');

    // Step 2: Alice creates a message and signs it
    const message = Buffer.from('Hello Bob! This is a secure message from Alice. 🔒');
    console.log(`📝 Alice: Message to sign: "${message.toString()}"`);
    
    console.log('✍️  Alice: Signing message...');
    const signature = await sig.sign(message, aliceKeyPair.secretKey);
    console.log(`✅ Alice: Message signed (signature: ${signature.length} bytes)`);

    // Step 3: Alice sends the message, signature, and public key to Bob
    console.log('📤 Alice: Sending message + signature + public key to Bob');

    // Step 4: Bob receives the data and verifies the signature
    console.log('👤 Bob: Received message, signature, and Alice\'s public key');
    console.log('🔍 Bob: Verifying signature...');
    
    const isValidSignature = await sig.verify(message, signature, aliceKeyPair.publicKey);
    console.log(`✅ Bob: Signature verification result: ${isValidSignature ? '✅ VALID' : '❌ INVALID'}`);

    // Step 5: Test signature integrity (tampering detection)
    console.log('\n🧪 Testing signature integrity...');
    
    // Tamper with the message
    const tamperedMessage = Buffer.from('Hello Bob! This is a TAMPERED message from Alice. 🔒');
    console.log(`📝 Testing with tampered message: "${tamperedMessage.toString()}"`);
    
    const isTamperedValid = await sig.verify(tamperedMessage, signature, aliceKeyPair.publicKey);
    console.log(`🔍 Tampered message verification: ${isTamperedValid ? '✅ VALID (BAD!)' : '❌ INVALID (GOOD!)'}`);

    // Tamper with the signature
    const tamperedSignature = Buffer.from(signature);
    tamperedSignature[0] = tamperedSignature[0] ^ 0xFF; // Flip some bits
    
    const isTamperedSigValid = await sig.verify(message, tamperedSignature, aliceKeyPair.publicKey);
    console.log(`🔍 Tampered signature verification: ${isTamperedSigValid ? '✅ VALID (BAD!)' : '❌ INVALID (GOOD!)'}`);

    console.log('\n🎉 Digital Signature Results:');
    console.log(`  Original signature valid: ${isValidSignature ? '✅ YES' : '❌ NO'}`);
    console.log(`  Tampered message detected: ${!isTamperedValid ? '✅ YES' : '❌ NO'}`);
    console.log(`  Tampered signature detected: ${!isTamperedSigValid ? '✅ YES' : '❌ NO'}`);

    if (isValidSignature && !isTamperedValid && !isTamperedSigValid) {
      console.log('\n🔒 Digital signature verification successful!');
      console.log('The signature provides authentication, integrity, and non-repudiation.');
    }

  } catch (error) {
    console.error('❌ Error during signature operations:', error.message);
    process.exit(1);
  }
}

// Multi-party signature example
async function multiPartyExample() {
  console.log('\n👥 Multi-Party Signature Example\n');

  const algorithm = 'Dilithium3';
  const sig = new Signature(algorithm);

  console.log('Creating a document signed by multiple parties...\n');

  // Document to be signed
  const document = Buffer.from('IMPORTANT CONTRACT: Alice agrees to sell her quantum computer to Bob for $100,000.');

  // Generate key pairs for multiple parties
  const alice = {
    name: 'Alice',
    keyPair: await sig.generateKeypair()
  };

  const bob = {
    name: 'Bob', 
    keyPair: await sig.generateKeypair()
  };

  const charlie = {
    name: 'Charlie (Witness)',
    keyPair: await sig.generateKeypair()
  };

  const parties = [alice, bob, charlie];

  console.log('👤 Parties involved:');
  parties.forEach(party => {
    console.log(`  - ${party.name}`);
  });
  console.log();

  // Each party signs the document
  console.log('✍️  Each party signs the document:');
  const signatures = {};
  
  for (const party of parties) {
    console.log(`  ${party.name} signing...`);
    signatures[party.name] = await sig.sign(document, party.keyPair.secretKey);
    console.log(`  ✅ ${party.name} signature created`);
  }

  console.log('\n🔍 Verifying all signatures:');
  
  let allValid = true;
  for (const party of parties) {
    const isValid = await sig.verify(document, signatures[party.name], party.keyPair.publicKey);
    console.log(`  ${party.name}: ${isValid ? '✅ VALID' : '❌ INVALID'}`);
    if (!isValid) allValid = false;
  }

  console.log(`\n📋 Multi-party signature result: ${allValid ? '✅ ALL VALID' : '❌ SOME INVALID'}`);
  
  if (allValid) {
    console.log('🎉 Document successfully signed by all parties!');
    console.log('This provides proof that all parties agreed to the terms.');
  }
}

// Performance demonstration
async function performanceDemo() {
  console.log('\n⚡ Performance Demonstration\n');

  const algorithm = 'Dilithium3';
  const sig = new Signature(algorithm);
  const iterations = 50; // Lower than KEM because signatures are typically slower

  console.log(`Running ${iterations} iterations of each operation...\n`);

  const testMessage = Buffer.from('Test message for performance benchmarking');

  // Benchmark key generation
  console.log('⏱️  Benchmarking key generation...');
  const keygenStart = process.hrtime.bigint();
  for (let i = 0; i < iterations; i++) {
    sig.generateKeypairSync();
  }
  const keygenEnd = process.hrtime.bigint();
  const keygenMs = Number(keygenEnd - keygenStart) / 1_000_000;
  const keygenPerSec = (iterations / keygenMs) * 1000;

  // Benchmark signing
  console.log('⏱️  Benchmarking signing...');
  const { publicKey, secretKey } = sig.generateKeypairSync();
  const signStart = process.hrtime.bigint();
  let lastSignature;
  for (let i = 0; i < iterations; i++) {
    lastSignature = sig.signSync(testMessage, secretKey);
  }
  const signEnd = process.hrtime.bigint();
  const signMs = Number(signEnd - signStart) / 1_000_000;
  const signPerSec = (iterations / signMs) * 1000;

  // Benchmark verification
  console.log('⏱️  Benchmarking verification...');
  const verifyStart = process.hrtime.bigint();
  for (let i = 0; i < iterations; i++) {
    sig.verifySync(testMessage, lastSignature, publicKey);
  }
  const verifyEnd = process.hrtime.bigint();
  const verifyMs = Number(verifyEnd - verifyStart) / 1_000_000;
  const verifyPerSec = (iterations / verifyMs) * 1000;

  console.log('\n📈 Performance Results:');
  console.log(`  Key generation: ${keygenPerSec.toFixed(1)} ops/sec`);
  console.log(`  Signing:        ${signPerSec.toFixed(1)} ops/sec`);
  console.log(`  Verification:   ${verifyPerSec.toFixed(1)} ops/sec`);
}

// Run the example
async function main() {
  try {
    await basicSignatureExample();
    await multiPartyExample();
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
  basicSignatureExample,
  multiPartyExample,
  performanceDemo
};