import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

interface ServerCatalogItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  sizes: string[];
  colors: Array<'White' | 'Black'>;
}

const TRUSTED_CATALOG: Record<string, ServerCatalogItem> = {
  'chase-gains-hoodie': {
    id: 'chase-gains-hoodie',
    sku: 'SHD-01',
    name: 'Chase Gains Statue Hoodie',
    price: 750,
    sizes: ['L', 'XL', 'XXL'],
    colors: ['White', 'Black'],
  },
  'fallen-angel-hoodie': {
    id: 'fallen-angel-hoodie',
    sku: 'SHD-02',
    name: 'Fallen Angel Graphic Hoodie',
    price: 750,
    sizes: ['L', 'XL', 'XXL'],
    colors: ['White', 'Black'],
  },
  'domino-sessions-hoodie': {
    id: 'domino-sessions-hoodie',
    sku: 'SHD-03',
    name: 'Domino Sessions Hoodie',
    price: 750,
    sizes: ['L', 'XL', 'XXL'],
    colors: ['White', 'Black'],
  },
  'special-print-hoodie': {
    id: 'special-print-hoodie',
    sku: 'SHD-SP',
    name: 'Special Print — Your Design Hoodie',
    price: 800,
    sizes: ['L', 'XL', 'XXL'],
    colors: ['White', 'Black'],
  },
  'classic-white-hoodie': {
    id: 'classic-white-hoodie',
    sku: 'SHD-CW',
    name: 'Classic Hoodie',
    price: 750,
    sizes: ['L', 'XL', 'XXL'],
    colors: ['White', 'Black'],
  },
};

type OrderStatus = 'new' | 'packed' | 'shipped' | 'delivered';
const ALLOWED_STATUSES: OrderStatus[] = ['new', 'packed', 'shipped', 'delivered'];

interface StoredOrderItem {
  id: string;
  productId: string;
  sku: string;
  name: string;
  color: 'White' | 'Black';
  size: string;
  quantity: number;
  unitPrice: number;
  customNote?: string;
  customPlacement?: 'back' | 'front';
  customImageName?: string;
}

interface StoredOrder {
  id: string;
  orderNumber: string;
  placedAt: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  apartment?: string;
  landmark?: string;
  city: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  items: StoredOrderItem[];
}

interface StoredAdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ORDERS_FILE = path.resolve(DATA_DIR, 'orders.json');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');

