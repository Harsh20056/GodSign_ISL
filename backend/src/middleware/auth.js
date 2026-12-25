import { supabaseAdmin } from '../config/supabase.js';

const makeError = (statusCode, code, message) => Object.assign(new Error(message), { statusCode, code });

/** Finds who a Supabase access token belongs to. Used by the API and by live connections. */
export const getUserFromToken = async (token) => {
  if (!token) throw makeError(401, 'UNAUTHORIZED', 'Not authorized to access this route, token missing');

  const { data, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !data?.user) {
    throw makeError(401, 'UNAUTHORIZED', 'Not authorized to access this route, invalid session');
  }

  return { ...(await getActiveUser(data.user.id)), email: data.user.email };
};

/** Reads an account's current role and department. Throws if it was switched off. */
export const getActiveUser = async (id) => {
  const { data: profile, error: dbError } = await supabaseAdmin.from('profiles').select('*').eq('id', id).single();
  if (dbError || !profile) throw makeError(403, 'FORBIDDEN', 'User profile does not exist');
  if (!profile.is_active) throw makeError(403, 'FORBIDDEN', 'User account is deactivated');

  return {
    id: profile.id,
    name: profile.name,
    role: profile.role,
    department: profile.department || 'none', // the frontend expects 'none' instead of null
    isActive: profile.is_active,
    isDemo: profile.is_demo === true,
  };
};

// Protect routes - only signed-in users get through
export const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  try {
    req.user = await getUserFromToken(scheme === 'Bearer' ? token : null);
    next();
  } catch (error) {
    next(error.statusCode ? error : makeError(401, 'UNAUTHORIZED', 'Not authorized to access this route'));
  }
};

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error(`User role '${req.user?.role || 'none'}' is not authorized to access this route`);
      error.statusCode = 403;
      error.code = 'FORBIDDEN';
      return next(error);
    }
    next();
  };
};
