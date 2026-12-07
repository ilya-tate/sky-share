#!/bin/sh

# Stop script on failure
set -e

# Frontend
npm run build

# Backend
. .venv/bin/activate
python3 -m fastapi dev --host 0.0.0.0
