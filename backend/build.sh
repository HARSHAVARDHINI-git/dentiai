#!/usr/bin/env bash
# Render.com build script for DentiAI Django backend
# Runs during the "Build Command" phase

set -o errexit

echo "=== Installing Python dependencies ==="
pip install --upgrade pip
pip install -r requirements.txt

echo "=== Running database migrations ==="
python manage.py migrate --noinput

echo "=== Collecting static files ==="
python manage.py collectstatic --noinput

echo "=== Seeding initial data (safe to re-run) ==="
python manage.py seed_dental_data || echo "Seed skipped (data may already exist)"

echo "=== Build complete ==="