function ensureSafeDataPath(target: string): void {
  const resolved = path.resolve(target);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureSafeDataPath(filePath);
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function readOrders(): StoredOrder[] {
  ensureSafeDataPath(ORDERS_FILE);
  if (!fs.existsSync(ORDERS_FILE)) return [];
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readAdminCredential(): StoredAdminCredential | null {
  ensureSafeDataPath(ADMIN_FILE);
  if (!fs.existsSync(ADMIN_FILE)) return null;
  try {
    const raw = fs.readFileSync(ADMIN_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  return { salt: salt.toString('hex'), hash: derived.toString('hex') };
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvPasscode(): string {
  return (process.env.OWNER_PASSCODE ?? '').trim();
}

function verifyOwnerPassword(candidate: string): boolean {
  if (!candidate || candidate.length > 200) return false;
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    return timingSafeCompareStrings(candidate, envPasscode);
  }
  const stored = readAdminCredential();
  if (!stored) return false;
  const derived = hashPassword(candidate, stored.salt);
  const a = Buffer.from(derived.hash, 'hex');
  const b = Buffer.from(stored.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// In-memory session tokens (24h TTL) & basic login attempt limiter
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const sessions = new Map<string, number>();
const failedAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

function createSession(): string {
  const now = Date.now();
  for (const [tok, exp] of sessions.entries()) {
    if (exp <= now) sessions.delete(tok);
  }
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, now + SESSION_TTL_MS);
  return token;
}

function getBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const exp = sessions.get(token);
  if (!exp) return false;
  if (exp <= Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) return true;
  return entry.count < MAX_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearAttempts(ip: string): void {
  failedAttempts.delete(ip);
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    next();
  });

  // Check whether owner passcode is configured or needs first-run setup
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envConfigured = getEnvPasscode().length > 0;
    const stored = readAdminCredential();
    const needsSetup = !envConfigured && !stored;
    const authenticated = isTokenValid(getBearerToken(req));
    res.json({ envConfigured, needsSetup, authenticated });
  });

  // One-time first-run owner password claim (locked once claimed or if env var is set)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Try again later.' });
      return;
    }

    if (getEnvPasscode().length > 0) {
      res.status(409).json({ error: 'Owner password is already configured.' });
      return;
    }
    if (readAdminCredential()) {
      res.status(409).json({ error: 'Owner password has already been set.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    writeJsonAtomic(ADMIN_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });
    clearAttempts(clientIp);
    const token = createSession();
    res.status(201).json({ token });
  });

  // Owner sign-in
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
      return;
    }

    const envConfigured = getEnvPasscode().length > 0;
    if (!envConfigured && !readAdminCredential()) {
      res.status(409).json({ error: 'Owner password has not been set up yet.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!verifyOwnerPassword(password)) {
      recordFailedAttempt(clientIp);
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    clearAttempts(clientIp);
    const token = createSession();
    res.json({ token });
  });

  // Owner sign-out
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // Public customer order submission (recomputes totals from trusted catalog)
  app.post('/api/orders', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const customerName = sanitizeText(body.customerName, 100);
    const email = sanitizeText(body.email, 120);
    const phone = sanitizeText(body.phone, 30);
    const address = sanitizeText(body.address, 200);
    const apartment = sanitizeText(body.apartment, 60);
    const landmark = sanitizeText(body.landmark, 120);
    const city = sanitizeText(body.city, 80);

    if (!customerName || phone.length < 6 || address.length < 3 || !city) {
      res.status(400).json({ error: 'Please enter your name, phone number, address, and city.' });
      return;
    }
    if (email && !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 25) {
      res.status(400).json({ error: 'Your bag must contain at least one hoodie.' });
      return;
    }

    const validatedItems: StoredOrderItem[] = [];
    for (const raw of rawItems) {
      const productId = sanitizeText(raw?.productId, 64);
      const product = TRUSTED_CATALOG[productId];
      if (!product) {
        res.status(400).json({ error: 'One of the items in your bag is invalid.' });
        return;
      }

      const rawColor = sanitizeText(raw?.color, 16);
      const color: 'White' | 'Black' = rawColor === 'Black' ? 'Black' : 'White';
      const rawSize = sanitizeText(raw?.size, 10);
      const size = product.sizes.includes(rawSize) ? rawSize : product.sizes[0];
      const rawQty = Number(raw?.quantity);
      const quantity = Number.isFinite(rawQty)
        ? Math.min(20, Math.max(1, Math.round(rawQty)))
        : 1;

      const customNote = sanitizeText(raw?.customNote, 300);
      const rawPlacement = sanitizeText(raw?.customPlacement, 10);
      const customPlacement: 'back' | 'front' | undefined =
        rawPlacement === 'back' || rawPlacement === 'front' ? rawPlacement : undefined;
      const customImageName = sanitizeText(raw?.customImageName, 140);

      validatedItems.push({
        id: `${product.id}-${color}-${size}-${crypto.randomBytes(3).toString('hex')}`,
        productId: product.id,
        sku: product.sku,
        name: product.name,
        color,
        size,
        quantity,
        unitPrice: product.price,
        ...(customNote ? { customNote } : {}),
        ...(customPlacement ? { customPlacement } : {}),
        ...(customImageName ? { customImageName } : {}),
      });
    }

    const subtotal = validatedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const now = new Date();
    const orderNumber = `SHD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: StoredOrder = {
      id: `${orderNumber}-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      orderNumber,
      placedAt: now.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      createdAt: now.toISOString(),
      customerName,
      email: email || 'No email provided',
      phone,
      address,
      ...(apartment ? { apartment } : {}),
      ...(landmark ? { landmark } : {}),
      city,
      subtotal,
      shipping: 0,
      total: subtotal,
      status: 'new',
      items: validatedItems,
    };

    const existing = readOrders();
    existing.unshift(newOrder);
    writeJsonAtomic(ORDERS_FILE, existing.slice(0, 500));

    res.status(201).json({ order: newOrder });
  });

  // Protected owner routes
  app.get('/api/orders', requireOwnerAuth, (_req: Request, res: Response) => {
    res.json({ orders: readOrders() });
  });

  app.patch('/api/orders/:id', requireOwnerAuth, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 120);
    const nextStatus = sanitizeText(req.body?.status, 20) as OrderStatus;
    if (!ALLOWED_STATUSES.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }

    const orders = readOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    orders[idx] = { ...orders[idx], status: nextStatus };
    writeJsonAtomic(ORDERS_FILE, orders);
    res.json({ order: orders[idx] });
  });

  app.delete('/api/orders/:id', requireOwnerAuth, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 120);
    const orders = readOrders();
    const next = orders.filter((o) => o.id !== id);
    if (next.length === orders.length) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    writeJsonAtomic(ORDERS_FILE, next);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`SHADOW server listening on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
