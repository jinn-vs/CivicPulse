/**
 * FILE:    civic_pulse/server/src/utils/phone.js
 * MODULE:  Validation
 * OWNER:   Member 2
 * PURPOSE: Pakistani phone format check and normalization
 */

// Accepts: 03001234567, 0300 1234567, +923001234567, 923001234567, 00923001234567
// Returns: "+923001234567" (the format we store), or null if the format is wrong.
// This only checks the FORMAT. It does not prove the person owns the number.
function normalizePakistaniPhone(input) {
  if (typeof input !== 'string') {
    return null;
  }

  // Remove spaces, dashes and brackets
  let phone = input.replace(/[\s\-()]/g, '');

  // Convert every accepted style to the local style 03XXXXXXXXX first
  if (phone.startsWith('+92')) {
    phone = '0' + phone.slice(3);
  } else if (phone.startsWith('0092')) {
    phone = '0' + phone.slice(4);
  } else if (phone.startsWith('92') && phone.length === 12) {
    phone = '0' + phone.slice(2);
  }

  // Pakistani mobile numbers: 03 followed by 9 more digits (11 digits total)
  if (!/^03[0-9]{9}$/.test(phone)) {
    return null;
  }

  return '+92' + phone.slice(1);
}

module.exports = { normalizePakistaniPhone };
