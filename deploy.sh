#!/bin/bash

# Deployment script for BrightPath Contractors website
# This script handles building and starting the production server

echo "Starting deployment process for BrightPath Contractors..."

# Build the frontend
echo "Building frontend..."
npm run build

# Copy keepalive script
echo "Ensuring keepalive script is available..."
cp server/keepalive.js dist/keepalive.js

# Start the production server with stability flags
echo "Starting production server..."
NODE_ENV=production node --max-old-space-size=512 --unhandled-rejections=strict dist/index.js