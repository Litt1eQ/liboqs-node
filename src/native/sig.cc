#include <napi.h>
#include <oqs/oqs.h>
#include <memory>
#include <vector>

class SigWrapper : public Napi::ObjectWrap<SigWrapper> {
public:
    static Napi::Object Init(Napi::Env env, Napi::Object exports);
    SigWrapper(const Napi::CallbackInfo& info);
    ~SigWrapper();

private:
    static Napi::FunctionReference constructor;
    
    Napi::Value GenerateKeypair(const Napi::CallbackInfo& info);
    Napi::Value Sign(const Napi::CallbackInfo& info);
    Napi::Value Verify(const Napi::CallbackInfo& info);
    Napi::Value GetAlgorithmName(const Napi::CallbackInfo& info);
    Napi::Value GetPublicKeyLength(const Napi::CallbackInfo& info);
    Napi::Value GetSecretKeyLength(const Napi::CallbackInfo& info);
    Napi::Value GetSignatureLength(const Napi::CallbackInfo& info);
    
    OQS_SIG* sig_;
    std::string alg_name_;
};

Napi::FunctionReference SigWrapper::constructor;

Napi::Object SigWrapper::Init(Napi::Env env, Napi::Object exports) {
    Napi::HandleScope scope(env);

    Napi::Function func = DefineClass(env, "Signature", {
        InstanceMethod("generateKeypair", &SigWrapper::GenerateKeypair),
        InstanceMethod("sign", &SigWrapper::Sign),
        InstanceMethod("verify", &SigWrapper::Verify),
        InstanceMethod("getAlgorithmName", &SigWrapper::GetAlgorithmName),
        InstanceMethod("getPublicKeyLength", &SigWrapper::GetPublicKeyLength),
        InstanceMethod("getSecretKeyLength", &SigWrapper::GetSecretKeyLength),
        InstanceMethod("getSignatureLength", &SigWrapper::GetSignatureLength),
    });

    constructor = Napi::Persistent(func);
    constructor.SuppressDestruct();

    exports.Set("Signature", func);
    return exports;
}

SigWrapper::SigWrapper(const Napi::CallbackInfo& info) : Napi::ObjectWrap<SigWrapper>(info) {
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
    sig_ = OQS_SIG_new(alg_name_.c_str());

    if (sig_ == nullptr) {
        Napi::Error::New(env, "Failed to initialize Signature algorithm: " + alg_name_).ThrowAsJavaScriptException();
        return;
    }
}

SigWrapper::~SigWrapper() {
    if (sig_) {
        OQS_SIG_free(sig_);
    }
}

Napi::Value SigWrapper::GenerateKeypair(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (!sig_) {
        Napi::Error::New(env, "Signature not initialized").ThrowAsJavaScriptException();
        return env.Null();
    }

    std::vector<uint8_t> public_key(sig_->length_public_key);
    std::vector<uint8_t> secret_key(sig_->length_secret_key);

    OQS_STATUS status = OQS_SIG_keypair(sig_, public_key.data(), secret_key.data());

    if (status != OQS_SUCCESS) {
        Napi::Error::New(env, "Failed to generate keypair").ThrowAsJavaScriptException();
        return env.Null();
    }

    Napi::Object result = Napi::Object::New(env);
    result.Set("publicKey", Napi::Buffer<uint8_t>::Copy(env, public_key.data(), public_key.size()));
    result.Set("secretKey", Napi::Buffer<uint8_t>::Copy(env, secret_key.data(), secret_key.size()));

    return result;
}

Napi::Value SigWrapper::Sign(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (!sig_) {
        Napi::Error::New(env, "Signature not initialized").ThrowAsJavaScriptException();
        return env.Null();
    }

    if (info.Length() < 2) {
        Napi::TypeError::New(env, "Expected message and secret key").ThrowAsJavaScriptException();
        return env.Null();
    }

    if (!info[0].IsBuffer() || !info[1].IsBuffer()) {
        Napi::TypeError::New(env, "Arguments must be Buffers").ThrowAsJavaScriptException();
        return env.Null();
    }

    Napi::Buffer<uint8_t> message_buf = info[0].As<Napi::Buffer<uint8_t>>();
    Napi::Buffer<uint8_t> secret_key_buf = info[1].As<Napi::Buffer<uint8_t>>();

    if (secret_key_buf.Length() != sig_->length_secret_key) {
        Napi::Error::New(env, "Invalid secret key length").ThrowAsJavaScriptException();
        return env.Null();
    }

    std::vector<uint8_t> signature(sig_->length_signature);
    size_t signature_length;

    OQS_STATUS status = OQS_SIG_sign(sig_, signature.data(), &signature_length,
                                     message_buf.Data(), message_buf.Length(),
                                     secret_key_buf.Data());

    if (status != OQS_SUCCESS) {
        Napi::Error::New(env, "Failed to sign message").ThrowAsJavaScriptException();
        return env.Null();
    }

    return Napi::Buffer<uint8_t>::Copy(env, signature.data(), signature_length);
}

Napi::Value SigWrapper::Verify(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (!sig_) {
        Napi::Error::New(env, "Signature not initialized").ThrowAsJavaScriptException();
        return env.Null();
    }

    if (info.Length() < 3) {
        Napi::TypeError::New(env, "Expected message, signature, and public key").ThrowAsJavaScriptException();
        return env.Null();
    }

    if (!info[0].IsBuffer() || !info[1].IsBuffer() || !info[2].IsBuffer()) {
        Napi::TypeError::New(env, "Arguments must be Buffers").ThrowAsJavaScriptException();
        return env.Null();
    }

    Napi::Buffer<uint8_t> message_buf = info[0].As<Napi::Buffer<uint8_t>>();
    Napi::Buffer<uint8_t> signature_buf = info[1].As<Napi::Buffer<uint8_t>>();
    Napi::Buffer<uint8_t> public_key_buf = info[2].As<Napi::Buffer<uint8_t>>();

    if (public_key_buf.Length() != sig_->length_public_key) {
        Napi::Error::New(env, "Invalid public key length").ThrowAsJavaScriptException();
        return env.Null();
    }

    OQS_STATUS status = OQS_SIG_verify(sig_, message_buf.Data(), message_buf.Length(),
                                       signature_buf.Data(), signature_buf.Length(),
                                       public_key_buf.Data());

    return Napi::Boolean::New(env, status == OQS_SUCCESS);
}

Napi::Value SigWrapper::GetAlgorithmName(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::String::New(env, alg_name_);
}

Napi::Value SigWrapper::GetPublicKeyLength(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::Number::New(env, sig_ ? sig_->length_public_key : 0);
}

Napi::Value SigWrapper::GetSecretKeyLength(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::Number::New(env, sig_ ? sig_->length_secret_key : 0);
}

Napi::Value SigWrapper::GetSignatureLength(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    return Napi::Number::New(env, sig_ ? sig_->length_signature : 0);
}

Napi::Object InitSig(Napi::Env env, Napi::Object exports) {
    return SigWrapper::Init(env, exports);
}