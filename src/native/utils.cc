#include <napi.h>
#include <oqs/oqs.h>
#include <vector>
#include <string>

Napi::Value GetEnabledKems(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    Napi::Array result = Napi::Array::New(env);
    
    uint32_t index = 0;
    for (size_t i = 0; i < OQS_KEM_algs_length; i++) {
        const char* alg_name = OQS_KEM_alg_identifier(i);
        if (OQS_KEM_alg_is_enabled(alg_name)) {
            result[index++] = Napi::String::New(env, alg_name);
        }
    }
    
    return result;
}

Napi::Value GetEnabledSigs(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    Napi::Array result = Napi::Array::New(env);
    
    uint32_t index = 0;
    for (size_t i = 0; i < OQS_SIG_algs_length; i++) {
        const char* alg_name = OQS_SIG_alg_identifier(i);
        if (OQS_SIG_alg_is_enabled(alg_name)) {
            result[index++] = Napi::String::New(env, alg_name);
        }
    }
    
    return result;
}

Napi::Value GetKemDetails(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    
    if (info.Length() < 1 || !info[0].IsString()) {
        Napi::TypeError::New(env, "Expected algorithm name as string").ThrowAsJavaScriptException();
        return env.Null();
    }
    
    std::string alg_name = info[0].As<Napi::String>().Utf8Value();
    
    OQS_KEM* kem = OQS_KEM_new(alg_name.c_str());
    if (!kem) {
        Napi::Error::New(env, "Invalid KEM algorithm").ThrowAsJavaScriptException();
        return env.Null();
    }
    
    Napi::Object details = Napi::Object::New(env);
    details.Set("algorithm", Napi::String::New(env, kem->method_name));
    details.Set("publicKeyLength", Napi::Number::New(env, kem->length_public_key));
    details.Set("secretKeyLength", Napi::Number::New(env, kem->length_secret_key));
    details.Set("ciphertextLength", Napi::Number::New(env, kem->length_ciphertext));
    details.Set("sharedSecretLength", Napi::Number::New(env, kem->length_shared_secret));
    details.Set("claimedNistLevel", Napi::Number::New(env, kem->claimed_nist_level));
    details.Set("isIndCca", Napi::Boolean::New(env, kem->ind_cca));
    
    OQS_KEM_free(kem);
    return details;
}

Napi::Value GetSigDetails(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    
    if (info.Length() < 1 || !info[0].IsString()) {
        Napi::TypeError::New(env, "Expected algorithm name as string").ThrowAsJavaScriptException();
        return env.Null();
    }
    
    std::string alg_name = info[0].As<Napi::String>().Utf8Value();
    
    OQS_SIG* sig = OQS_SIG_new(alg_name.c_str());
    if (!sig) {
        Napi::Error::New(env, "Invalid Signature algorithm").ThrowAsJavaScriptException();
        return env.Null();
    }
    
    Napi::Object details = Napi::Object::New(env);
    details.Set("algorithm", Napi::String::New(env, sig->method_name));
    details.Set("publicKeyLength", Napi::Number::New(env, sig->length_public_key));
    details.Set("secretKeyLength", Napi::Number::New(env, sig->length_secret_key));
    details.Set("signatureLength", Napi::Number::New(env, sig->length_signature));
    details.Set("claimedNistLevel", Napi::Number::New(env, sig->claimed_nist_level));
    details.Set("isEufCma", Napi::Boolean::New(env, sig->euf_cma));
    
    OQS_SIG_free(sig);
    return details;
}

Napi::Value SecureRandom(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    
    if (info.Length() < 1 || !info[0].IsNumber()) {
        Napi::TypeError::New(env, "Expected length as number").ThrowAsJavaScriptException();
        return env.Null();
    }
    
    uint32_t length = info[0].As<Napi::Number>().Uint32Value();
    if (length == 0 || length > 1024 * 1024) { // Max 1MB
        Napi::Error::New(env, "Invalid length: must be between 1 and 1048576").ThrowAsJavaScriptException();
        return env.Null();
    }
    
    std::vector<uint8_t> random_bytes(length);
    
    // OQS_randombytes returns void in recent versions
    OQS_randombytes(random_bytes.data(), length);
    
    return Napi::Buffer<uint8_t>::Copy(env, random_bytes.data(), length);
}

void InitUtils(Napi::Env env, Napi::Object exports) {
    exports.Set("getEnabledKems", Napi::Function::New(env, GetEnabledKems));
    exports.Set("getEnabledSigs", Napi::Function::New(env, GetEnabledSigs));
    exports.Set("getKemDetails", Napi::Function::New(env, GetKemDetails));
    exports.Set("getSigDetails", Napi::Function::New(env, GetSigDetails));
    exports.Set("secureRandom", Napi::Function::New(env, SecureRandom));
}