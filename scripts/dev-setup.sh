#!/bin/bash

# Development environment setup script
# This script sets up the complete development environment

set -e

echo "🚀 Setting up liboqs-node development environment..."

# Check Node.js version
echo "📋 Checking Node.js version..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "Node.js version: $NODE_VERSION"

    # Extract major version number
    NODE_MAJOR=$(echo $NODE_VERSION | cut -d'v' -f2 | cut -d'.' -f1)

    if [ "$NODE_MAJOR" -lt 14 ]; then
        echo "⚠️  Warning: Node.js 14+ is recommended"
    fi
else
    echo "❌ Node.js not found. Please install Node.js 14+ first."
    echo "Recommended: https://nodejs.org/"
    exit 1
fi

# Check npm version
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "npm version: $NPM_VERSION"
else
    echo "❌ npm not found. Please install npm."
    exit 1
fi

# Check if we have the right build tools
echo "🔧 Checking build tools..."
if command -v python3 &> /dev/null; then
    echo "✅ Python 3 found"
elif command -v python &> /dev/null; then
    PYTHON_VERSION=$(python --version 2>&1)
    echo "Python version: $PYTHON_VERSION"
else
    echo "⚠️  Python not found. You may need to install Python for node-gyp."
fi

# Check for C++ compiler
if command -v g++ &> /dev/null; then
    echo "✅ g++ compiler found"
elif command -v clang++ &> /dev/null; then
    echo "✅ clang++ compiler found"
elif command -v cl &> /dev/null; then
    echo "✅ MSVC compiler found"
else
    echo "⚠️  No C++ compiler found. You'll need a C++ compiler to build native modules."
    echo "On Ubuntu/Debian: sudo apt-get install build-essential"
    echo "On CentOS/RHEL: sudo yum groupinstall 'Development Tools'"
    echo "On macOS: xcode-select --install"
fi

# Install liboqs if not present
echo "🔐 Checking for liboqs..."
if pkg-config --exists liboqs 2>/dev/null; then
    LIBOQS_VERSION=$(pkg-config --modversion liboqs)
    echo "✅ liboqs found (version: $LIBOQS_VERSION)"
else
    echo "⚠️  liboqs not found. Please install it first."
fi

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Build the project
echo "🏗️  Building project..."
npm run build

# Run tests to verify everything works
echo "🧪 Running tests..."
npm test

echo ""
echo "🎉 Development environment setup complete!"
echo ""
echo "Available commands:"
echo "  npm run build        - Build the complete project"
echo "  npm run build:native - Build only the native addon"
echo "  npm run build:ts     - Build only TypeScript"
echo "  npm run test         - Run tests"
echo "  npm run test:watch   - Run tests in watch mode"
echo "  npm run lint         - Run linter with auto-fix"
echo "  npm run docs         - Generate documentation"
echo ""
echo "Happy coding! 🚀"
