// Fails fast at startup when the configuration is unsafe, instead of failing later on a request.
const PLACEHOLDER_SECRETS = ['change-this-to-a-long-random-secret', 'please-change-this-secret-in-production'];

export function validateEnv(env = process.env) {
  const errors = [];
  const warnings = [];

  if (!env.MONGO_URI) errors.push('MONGO_URI is not set');
  if (!env.JWT_SECRET) errors.push('JWT_SECRET is not set');

  const production = env.NODE_ENV === 'production';
  if (env.JWT_SECRET) {
    if (production && (env.JWT_SECRET.length < 32 || PLACEHOLDER_SECRETS.includes(env.JWT_SECRET))) {
      errors.push('JWT_SECRET must be a random string of at least 32 characters in production');
    } else if (PLACEHOLDER_SECRETS.includes(env.JWT_SECRET)) {
      warnings.push('JWT_SECRET is still the example value. Change it before going live.');
    }
  }
  if (production && !env.CLIENT_URL) warnings.push('CLIENT_URL is not set, so any website may call this API (CORS is open).');
  if (production && !env.TURN_URL) warnings.push('TURN_URL is not set: video calls can fail on strict networks.');

  warnings.forEach((w) => console.warn(`[config] ${w}`));
  if (errors.length) throw new Error(`Invalid configuration: ${errors.join('; ')}`);
}
