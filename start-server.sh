#!/bin/bash

# Simple script to start a local web server
# Makes it easy to run the application

echo "🌍 Starting Climate Globe development server..."
echo ""

# Check if Python 3 is available
if command -v python3 &> /dev/null; then
    echo "✅ Using Python 3"
    echo "📡 Server running at: http://localhost:8000"
    echo "Press Ctrl+C to stop"
    echo ""
    python3 -m http.server 8000
# Check if Python 2 is available
elif command -v python &> /dev/null; then
    echo "✅ Using Python 2"
    echo "📡 Server running at: http://localhost:8000"
    echo "Press Ctrl+C to stop"
    echo ""
    python -m SimpleHTTPServer 8000
# Check if Node.js is available
elif command -v npx &> /dev/null; then
    echo "✅ Using Node.js (http-server)"
    echo "📡 Server running at: http://localhost:8000"
    echo "Press Ctrl+C to stop"
    echo ""
    npx http-server -p 8000
else
    echo "❌ Error: No suitable server found"
    echo ""
    echo "Please install one of the following:"
    echo "  - Python: https://www.python.org/"
    echo "  - Node.js: https://nodejs.org/"
    echo ""
    echo "Or use VS Code with the 'Live Server' extension"
    exit 1
fi
