const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const db = require('../db');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, identifier, type, password, phone, email, age, gender } = req.body;
  
  if (!identifier || !type || !password || !name) {
    return res.status(400).json({ error: 'Name, Identifier, Method, and Password are required' });
  }

  // Check if user already exists
  const existingUser = db.prepare('SELECT id FROM users WHERE identifier = ?').get(identifier);
  if (existingUser) {
    return res.status(400).json({ error: 'An account with this ' + type + ' already exists.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = {
      id: uuidv4(),
      identifier,
      name,
      phone: phone || (type === 'phone' ? identifier : ''),
      email: email || (type === 'email' ? identifier : ''),
      age: age || '',
      gender: gender || '',
      auth_type: type,
      password_hash: passwordHash,
      created_at: new Date().toISOString()
    };

    db.prepare('INSERT INTO users (id, name, phone, email, age, gender, identifier, auth_type, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      user.id, user.name, user.phone, user.email, user.age, user.gender, user.identifier, user.auth_type, user.password_hash, user.created_at
    );

    const token = jwt.sign(
      { id: user.id, identifier: user.identifier },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Vault Successfully Created',
      token,
      user: {
        id: user.id,
        name: user.name,
        identifier: user.identifier,
        auth_type: user.auth_type
      }
    });

  } catch (err) {
    console.error('[REGISTER ERROR]', err);
    res.status(500).json({ error: 'Failed to create secure vault. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Identifier and Password are required' });
  }

  try {
    const user = db.prepare('SELECT * FROM users WHERE identifier = ?').get(identifier);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your identifier and password.' });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your identifier and password.' });
    }

    const token = jwt.sign(
      { id: user.id, identifier: user.identifier },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Secure Identity Verified',
      token,
      user: {
        id: user.id,
        name: user.name,
        identifier: user.identifier,
        auth_type: user.auth_type
      }
    });
  } catch (err) {
    console.error('[LOGIN ERROR]', err);
    res.status(500).json({ error: 'Server error during authentication. Please try again.' });
  }
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Session expired' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    const user = db.prepare('SELECT id, name, identifier, auth_type, phone, email, age, gender FROM users WHERE id = ?').get(decoded.id);
    if (!user) return res.status(404).json({ error: 'Vault access denied' });
    res.json(user);
  } catch (err) {
    res.status(401).json({ error: 'Session invalid' });
  }
});

// POST /api/auth/forgot-password — Generate and store an OTP for password reset
router.post('/forgot-password', async (req, res) => {
  const { identifier } = req.body;

  if (!identifier) {
    return res.status(400).json({ error: 'Please provide your registered email or phone number.' });
  }

  const user = db.prepare('SELECT id, name, identifier, auth_type FROM users WHERE identifier = ?').get(identifier);

  if (!user) {
    // Don't reveal whether the account exists
    return res.json({ message: 'If an account exists for this identifier, an OTP has been sent.' });
  }

  // Generate 6-digit OTP
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const otpHash = await bcrypt.hash(otp, 8);
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  // Clear any old OTPs for this user
  db.prepare('DELETE FROM otp_resets WHERE identifier = ?').run(identifier);
  db.prepare('INSERT INTO otp_resets (id, identifier, otp_hash, expires_at) VALUES (?, ?, ?, ?)').run(
    uuidv4(), identifier, otpHash, expiresAt
  );

  // ⚠️  In production, send via Twilio/SMS. For now, log to console.
  console.log(`\n🔐 [SafeVoice OTP] Password reset for ${user.name} (${identifier}): ${otp}\n`);

  res.json({ message: 'OTP sent! Check your registered mobile/email. It expires in 10 minutes.' });
});

// POST /api/auth/reset-password — Verify OTP and update password
router.post('/reset-password', async (req, res) => {
  const { identifier, otp, newPassword } = req.body;

  if (!identifier || !otp || !newPassword) {
    return res.status(400).json({ error: 'Identifier, OTP, and new password are required.' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const record = db.prepare('SELECT * FROM otp_resets WHERE identifier = ?').get(identifier);

  if (!record) {
    return res.status(400).json({ error: 'No OTP found. Please request a new one.' });
  }
  if (Date.now() > record.expires_at) {
    db.prepare('DELETE FROM otp_resets WHERE identifier = ?').run(identifier);
    return res.status(400).json({ error: 'OTP has expired. Please request a fresh one.' });
  }

  const isValidOtp = await bcrypt.compare(otp, record.otp_hash);
  if (!isValidOtp) {
    return res.status(400).json({ error: 'Incorrect OTP. Please check and try again.' });
  }

  // All good — update the password
  const newHash = await bcrypt.hash(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE identifier = ?').run(newHash, identifier);
  db.prepare('DELETE FROM otp_resets WHERE identifier = ?').run(identifier);

  res.json({ message: 'Password reset successfully! You can now sign in with your new password.' });
});

module.exports = router;

