# Barbershop Booking System - Specification

## Overview
Purpose: customers can browse services, book appointments with barbers, pay, receive reminders.

Actors:
- Customer (mobile)
- Barber / Staff (mobile/web)
- Admin / Owner (web)

## Key Features
- Auth (email/password + phone OTP optional)
- Services, Barbers, Locations
- Schedules (recurring + ad-hoc)
- Booking system with slot generation, concurrency safety
- Payments (Stripe recommended), webhooks
- Notifications (FCM + SMS fallback)
- Admin panel & reporting

## Data Model (simplified)
See sql/schema.sql for full DDL.

## API (selected endpoints)
- POST /auth/register
- POST /auth/login
- GET /locations
- GET /locations/:id/services
- GET /barbers?location=...
- POST /bookings
- GET /bookings/:id
- PATCH /bookings/:id
- POST /payments/create-intent
- POST /webhooks/payment

Booking creation flow:
1. Client requests available slots for a (service, barber)
2. Client posts booking with scheduled_start
3. Server validates availability and creates booking with status pending or confirmed
4. If payment required - create payment intent and wait for success via webhook

## Slot algorithm (summary)
- For each barber, compute open intervals from recurring schedules and ad-hoc entries
- Generate discrete slots spaced by (service.duration + buffer)
- Exclude overlaps with existing bookings
- Use DB transactions + SELECT FOR UPDATE or Redis lock to prevent race conditions

## Deployment
- Dockerize backend and workers
- Use managed Postgres for production, Redis for locks, S3 for assets

## Next steps / Extensions
- Implement complete mobile app (Flutter)
- Implement Stripe & local payment providers
- Add CI/CD and E2E tests

