import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from '../src/db.js';

try {
  const username = process.env.OWNER_USERNAME;
  const password = process.env.OWNER_PASSWORD;
  const displayName = process.env.OWNER_DISPLAY_NAME || 'SYRO Owner';
  if (!username || !password || password.length < 12) throw new Error('Setează OWNER_USERNAME și OWNER_PASSWORD (minimum 12 caractere) în .env.');
  const [existing] = await pool.execute('SELECT id FROM syro_staff WHERE username = ? LIMIT 1', [username]);
  if (existing.length) throw new Error('Acest username există deja.');
  const hash = await bcrypt.hash(password, 12);
  await pool.execute('INSERT INTO syro_staff (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)', [username, displayName, hash, 'owner']);
  console.log(`Contul owner "${username}" a fost creat. Șterge OWNER_PASSWORD din .env după configurare.`);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
