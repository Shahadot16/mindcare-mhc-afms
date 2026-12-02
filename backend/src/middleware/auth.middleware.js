import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { HttpError } from '../utils/httpError.js';

export function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/** A token issued before the last password change is no longer accepted. */
export const issuedBeforePasswordChange = (payload, user) =>
  Boolean(user.passwordChangedAt) && payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000);

/** Requires a valid "Authorization: Bearer <token>" header. */
export async function protect(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Please log in to continue');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again');
  }

  const user = await User.findById(payload.id);
  if (!user || !user.isActive) throw new HttpError(401, 'Account not found or disabled');
  if (issuedBeforePasswordChange(payload, user)) throw new HttpError(401, 'Your password was changed. Please log in again');
  req.user = user;
  next();
}

/** Allows only the given roles, e.g. authorize('Admin', 'Staff'). */
export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new HttpError(403, 'You do not have permission to access this');
  }
  next();
};
