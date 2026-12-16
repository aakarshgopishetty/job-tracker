export function credentialsError({ email, password } = {}) {
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) return 'Enter a valid email';
  if (typeof password !== 'string' || password.length < 8) return 'Password must be at least 8 characters';
  return null;
}
// Only these fields can be written, so a client cannot change the owner.
export function pickFields(body = {}) {
  const allowed = ['company', 'role', 'status', 'appliedOn', 'notes'];
  return Object.fromEntries(allowed.filter(k => body[k] !== undefined).map(k => [k, body[k]]));
}
