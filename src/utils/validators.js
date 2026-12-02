const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  if (!email.trim()) return 'Email is required.';
  if (!EMAIL_RE.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(password) {
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/\d/.test(password)) return 'Password must contain a number.';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain a special character.';
  return '';
}

export function validateLogin({ email, password }) {
  const errors = {};
  const e = validateEmail(email);
  if (e) errors.email = e;
  if (!password) errors.password = 'Password is required.';
  return errors;
}

export function validateSignup({ name, email, password, confirm }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';
  const e = validateEmail(email);
  if (e) errors.email = e;
  const p = validatePassword(password);
  if (p) errors.password = p;
  if (confirm !== password) errors.confirm = 'Passwords do not match.';
  return errors;
}

export function validateNight({ title, date, location, players, notes }) {
  const errors = {};
  if (title.trim().length < 3) errors.title = 'Title must be at least 3 characters.';
  if (!date) errors.date = 'Pick a date and time.';
  if (!location.trim()) errors.location = 'Location is required.';
  const n = Number(players);
  if (!Number.isInteger(n) || n < 1 || n > 12) errors.players = 'Players must be a whole number from 1 to 12.';
  if (notes.length > 200) errors.notes = 'Notes can be at most 200 characters.';
  return errors;
}
