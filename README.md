Barbershop Booking System - Starter Package
===========================================

This package contains a production-ready starter for a Barbershop Booking System:
- Backend: Node.js + Express starter with Postgres schema and booking endpoints
- Docker Compose: bring up backend + Postgres + Redis (optional)
- SQL schema for Postgres
- API specification and sample Postman collection
- Simple static admin HTML (skeleton)
- Mobile folder: instructions to start a Flutter app

Contents:
- docs/spec.md: full feature & architecture spec
- sql/schema.sql: Postgres DDL
- backend/: Node backend starter (app.js, routes, controllers)
- docker-compose.yml
- admin/: simple admin static UI
- postman_collection.json

How to run (development):
1. Install Docker and Docker Compose.
2. From this folder run: docker-compose up --build
3. Backend will be available at http://localhost:3000
4. Use the SQL in sql/schema.sql to initialize your DB (the docker-compose runs migrations on start).

Notes:
- This is a starter kit. You should add environment-specific secrets and production hardening.
- See docs/spec.md for full system design, API contracts, and recommended next steps.
