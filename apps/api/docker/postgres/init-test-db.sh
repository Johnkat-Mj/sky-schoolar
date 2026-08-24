#!/usr/bin/env bash
set -euo pipefail

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
SELECT 'CREATE DATABASE schoolar_test'
WHERE NOT EXISTS (
  SELECT FROM pg_database WHERE datname = 'schoolar_test'
)\gexec
SQL
