/**
 * FILE:    civic_pulse/server/src/utils/validators.js
 * MODULE:  Validation
 * OWNER:   Member 2
 * PURPOSE: Reusable input validation rules
 */

const { normalizePakistaniPhone } = require('./phone');

// Only accept real text. If someone sends an object like {"$gt": ""} instead of
// a string, we turn it into an empty string. This blocks NoSQL injection.
function asText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidEmail(email) {
  return email.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateRegistration(body) {
  const data = body || {};
  const errors = {};

  const name = asText(data.name);
  const email = asText(data.email).toLowerCase();
  const city = asText(data.city);
  const phone = normalizePakistaniPhone(asText(data.phone));
  // Passwords are not trimmed, spaces can be part of a password
  const password = typeof data.password === 'string' ? data.password : '';
  const confirmPassword = typeof data.confirmPassword === 'string' ? data.confirmPassword : '';

  if (name.length < 2 || name.length > 60) {
    errors.name = 'Name must be between 2 and 60 characters';
  }
  if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address';
  }
  if (!phone) {
    errors.phone = 'Enter a valid Pakistani mobile number, for example 03001234567';
  }
  if (city.length < 2 || city.length > 60) {
    errors.city = 'Enter your city or area (2 to 60 characters)';
  }
  if (password.length < 8 || password.length > 72) {
    errors.password = 'Password must be between 8 and 72 characters';
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = 'Password must contain at least one letter and one number';
  }
  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return {
    errors: errors,
    values: { name: name, email: email, phone: phone, city: city, password: password },
    isValid: Object.keys(errors).length === 0,
  };
}

function validateLogin(body) {
  const data = body || {};
  const errors = {};

  const email = asText(data.email).toLowerCase();
  const password = typeof data.password === 'string' ? data.password : '';

  if (!email) {
    errors.email = 'Enter your email address';
  }
  if (!password) {
    errors.password = 'Enter your password';
  }

  return {
    errors: errors,
    values: { email: email, password: password },
    isValid: Object.keys(errors).length === 0,
  };
}

module.exports = { validateRegistration, validateLogin };
