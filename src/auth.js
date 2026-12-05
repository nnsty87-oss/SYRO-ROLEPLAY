import jwt from 'jsonwebtoken';

export const rolePermissions = {
  owner: ['*'],
  cofounder: ['dashboard:read','logs:read','staff:read','staff:write','players:read','tickets:read','tickets:write'],
  admin: ['dashboard:read','logs:read','players:read','tickets:read','tickets:write'],
  moderator: ['dashboard:read','logs:read','players:read','tickets:read','tickets:write'],
  helper: ['dashboard:read','tickets:read','tickets:write']
};

export function requireAuth(req, res, next) {
  const token = req.cookies?.syro_session;
  if (!token) return res.status(401).json({ error: 'Autentificare necesară.' });
  try {
    req.staff = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Sesiune expirată. Autentifică-te din nou.' });
  }
}

export function requirePermission(permission) {
  return (req, res, next) => {
    const permissions = rolePermissions[req.staff?.role] || [];
    if (!permissions.includes('*') && !permissions.includes(permission)) {
      return res.status(403).json({ error: 'Nu ai permisiunea necesară.' });
    }
    next();
  };
}
