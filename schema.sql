-- Postgres DDL for Barbershop Booking System (simplified)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE,
  phone text UNIQUE,
  password_hash text,
  name text,
  role text NOT NULL DEFAULT 'customer',
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text,
  timezone text DEFAULT 'Asia/Manila',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE barbers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id),
  location_id uuid REFERENCES locations(id),
  bio text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id uuid REFERENCES locations(id),
  name text NOT NULL,
  description text,
  duration_minutes int NOT NULL,
  price_cents int NOT NULL,
  active boolean DEFAULT true
);

CREATE TABLE schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  barber_id uuid REFERENCES barbers(id),
  weekday int, -- 0-6 for recurring; nullable if ad-hoc
  start_time time,
  end_time time,
  start_date date,
  end_date date,
  is_recurring boolean DEFAULT true
);

CREATE TABLE bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id),
  barber_id uuid REFERENCES barbers(id),
  location_id uuid REFERENCES locations(id),
  service_id uuid REFERENCES services(id),
  scheduled_start timestamptz NOT NULL,
  scheduled_end timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  note text
);

CREATE TABLE payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id),
  amount_cents int NOT NULL,
  currency text DEFAULT 'PHP',
  provider text,
  provider_payment_id text,
  status text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id),
  user_id uuid REFERENCES users(id),
  barber_id uuid REFERENCES barbers(id),
  rating int CHECK (rating>=1 AND rating<=5),
  comment text,
  created_at timestamptz DEFAULT now()
);
