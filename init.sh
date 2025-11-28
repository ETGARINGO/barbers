#!/bin/sh
# simple init script that applies SQL to Postgres - run after db is up
set -e
until pg_isready -h db -p 5432; do
  echo "Waiting for Postgres..."
  sleep 1
done
psql "$DATABASE_URL" -f /init/schema.sql
