#!/bin/sh

# Stop script on failure
set -e

# Frontend
npm i

# Backend
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
