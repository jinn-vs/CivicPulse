// FILE:    civic_pulse/client/src/constants.js
// MODULE:  Initiatives
// OWNER:   Member 1
// PURPOSE: Shared lists (categories, statuses) used by dropdowns and labels.
//          These MUST match the backend enums in models/Initiative.js.

export const CATEGORIES = [
  { value: 'cleanliness', label: 'Cleanliness' },
  { value: 'environment', label: 'Environment' },
  { value: 'education', label: 'Education' },
  { value: 'community-support', label: 'Community support' },
  { value: 'public-space', label: 'Public space' },
  { value: 'other', label: 'Other' },
];

export const STATUSES = [
  { value: 'planned', label: 'Planned' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function categoryLabel(value) {
  const found = CATEGORIES.find(function (c) {
    return c.value === value;
  });
  return found ? found.label : value;
}

export function statusLabel(value) {
  const found = STATUSES.find(function (s) {
    return s.value === value;
  });
  return found ? found.label : value;
}

// Returns the CSS class for a status badge, e.g. "badge badge-active".
export function statusBadgeClass(value) {
  return 'badge badge-' + value;
}
