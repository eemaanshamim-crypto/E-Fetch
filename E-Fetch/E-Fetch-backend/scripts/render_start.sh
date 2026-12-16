#!/usr/bin/env bash
# Render web service entrypoint.
# Free-tier disk is ephemeral, so migrations recreate the SQLite schema
# on each fresh instance before the API listens.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Running Alembic migrations..."
alembic upgrade head

HOST="${HOST:-0.0.0.0}"
PORT="${PORT:-10000}"

echo "Starting uvicorn on ${HOST}:${PORT}"
exec uvicorn app.main:app --host "$HOST" --port "$PORT"
