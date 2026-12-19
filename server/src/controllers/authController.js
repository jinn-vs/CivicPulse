/**
 * FILE:    civic_pulse/server/src/controllers/authController.js
 * MODULE:  Auth and Users
 * OWNER:   Member 2
 * PURPOSE: Register, login, current user logic
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validateRegistration, validateLogin } = require('../utils/validators');

// Creates the "entry pass". It only stores the user id and expires in 7 days.
function createToken(userId) {
  return jwt.sign({ userId: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const result = validateRegistration(req.body);
    const errors = result.errors;
    const values = result.values;

    if (!result.isValid) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: errors });
    }

    // Duplicate checks
    const emailUser = await User.findOne({ email: values.email });
    if (emailUser) {
      errors.email = 'An account with this email already exists';
    }
    const phoneUser = await User.findOne({ phone: values.phone });
    if (phoneUser) {
      errors.phone = 'An account with this phone number already exists';
    }
    if (Object.keys(errors).length > 0) {
      return res.status(409).json({ message: 'Please fix the errors below', errors: errors });
    }

    // Hash the password. The number 10 is how much work bcrypt does.
    const passwordHash = await bcrypt.hash(values.password, 10);

    // We choose the fields ourselves. role and status are NOT taken from req.body.
    const user = await User.create({
      name: values.name,
      email: values.email,
      phone: values.phone,
      city: values.city,
      passwordHash: passwordHash,
    });

    res.status(201).json({ token: createToken(user._id), user: user });
  } catch (error) {
    // Code 11000 = duplicate key (two people registered at the same moment)
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email or phone number already exists' });
    }
    next(error);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const result = validateLogin(req.body);

    if (!result.isValid) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: result.errors });
    }

    const user = await User.findOne({ email: result.values.email });
    const passwordIsCorrect = user ? await bcrypt.compare(result.values.password, user.passwordHash) : false;

    // Same message for wrong email and wrong password, so nobody can guess emails.
    if (!passwordIsCorrect) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'This account has been suspended' });
    }

    res.json({ token: createToken(user._id), user: user });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/me  (needs login)
function getMe(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, getMe };
