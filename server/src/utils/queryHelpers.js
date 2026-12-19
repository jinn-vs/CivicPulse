/**
 * FILE:    civic_pulse/server/src/utils/queryHelpers.js
 * MODULE:  Validation
 * OWNER:   Member 2
 * PURPOSE: Small helpers that make search and filter input safe
 */

// Accepts only real text. If someone sends an object or a list instead
// (for example ?q[$gt]=), we return an empty string. This blocks NoSQL injection.
function asString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Escapes special characters so user text can be used safely inside a regex search.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { asString, escapeRegex };