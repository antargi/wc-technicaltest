#!/bin/sh
set -e
export NODE_ENV=development
# El volumen nombrado node_modules puede quedar vacío o desactualizado; hace falta vite y vitest (devDependencies).
if [ ! -e "node_modules/.bin/vite" ] || [ ! -e "node_modules/.bin/vitest" ]; then
  if [ -f "package-lock.json" ]; then
    npm ci --registry=https://registry.npmjs.org/ || npm install --registry=https://registry.npmjs.org/
  else
    npm install --registry=https://registry.npmjs.org/
  fi
fi
exec "$@"
