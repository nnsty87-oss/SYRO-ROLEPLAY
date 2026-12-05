import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from './db.js';
import { requireAuth, requirePermission } from './auth.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.WEB_ORIGIN, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });
const validText = (v, max = 120) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'SYRO API' }));

app.post('/api/auth/login', loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!validText(username, 40) || !validText(password, 200)) return res.status(400).json({ error: 'Date invalide.' });
    const [rows] = await pool.execute('SELECT id, username, display_name, password_hash, role, active FROM syro_staff WHERE username = ? LIMIT 1', [username.trim()]);
    const staff = rows[0];
    if (!staff || !staff.active || !(await bcrypt.compare(password, staff.password_hash))) {
      return res.status(401).json({ error: 'Utilizator sau parolă incorectă.' });
    }
    const token = jwt.sign({ id: staff.id, username: staff.username, displayName: staff.display_name, role: staff.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
    res.cookie('syro_session', token, { httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 });
    await pool.execute('UPDATE syro_staff SET last_login_at = NOW() WHERE id = ?', [staff.id]);
    res.json({ staff: { id: staff.id, username: staff.username, displayName: staff.display_name, role: staff.role } });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Eroare internă.' }); }
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('syro_session', { httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: 'lax' });
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  const [rows] = await pool.execute('SELECT id, username, display_name, role FROM syro_staff WHERE id = ? AND active = 1', [req.staff.id]);
  if (!rows[0]) return res.status(401).json({ error: 'Cont inactiv.' });
  res.json({ staff: { id: rows[0].id, username: rows[0].username, displayName: rows[0].display_name, role: rows[0].role } });
});

app.get('/api/dashboard', requireAuth, requirePermission('dashboard:read'), async (_req, res) => {
  const [[logs]] = await pool.query('SELECT COUNT(*) AS total FROM syro_logs');
  const [[staff]] = await pool.query('SELECT COUNT(*) AS total FROM syro_staff WHERE active = 1');
  const [[today]] = await pool.query('SELECT COUNT(*) AS total FROM syro_logs WHERE created_at >= CURDATE()');
  const [recent] = await pool.query('SELECT id, category, action, actor_name, target_name, details, created_at FROM syro_logs ORDER BY id DESC LIMIT 8');
  res.json({ stats: { logs: logs.total, staff: staff.total, today: today.total }, recent });
});

app.get('/api/logs', requireAuth, requirePermission('logs:read'), async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
  const search = String(req.query.search || '').slice(0, 80);
  const [rows] = await pool.execute(
    `SELECT id, category, action, actor_name, actor_id, target_name, target_id, details, source, created_at
     FROM syro_logs
     WHERE (? = '' OR category LIKE ? OR action LIKE ? OR actor_name LIKE ? OR target_name LIKE ? OR details LIKE ?)
     ORDER BY id DESC LIMIT ${limit}`,
    [search, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`]
  );
  res.json({ logs: rows });
});

app.get('/api/staff', requireAuth, requirePermission('staff:read'), async (_req, res) => {
  const [rows] = await pool.query('SELECT id, username, display_name, role, active, created_at, last_login_at FROM syro_staff ORDER BY id ASC');
  res.json({ staff: rows });
});

app.post('/api/staff', requireAuth, requirePermission('staff:write'), async (req, res) => {
  const { username, displayName, password, role } = req.body || {};
  const roles = ['cofounder','admin','moderator','helper'];
  if (!validText(username, 40) || !/^[a-zA-Z0-9_.-]+$/.test(username) || !validText(displayName, 80) || !validText(password, 200) || password.length < 12 || !roles.includes(role)) {
    return res.status(400).json({ error: 'Date invalide. Parola trebuie să aibă minimum 12 caractere.' });
  }
  const hash = await bcrypt.hash(password, 12);
  try {
    const [result] = await pool.execute('INSERT INTO syro_staff (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)', [username, displayName, hash, role]);
    await pool.execute('INSERT INTO syro_logs (category, action, actor_name, actor_id, target_name, target_id, details, source) VALUES (?,?,?,?,?,?,?,?)',
      ['staff','staff_created',req.staff.displayName,String(req.staff.id),displayName,String(result.insertId),`Rol: ${role}`,'website']);
    res.status(201).json({ ok: true, id: result.insertId });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Acest username există deja.' });
    console.error(e); res.status(500).json({ error: 'Eroare internă.' });
  }
});

// FiveM server-to-server endpoint. Token must stay in server-side config.lua only.
app.post('/api/fivem/log', async (req, res) => {
  const token = req.get('x-syro-token');
  if (!token || token !== process.env.SERVER_API_TOKEN) return res.status(401).json({ error: 'Neautorizat.' });
  const b = req.body || {};
  const allowed = ['category','action','actorName','actorId','targetName','targetId','details'];
  if (!validText(b.category, 32) || !validText(b.action, 64)) return res.status(400).json({ error: 'Categorie sau acțiune invalidă.' });
  const clean = (v, max) => typeof v === 'string' ? v.slice(0, max) : null;
  await pool.execute(
    'INSERT INTO syro_logs (category, action, actor_name, actor_id, target_name, target_id, details, source) VALUES (?,?,?,?,?,?,?,?)',
    [clean(b.category,32), clean(b.action,64), clean(b.actorName,80) || 'Server', clean(b.actorId,64), clean(b.targetName,80), clean(b.targetId,64), clean(b.details,2000), 'fivem']
  );
  res.status(201).json({ ok: true });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => console.log(`SYRO API running on port ${port}`));
