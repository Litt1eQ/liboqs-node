{
  "targets": [
    {
      "target_name": "liboqs_node",
      "sources": [
        "src/native/addon.cc",
        "src/native/kem.cc",
        "src/native/sig.cc",
        "src/native/utils.cc"
      ],
      "include_dirs": [
        "<!@(node -p \"require('node-addon-api').include\")",
        "/usr/local/include",
        "/opt/homebrew/include"
      ],
      "libraries": [
        "-loqs"
      ],
      "library_dirs": [
        "/usr/local/lib",
        "/opt/homebrew/lib"
      ],
      "defines": [
        "NAPI_DISABLE_CPP_EXCEPTIONS"
      ],
      "cflags!": ["-fno-exceptions"],
      "cflags_cc!": ["-fno-exceptions"],
      "xcode_settings": {
        "GCC_ENABLE_CPP_EXCEPTIONS": "YES",
        "CLANG_CXX_LIBRARY": "libc++",
        "MACOSX_DEPLOYMENT_TARGET": "10.7"
      },
      "msvs_settings": {
        "VCCLCompilerTool": {
          "ExceptionHandling": 1
        }
      },
      "conditions": [
        ["OS=='win'", {
          "defines": ["_WIN32_WINNT=0x0600"]
        }]
      ]
    }
  ]
}