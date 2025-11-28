require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(bodyParser.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@db:5432/barbershop'
});

// health
app.get('/health', (req, res) => res.json({ok:true}));

// simple register (no email verification)
app.post('/auth/register', async (req, res) => {
  const { name, email, phone, password } = req.body;
  if(!email || !password) return res.status(400).json({error:'missing email or password'});
  const hash = await bcrypt.hash(password, 10);
  try {
    const result = await pool.query(
      'INSERT INTO users (email, phone, password_hash, name) VALUES ($1,$2,$3,$4) RETURNING id,email,name,role',
      [email, phone, hash, name]
    );
    const user = result.rows[0];
    res.json({user});
  } catch (err) {
    console.error(err);
    res.status(500).json({error:'db_error'});
  }
});

// simple login
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const q = await pool.query('SELECT id, email, password_hash, name, role FROM users WHERE email=$1', [email]);
  const user = q.rows[0];
  if(!user) return res.status(401).json({error:'invalid'});
  const ok = await bcrypt.compare(password, user.password_hash);
  if(!ok) return res.status(401).json({error:'invalid'});
  const token = jwt.sign({sub:user.id, role:user.role}, process.env.JWT_SECRET || 'devsecret', {expiresIn:'7d'});
  res.json({token, user:{id:user.id, email:user.email, name:user.name, role:user.role}});
});

// Get locations
app.get('/locations', async (req, res) => {
  const q = await pool.query('SELECT id,name,address FROM locations ORDER BY name');
  res.json(q.rows);
});

// Get services for location
app.get('/locations/:id/services', async (req, res) => {
  const loc = req.params.id;
  const q = await pool.query('SELECT id,name,description,duration_minutes,price_cents FROM services WHERE location_id=$1 AND active=true', [loc]);
  res.json(q.rows);
});

// Create booking (simplified - no robust slot checks)
app.post('/bookings', async (req, res) => {
  const { user_id, barber_id, service_id, location_id, scheduled_start, note } = req.body;
  if(!user_id || !service_id || !scheduled_start) return res.status(400).json({error:'missing'});
  // get service duration
  const s = await pool.query('SELECT duration_minutes, price_cents FROM services WHERE id=$1', [service_id]);
  if(s.rows.length===0) return res.status(400).json({error:'service not found'});
  const duration = s.rows[0].duration_minutes;
  const start = new Date(scheduled_start);
  const end = new Date(start.getTime() + duration*60000);
  const id = uuidv4();
  try {
    await pool.query('INSERT INTO bookings (id,user_id,barber_id,location_id,service_id,scheduled_start,scheduled_end,note,status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)', [id,user_id,barber_id,location_id,service_id,start.toISOString(),end.toISOString(),note,'confirmed']);
    res.json({booking_id:id, scheduled_start:start.toISOString(), scheduled_end:end.toISOString(), status:'confirmed'});
  } catch (err) {
    console.error(err);
    res.status(500).json({error:'db'});
  }
});

// Get booking
app.get('/bookings/:id', async (req, res) => {
  const id = req.params.id;
  const q = await pool.query('SELECT * FROM bookings WHERE id=$1', [id]);
  if(q.rows.length===0) return res.status(404).json({error:'not found'});
  res.json(q.rows[0]);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Server running on', port));
