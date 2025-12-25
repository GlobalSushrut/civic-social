#!/bin/bash

# Compile TypeScript
echo "Compiling TypeScript..."
npm run build

# Run the seeding script
echo "Running reputation data seeding..."
node dist/reputation-kernel/scripts/seed-reputation-data.js

echo "Seeding process completed!"
