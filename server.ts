import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface StoredPasswordHash {
  salt: string;
  hash: string;
}

// In-memory fallback admin password hash (only used if ADMIN_PASSWORD env var is unset)
let claimedAdminHash: StoredPasswordHash | null = null;

function hashPassword(password: string, saltHex?: string): StoredPasswordHash {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordHash(password: string, stored: StoredPasswordHash): boolean {
  const derivedBuf = crypto.scryptSync(password, stored.salt, 64);
  const storedBuf = Buffer.from(stored.hash, 'hex');
  if (derivedBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, storedBuf);
}

function verifyEnvPassword(candidate: string, envPassword: string): boolean {
  const salt = 'smartlink-env-auth';
  const candidateBuf = crypto.scryptSync(candidate, salt, 64);
  const expectedBuf = crypto.scryptSync(envPassword, salt, 64);
  return crypto.timingSafeEqual(candidateBuf, expectedBuf);
}

function createAdminToken(): string {
  const payload = {
    role: 'admin',
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

function getServerSupabase(preferServiceRole: boolean) {
  const url = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const key = preferServiceRole ? serviceKey || anonKey : anonKey || serviceKey;

  if (!url || !key) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }

  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Admin auth status
  app.get('/api/admin/status', (_req, res) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const mode = envPass ? 'env' : claimedAdminHash ? 'claimed' : 'unclaimed';
    const supabaseReady = Boolean(getServerSupabase(true));
    res.json({
      configured: mode !== 'unclaimed',
      mode,
      supabaseConfigured: supabaseReady,
    });
  });

  // One-time first-run admin setup when ADMIN_PASSWORD env var is not configured
  app.post('/api/admin/setup', (req, res) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass || claimedAdminHash) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    claimedAdminHash = hashPassword(password);
    const token = createAdminToken();
    res.status(201).json({ token });
  });

  // Admin password login
  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || password.length > 256) {
      res.status(400).json({ error: 'Please enter a valid password.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass) {
      if (!verifyEnvPassword(password, envPass)) {
        res.status(401).json({ error: 'Incorrect admin password.' });
        return;
      }
      res.json({ token: createAdminToken() });
      return;
    }

    if (!claimedAdminHash) {
      res.status(409).json({ error: 'Admin password has not been set up yet.' });
      return;
    }

    if (!verifyPasswordHash(password, claimedAdminHash)) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    res.json({ token: createAdminToken() });
  });

  // Public inquiry insertion endpoint (server fallback when VITE_ vars are runtime-injected)
  app.post('/api/inquiries', async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const service = typeof req.body?.service === 'string' ? req.body.service.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!name || !email || !phone || !service || !message) {
      res.status(400).json({ error: 'All inquiry fields are required.' });
      return;
    }
    if (name.length > 120 || email.length > 160 || phone.length > 40 || service.length > 160 || message.length > 4000) {
      res.status(400).json({ error: 'One or more fields exceed maximum allowed length.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }

    const supabase = getServerSupabase(false);
    if (!supabase) {
      res.status(503).json({
        error: 'Supabase connection is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      });
      return;
    }

    const { error } = await supabase
      .from('inquiries')
      .insert([{ name, email, phone, service, message }]);

    if (error) {
      res.status(502).json({
        error: error.message || 'Unable to save inquiry to Supabase.',
      });
      return;
    }

    res.status(201).json({ ok: true });
  });

  // Protected admin inquiries list
  app.get('/api/admin/inquiries', requireAdminAuth, async (_req, res) => {
    const supabase = getServerSupabase(true);
    if (!supabase) {
      res.status(503).json({
        error: 'Supabase environment variables are not configured on the server.',
      });
      return;
    }

    const { data, error } = await supabase
      .from('inquiries')
      .select('id, name, email, phone, service, message, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(502).json({
        error: error.message || 'Failed to load inquiries from Supabase.',
      });
      return;
    }

    res.json({ inquiries: data ?? [] });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SMART LINK LOGISTICS server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
