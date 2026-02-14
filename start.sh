#!/bin/bash

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

log() { echo -e "${GREEN}[CurioBot]${NC} $1"; }
warn() { echo -e "${YELLOW}[CurioBot]${NC} $1"; }
fail() { echo -e "${RED}[CurioBot]${NC} $1"; exit 1; }

log "Starting CurioBot..."

if ! command -v docker &> /dev/null; then
    fail "Docker is not installed. Please install Docker first."
fi

if ! docker info &> /dev/null; then
    warn "Docker is not running. Starting Docker Desktop..."
    open -a Docker
    WAIT=0
    while ! docker info &> /dev/null; do
        sleep 2
        WAIT=$((WAIT + 2))
        if [ $WAIT -ge 60 ]; then
            fail "Docker did not start within 60 seconds. Please start it manually."
        fi
    done
    log "Docker is running."
fi

log "Starting database..."
cd "$ROOT_DIR"
docker compose up -d

log "Waiting for PostgreSQL to accept connections..."
WAIT=0
while ! docker exec curiobot-db pg_isready -q 2>/dev/null; do
    sleep 1
    WAIT=$((WAIT + 1))
    if [ $WAIT -ge 30 ]; then
        fail "PostgreSQL did not become ready within 30 seconds."
    fi
done
log "PostgreSQL is ready."

log "Installing backend dependencies..."
cd "$ROOT_DIR/server"
uv sync

log "Installing frontend dependencies..."
cd "$ROOT_DIR/client"
npm install

log "Starting backend and frontend..."

cd "$ROOT_DIR/server"
uv run uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

cd "$ROOT_DIR/client"
npm run dev &
FRONTEND_PID=$!

log "Backend running at http://localhost:8000"
log "Frontend starting..."
log "Press Ctrl+C to stop both."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
