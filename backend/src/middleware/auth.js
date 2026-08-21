import { supabaseAdmin } from '../config/supabase.js';

// Protect routes - Verify Supabase JWT & fetch profile
export const protect = async (req, res, next) => {
  let token;

  // Retrieve token from Authorization header (Bearer token)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route, token missing',
    });
  }

  try {
    // Verify token using Supabase admin SDK
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route, invalid session',
      });
    }

    // Query profiles table in Postgres to retrieve user RBAC role/department
    const { data: profile, error: dbError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (dbError || !profile) {
      return res.status(403).json({
        success: false,
        message: 'User profile does not exist',
      });
    }

    // Attach user profile to req.user (mapping DB null values to frontend 'none')
    req.user = {
      id: user.id,
      email: user.email,
      name: profile.name,
      role: profile.role,
      department: profile.department || 'none',
      isActive: profile.is_active,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route',
    });
  }
};

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user?.role || 'none'}' is not authorized to access this route`,
      });
    }
    next();
  };
};
