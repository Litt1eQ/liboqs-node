#include <napi.h>
#include <oqs/oqs.h>
#include <memory>
#include <vector>

class KemWrapper : public Napi::ObjectWrap<KemWrapper> {
public:
    static Napi::Object Init(Napi::Env env, Napi::Object exports);
    KemWrapper(const Napi::CallbackInfo& info);
    ~KemWrapper();

private:
    static Napi::FunctionReference constructor;
    
    Napi::Value GenerateKeypair(const Napi::CallbackInfo& info);
    Napi::Value Encapsulate(const Napi::CallbackInfo& info);
    Napi::Value Decapsulate(const Napi::CallbackInfo& info);
    Napi::Value GetAlgorithmName(const Napi::CallbackInfo& info);
    Napi::Value GetPublicKeyLength(const Napi::CallbackInfo& info);
    Napi::Value GetSecretKeyLength(const Napi::CallbackInfo& info);
    Napi::Value GetCiphertextLength(const Napi::CallbackInfo& info);
    Napi::Value GetSharedSecretLength(const Napi::CallbackInfo& info);
    
    OQS_KEM* kem_;
    std::string alg_name_;
};

Napi::FunctionReference KemWrapper::constructor;

Napi::Object KemWrapper::Init(Napi::Env env, Napi::Object exports) {
    Napi::HandleScope scope(env);

    Napi::Function func = DefineClass(env, "KEM", {
        InstanceMethod("generateKeypair", &KemWrapper::GenerateKeypair),
        InstanceMethod("encapsulate", &KemWrapper::Encapsulate),
        InstanceMethod("decapsulate", &KemWrapper::Decapsulate),
        InstanceMethod("getAlgorithmName", &KemWrapper::GetAlgorithmName),
        InstanceMethod("getPublicKeyLength", &KemWrapper::GetPublicKeyLength),
        InstanceMethod("getSecretKeyLength", &KemWrapper::GetSecretKeyLength),
        InstanceMethod("getCiphertextLength", &KemWrapper::GetCiphertextLength),
        InstanceMethod("getSharedSecretLength", &KemWrapper::GetSharedSecretLength),
    });

    constructor = Napi::Persistent(func);
    constructor.SuppressDestruct();

    exports.Set("KEM", func);
    return exports;
}

KemWrapper::KemWrapper(const Napi::CallbackInfo& info) : Napi::ObjectWrap<KemWrapper>(info) {
    Napi::Env env = info.Env();
    Napi::HandleScope scope(env);

    if (info.Length() < 1) {
        Napi::TypeError::New(env, "Expected algorithm name").ThrowAsJavaScriptException();
        return;
    }

    if (!info[0].IsString()) {
        Napi::TypeError::New(env, "Algorithm name must be a string").ThrowAsJavaScriptException();
        return;
    }

    alg_name_ = info[0].As<Napi::String>().Utf8Value();
    kem_ = OQS_KEM_new(alg_name_.c_str());

    if (kem_ == nullptr) {
        Napi::Error::New(env, "Failed to initialize KEM algorithm: " + alg_name_).ThrowAsJavaScriptException();
        return;
    }
}

KemWrapper::~KemWrapper() {
    if (kem_) {
        OQS_KEM_free(kem_);
    }
}

Napi::Value KemWrapper::GenerateKeypair(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (!kem_) {
        Napi::Error::New(env, "KEM not initialized").ThrowAsJavaScriptException();
        return env.Null();
    }

    std::vector<uint8_t> public_key(kem_->length_public_key);
    std::vector<uint8_t> secret_key(kem_->length_secret_key);

    OQS_STATUS status = OQS_KEM_keypair(kem_, public_key.data(), secret_key.data());

    if (status != OQS_SUCCESS) {
        Napi::Error::New(env, "Failed to generate keypair").ThrowAsJavaScriptException();
        return env.Null();
    }

    Napi::Object result = Napi::Object::New(env);
    result.Set("publicKey", Napi::Buffer<uint8_t>::Copy(env, public_key.data(), public_key.size()));
    result.Set("secretKey", Napi::Buffer<uint8_t>::Copy(env, secret_key.data(), secret_key.size()));

    return result;
}

