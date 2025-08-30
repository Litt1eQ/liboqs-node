#!/bin/bash

# Clean build artifacts and temporary files

set -e

echo "🧹 Cleaning build artifacts..."

# Remove TypeScript build output
if [ -d "lib" ]; then
    echo "Removing lib/ directory..."
    rm -rf lib/
fi

# Remove native build artifacts
if [ -d "build" ]; then
    echo "Removing build/ directory..."
    rm -rf build/
fi

# Remove coverage reports
if [ -d "coverage" ]; then
    echo "Removing coverage/ directory..."
    rm -rf coverage/
fi

# Remove generated documentation
if [ -d "docs/api" ]; then
    echo "Removing generated docs..."
    rm -rf docs/api/
fi

# Remove node-gyp artifacts
echo "Cleaning node-gyp cache..."
npx node-gyp clean 2>/dev/null || true

# Remove npm/yarn artifacts
if [ -f "npm-debug.log" ]; then
    echo "Removing npm debug logs..."
    rm -f npm-debug.log*
fi

if [ -f "yarn-error.log" ]; then
    echo "Removing yarn error logs..."
    rm -f yarn-error.log*
fi

# Remove temporary files
find . -name "*.tmp" -delete 2>/dev/null || true
find . -name "*.temp" -delete 2>/dev/null || true
find . -name ".DS_Store" -delete 2>/dev/null || true

# Remove any .tgz files (npm pack artifacts)
find . -name "*.tgz" -delete 2>/dev/null || true

echo "✅ Cleanup complete!"
echo ""
echo "You can now run:"
echo "  npm run build  - to rebuild everything"
echo "  npm install    - to reinstall dependencies (if needed)"