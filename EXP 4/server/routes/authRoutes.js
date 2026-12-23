const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
});

function createAccessToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: '1h',
    issuer: 'unikart-exp4',
  });
}

function validateCredentials({ name, email, password }, includeName) {
  if (includeName && (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80)) {
    return 'Name must contain between 2 and 80 characters.';
  }
  if (typeof email !== 'string' || email.length > 254 || !emailPattern.test(email.trim())) {
    return 'Enter a valid email address.';
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return 'Password must contain between 8 and 128 characters.';
  }
  return null;
}

router.post('/register', async (req, res, next) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  const validationMessage = validateCredentials(body, true);
  if (validationMessage) {
    return res.status(400).json({ success: false, message: validationMessage });
  }

  try {
    const email = body.email.trim().toLowerCase();
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await User.create({ name: body.name.trim(), email, passwordHash });
    return res.status(201).json({
      success: true,
      token: createAccessToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  const validationMessage = validateCredentials(body, false);
  if (validationMessage) {
    return res.status(400).json({ success: false, message: validationMessage });
  }

  try {
    const user = await User.findOne({ email: body.email.trim().toLowerCase() })
      .select('+passwordHash');
    const passwordMatches = user && await bcrypt.compare(body.password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
    }

    return res.status(200).json({
      success: true,
      token: createAccessToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.authUserId).select('_id name email');
    if (!user) {
      return res.status(401).json({ success: false, message: 'The account for this token no longer exists.' });
    }
    return res.status(200).json({ success: true, user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