Napi::Value KemWrapper::Encapsulate(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (!kem_) {
        Napi::Error::New(env, "KEM not initialized").ThrowAsJavaScriptException();
        return env.Null();
    }

    if (info.Length() < 1) {
        Napi::TypeError::New(env, "Expected public key").ThrowAsJavaScriptException();
        return env.Null();
    }

    if (!info[0].IsBuffer()) {
        Napi::TypeError::New(env, "Public key must be a Buffer").ThrowAsJavaScriptException();
        return env.Null();
    }

    Napi::Buffer<uint8_t> public_key_buf = info[0].As<Napi::Buffer<uint8_t>>();

    if (public_key_buf.Length() != kem_->length_public_key) {
        Napi::Error::New(env, "Invalid public key length").ThrowAsJavaScriptException();
        return env.Null();
    }

    std::vector<uint8_t> ciphertext(kem_->length_ciphertext);
    std::vector<uint8_t> shared_secret(kem_->length_shared_secret);

    OQS_STATUS status = OQS_KEM_encaps(kem_, ciphertext.data(), shared_secret.data(), public_key_buf.Data());

    if (status != OQS_SUCCESS) {
        Napi::Error::New(env, "Failed to encapsulate").ThrowAsJavaScriptException();
        return env.Null();
    }

    Napi::Object result = Napi::Object::New(env);
    result.Set("ciphertext", Napi::Buffer<uint8_t>::Copy(env, ciphertext.data(), ciphertext.size()));
    result.Set("sharedSecret", Napi::Buffer<uint8_t>::Copy(env, shared_secret.data(), shared_secret.size()));

    return result;
}

Napi::Value KemWrapper::Decapsulate(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (!kem_) {
        Napi::Error::New(env, "KEM not initialized").ThrowAsJavaScriptException();
        return env.Null();
    }

    if (info.Length() < 2) {
        Napi::TypeError::New(env, "Expected ciphertext and secret key").ThrowAsJavaScriptException();
        return env.Null();
    }

    if (!info[0].IsBuffer() || !info[1].IsBuffer()) {
        Napi::TypeError::New(env, "Arguments must be Buffers").ThrowAsJavaScriptException();
        return env.Null();
    }

    Napi::Buffer<uint8_t> ciphertext_buf = info[0].As<Napi::Buffer<uint8_t>>();
    Napi::Buffer<uint8_t> secret_key_buf = info[1].As<Napi::Buffer<uint8_t>>();

    if (ciphertext_buf.Length() != kem_->length_ciphertext || 
        secret_key_buf.Length() != kem_->length_secret_key) {
        Napi::Error::New(env, "Invalid ciphertext or secret key length").ThrowAsJavaScriptException();
        return env.Null();
    }

    std::vector<uint8_t> shared_secret(kem_->length_shared_secret);

    OQS_STATUS status = OQS_KEM_decaps(kem_, shared_secret.data(), ciphertext_buf.Data(), secret_key_buf.Data());

    if (status != OQS_SUCCESS) {
        Napi::Error::New(env, "Failed to decapsulate").ThrowAsJavaScriptException();
        return env.Null();
    }

    return Napi::Buffer<uint8_t>::Copy(env, shared_secret.data(), shared_secret.size());
}

Napi::Value KemWrapper::GetAlgorithmName(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::String::New(env, alg_name_);
}

Napi::Value KemWrapper::GetPublicKeyLength(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::Number::New(env, kem_ ? kem_->length_public_key : 0);
}

Napi::Value KemWrapper::GetSecretKeyLength(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::Number::New(env, kem_ ? kem_->length_secret_key : 0);
}

Napi::Value KemWrapper::GetCiphertextLength(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::Number::New(env, kem_ ? kem_->length_ciphertext : 0);
}

Napi::Value KemWrapper::GetSharedSecretLength(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::Number::New(env, kem_ ? kem_->length_shared_secret : 0);
}

Napi::Object InitKem(Napi::Env env, Napi::Object exports) {
    return KemWrapper::Init(env, exports);
}