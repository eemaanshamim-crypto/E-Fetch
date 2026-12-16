#!/usr/bin/env bash
# Render web service entrypoint: migrate DB, then bind to $PORT.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "Running Alembic migrations..."
alembic upgrade head

HOST="${HOST:-0.0.0.0}"
PORT="${PORT:-10000}"

echo "Starting uvicorn on ${HOST}:${PORT}"
exec uvicorn app.main:app --host "$HOST" --port "$PORT"
