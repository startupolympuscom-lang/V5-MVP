import express from "express";
import cors from "cors";
import "dotenv/config";
import "express-async-errors";
import { createServer as createViteServer } from "vite";
import { getDb, isPostgres } from "./src/db.ts";
import { initSchema as initSchemaPg } from "./src/schema_pg.ts";
import { initSchema as initSchemaSqlite } from "./src/schema.ts";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import multer from "multer";
import { sendEmail } from "./src/email.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists (still needed for uploads)
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Ensure uploads directory exists inside data
const uploadDir = path.join(dataDir, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Configure Multer
const storage = multer.memoryStorage();

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB limit
});

import { seedDatabase } from "./seed.ts";

const db = getDb();

const saveFileToDb = async (req: any, res: any, next: any) => {
  if (req.file) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = uniqueSuffix + '-' + req.file.originalname;
    
    try {
      await db.prepare("INSERT INTO files (id, mimeType, data) VALUES (?, ?, ?)").run(
        filename,
        req.file.mimetype,
        req.file.buffer
      );
      req.file.filename = filename;
    } catch (e) {
      console.error("Error saving file to DB:", e);
      return res.status(500).json({ error: "Failed to save file" });
    }
  }
  next();
};
const JWT_SECRET = process.env.JWT_SECRET || "soi-platform-secret-key-123";

// Initialize Database
// Schema initialization is handled in startServer via initSchema(db)

// Global error handlers to prevent crashes
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION:', reason);
});

export async function startServer(listen = true) {
  const app = express();
  
  app.set('trust proxy', true);
  app.use(cors());
  
  // Request Logger
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  app.use(express.json());
  
  // Initialize Schema and Seed Database
  try {
    console.log("Initializing database schema...");
    if (!process.env.SUPABASE_DB_URL && !process.env.DATABASE_URL) {
      console.warn("WARNING: No database connection string found in environment variables!");
    }
    if (isPostgres()) {
      await initSchemaPg(db);
    } else {
      await initSchemaSqlite(db);
    }
    console.log("Seeding database...");
    await seedDatabase(db);
    console.log("Database initialized successfully.");
  } catch (e) {
    console.error("CRITICAL: Failed to initialize database:", e);
  }

  // Serve uploads
  app.get('/uploads/:id', async (req, res, next) => {
    try {
      const fileId = req.params.id;
      const file = await db.prepare("SELECT mimeType, data FROM files WHERE id = ?").get(fileId) as any;
      if (file && file.data) {
        res.setHeader('Content-Type', file.mimeType);
        return res.send(file.data);
      }
      next();
    } catch (e) {
      next();
    }
  });
  app.use('/uploads', express.static(uploadDir));

  app.get("/api/health", async (req, res) => {
    try {
      const tables = await db.prepare("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'").all();
      res.json({ 
        status: "ok", 
        time: new Date().toISOString(), 
        tables: tables.map((t: any) => t.table_name)
      });
    } catch (e: any) {
      console.error("Health Check Error:", e);
      res.json({ status: "error", error: e.message });
    }
  });

  // Auth Middleware
  const authenticate = async (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization || req.headers['x-authorization'];
    const token = typeof authHeader === 'string' ? authHeader.split(" ")[1] : undefined;
    
    if (!token || token === "null" || token === "undefined") {
      console.warn("Auth: No token provided or invalid token string", { 
        url: req.url,
        method: req.method,
        hasAuth: !!req.headers.authorization,
        hasXAuth: !!req.headers['x-authorization']
      });
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      // Fetch fresh user data to check isActive and subscriptionStatus
      const user = await db.prepare("SELECT id, email, role, name, status, isActive, isPaymentExempt, subscriptionStatus, subscriptionExpiresAt, badge, hasCompletedOnboarding, bio, country, linkedinUrl, websiteUrl, phoneNumber, startupName, startupRole, avatar FROM users WHERE id = ?").get(decoded.id) as any;
      
      if (!user) {
        console.warn("Auth: User not found for ID", decoded.id);
        return res.status(401).json({ error: "User not found" });
      }
      if (!user.isActive) {
        console.warn("Auth: Account deactivated for user", { email: user.email, id: user.id, status: user.status, url: req.url });
        return res.status(403).json({ error: "Account deactivated", status: user.status });
      }
      
      console.log(`Auth Success: ${user.email} (${user.role}) for ${req.method} ${req.url}`);
      req.user = user;
      
      // Update last seen (only if more than 5 minutes ago)
      try {
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
        if (!user.lastSeen || user.lastSeen < fiveMinutesAgo) {
          await db.prepare("UPDATE users SET lastSeen = CURRENT_TIMESTAMP WHERE id = ?").run(req.user.id);
        }
      } catch (dbError) {
        console.error("DB Update Error in Auth:", dbError);
      }
      next();
    } catch (e) {
      console.error("Auth Error:", e);
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const authorize = (roles: string[]) => (req: any, res: any, next: any) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };

  const isUserPremium = (user: any) => {
    const isRolePremium = ['SOI Staff', 'Mentor', 'Investor', 'Service Provider'].includes(user.role);
    const isExempt = user.isPaymentExempt === 1;
    const isSubscriptionActive = user.subscriptionStatus === 'active';
    const isNotExpired = !user.subscriptionExpiresAt || new Date(user.subscriptionExpiresAt) > new Date();
    
    return isRolePremium || isExempt || (isSubscriptionActive && isNotExpired);
  };

  const checkPremium = (req: any, res: any, next: any) => {
    if (isUserPremium(req.user)) {
      return next();
    }
    res.status(402).json({ error: "Payment Required", code: "SUBSCRIPTION_REQUIRED" });
  };

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, role, name, country } = req.body;
    if (role === "SOI Staff") return res.status(400).json({ error: "Cannot register as SOI Staff" });
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      
      const initialStatus = 'approved';

      const result = await db.prepare("INSERT INTO users (email, password, role, name, country, status) VALUES (?, ?, ?, ?, ?, ?)").run(
        email, hashedPassword, role, name, country, initialStatus
      );
      const userId = result.lastInsertRowid;
      
      // Initialize Wallet
      const refNum = 'SOI-' + Math.random().toString(36).substring(2, 10).toUpperCase();
      await db.prepare("INSERT INTO wallets (userId, balance, referenceNumber) VALUES (?, ?, ?)").run(userId, 0, refNum);

      const user = { id: userId, email, role, name, status: initialStatus };
      const token = jwt.sign(user, JWT_SECRET);
      res.json({ token, user });
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  // Settings Endpoints
  app.get("/api/settings/waitlist", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const setting = await db.prepare("SELECT value FROM settings WHERE key = 'waitlist_enabled'").get() as any;
    res.json({ enabled: setting ? setting.value === 'true' : true });
  });

  app.post("/api/settings/waitlist", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { enabled } = req.body;
    await db.prepare("INSERT INTO settings (key, value) VALUES ('waitlist_enabled', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(enabled ? 'true' : 'false');
    res.json({ success: true });
  });

  app.get("/api/settings/coupon", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const setting = await db.prepare("SELECT value FROM settings WHERE key = 'douzan_coupon'").get() as any;
    res.json({ coupon: setting ? setting.value : '' });
  });

  app.post("/api/settings/coupon", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { coupon } = req.body;
    await db.prepare("INSERT INTO settings (key, value) VALUES ('douzan_coupon', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(coupon || '');
    res.json({ success: true });
  });

  // Google OAuth Endpoints
  const getRedirectUri = (req: any) => {
    if (req.query.origin) {
      return `${req.query.origin}/api/auth/google/callback`;
    }
    const host = req.get('host') || 'localhost:3000';
    // Force https for any external deployments, trust local for dev
    const protocol = (host.includes('localhost') || host.includes('127.0.0.1')) ? req.protocol : 'https';
    const uri = `${protocol}://${host}/api/auth/google/callback`;
    console.log(`[OAuth] Generated redirectUri: ${uri}`);
    return uri;
  };

  app.get("/api/auth/google/debug", (req, res) => {
    res.json({
      generatedRedirectUri: getRedirectUri(req),
      protocol: req.protocol,
      headers: {
        host: req.headers.host,
        'x-forwarded-host': req.headers['x-forwarded-host'],
        'x-forwarded-proto': req.headers['x-forwarded-proto']
      },
      envAppUrl: process.env.APP_URL
    });
  });

  app.get("/api/auth/google/url", (req, res) => {
    const redirectUri = getRedirectUri(req);
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || 'dummy-id',
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent',
      state: req.query.origin ? String(req.query.origin) : ''
    });
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
    res.json({ url: authUrl });
  });

  app.get("/api/auth/google/callback", async (req, res) => {
    const { code, state } = req.query;
    if (!code) return res.status(400).send("No code provided");

    try {
      // Use the origin from the state parameter if present to reconstruct the exact redirect URI
      const reqWithOrigin = { ...req, query: { ...req.query, origin: state } };
      const redirectUri = getRedirectUri(reqWithOrigin);
      
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: code as string,
          client_id: process.env.GOOGLE_CLIENT_ID || '',
          client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
          redirect_uri: redirectUri,
          grant_type: 'authorization_code'
        })
      });

      const tokens = await tokenResponse.json();
      if (tokens.error) throw new Error(tokens.error_description || tokens.error);

      const userResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` }
      });
      const googleUser = await userResponse.json();

      // Check if user exists
      let user: any = await db.prepare("SELECT * FROM users WHERE googleId = ? OR email = ?").get(googleUser.sub, googleUser.email);

      if (!user) {
        // New user - will need to select role on frontend
        const refNum = 'SOI-' + Math.random().toString(36).substring(2, 10).toUpperCase();
        
        const initialStatus = 'approved';

        const result = await db.prepare("INSERT INTO users (email, name, googleId, status, avatar) VALUES (?, ?, ?, ?, ?)").run(
          googleUser.email, googleUser.name, googleUser.sub, initialStatus, googleUser.picture
        );
        const userId = result.lastInsertRowid;
        await db.prepare("INSERT INTO wallets (userId, balance, referenceNumber) VALUES (?, ?, ?)").run(userId, 0, refNum);
        user = await db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      } else if (!user.googleId) {
        // Link google account to existing email account
        await db.prepare("UPDATE users SET googleId = ? WHERE id = ?").run(googleUser.sub, user.id);
        user.googleId = googleUser.sub;
      }

      const { password: _, ...userWithoutPassword } = user;
      const token = jwt.sign(userWithoutPassword, JWT_SECRET);

      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ 
                  type: 'OAUTH_AUTH_SUCCESS', 
                  token: '${token}', 
                  user: ${JSON.stringify(userWithoutPassword)} 
                }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Authentication successful. This window should close automatically.</p>
          </body>
        </html>
      `);
    } catch (error: any) {
      console.error("Google Auth Error:", error);
      res.status(500).send("Authentication failed: " + error.message);
    }
  });

  app.patch("/api/users/:id/status", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { status } = req.body;
    if (!['approved', 'waitlist', 'rejected'].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    await db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/users/waitlist", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const users = await db.prepare("SELECT * FROM users WHERE status = 'waitlist'").all();
    res.json(users);
  });

  // Subscription Endpoints
  app.post("/api/subscription/activate", authenticate, async (req: any, res) => {
    const { subscriptionId, plan } = req.body; // plan should be 'monthly' or 'yearly'
    
    const expiresAt = new Date();
    if (plan === 'yearly') {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    } else {
      expiresAt.setMonth(expiresAt.getMonth() + 1);
    }

    await db.prepare("UPDATE users SET subscriptionStatus = 'active', subscriptionId = ?, subscriptionPlan = ?, subscriptionExpiresAt = ? WHERE id = ?")
      .run(subscriptionId, plan, expiresAt.toISOString(), req.user.id);
      
    res.json({ success: true });
  });

  // Staff User Management
  app.get("/api/staff/users", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const users = await db.prepare("SELECT id, email, role, name, status, isActive, isPaymentExempt, subscriptionStatus, badge FROM users").all();
    res.json(users);
  });

  app.get("/api/staff/wallet/transactions", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const transactions = await db.prepare(`
      SELECT wt.*, 
      f.name as fromUserName, f.email as fromUserEmail,
      t.name as toUserName, t.email as toUserEmail
      FROM wallet_transactions wt
      LEFT JOIN wallets fw ON wt.fromWalletId = fw.id
      LEFT JOIN users f ON fw.userId = f.id
      LEFT JOIN wallets tw ON wt.toWalletId = tw.id
      LEFT JOIN users t ON tw.userId = t.id
      ORDER BY wt.createdAt DESC
    `).all();
    res.json(transactions);
  });

  app.patch("/api/staff/users/:id/toggle-active", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const user = await db.prepare("SELECT isActive FROM users WHERE id = ?").get(req.params.id) as any;
    if (!user) return res.status(404).json({ error: "User not found" });
    await db.prepare("UPDATE users SET isActive = ? WHERE id = ?").run(user.isActive ? 0 : 1, req.params.id);
    res.json({ success: true });
  });

  app.patch("/api/staff/users/:id/toggle-exempt", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const user = await db.prepare("SELECT isPaymentExempt FROM users WHERE id = ?").get(req.params.id) as any;
    if (!user) return res.status(404).json({ error: "User not found" });
    await db.prepare("UPDATE users SET isPaymentExempt = ? WHERE id = ?").run(user.isPaymentExempt ? 0 : 1, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/auth/me", authenticate, async (req: any, res) => {
    const pendingRequest = await db.prepare("SELECT badgeType FROM badge_requests WHERE userId = ? AND status = 'pending' ORDER BY createdAt DESC LIMIT 1").get(req.user.id) as any;
    const userWithPending = { ...req.user, pendingBadge: pendingRequest ? pendingRequest.badgeType : null };
    res.json(userWithPending);
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user: any = await db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const { password: _, ...userWithoutPassword } = user;
    const token = jwt.sign(userWithoutPassword, JWT_SECRET);
    res.json({ token, user: userWithoutPassword });
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    const { email } = req.body;
    const user: any = await db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user) {
      // Return success even if user not found to prevent email enumeration
      return res.json({ message: "If an account exists, a reset link has been sent." });
    }
    
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date(Date.now() + 3600000).toISOString(); // 1 hour from now
    
    await db.prepare("INSERT INTO password_resets (email, token, expiresAt) VALUES (?, ?, ?)").run(email, token, expiresAt);
    
    // In a real app, send an email here. For this prototype, we'll return the token in the response for testing.
    res.json({ message: "Password reset link generated.", token });
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    const { token, newPassword } = req.body;
    
    const resetRequest: any = await db.prepare("SELECT * FROM password_resets WHERE token = ? AND expiresAt > CURRENT_TIMESTAMP").get(token);
    
    if (!resetRequest) {
      return res.status(400).json({ error: "Invalid or expired reset token." });
    }
    
    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    await db.prepare("UPDATE users SET password = ? WHERE email = ?").run(hashedPassword, resetRequest.email);
    await db.prepare("DELETE FROM password_resets WHERE email = ?").run(resetRequest.email);
    
    res.json({ message: "Password successfully reset." });
  });

  app.post("/api/auth/update-password", authenticate, async (req: any, res) => {
    const { newPassword } = req.body;
    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    await db.prepare("UPDATE users SET password = ? WHERE id = ?").run(hashedPassword, req.user.id);
    res.json({ message: "Password updated successfully." });
  });

  // Users Routes
  app.get("/api/users/me", authenticate, async (req: any, res) => {
    const user = await db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const { password: _, ...userWithoutPassword } = user as any;
    res.json(userWithoutPassword);
  });

  // Badge Routes
  app.post("/api/badge-requests", authenticate, async (req: any, res) => {
    const { badgeType, information } = req.body;
    const userId = req.user.id;
    
    const existing = await db.prepare("SELECT * FROM badge_requests WHERE userId = ? AND badgeType = ? AND status = 'pending'").get(userId, badgeType);
    if (existing) {
      return res.status(400).json({ error: "You already have a pending request for this badge." });
    }

    const result = await db.prepare("INSERT INTO badge_requests (userId, badgeType, information) VALUES (?, ?, ?) RETURNING *").get(userId, badgeType, information);
    res.json(result || { success: true });
  });

  app.get("/api/badge-requests", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const requests = await db.prepare(`
      SELECT br.*, u.name as userName, u.email as userEmail, u.avatar as userAvatar, u.badge as userBadge
      FROM badge_requests br
      JOIN users u ON br.userId = u.id
      ORDER BY br.createdAt DESC
    `).all();
    res.json(requests);
  });

  app.put("/api/badge-requests/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // 'approved' or 'rejected'
    
    const request: any = await db.prepare("SELECT * FROM badge_requests WHERE id = ?").get(id);
    if (!request) return res.status(404).json({ error: "Request not found" });

    await db.prepare("UPDATE badge_requests SET status = ? WHERE id = ?").run(status, id);

    if (status === 'approved') {
      await db.prepare("UPDATE users SET badge = ? WHERE id = ?").run(request.badgeType, request.userId);
    }

    res.json({ success: true });
  });

  // Concierge Routes
  app.post("/api/concierge", authenticate, async (req: any, res) => {
    const { area, urgency, message } = req.body;
    const userId = req.user.id;
    
    const result = await db.prepare(`
      INSERT INTO concierge_requests (userId, area, urgency, message) 
      VALUES (?, ?, ?, ?) 
      RETURNING *
    `).get(userId, area, urgency, message);
    
    res.json(result || { success: true });
  });

  app.get("/api/concierge", authenticate, async (req: any, res) => {
    const userId = req.user.id;
    const isAdmin = req.user.role === 'SOI Staff';
    
    let query = `
      SELECT cr.*, u.name as userName, u.email as userEmail, u.role as userRole
      FROM concierge_requests cr
      JOIN users u ON cr.userId = u.id
    `;
    
    let params = [];
    if (!isAdmin) {
      query += ` WHERE cr.userId = ?`;
      params.push(userId);
    }
    
    query += ` ORDER BY cr.createdAt DESC`;
    
    const requests = await db.prepare(query).all(...params);
    res.json(requests);
  });

  app.patch("/api/concierge/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { id } = req.params;
    const { status, adminNotes } = req.body;
    
    await db.prepare(`
      UPDATE concierge_requests 
      SET status = ?, adminNotes = ?, updatedAt = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).run(status, adminNotes, id);
    
    res.json({ success: true });
  });

  // Recruitment Routes
  app.post("/api/recruitment", authenticate, checkPremium, async (req: any, res) => {
    const { startupName, country, city, industry, format, department, duration, mode, academicQualification, skillsRequired, yearsOfExperience } = req.body;
    await db.prepare(`
      INSERT INTO recruitment_requests (userId, startupName, country, city, industry, format, department, duration, mode, academicQualification, skillsRequired, yearsOfExperience, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `).run(req.user.id, startupName, country, city, industry, format, department, duration, mode, academicQualification, skillsRequired, yearsOfExperience);
    res.json({ success: true });
  });

  app.get("/api/recruitment", authenticate, async (req: any, res) => {
    let requests;
    if (req.user.role === 'SOI Staff') {
      requests = await db.prepare(`
        SELECT r.*, u.name as userName, u.email as userEmail
        FROM recruitment_requests r
        JOIN users u ON r.userId = u.id
        ORDER BY r.createdAt DESC
      `).all();
    } else {
      requests = await db.prepare(`
        SELECT * FROM recruitment_requests
        WHERE userId = ?
        ORDER BY createdAt DESC
      `).all(req.user.id);
    }
    res.json(requests);
  });

  app.patch("/api/recruitment/:id/status", authenticate, authorize(["SOI Staff"]), async (req: any, res) => {
    const { status } = req.body;
    await db.prepare("UPDATE recruitment_requests SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/users", authenticate, async (req: any, res) => {
    const users = await db.prepare(`
      SELECT id, name, email, role, bio, country, avatar, isVerified, lastSeen, badge
      FROM users 
      WHERE status = 'approved' AND id != ?
      ORDER BY name ASC
    `).all(req.user.id);
    res.json(users);
  });

  app.get("/api/connections", authenticate, async (req: any, res) => {
    const connections = await db.prepare(`
      SELECT c.*, 
             u1.name as user1Name, u1.avatar as user1Avatar, u1.role as user1Role, u1.badge as user1Badge,
             u2.name as user2Name, u2.avatar as user2Avatar, u2.role as user2Role, u2.badge as user2Badge
      FROM connections c
      JOIN users u1 ON c.user1Id = u1.id
      JOIN users u2 ON c.user2Id = u2.id
      WHERE c.user1Id = ? OR c.user2Id = ?
    `).all(req.user.id, req.user.id);
    res.json(connections);
  });

  app.get("/api/channels", authenticate, async (req: any, res) => {
    const channels = await db.prepare("SELECT * FROM channels ORDER BY createdAt ASC").all();
    res.json(channels);
  });

  app.post("/api/channels", authenticate, checkPremium, async (req: any, res) => {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: "Channel name is required" });
    
    // Ensure name is alphanumeric and lowercase
    const formattedName = name.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    
    try {
      const result = await db.prepare("INSERT INTO channels (name, description, creatorId) VALUES (?, ?, ?)").run(formattedName, description || '', req.user.id);
      res.json({ id: result.lastInsertRowid, name: formattedName, description, creatorId: req.user.id });
    } catch (err: any) {
      if (err.message.includes('UNIQUE constraint failed') || err.message.includes('duplicate key value')) {
        return res.status(400).json({ error: "Channel already exists" });
      }
      res.status(500).json({ error: "Failed to create channel" });
    }
  });

  app.delete("/api/channels/:id", authenticate, async (req: any, res) => {
    const channelId = req.params.id;
    const channel = await db.prepare("SELECT * FROM channels WHERE id = ?").get(channelId) as any;
    
    if (!channel) {
      return res.status(404).json({ error: "Channel not found" });
    }

    if (req.user.role !== 'SOI Staff' && channel.creatorId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: You can only delete channels you created." });
    }

    await db.prepare("DELETE FROM channels WHERE id = ?").run(channelId);
    
    res.json({ success: true });
  });

  // --- Stride Momentum Features ---

  // Streaks & Activity Logic
  const updateStrideActivity = async (userId: number, groupId: number, points: number = 10) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const member = await db.prepare("SELECT lastActivityDate, streakCount, totalPoints FROM group_members WHERE groupId = ? AND userId = ?").get(groupId, userId) as any;
      if (!member) return;

      let newStreak = member.streakCount || 0;
      const lastDate = member.lastActivityDate ? (typeof member.lastActivityDate === 'string' ? member.lastActivityDate.split('T')[0] : new Date(member.lastActivityDate).toISOString().split('T')[0]) : null;

      if (lastDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        if (lastDate === yesterday) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
        await db.prepare("UPDATE group_members SET lastActivityDate = CURRENT_TIMESTAMP, streakCount = ?, totalPoints = totalPoints + ? WHERE groupId = ? AND userId = ?")
          .run(newStreak, points, groupId, userId);
      } else {
        await db.prepare("UPDATE group_members SET totalPoints = totalPoints + ? WHERE groupId = ? AND userId = ?")
          .run(points, groupId, userId);
      }

      // Log activity for heatmap
      await db.prepare(`
        INSERT INTO stride_activity_log (groupId, userId, activityDate, pointsEarned)
        VALUES (?, ?, ?, ?)
        ON CONFLICT (groupId, userId, activityDate) DO UPDATE SET pointsEarned = stride_activity_log.pointsEarned + EXCLUDED.pointsEarned
      `).run(groupId, userId, today, points);

      // Update Group Level/Exp
      await db.prepare("UPDATE groups SET exp = exp + ? WHERE id = ?").run(points, groupId);
      const group = await db.prepare("SELECT exp, level FROM groups WHERE id = ?").get(groupId) as any;
      const nextLevelExp = group.level * 1000;
      if (group.exp >= nextLevelExp) {
        await db.prepare("UPDATE groups SET level = level + 1, exp = exp - ? WHERE id = ?").run(nextLevelExp, groupId);
      }
    } catch (e) {
      console.error("Activity update error:", e);
    }
  };

  app.get("/api/stride/:groupId/momentum", authenticate, async (req: any, res) => {
    try {
      const { groupId } = req.params;
      const days = 28;
      const thresholdDate = new Date();
      thresholdDate.setDate(thresholdDate.getDate() - days);
      const thresholdStr = thresholdDate.toISOString().split('T')[0];

      const activity = await db.prepare(`
        SELECT activityDate, SUM(pointsEarned) as totalPoints
        FROM stride_activity_log
        WHERE groupId = ? AND activityDate >= ?
        GROUP BY activityDate
        ORDER BY activityDate ASC
      `).all(groupId, thresholdStr);
      res.json(activity);
    } catch (e) {
      console.error("Fetch momentum error:", e);
      res.status(500).json({ error: "Failed to fetch momentum data" });
    }
  });

  // Weekly Sprints
  app.get("/api/stride/:groupId/sprints", authenticate, async (req: any, res) => {
    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    const pastDaysOfYear = (today.getTime() - firstDayOfYear.getTime()) / 86400000;
    const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    
    const sprints = await db.prepare(`
      SELECT s.*, u.name as userName, u.avatar as userAvatar 
      FROM stride_sprints s
      JOIN users u ON s.userId = u.id
      WHERE s.groupId = ? AND s.weekNumber = ? AND s.year = ?
    `).all(req.params.groupId, weekNumber, today.getFullYear());
    res.json(sprints);
  });

  app.post("/api/stride/:groupId/sprints", authenticate, async (req: any, res) => {
    const { win1, win2, win3 } = req.body;
    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    const pastDaysOfYear = (today.getTime() - firstDayOfYear.getTime()) / 86400000;
    const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);

    await db.prepare(`
      INSERT INTO stride_sprints (groupId, userId, win1, win2, win3, weekNumber, year)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(groupId, userId, weekNumber, year) DO UPDATE SET
      win1 = excluded.win1, win2 = excluded.win2, win3 = excluded.win3
    `).run(req.params.groupId, req.user.id, win1, win2, win3, weekNumber, today.getFullYear());
    
    await updateStrideActivity(req.user.id, Number(req.params.groupId), 20);
    res.json({ success: true });
  });

  app.patch("/api/stride/:groupId/sprints/status", authenticate, async (req: any, res) => {
    const { winIndex, status } = req.body;
    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
    const pastDaysOfYear = (today.getTime() - firstDayOfYear.getTime()) / 86400000;
    const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);

    const column = `status${winIndex + 1}`;
    await db.prepare(`
      UPDATE stride_sprints SET ${column} = ? 
      WHERE groupId = ? AND userId = ? AND weekNumber = ? AND year = ?
    `).run(status ? 1 : 0, req.params.groupId, req.user.id, weekNumber, today.getFullYear());
    
    if (status) await updateStrideActivity(req.user.id, Number(req.params.groupId), 30);
    res.json({ success: true });
  });

  // Milestones
  app.get("/api/stride/:groupId/milestones", authenticate, async (req: any, res) => {
    const milestones = await db.prepare("SELECT * FROM stride_milestones WHERE groupId = ? ORDER BY date DESC").all(req.params.groupId);
    res.json(milestones);
  });

  app.post("/api/stride/:groupId/milestones", authenticate, async (req: any, res) => {
    const { title, description, date, type } = req.body;
    const member = await db.prepare("SELECT status FROM group_members WHERE groupId = ? AND userId = ?").get(req.params.groupId, req.user.id) as any;
    if (!member || member.status !== 'member') return res.status(403).json({ error: "Only members can add milestones" });

    await db.prepare("INSERT INTO stride_milestones (groupId, title, description, date, type) VALUES (?, ?, ?, ?, ?)")
      .run(req.params.groupId, title, description, date, type);
    res.json({ success: true });
  });

  // Stride Pairs
  app.get("/api/stride/:groupId/pairs", authenticate, async (req: any, res) => {
    const pairs = await db.prepare(`
      SELECT p.*, u1.name as user1Name, u1.avatar as user1Avatar, u2.name as user2Name, u2.avatar as user2Avatar
      FROM stride_pairs p
      JOIN users u1 ON p.user1Id = u1.id
      JOIN users u2 ON p.user2Id = u2.id
      WHERE p.groupId = ? AND p.status = 'active'
    `).all(req.params.groupId);
    res.json(pairs);
  });

  // Playbooks
  app.get("/api/stride/:groupId/playbooks", authenticate, async (req: any, res) => {
    const playbooks = await db.prepare(`
      SELECT p.*, u.name as authorName 
      FROM stride_playbooks p
      JOIN users u ON p.authorId = u.id
      WHERE p.groupId = ?
      ORDER BY p.updatedAt DESC
    `).all(req.params.groupId);
    res.json(playbooks);
  });

  app.post("/api/stride/:groupId/playbooks", authenticate, async (req: any, res) => {
    const { title, content, category } = req.body;
    await db.prepare("INSERT INTO stride_playbooks (groupId, title, content, category, authorId) VALUES (?, ?, ?, ?, ?)")
      .run(req.params.groupId, title, content, category, req.user.id);
    await updateStrideActivity(req.user.id, Number(req.params.groupId), 50);
    res.json({ success: true });
  });

  // Circles
  app.get("/api/stride/:groupId/circles", authenticate, async (req: any, res) => {
    const circles = await db.prepare(`
      SELECT c.*, (SELECT COUNT(*) FROM stride_circle_members WHERE circleId = c.id) as memberCount,
      (SELECT 1 FROM stride_circle_members WHERE circleId = c.id AND userId = ?) as isMember
      FROM stride_circles c
      WHERE c.groupId = ?
    `).all(req.user.id, req.params.groupId);
    res.json(circles);
  });

  app.post("/api/stride/:groupId/circles", authenticate, async (req: any, res) => {
    const { name, description } = req.body;
    const result = await db.prepare("INSERT INTO stride_circles (groupId, name, description, creatorId) VALUES (?, ?, ?, ?)")
      .run(req.params.groupId, name, description, req.user.id);
    const circleId = result.lastInsertRowid;
    await db.prepare("INSERT INTO stride_circle_members (circleId, userId) VALUES (?, ?)").run(circleId, req.user.id);
    res.json({ id: circleId });
  });

  app.post("/api/stride/circles/:circleId/join", authenticate, async (req: any, res) => {
    await db.prepare("INSERT INTO stride_circle_members (circleId, userId) VALUES (?, ?) ON CONFLICT DO NOTHING").run(req.params.circleId, req.user.id);
    res.json({ success: true });
  });

  // Office Hours
  app.get("/api/stride/:groupId/office-hours", authenticate, async (req: any, res) => {
    const hours = await db.prepare(`
      SELECT oh.*, u.name as mentorName, u.avatar as mentorAvatar
      FROM stride_office_hours oh
      JOIN users u ON oh.mentorId = u.id
      WHERE oh.groupId = ? AND (oh.status = 'scheduled' OR oh.status = 'live')
      ORDER BY oh.startTime ASC
    `).all(req.params.groupId);
    res.json(hours);
  });

  app.get("/api/messages/:channelId", authenticate, async (req: any, res) => {
    const { channelId } = req.params;
    const messages = await db.prepare(`
      SELECT m.*, u.name as senderName, u.avatar as senderAvatar
      FROM messages m
      JOIN users u ON m.senderId = u.id
      WHERE m.channelId = ?
      ORDER BY m.createdAt ASC
      LIMIT 100
    `).all(channelId);
    res.json(messages);
  });

  app.get("/api/messages/direct/recent", authenticate, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const channels = await db.prepare(`
        SELECT DISTINCT m.channelId 
        FROM messages m
        LEFT JOIN hidden_conversations hc ON m.channelId = hc.channelId AND hc.userId = ?
        WHERE (m.channelId LIKE ? OR m.channelId LIKE ?)
        AND hc.userId IS NULL
      `).all(userId, `dm-${userId}-%`, `dm-%-${userId}`);
      
      const otherUserIds = channels.map((c: any) => {
        if (!c || !c.channelId) return null;
        const ids = c.channelId.replace('dm-', '').split('-');
        return ids.find((id: string) => id !== userId.toString());
      }).filter(Boolean);

      const uniqueOtherUserIds = Array.from(new Set(otherUserIds));

      if (uniqueOtherUserIds.length === 0) {
        return res.json([]);
      }

      const placeholders = uniqueOtherUserIds.map(() => '?').join(',');
      const users = await db.prepare(`
        SELECT id, name, avatar, role 
        FROM users 
        WHERE id IN (${placeholders})
      `).all(...uniqueOtherUserIds);

      res.json(users);
    } catch (err: any) {
      console.error("Failed to fetch recent chats:", err);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/messages/direct/hide", authenticate, async (req: any, res) => {
    const { targetUserId } = req.body;
    if (!targetUserId) return res.status(400).json({ error: "Target user ID is required" });
    
    const channelId = `dm-${Math.min(req.user.id, targetUserId)}-${Math.max(req.user.id, targetUserId)}`;
    
    try {
      await db.prepare("INSERT INTO hidden_conversations (userId, channelId) VALUES (?, ?) ON CONFLICT DO NOTHING").run(req.user.id, channelId);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to hide conversation" });
    }
  });

  app.post("/api/messages/direct/init", authenticate, async (req: any, res) => {
    const { targetUserId } = req.body;
    if (!targetUserId) return res.status(400).json({ error: "Target user ID is required" });
    
    const channelId = `dm-${Math.min(req.user.id, targetUserId)}-${Math.max(req.user.id, targetUserId)}`;
    
    // Unhide for both users when a conversation is initiated or a message is sent
    await db.prepare("DELETE FROM hidden_conversations WHERE channelId = ?").run(channelId);
    
    const existing = await db.prepare("SELECT id FROM messages WHERE channelId = ? LIMIT 1").get(channelId);
    if (!existing) {
      await db.prepare("INSERT INTO messages (channelId, senderId, content) VALUES (?, ?, ?)").run(channelId, req.user.id, "Conversation started");
    }
    res.json({ success: true });
  });

  app.post("/api/messages/:channelId", authenticate, checkPremium, async (req: any, res) => {
    const { channelId } = req.params;
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: "Content is required" });
    
    // Unhide for both users when a new message is sent
    if (channelId.startsWith('dm-')) {
      await db.prepare("DELETE FROM hidden_conversations WHERE channelId = ?").run(channelId);
    }
    
    const result = await db.prepare("INSERT INTO messages (channelId, senderId, content) VALUES (?, ?, ?)").run(channelId, req.user.id, content);
    
    // Stride Activity Integration
    if (channelId.startsWith('stride-') || channelId.startsWith('group-')) {
       const groupId = channelId.split('-')[1];
       if (!isNaN(Number(groupId))) {
          await updateStrideActivity(req.user.id, Number(groupId), 5);
       }
    }
    
    if (channelId.startsWith('dm-')) {
      const ids = channelId.replace('dm-', '').split('-');
      const recipientId = ids.find((id: string) => id !== req.user.id.toString());
      if (recipientId) {
        await db.prepare("INSERT INTO notifications (userId, type, title, content, link) VALUES (?, 'message', 'New Message', ?, 'messages')").run(
          recipientId,
          `${req.user.name} sent you a message`
        );
      }
    } else {
      // Notify channel members (excluding sender)
      // For now, we don't have a channel members table, so we might just notify everyone or skip
      // Let's notify everyone for general channel to keep it simple, or skip if it's too noisy
      // Actually, let's just notify everyone if it's a general channel
      if (channelId === 'general') {
        const users = await db.prepare("SELECT id FROM users WHERE id != ?").all(req.user.id);
        for (const u of users) {
          await db.prepare("INSERT INTO notifications (userId, type, title, content, link) VALUES (?, 'message', 'New Channel Message', ?, 'messages')").run(
            u.id,
            `${req.user.name} posted in #general`
          );
        }
      }
    }

    res.json({ id: result.lastInsertRowid, channelId, senderId: req.user.id, content });
  });

  app.get("/api/connections/search", authenticate, async (req: any, res) => {
    const { q } = req.query;
    if (!q) return res.json([]);
    const users = await db.prepare(`
      SELECT id, name, email, role, avatar, badge 
      FROM users 
      WHERE id != ?
      AND (name LIKE ? OR email LIKE ?)
      AND status = 'approved'
      LIMIT 10
    `).all(req.user.id, `%${q}%`, `%${q}%`);
    res.json(users);
  });

  app.post("/api/connections", authenticate, checkPremium, async (req: any, res) => {
    const { targetUserId } = req.body;
    if (targetUserId === req.user.id) return res.status(400).json({ error: "Cannot connect with yourself" });
    
    // Check if connection already exists
    const existing = await db.prepare("SELECT * FROM connections WHERE (user1Id = ? AND user2Id = ?) OR (user1Id = ? AND user2Id = ?)").get(req.user.id, targetUserId, targetUserId, req.user.id);
    if (existing) return res.status(400).json({ error: "Connection already exists" });

    await db.prepare("INSERT INTO connections (user1Id, user2Id, status) VALUES (?, ?, 'pending')").run(req.user.id, targetUserId);
    
    // Create notification for target user
    await db.prepare("INSERT INTO notifications (userId, type, title, content) VALUES (?, 'connection_request', 'New Connection Request', ?)").run(
      targetUserId,
      `${req.user.name} wants to connect with you.`
    );
    
    res.json({ success: true });
  });

  app.patch("/api/connections/:id/accept", authenticate, checkPremium, async (req: any, res) => {
    const { id } = req.params; // id is the other user's id
    const connection = await db.prepare("SELECT * FROM connections WHERE (user1Id = ? AND user2Id = ?) OR (user1Id = ? AND user2Id = ?)").get(req.user.id, id, id, req.user.id) as any;
    
    if (!connection) return res.status(404).json({ error: "Connection not found" });
    if (connection.user2Id !== req.user.id) return res.status(403).json({ error: "Cannot accept this request" });

    await db.prepare("UPDATE connections SET status = 'accepted' WHERE user1Id = ? AND user2Id = ?").run(connection.user1Id, connection.user2Id);
    
    // Notify the requester
    await db.prepare("INSERT INTO notifications (userId, type, title, content) VALUES (?, 'connection_request', 'Connection Accepted', ?)").run(
      connection.user1Id,
      `${req.user.name} accepted your connection request.`
    );
    
    res.json({ success: true });
  });

  app.delete("/api/connections/:id", authenticate, checkPremium, async (req: any, res) => {
    const { id } = req.params; // id is the other user's id
    await db.prepare("DELETE FROM connections WHERE (user1Id = ? AND user2Id = ?) OR (user1Id = ? AND user2Id = ?)").run(req.user.id, id, id, req.user.id);
    res.json({ success: true });
  });

  // Products Endpoints
  app.get("/api/groups/:id/products", authenticate, async (req: any, res) => {
    const products = await db.prepare("SELECT * FROM products WHERE groupId = ? ORDER BY createdAt DESC").all(req.params.id);
    res.json(products);
  });

  app.post("/api/groups/:id/products", authenticate, checkPremium, async (req: any, res) => {
    const { name, description, price } = req.body;
    const result = await db.prepare("INSERT INTO products (founderId, groupId, name, description, price) VALUES (?, ?, ?, ?, ?) RETURNING *").get(req.user.id, req.params.id, name, description, price);
    res.json(result);
  });

  app.patch("/api/products/:id", authenticate, async (req: any, res) => {
    const { name, description, price } = req.body;
    const result = await db.prepare("UPDATE products SET name = ?, description = ?, price = ? WHERE id = ? RETURNING *").get(name, description, price, req.params.id);
    res.json(result);
  });

  app.delete("/api/products/:id", authenticate, async (req: any, res) => {
    // Check if product is used in sales_leads
    const leads = await db.prepare("SELECT id FROM sales_leads WHERE productId = ?").all(req.params.id);
    if (leads.length > 0) {
      return res.status(400).json({ error: "Cannot delete product because it is associated with sales leads." });
    }
    await db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Sales Leads Endpoints
  app.get("/api/groups/:id/sales-leads", authenticate, async (req: any, res) => {
    const leads = await db.prepare(`
      SELECT sl.*, p.name as productName 
      FROM sales_leads sl
      LEFT JOIN products p ON sl.productId = p.id
      WHERE sl.groupId = ? 
      ORDER BY sl.createdAt DESC
    `).all(req.params.id);
    res.json(leads);
  });

  app.post("/api/groups/:id/sales-leads", authenticate, checkPremium, async (req: any, res) => {
    const { name, company, email, status, notes, productId } = req.body;
    const result = await db.prepare("INSERT INTO sales_leads (founderId, groupId, name, company, email, status, notes, productId) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING *").get(req.user.id, req.params.id, name, company, email, status, notes, productId || null);
    res.json(result);
  });

  app.patch("/api/sales-leads/:id", authenticate, async (req: any, res) => {
    const { status, name, company, email, notes, productId, followUpDate, comments } = req.body;
    
    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];
    if (status !== undefined) { updates.push("status = ?"); values.push(status); }
    if (name !== undefined) { updates.push("name = ?"); values.push(name); }
    if (company !== undefined) { updates.push("company = ?"); values.push(company); }
    if (email !== undefined) { updates.push("email = ?"); values.push(email); }
    if (notes !== undefined) { updates.push("notes = ?"); values.push(notes); }
    if (productId !== undefined) { updates.push("productId = ?"); values.push(productId); }
    if (followUpDate !== undefined) { updates.push("followUpDate = ?"); values.push(followUpDate); }
    if (comments !== undefined) { updates.push("comments = ?"); values.push(comments); }
    
    if (updates.length === 0) return res.json({ success: true });
    
    values.push(req.params.id);
    const result = await db.prepare(`UPDATE sales_leads SET ${updates.join(', ')} WHERE id = ? RETURNING *`).get(...values);
    res.json(result);
  });

  app.delete("/api/sales-leads/:id", authenticate, async (req: any, res) => {
    await db.prepare("DELETE FROM sales_leads WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Investor Leads Endpoints
  app.get("/api/groups/:id/investor-leads", authenticate, async (req: any, res) => {
    const leads = await db.prepare("SELECT * FROM investor_leads WHERE groupId = ? ORDER BY createdAt DESC").all(req.params.id);
    res.json(leads);
  });

  app.post("/api/groups/:id/investor-leads", authenticate, checkPremium, async (req: any, res) => {
    const { name, company, email, status, notes } = req.body;
    const result = await db.prepare("INSERT INTO investor_leads (founderId, groupId, name, company, email, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *").get(req.user.id, req.params.id, name, company, email, status || 'leads', notes);
    res.json(result);
  });

  app.patch("/api/investor-leads/:id", authenticate, async (req: any, res) => {
    const { name, company, email, status, notes, followUpDate, comments } = req.body;
    
    const updates = [];
    const values = [];
    if (name !== undefined) { updates.push("name = ?"); values.push(name); }
    if (company !== undefined) { updates.push("company = ?"); values.push(company); }
    if (email !== undefined) { updates.push("email = ?"); values.push(email); }
    if (status !== undefined) { updates.push("status = ?"); values.push(status); }
    if (notes !== undefined) { updates.push("notes = ?"); values.push(notes); }
    if (followUpDate !== undefined) { updates.push("followUpDate = ?"); values.push(followUpDate); }
    if (comments !== undefined) { updates.push("comments = ?"); values.push(comments); }
    
    if (updates.length === 0) {
      return res.json({ success: true });
    }
    
    values.push(req.params.id);
    const result = await db.prepare(`UPDATE investor_leads SET ${updates.join(', ')} WHERE id = ? RETURNING *`).get(...values);
    res.json(result);
  });

  app.delete("/api/investor-leads/:id", authenticate, async (req: any, res) => {
    await db.prepare("DELETE FROM investor_leads WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Startups
  app.get("/api/startups", authenticate, async (req, res) => {
    const startups = await db.prepare("SELECT * FROM startups").all();
    for (const startup of startups as any[]) {
      startup.members = await db.prepare(`
        SELECT u.id, u.name, u.avatar, u.badge, u.role as platformRole, sm.role as startupRole 
        FROM startup_members sm 
        JOIN users u ON sm.userId = u.id 
        WHERE sm.startupId = ?
      `).all(startup.id);
    }
    res.json(startups);
  });

  app.post("/api/startups", authenticate, async (req: any, res) => {
    const { name, website, yearFounded, location, sector, product, description, logo, founderIds } = req.body;
    const result = await db.prepare("INSERT INTO startups (name, website, yearFounded, location, sector, product, description, logo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
      name, website, yearFounded, location, sector, product, description, logo
    );
    const startupId = result.lastInsertRowid;
    
    // Support multiple founders (limit 7)
    let targetFounderIds = [];
    if (Array.isArray(founderIds) && founderIds.length > 0) {
      targetFounderIds = founderIds.slice(0, 7);
    } else {
      targetFounderIds = [req.user.id];
    }

    for (const fId of targetFounderIds) {
      await db.prepare("INSERT INTO startup_members (startupId, userId, role) VALUES (?, ?, ?)").run(startupId, fId, 'Founder');
    }
    
    res.json({ id: startupId });
  });

  app.delete("/api/startups/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { id } = req.params;
    await db.prepare("DELETE FROM startup_members WHERE startupId = ?").run(id);
    await db.prepare("DELETE FROM startups WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.put("/api/startups/:id", authenticate, async (req: any, res) => {
    const { name, website, yearFounded, location, sector, product, description, logo, founderIds } = req.body;
    await db.prepare("UPDATE startups SET name = ?, website = ?, yearFounded = ?, location = ?, sector = ?, product = ?, description = ?, logo = ? WHERE id = ?").run(
      name, website, yearFounded, location, sector, product, description, logo, req.params.id
    );

    if (Array.isArray(founderIds)) {
      // Replace founders
      await db.prepare("DELETE FROM startup_members WHERE startupId = ? AND role = 'Founder'").run(req.params.id);
      const targetFounderIds = founderIds.slice(0, 7);
      for (const fId of targetFounderIds) {
        await db.prepare("INSERT INTO startup_members (startupId, userId, role) VALUES (?, ?, ?)").run(req.params.id, fId, 'Founder');
      }
    }

    res.json({ success: true });
  });

  app.post("/api/startups/:id/members", authenticate, async (req: any, res) => {
    const { userId, role } = req.body;
    // Check if member already exists
    const existing = await db.prepare("SELECT * FROM startup_members WHERE startupId = ? AND userId = ?").get(req.params.id, userId);
    if (!existing) {
      await db.prepare("INSERT INTO startup_members (startupId, userId, role) VALUES (?, ?, ?)").run(req.params.id, userId, role || 'Member');
    }
    res.json({ success: true });
  });

  app.delete("/api/startups/:id/members/:userId", authenticate, async (req: any, res) => {
    await db.prepare("DELETE FROM startup_members WHERE startupId = ? AND userId = ?").run(req.params.id, req.params.userId);
    res.json({ success: true });
  });

  app.get("/api/users/online", authenticate, async (req, res) => {
    // Users active in the last 5 minutes
    const timeFilter = isPostgres() ? "NOW() - INTERVAL '5 minutes'" : "datetime('now', '-5 minutes')";
    const users = await db.prepare(`SELECT id, name, role, lastSeen, badge FROM users WHERE lastSeen > ${timeFilter}`).all();
    res.json(users);
  });

  app.patch("/api/users/profile", authenticate, async (req: any, res) => {
    const { name, bio, country, avatar, role, linkedinUrl, websiteUrl, phoneNumber, startupName, startupRole } = req.body;
    const currentUser = await db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id) as any;
    
    const newName = name !== undefined ? name : currentUser.name;
    const newBio = bio !== undefined ? bio : currentUser.bio;
    const newCountry = country !== undefined ? country : currentUser.country;
    const newAvatar = avatar !== undefined ? avatar : currentUser.avatar;
    const newRole = role !== undefined ? role : currentUser.role;
    const newLinkedinUrl = linkedinUrl !== undefined ? linkedinUrl : currentUser.linkedinUrl;
    const newWebsiteUrl = websiteUrl !== undefined ? websiteUrl : currentUser.websiteUrl;
    const newPhoneNumber = phoneNumber !== undefined ? phoneNumber : currentUser.phoneNumber;
    const newStartupName = startupName !== undefined ? startupName : currentUser.startupName;
    const newStartupRole = startupRole !== undefined ? startupRole : currentUser.startupRole;
    
    await db.prepare("UPDATE users SET name = ?, bio = ?, country = ?, avatar = ?, role = ?, linkedinUrl = ?, websiteUrl = ?, phoneNumber = ?, startupName = ?, startupRole = ? WHERE id = ?").run(
      newName, newBio, newCountry, newAvatar, newRole, newLinkedinUrl, newWebsiteUrl, newPhoneNumber, newStartupName, newStartupRole, req.user.id
    );
    const updatedUser = await db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
    const { password: _, ...userWithoutPassword } = updatedUser as any;
    res.json(userWithoutPassword);
  });

  app.patch("/api/users/onboarding", authenticate, async (req: any, res) => {
    await db.prepare("UPDATE users SET hasCompletedOnboarding = 1 WHERE id = ?").run(req.user.id);
    const updatedUser = await db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
    const { password: _, ...userWithoutPassword } = updatedUser as any;
    res.json(userWithoutPassword);
  });

  app.post("/api/users/avatar", authenticate, upload.single('avatar'), saveFileToDb, async (req: any, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const avatarUrl = `/uploads/${req.file.filename}`;
    await db.prepare("UPDATE users SET avatar = ? WHERE id = ?").run(avatarUrl, req.user.id);
    res.json({ success: true, avatarUrl });
  });

  app.post("/api/upload", authenticate, upload.single('file'), saveFileToDb, async (req: any, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ success: true, url: fileUrl });
  });

  // Social Network Routes
  app.get("/api/posts", authenticate, async (req: any, res) => {
    const posts = await db.prepare(`
      SELECT posts.*, users.name as userName, users.role as userRole, users.avatar as userAvatar, users.isVerified as isVerified, users.badge as userBadge,
      (SELECT COUNT(*) FROM likes WHERE postId = posts.id) as likesCount,
      (SELECT type FROM likes WHERE postId = posts.id AND userId = ?) as userReaction
      FROM posts 
      JOIN users ON posts.userId = users.id 
      ORDER BY createdAt DESC
    `).all(req.user.id);
    
    for (const post of posts as any[]) {
      post.reactions = await db.prepare(`
        SELECT l.type, u.id as userId, u.name as userName, u.avatar as userAvatar
        FROM likes l
        JOIN users u ON l.userId = u.id
        WHERE l.postId = ?
      `).all(post.id);
    }
    
    res.json(posts);
  });

  app.post("/api/posts", authenticate, async (req: any, res) => {
    const { content, mediaUrl, mediaType, hashtags } = req.body;
    const result = await db.prepare("INSERT INTO posts (userId, content, mediaUrl, mediaType, hashtags) VALUES (?, ?, ?, ?, ?)").run(req.user.id, content, mediaUrl, mediaType, hashtags);
    
    // Notify all users about the new post
    await db.prepare(`
      INSERT INTO notifications (userId, type, title, content, link)
      SELECT id, 'update', 'New Post', ?, 'timeline'
      FROM users
      WHERE id != ?
    `).run(`${req.user.name} shared a new post`, req.user.id);

    res.json({ id: result.lastInsertRowid, content, mediaUrl, mediaType, hashtags, userId: req.user.id });
  });

  app.post("/api/posts/:id/like", authenticate, async (req: any, res) => {
    const { type } = req.body;
    try {
      const existing = await db.prepare("SELECT type FROM likes WHERE postId = ? AND userId = ?").get(req.params.id, req.user.id) as any;
      if (existing) {
        if (existing.type === (type || 'like')) {
          await db.prepare("DELETE FROM likes WHERE postId = ? AND userId = ?").run(req.params.id, req.user.id);
        } else {
          await db.prepare("UPDATE likes SET type = ? WHERE postId = ? AND userId = ?").run(type || 'like', req.params.id, req.user.id);
        }
      } else {
        await db.prepare("INSERT INTO likes (postId, userId, type) VALUES (?, ?, ?)").run(req.params.id, req.user.id, type || 'like');
        
        // Notify post owner
        const post: any = await db.prepare("SELECT userId FROM posts WHERE id = ?").get(req.params.id);
        if (post && post.userId !== req.user.id) {
          await db.prepare(`
            INSERT INTO notifications (userId, type, title, content, link)
            VALUES (?, 'update', 'New Reaction', ?, ?)
          `).run(post.userId, `${req.user.name} reacted to your post`, 'timeline');
        }
      }
    } catch (e) {
      // Fallback for old schema
      await db.prepare("DELETE FROM likes WHERE postId = ? AND userId = ?").run(req.params.id, req.user.id);
    }
    res.json({ success: true });
  });

  app.delete("/api/posts/:id", authenticate, async (req: any, res) => {
    const post: any = await db.prepare("SELECT userId FROM posts WHERE id = ?").get(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (post.userId !== req.user.id && req.user.role !== 'SOI Staff') {
      return res.status(403).json({ error: "Unauthorized" });
    }
    await db.prepare("DELETE FROM likes WHERE postId = ?").run(req.params.id);
    await db.prepare("DELETE FROM comments WHERE postId = ?").run(req.params.id);
    await db.prepare("DELETE FROM posts WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.put("/api/posts/:id", authenticate, async (req: any, res) => {
    const { content, mediaUrl, mediaType, hashtags } = req.body;
    const post: any = await db.prepare("SELECT userId FROM posts WHERE id = ?").get(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (post.userId !== req.user.id && req.user.role !== 'SOI Staff') {
      return res.status(403).json({ error: "Unauthorized" });
    }
    await db.prepare("UPDATE posts SET content = ?, mediaUrl = ?, mediaType = ?, hashtags = ? WHERE id = ?").run(
      content, mediaUrl, mediaType, hashtags, req.params.id
    );
    res.json({ success: true });
  });

  app.get("/api/posts/:id/comments", authenticate, async (req, res) => {
    const comments = await db.prepare(`
      SELECT comments.*, users.name as userName, users.avatar as userAvatar, users.badge as userBadge
      FROM comments
      JOIN users ON comments.userId = users.id
      WHERE postId = ?
      ORDER BY createdAt ASC
    `).all(req.params.id);
    res.json(comments);
  });

  app.post("/api/posts/:id/comments", authenticate, async (req: any, res) => {
    const { content } = req.body;
    const result = await db.prepare("INSERT INTO comments (postId, userId, content) VALUES (?, ?, ?)").run(req.params.id, req.user.id, content);
    res.json({ id: result.lastInsertRowid, content, userId: req.user.id });
  });

  // Groups Routes
  app.get("/api/groups", authenticate, async (req: any, res) => {
    const groups = await db.prepare(`
      SELECT groups.*, users.name as creatorName,
      (SELECT COUNT(*) FROM group_members WHERE groupId = groups.id AND status = 'member') as memberCount,
      (SELECT status FROM group_members WHERE groupId = groups.id AND userId = ?) as membershipStatus
      FROM groups
      JOIN users ON groups.creatorId = users.id
    `).all(req.user.id);
    res.json(groups);
  });

  app.get("/api/groups/:id", authenticate, async (req: any, res) => {
    const group = await db.prepare(`
      SELECT groups.*, users.name as creatorName,
      (SELECT COUNT(*) FROM group_members WHERE groupId = groups.id AND status = 'member') as memberCount,
      (SELECT status FROM group_members WHERE groupId = groups.id AND userId = ?) as membershipStatus,
      groups.level, groups.exp
      FROM groups
      JOIN users ON groups.creatorId = users.id
      WHERE groups.id = ?
    `).get(req.user.id, Number(req.params.id));
    
    if (!group) return res.status(404).json({ error: "Group not found" });
    res.json(group);
  });

  app.post("/api/groups", authenticate, checkPremium, async (req: any, res) => {
    const { name, description, thumbnail } = req.body;
    const result = await db.prepare("INSERT INTO groups (name, description, thumbnail, creatorId) VALUES (?, ?, ?, ?)").run(name, description, thumbnail || null, req.user.id);
    await db.prepare("INSERT INTO group_members (groupId, userId, isAdmin, status) VALUES (?, ?, 1, 'member')").run(result.lastInsertRowid, req.user.id);
    res.json({ id: result.lastInsertRowid });
  });

  app.delete("/api/groups/:id", authenticate, checkPremium, async (req: any, res) => {
    try {
      const groupId = Number(req.params.id);
      const group: any = await db.prepare("SELECT creatorId FROM groups WHERE id = ?").get(groupId);
      if (!group) return res.status(404).json({ error: "Group not found" });
      
      const isStaff = req.user.role === 'SOI Staff';
      const isCreator = group.creatorId === req.user.id;

      console.log('Group Deletion Attempt:', {
        groupId,
        userId: req.user.id,
        userRole: req.user.role,
        creatorId: group.creatorId,
        isStaff,
        isCreator
      });

      if (!isStaff && !isCreator) {
        return res.status(403).json({ error: "Only SOI Staff or the group creator can delete this group" });
      }

      await db.prepare("DELETE FROM group_whiteboards WHERE groupId = ?").run(groupId);
      
      const projects = await db.prepare("SELECT id FROM cps_projects WHERE groupId = ?").all(groupId) as any[];
      for (const project of projects) {
        const tasks = await db.prepare("SELECT id FROM cps_tasks WHERE projectId = ?").all(project.id) as any[];
        for (const task of tasks) {
          await db.prepare("DELETE FROM cps_task_comments WHERE taskId = ?").run(task.id);
        }
        await db.prepare("DELETE FROM cps_tasks WHERE projectId = ?").run(project.id);
      }
      
      await db.prepare("DELETE FROM cps_projects WHERE groupId = ?").run(groupId);
      await db.prepare("DELETE FROM group_members WHERE groupId = ?").run(groupId);
      await db.prepare("DELETE FROM groups WHERE id = ?").run(groupId);
      res.json({ success: true });
    } catch (err: any) {
      console.error("Failed to delete group:", err);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.patch("/api/groups/:id", authenticate, checkPremium, async (req: any, res) => {
    if (req.user.role !== 'SOI Staff') return res.status(403).json({ error: "Unauthorized" });
    const groupId = Number(req.params.id);
    const { name, description, thumbnail } = req.body;
    await db.prepare("UPDATE groups SET name = ?, description = ?, thumbnail = ? WHERE id = ?").run(
      name, description, thumbnail, groupId
    );
    res.json({ success: true });
  });

  app.get("/api/groups/:id/members", authenticate, async (req: any, res) => {
    const members = await db.prepare(`
      SELECT users.id, users.name, users.avatar, users.badge, users.role, gm.isAdmin, gm.status
      FROM group_members gm
      JOIN users ON gm.userId = users.id
      WHERE gm.groupId = ?
    `).all(req.params.id);
    res.json(members);
  });

  app.get("/api/groups/:id/brand-kit", authenticate, async (req: any, res) => {
    const groupId = req.params.id;
    const logos = await db.prepare("SELECT * FROM group_brand_logos WHERE groupId = ?").all(groupId);
    const colors = await db.prepare("SELECT * FROM group_brand_colors WHERE groupId = ?").all(groupId);
    const fonts = await db.prepare("SELECT * FROM group_brand_fonts WHERE groupId = ?").all(groupId);
    res.json({
      id: groupId,
      groupId,
      logos,
      colors,
      fonts
    });
  });

  app.post("/api/groups/:id/brand-kit/logos", authenticate, checkPremium, async (req: any, res) => {
    const { name, url } = req.body;
    await db.prepare("INSERT INTO group_brand_logos (groupId, name, url) VALUES (?, ?, ?)").run(req.params.id, name, url);
    res.json({ success: true });
  });

  app.post("/api/groups/:id/brand-kit/colors", authenticate, checkPremium, async (req: any, res) => {
    const { name, hex } = req.body;
    await db.prepare("INSERT INTO group_brand_colors (groupId, name, hex) VALUES (?, ?, ?)").run(req.params.id, name, hex);
    res.json({ success: true });
  });

  app.post("/api/groups/:id/brand-kit/fonts", authenticate, checkPremium, async (req: any, res) => {
    const { name, family, url } = req.body;
    await db.prepare("INSERT INTO group_brand_fonts (groupId, name, family, url) VALUES (?, ?, ?, ?)").run(req.params.id, name, family, url);
    res.json({ success: true });
  });

  app.patch("/api/groups/:id/members/:userId/status", authenticate, checkPremium, async (req: any, res) => {
    const { status } = req.body; // 'member' or 'rejected'
    const requester = await db.prepare("SELECT isAdmin FROM group_members WHERE groupId = ? AND userId = ?").get(req.params.id, req.user.id) as any;
    if (!requester || !requester.isAdmin) return res.status(403).json({ error: "Only admins can manage requests" });
    
    if (status === 'rejected') {
      await db.prepare("DELETE FROM group_members WHERE groupId = ? AND userId = ?").run(req.params.id, req.params.userId);
    } else {
      await db.prepare("UPDATE group_members SET status = ? WHERE groupId = ? AND userId = ?").run(status, req.params.id, req.params.userId);
    }
    res.json({ success: true });
  });

  app.delete("/api/groups/:id/members/:userId", authenticate, checkPremium, async (req: any, res) => {
    const requester = await db.prepare("SELECT isAdmin FROM group_members WHERE groupId = ? AND userId = ?").get(req.params.id, req.user.id) as any;
    const group: any = await db.prepare("SELECT creatorId FROM groups WHERE id = ?").get(req.params.id);
    
    // Allow if requester is admin, or if user is removing themselves, or if requester is group creator
    if (
      (!requester || !requester.isAdmin) && 
      req.user.id !== parseInt(req.params.userId) && 
      (!group || group.creatorId !== req.user.id)
    ) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    await db.prepare("DELETE FROM group_members WHERE groupId = ? AND userId = ?").run(req.params.id, req.params.userId);
    res.json({ success: true });
  });

  app.post("/api/groups/:id/members", authenticate, checkPremium, async (req: any, res) => {
    const { userId, role } = req.body;
    // Check if requester is admin
    const requester = await db.prepare("SELECT isAdmin FROM group_members WHERE groupId = ? AND userId = ?").get(req.params.id, req.user.id) as any;
    if (!requester || !requester.isAdmin) return res.status(403).json({ error: "Only admins can add members" });
    
    try {
      await db.prepare("INSERT INTO group_members (groupId, userId, role) VALUES (?, ?, ?) ON CONFLICT (groupId, userId) DO NOTHING").run(req.params.id, userId, role || 'Member');
      res.json({ success: true });
    } catch (e) {
      console.error("Group member addition error:", e);
      res.status(400).json({ error: "User already in group or addition failed" });
    }
  });

  app.patch("/api/groups/:id/members/:userId/role", authenticate, checkPremium, async (req: any, res) => {
    const { role } = req.body;
    const requester = await db.prepare("SELECT isAdmin FROM group_members WHERE groupId = ? AND userId = ?").get(req.params.id, req.user.id) as any;
    if (!requester || !requester.isAdmin) return res.status(403).json({ error: "Only admins can change roles" });
    
    await db.prepare("UPDATE group_members SET role = ? WHERE groupId = ? AND userId = ?").run(role, req.params.id, req.params.userId);
    res.json({ success: true });
  });

  app.patch("/api/groups/:id/members/:userId/admin", authenticate, checkPremium, async (req: any, res) => {
    const { isAdmin } = req.body;
    const requester = await db.prepare("SELECT isAdmin FROM group_members WHERE groupId = ? AND userId = ?").get(req.params.id, req.user.id) as any;
    if (!requester || !requester.isAdmin) return res.status(403).json({ error: "Only admins can promote members" });
    
    await db.prepare("UPDATE group_members SET isAdmin = ? WHERE groupId = ? AND userId = ?").run(isAdmin ? 1 : 0, req.params.id, req.params.userId);
    res.json({ success: true });
  });

  // CPS Routes
  app.get("/api/groups/:id/projects", authenticate, async (req: any, res) => {
    const projects = await db.prepare("SELECT * FROM cps_projects WHERE groupId = ?").all(req.params.id);
    res.json(projects);
  });

  app.post("/api/groups/:id/projects", authenticate, checkPremium, async (req: any, res) => {
    const { name, description } = req.body;
    const result = await db.prepare("INSERT INTO cps_projects (groupId, name, description) VALUES (?, ?, ?)").run(req.params.id, name, description);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/groups/:id/projects/:projectId", authenticate, checkPremium, async (req: any, res) => {
    const { name, description, status } = req.body;
    await db.prepare("UPDATE cps_projects SET name = ?, description = ?, status = ? WHERE id = ? AND groupId = ?").run(name, description, status, req.params.projectId, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/groups/:id/projects/:projectId", authenticate, checkPremium, async (req: any, res) => {
    await db.prepare("DELETE FROM cps_tasks WHERE projectId = ?").run(req.params.projectId);
    await db.prepare("DELETE FROM cps_projects WHERE id = ? AND groupId = ?").run(req.params.projectId, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/groups/:id/stats", authenticate, async (req: any, res) => {
    const groupId = req.params.id;
    
    // Total projects
    const projectsCount = await db.prepare("SELECT COUNT(*) as count FROM cps_projects WHERE groupId = ?").get(groupId) as any;
    
    // Total tasks
    const tasksCount = await db.prepare(`
      SELECT COUNT(*) as count 
      FROM cps_tasks 
      JOIN cps_projects ON cps_tasks.projectId = cps_projects.id 
      WHERE cps_projects.groupId = ?
    `).get(groupId) as any;
    
    // Tasks per project
    const tasksPerProject = await db.prepare(`
      SELECT p.name, COUNT(t.id) as taskCount, 
             SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as doneCount
      FROM cps_projects p
      LEFT JOIN cps_tasks t ON p.id = t.projectId
      WHERE p.groupId = ?
      GROUP BY p.id
    `).all(groupId);
    
    // Most assigned member
    const mostAssignedMember = await db.prepare(`
      SELECT u.name, COUNT(t.id) as taskCount
      FROM users u
      JOIN cps_tasks t ON u.id = t.assignedTo
      JOIN cps_projects p ON t.projectId = p.id
      WHERE p.groupId = ?
      GROUP BY u.id
      ORDER BY taskCount DESC
      LIMIT 1
    `).get(groupId) as any;

    res.json({
      totalProjects: projectsCount.count,
      totalTasks: tasksCount.count,
      tasksPerProject: tasksPerProject.map((p: any) => ({
        ...p,
        completion: p.taskCount > 0 ? Math.round((p.doneCount / p.taskCount) * 100) : 0
      })),
      mostAssignedMember: mostAssignedMember || { name: 'None', taskCount: 0 }
    });
  });

  app.get("/api/projects/:id/tasks", authenticate, async (req: any, res) => {
    const tasks = await db.prepare(`
      SELECT cps_tasks.*, users.name as assignedToName
      FROM cps_tasks
      LEFT JOIN users ON cps_tasks.assignedTo = users.id
      WHERE projectId = ?
    `).all(req.params.id) as any[];

    for (const task of tasks) {
      const comments = await db.prepare(`
        SELECT c.*, u.name as userName, u.avatar as userAvatar
        FROM cps_task_comments c
        JOIN users u ON c.userId = u.id
        WHERE c.taskId = ?
        ORDER BY c.createdAt ASC
      `).all(task.id) as any[];
      
      task.comments = comments.map(c => ({
        ...c,
        attachments: c.attachments ? JSON.parse(c.attachments) : []
      }));
    }

    res.json(tasks);
  });

  app.post("/api/tasks/:id/comments", authenticate, async (req: any, res) => {
    const { content, attachments } = req.body;
    const result = await db.prepare("INSERT INTO cps_task_comments (taskId, userId, content, attachments) VALUES (?, ?, ?, ?)").run(
      req.params.id, req.user.id, content, attachments ? JSON.stringify(attachments) : '[]'
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.post("/api/projects/:id/tasks", authenticate, async (req: any, res) => {
    const { title, description, assignedTo, startDate, endDate, priority } = req.body;
    const result = await db.prepare("INSERT INTO cps_tasks (projectId, title, description, assignedTo, startDate, endDate, priority) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      req.params.id, title, description, assignedTo, startDate, endDate, priority
    );

    if (assignedTo) {
      await db.prepare("INSERT INTO notifications (userId, type, title, content, link) VALUES (?, 'update', 'New Task Assigned', ?, 'groups')").run(
        assignedTo,
        `You have been assigned a new task: ${title}`
      );
    }

    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/tasks/:id", authenticate, async (req: any, res) => {
    const { status } = req.body;
    await db.prepare("UPDATE cps_tasks SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/tasks/:id", authenticate, async (req: any, res) => {
    try {
      await db.prepare("DELETE FROM cps_task_comments WHERE taskId = ?").run(req.params.id);
      await db.prepare("DELETE FROM cps_tasks WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      console.error("Failed to delete task:", err);
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  app.post("/api/groups/:id/join", authenticate, checkPremium, async (req: any, res) => {
    try {
      const existing = await db.prepare("SELECT status FROM group_members WHERE groupId = ? AND userId = ?").get(req.params.id, req.user.id) as any;
      if (existing) {
        await db.prepare("DELETE FROM group_members WHERE groupId = ? AND userId = ?").run(req.params.id, req.user.id);
        return res.json({ success: true, left: true });
      }
      await db.prepare("INSERT INTO group_members (groupId, userId, status, role) VALUES (?, ?, 'pending', 'Member') ON CONFLICT (groupId, userId) DO NOTHING").run(req.params.id, req.user.id);
      res.json({ success: true, pending: true });
    } catch (e) {
      console.error("Group join error:", e);
      res.status(500).json({ error: "Action failed" });
    }
  });

  // Whiteboard Routes
  app.get("/api/groups/:id/whiteboard", authenticate, async (req: any, res) => {
    const whiteboard = await db.prepare("SELECT * FROM group_whiteboards WHERE groupId = ?").get(req.params.id);
    res.json(whiteboard || { groupId: req.params.id, data: '[]' });
  });

  app.post("/api/groups/:id/whiteboard", authenticate, checkPremium, async (req: any, res) => {
    const { data } = req.body;
    await db.prepare(`
      INSERT INTO group_whiteboards (groupId, data, updatedAt) 
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(groupId) DO UPDATE SET data = EXCLUDED.data, updatedAt = CURRENT_TIMESTAMP
    `).run(req.params.id, data);
    res.json({ success: true });
  });

  app.patch("/api/groups/:id/requests/:userId", authenticate, checkPremium, async (req: any, res) => {
    const { status } = req.body;
    const requester = await db.prepare("SELECT isAdmin FROM group_members WHERE groupId = ? AND userId = ?").get(req.params.id, req.user.id) as any;
    if (!requester || !requester.isAdmin) return res.status(403).json({ error: "Only admins can manage requests" });

    if (status === 'member') {
      await db.prepare("UPDATE group_members SET status = 'member' WHERE groupId = ? AND userId = ?").run(req.params.id, req.params.userId);
    } else {
      await db.prepare("DELETE FROM group_members WHERE groupId = ? AND userId = ?").run(req.params.id, req.params.userId);
    }
    res.json({ success: true });
  });

  // Incubation Portal
  app.get("/api/courses", authenticate, async (req: any, res) => {
    const courses = await db.prepare(`
      SELECT courses.*, users.name as mentorName,
      (SELECT COUNT(*) FROM modules WHERE courseId = courses.id) as moduleCount,
      (SELECT COUNT(*) FROM module_progress 
       JOIN modules ON module_progress.moduleId = modules.id 
       WHERE modules.courseId = courses.id AND module_progress.userId = ? AND module_progress.status = 'completed') as completedModuleCount,
      (SELECT COUNT(*) FROM enrollments WHERE courseId = courses.id AND founderId = ?) > 0 as isEnrolled
      FROM courses 
      JOIN users ON courses.mentorId = users.id
      ORDER BY courses.id ASC
    `).all(req.user.id, req.user.id);
    res.json(courses);
  });

  app.post("/api/courses", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const { title, description, content } = req.body;
    const result = await db.prepare("INSERT INTO courses (mentorId, title, description, content) VALUES (?, ?, ?, ?)").run(
      req.user.id, title, description, content
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/courses/:id", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const { title, description, content } = req.body;
    await db.prepare("UPDATE courses SET title = ?, description = ?, content = ? WHERE id = ?").run(title, description, content, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/courses/:id", authenticate, authorize(["SOI Staff"]), async (req: any, res) => {
    await db.prepare("DELETE FROM enrollments WHERE courseId = ?").run(req.params.id);
    await db.prepare("DELETE FROM modules WHERE courseId = ?").run(req.params.id);
    await db.prepare("DELETE FROM courses WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/courses/:id/modules", authenticate, async (req: any, res) => {
    const rawModules: any[] = await db.prepare(`
      SELECT modules.*, 
      mp.status as status, mp.submissionText, mp.submissionFile, mp.feedback, mp.grade
      FROM modules 
      LEFT JOIN module_progress mp ON modules.id = mp.moduleId AND mp.userId = ?
      WHERE modules.courseId = ?
      ORDER BY modules.orderIndex ASC
    `).all(req.user.id, req.params.id);

    const submissions: any[] = await db.prepare(`
      SELECT s.*, u.name as founderName 
      FROM submissions s 
      JOIN users u ON s.founderId = u.id
      WHERE s.courseId = ? AND (
        s.founderId = ? 
        OR s.founderId IN (
            SELECT userId FROM incubation_team_members WHERE teamId IN (
              SELECT teamId FROM incubation_team_members WHERE userId = ?
            )
          )
        OR s.founderId IN (
            SELECT userId FROM group_members WHERE groupId IN (
              SELECT groupId FROM group_members WHERE userId = ?
            )
          )
      )
      ORDER BY s.id DESC
    `).all(req.params.id, req.user.id, req.user.id, req.user.id);

    // Also fetch the team state to know if they can submit on behalf of the team
    const team = await db.prepare(`
      SELECT it.id, it.name 
      FROM incubation_teams it
      JOIN incubation_team_members itm ON it.id = itm.teamId
      WHERE itm.userId = ?
    `).get(req.user.id);

    const modules = rawModules.map(mod => {
      const modSubmissions = submissions.filter(s => s.moduleId === mod.id);
      // For backward compatibility with existing frontend code, we can attach the latest submission's id and comments
      // But we also attach the full array of submissions
      const latestSub = modSubmissions[0];
      return {
        ...mod,
        submissionId: latestSub?.id,
        comments: latestSub?.comments,
        allSubmissions: modSubmissions
      };
    });

    // Filter content for Startup Founders based on progress
    const isPremium = isUserPremium(req.user);
    if (req.user.role === 'Startup Founder' && !isPremium) {
      for (let i = 0; i < modules.length; i++) {
        const isLocked = i > 0 && modules[i-1].status !== 'completed';
        if (isLocked) {
          modules[i].content = null; // Hide content
          modules[i].isLocked = true;
        } else {
          modules[i].isLocked = false;
        }
        if (modules[i].mcqData) {
          try {
            modules[i].mcqData = JSON.parse(modules[i].mcqData);
            // Hide correct answers from founders
            modules[i].mcqData = modules[i].mcqData.map((q: any) => ({
              question: q.question,
              options: q.options
            }));
          } catch (e) {
            modules[i].mcqData = [];
          }
        }
        if (modules[i].comments && typeof modules[i].comments === 'string') {
          try {
            modules[i].comments = JSON.parse(modules[i].comments);
          } catch (e) {
            modules[i].comments = [];
          }
        } else if (!modules[i].comments) {
          modules[i].comments = [];
        }
      }
    } else {
      for (let i = 0; i < modules.length; i++) {
        if (modules[i].mcqData) {
          try {
            modules[i].mcqData = JSON.parse(modules[i].mcqData);
          } catch (e) {
            modules[i].mcqData = [];
          }
        }
        if (modules[i].comments && typeof modules[i].comments === 'string') {
          try {
            modules[i].comments = JSON.parse(modules[i].comments);
          } catch (e) {
            modules[i].comments = [];
          }
        } else if (!modules[i].comments) {
          modules[i].comments = [];
        }
      }
    }

    res.json(modules);
  });

  app.get("/api/incubation/team", authenticate, async (req: any, res) => {
    // get user's incubation team
    const team: any = await db.prepare(`
      SELECT it.* 
      FROM incubation_teams it
      JOIN incubation_team_members itm ON it.id = itm.teamId
      WHERE itm.userId = ?
    `).get(req.user.id);
    
    if (team) {
      const members: any[] = await db.prepare(`
        SELECT u.id, u.name, u.email 
        FROM users u 
        JOIN incubation_team_members itm ON u.id = itm.userId 
        WHERE itm.teamId = ?
      `).all(team.id);
      team.members = members;
    }
    
    res.json({ team: team || null });
  });

  app.post("/api/incubation/team", authenticate, async (req: any, res) => {
    const { name } = req.body;
    
    const existing = await db.prepare("SELECT * FROM incubation_team_members WHERE userId = ?").get(req.user.id);
    if (existing) {
      return res.status(400).json({ error: "You are already in a team." });
    }

    const newTeam = await db.prepare("INSERT INTO incubation_teams (name, creatorId) VALUES (?, ?)").run(name, req.user.id);
    const teamId = newTeam.lastInsertRowid;
    
    await db.prepare("INSERT INTO incubation_team_members (teamId, userId) VALUES (?, ?)").run(teamId, req.user.id);
    
    res.json({ success: true, teamId });
  });

  app.post("/api/incubation/team/invite", authenticate, async (req: any, res) => {
    const { email } = req.body;
    
    const team: any = await db.prepare(`
      SELECT it.* 
      FROM incubation_teams it
      JOIN incubation_team_members itm ON it.id = itm.teamId
      WHERE itm.userId = ?
    `).get(req.user.id);
    
    if (!team) return res.status(404).json({ error: "You don't have a team." });
    
    const targetUser: any = await db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!targetUser) return res.status(404).json({ error: "User not found." });
    
    const targetExisting = await db.prepare("SELECT * FROM incubation_team_members WHERE userId = ?").get(targetUser.id);
    if (targetExisting) return res.status(400).json({ error: "User is already in an incubation team." });
    
    await db.prepare("INSERT INTO incubation_team_members (teamId, userId) VALUES (?, ?)").run(team.id, targetUser.id);
    
    res.json({ success: true });
  });

  app.delete("/api/incubation/team/member/:userId", authenticate, async (req: any, res) => {
    const team: any = await db.prepare(`
      SELECT it.* 
      FROM incubation_teams it
      JOIN incubation_team_members itm ON it.id = itm.teamId
      WHERE itm.userId = ? AND it.creatorId = ?
    `).get(req.user.id, req.user.id);
    
    if (!team) return res.status(403).json({ error: "Forbidden or not team creator." });
    if (Number(req.params.userId) === req.user.id) return res.status(400).json({ error: "Cannot remove yourself this way." });
    
    await db.prepare("DELETE FROM incubation_team_members WHERE teamId = ? AND userId = ?").run(team.id, req.params.userId);
    res.json({ success: true });
  });

  app.delete("/api/incubation/team", authenticate, async (req: any, res) => {
    const team: any = await db.prepare(`
      SELECT * FROM incubation_teams WHERE creatorId = ?
    `).get(req.user.id);
    if (!team) return res.status(403).json({ error: "Forbidden." });
    
    await db.prepare("DELETE FROM incubation_team_members WHERE teamId = ?").run(team.id);
    await db.prepare("DELETE FROM incubation_teams WHERE id = ?").run(team.id);
    res.json({ success: true });
  });

  app.post("/api/courses/:id/modules", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const { title, description, content, submissionRequirement, type, orderIndex, videoUrl, youtubeUrl, mcqData } = req.body;
    const result = await db.prepare("INSERT INTO modules (courseId, title, description, content, submissionRequirement, type, orderIndex, videoUrl, youtubeUrl, mcqData) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
      req.params.id, title, description, content, submissionRequirement, type || 'assessment', orderIndex, videoUrl, youtubeUrl, mcqData ? JSON.stringify(mcqData) : null
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/modules/:id", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const { title, description, content, submissionRequirement, type, orderIndex, videoUrl, youtubeUrl, mcqData } = req.body;
    await db.prepare("UPDATE modules SET title = ?, description = ?, content = ?, submissionRequirement = ?, type = ?, orderIndex = ?, videoUrl = ?, youtubeUrl = ?, mcqData = ? WHERE id = ?").run(
      title, description, content, submissionRequirement, type, orderIndex, videoUrl, youtubeUrl, mcqData ? JSON.stringify(mcqData) : null, req.params.id
    );
    res.json({ success: true });
  });

  app.delete("/api/modules/:id", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    await db.prepare("DELETE FROM submissions WHERE moduleId = ?").run(req.params.id);
    await db.prepare("DELETE FROM module_progress WHERE moduleId = ?").run(req.params.id);
    await db.prepare("DELETE FROM modules WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  const checkAndAwardBronzeBadge = async (userId: number) => {
    try {
      const user: any = await db.prepare("SELECT badge FROM users WHERE id = ?").get(userId);
      if (user && user.badge) {
        // User already has a badge (bronze or higher), don't downgrade or overwrite
        return;
      }

      // Check if all modules are completed
      const totalModules: any = await db.prepare("SELECT COUNT(*) as count FROM modules").get();
      const completedModules: any = await db.prepare("SELECT COUNT(*) as count FROM module_progress WHERE userId = ? AND status = 'completed'").get(userId);

      if (totalModules.count > 0 && completedModules.count >= totalModules.count) {
        await db.prepare("UPDATE users SET badge = 'bronze' WHERE id = ?").run(userId);
      }
    } catch (e) {
      console.error("Error checking bronze badge:", e);
    }
  };

  app.post("/api/modules/:id/complete", authenticate, async (req: any, res) => {
    const isPremium = isUserPremium(req.user);
    if (req.user.role !== 'Startup Founder' && !isPremium) {
      return res.status(403).json({ error: "Forbidden" });
    }
    // This endpoint might be redundant if everything requires a submission, 
    // but we'll keep it for non-deliverable modules if any.
    // However, the requirement says "every startup founder has to upload a deliverable per each module".
    // So we should probably disable this or make it fail if no submission exists.
    // For now, let's leave it but the frontend won't use it if we enforce submissions.
    const teamMembers: any[] = await db.prepare(`
      SELECT userId FROM incubation_team_members WHERE teamId IN (
        SELECT teamId FROM incubation_team_members WHERE userId = ?
      )
    `).all(req.user.id);
    const userIdsToUpdate = teamMembers.length > 0 ? teamMembers.map(m => m.userId) : [req.user.id];

    for (const uid of userIdsToUpdate) {
      await db.prepare("INSERT INTO module_progress (userId, moduleId, status) VALUES (?, ?, ?) ON CONFLICT(userId, moduleId) DO UPDATE SET status = excluded.status").run(
        uid, req.params.id, 'completed'
      );
      await checkAndAwardBronzeBadge(uid);
    }
    res.json({ success: true });
  });

  app.post("/api/modules/:id/submit", authenticate, checkPremium, upload.single('file'), saveFileToDb, async (req: any, res) => {
    const isPremium = isUserPremium(req.user);
    if (req.user.role !== 'Startup Founder' && !isPremium) {
      return res.status(403).json({ error: "Forbidden" });
    }
    const { submissionText, mcqAnswers } = req.body;
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;
    
    if (!fileUrl && !submissionText && !mcqAnswers) {
      return res.status(400).json({ error: "Either a file, text submission, or MCQ answers are required." });
    }

    const module: any = await db.prepare("SELECT * FROM modules WHERE id = ?").get(req.params.id);
    if (!module) return res.status(404).json({ error: "Module not found" });
    
    let status = 'pending_review';
    let grade: number | null = null;
    let finalSubmissionText = submissionText || null;

    if (mcqAnswers && module.mcqData) {
      try {
        const parsedAnswers = JSON.parse(mcqAnswers);
        const parsedMcqData = JSON.parse(module.mcqData);
        let correctCount = 0;
        
        parsedMcqData.forEach((q: any, index: number) => {
          if (parsedAnswers[index] === q.correctIndex) {
            correctCount++;
          }
        });
        
        grade = Math.round((correctCount / parsedMcqData.length) * 100);
        status = 'completed'; // Auto-complete MCQ assessments
        finalSubmissionText = `MCQ Score: ${grade}/100 (${correctCount}/${parsedMcqData.length} correct)`;
      } catch (e) {
        console.error("Error grading MCQ:", e);
      }
    }
    
    const teamMembers: any[] = await db.prepare(`
      SELECT userId FROM incubation_team_members WHERE teamId IN (
        SELECT teamId FROM incubation_team_members WHERE userId = ?
      )
    `).all(req.user.id);
    
    const userIdsToUpdate = teamMembers.length > 0 ? teamMembers.map(m => m.userId) : [req.user.id];

    for (const uid of userIdsToUpdate) {
      await db.prepare(`
        INSERT INTO module_progress (userId, moduleId, status, submissionText, submissionFile, feedback, grade) 
        VALUES (?, ?, ?, ?, ?, NULL, ?)
        ON CONFLICT (userId, moduleId) DO UPDATE SET 
        status = excluded.status, 
        submissionText = excluded.submissionText, 
        submissionFile = excluded.submissionFile,
        feedback = NULL,
        grade = excluded.grade
      `).run(
        uid, req.params.id, status, finalSubmissionText, fileUrl, grade
      );
    }

    await db.prepare("INSERT INTO submissions (courseId, moduleId, founderId, content, submissionFile, status, grade) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      module.courseId, req.params.id, req.user.id, finalSubmissionText, fileUrl, status === 'completed' ? 'validated' : 'pending', grade
    );

    if (status === 'completed') {
      await checkAndAwardBronzeBadge(req.user.id);
    }

    res.json({ success: true, fileUrl, submissionText: finalSubmissionText, grade, status });
  });

  app.post("/api/modules/upload-asset", authenticate, authorize(["Mentor", "SOI Staff"]), upload.single('file'), saveFileToDb, (req: any, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "File upload required." });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ success: true, fileUrl, mimeType: req.file.mimetype });
  });

  app.post("/api/courses/:id/enroll", authenticate, checkPremium, async (req: any, res) => {
    try {
      // Use ON CONFLICT to handle duplicate enrollments gracefully
      await db.prepare("INSERT INTO enrollments (courseId, founderId) VALUES (?, ?) ON CONFLICT (courseId, founderId) DO NOTHING").run(req.params.id, req.user.id);
      res.json({ success: true });
    } catch (e) {
      console.error("Enrollment error:", e);
      res.status(400).json({ error: "Already enrolled or enrollment failed" });
    }
  });

  app.post("/api/submissions", authenticate, authorize(["Startup Founder"]), async (req: any, res) => {
    // Legacy endpoint, might not be used anymore with module-specific submissions
    const { courseId, content } = req.body;
    const result = await db.prepare("INSERT INTO submissions (courseId, founderId, content) VALUES (?, ?, ?)").run(
      courseId, req.user.id, content
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/submissions/mentor", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const subs = await db.prepare(`
      SELECT s1.*, users.name as founderName, courses.title as courseTitle, modules.title as moduleTitle
      FROM submissions s1
      JOIN users ON s1.founderId = users.id 
      JOIN courses ON s1.courseId = courses.id
      LEFT JOIN modules ON s1.moduleId = modules.id
      WHERE s1.id = (
          SELECT MAX(id) FROM submissions s2 
          WHERE s2.founderId = s1.founderId 
          AND (s2.moduleId = s1.moduleId OR (s2.moduleId IS NULL AND s1.moduleId IS NULL))
          AND s2.courseId = s1.courseId
      )
      AND (courses.mentorId = ? OR ? IN (SELECT role FROM users WHERE id = ?))
      ORDER BY s1.id DESC
    `).all(req.user.id, 'SOI Staff', req.user.id);
    
    const parsedSubs = await Promise.all(subs.map(async (sub: any) => {
      if (sub.comments && typeof sub.comments === 'string') {
        try {
          sub.comments = JSON.parse(sub.comments);
        } catch (e) {
          sub.comments = [];
        }
      } else if (!sub.comments) {
        sub.comments = [];
      }
      
      const groupMembers = await db.prepare(`
        SELECT u.name FROM users u
        JOIN group_members gm ON gm.userId = u.id
        WHERE gm.groupId IN (
          SELECT groupId FROM group_members WHERE userId = ?
        )
      `).all(sub.founderId);
      sub.groupMembers = groupMembers.map((gm: any) => gm.name);

      return sub;
    }));
    
    res.json(parsedSubs);
  });

  app.patch("/api/submissions/:id", authenticate, async (req: any, res) => {
    const { status, feedback, feedbackFile, grade, comments } = req.body;
    
    // Fetch the submission first to check permissions
    const sub: any = await db.prepare("SELECT * FROM submissions WHERE id = ?").get(req.params.id);
    if (!sub) return res.status(404).json({ error: "Submission not found" });

    const isMentorOrStaff = req.user.role === 'Mentor' || req.user.role === 'SOI Staff';
    const isOwner = sub.founderId === req.user.id;

    if (!isMentorOrStaff && !isOwner) {
      return res.status(403).json({ error: "Forbidden" });
    }

    if (isMentorOrStaff) {
      // Mentors and Staff can update everything
      await db.prepare("UPDATE submissions SET status = COALESCE(?, status), feedback = COALESCE(?, feedback), feedbackFile = COALESCE(?, feedbackFile), grade = COALESCE(?, grade), comments = COALESCE(?, comments) WHERE id = ?").run(
        status, feedback, feedbackFile, grade, comments ? JSON.stringify(comments) : null, req.params.id
      );

      // Attempt to send email notification to founder
      try {
        const founder: any = await db.prepare("SELECT email, name FROM users WHERE id = ?").get(sub.founderId);
        if (founder && founder.email && status && status !== sub.status) {
          const subject = status === 'validated' 
            ? '✅ Your Deliverable has been Validated!' 
            : status === 'rejected' 
              ? '❌ Your Deliverable requires Revision' 
              : '📝 Your Deliverable status was updated';
          
          let html = `<p>Hi ${founder.name},</p><p>A mentor has reviewed your deliverable and its status is now: <strong>${status}</strong>.</p>`;
          if (feedback) {
            html += `<p><strong>Feedback:</strong><br/>${feedback.replace(/\\n/g, '<br/>')}</p>`;
          }
          html += `<p>Visit your dashboard for more details.</p>`;
          
          await sendEmail(founder.email, subject, html);
        }
      } catch (e) {
        console.error("Error sending submission email:", e);
      }

      if (sub.moduleId && status === 'validated') {
        const teamMembers: any[] = await db.prepare(`
          SELECT userId FROM incubation_team_members WHERE teamId IN (
            SELECT teamId FROM incubation_team_members WHERE userId = ?
          )
        `).all(sub.founderId);
        const userIdsToUpdate = teamMembers.length > 0 ? teamMembers.map(m => m.userId) : [sub.founderId];

        for (const uid of userIdsToUpdate) {
          await db.prepare("UPDATE module_progress SET status = 'completed', feedback = ?, grade = ? WHERE userId = ? AND moduleId = ?").run(
            feedback, grade, uid, sub.moduleId
          );
          await checkAndAwardBronzeBadge(uid);
        }
      } else if (sub.moduleId && status === 'rejected') {
        const teamMembers: any[] = await db.prepare(`
          SELECT userId FROM incubation_team_members WHERE teamId IN (
            SELECT teamId FROM incubation_team_members WHERE userId = ?
          )
        `).all(sub.founderId);
        const userIdsToUpdate = teamMembers.length > 0 ? teamMembers.map(m => m.userId) : [sub.founderId];

        for (const uid of userIdsToUpdate) {
          await db.prepare("UPDATE module_progress SET status = 'rejected', feedback = ?, grade = ? WHERE userId = ? AND moduleId = ?").run(
            feedback, grade, uid, sub.moduleId
          );
        }
      }
    } else if (isOwner) {
      // Founders can only update comments (replies)
      if (comments) {
        await db.prepare("UPDATE submissions SET comments = ? WHERE id = ?").run(
          JSON.stringify(comments), req.params.id
        );
      }
    }
    
    res.json({ success: true });
  });

  // Events & Workshops Routes
  app.get("/api/events", authenticate, async (req: any, res) => {
    const events = await db.prepare(`
      SELECT events.*, users.name as creatorName,
      (SELECT COUNT(*) FROM event_registrations WHERE eventId = events.id AND status = 'accepted') as participantCount,
      (SELECT status FROM event_registrations WHERE eventId = events.id AND userId = ?) as userRegistrationStatus
      FROM events
      JOIN users ON events.creatorId = users.id
      WHERE events.status = 'active'
      ORDER BY events.date ASC, events.startTime ASC
    `).all(req.user.id);
    res.json(events);
  });

  app.post("/api/events", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const { title, description, type, date, startTime, endTime, location, maxParticipants, country } = req.body;
    const result = await db.prepare(`
      INSERT INTO events (creatorId, title, description, type, date, startTime, endTime, location, maxParticipants, country)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, title, description, type, date, startTime, endTime, location, maxParticipants, country);
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/events/:id", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const { title, description, type, date, startTime, endTime, location, maxParticipants, status, country } = req.body;
    const event = await db.prepare("SELECT creatorId FROM events WHERE id = ?").get(req.params.id) as any;
    if (!event || (event.creatorId !== req.user.id && req.user.role !== 'SOI Staff')) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    await db.prepare(`
      UPDATE events 
      SET title = ?, description = ?, type = ?, date = ?, startTime = ?, endTime = ?, location = ?, maxParticipants = ?, status = ?, country = ?
      WHERE id = ?
    `).run(title, description, type, date, startTime, endTime, location, maxParticipants, status || 'active', country, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/events/:id", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const event = await db.prepare("SELECT creatorId FROM events WHERE id = ?").get(req.params.id) as any;
    if (!event || (event.creatorId !== req.user.id && req.user.role !== 'SOI Staff')) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    await db.prepare("DELETE FROM event_registrations WHERE eventId = ?").run(req.params.id);
    await db.prepare("DELETE FROM events WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/events/:id/signup", authenticate, checkPremium, async (req: any, res) => {
    try {
      const event = await db.prepare("SELECT maxParticipants, (SELECT COUNT(*) FROM event_registrations WHERE eventId = events.id AND status = 'accepted') as count FROM events WHERE id = ?").get(req.params.id) as any;
      if (!event) return res.status(404).json({ error: "Event not found" });
      if (event.maxParticipants && event.count >= event.maxParticipants) {
        return res.status(400).json({ error: "Event is full" });
      }
      await db.prepare("INSERT INTO event_registrations (eventId, userId) VALUES (?, ?) ON CONFLICT (eventId, userId) DO NOTHING").run(req.params.id, req.user.id);
      res.json({ success: true });
    } catch (e) {
      console.error("Event signup error:", e);
      res.status(400).json({ error: "Already registered or signup failed" });
    }
  });

  app.get("/api/events/:id/registrations", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const event = await db.prepare("SELECT creatorId FROM events WHERE id = ?").get(req.params.id) as any;
    if (!event || (event.creatorId !== req.user.id && req.user.role !== 'SOI Staff')) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const registrations = await db.prepare(`
      SELECT event_registrations.*, users.name as userName, users.email as userEmail, users.role as userRole
      FROM event_registrations
      JOIN users ON event_registrations.userId = users.id
      WHERE event_registrations.eventId = ?
    `).all(req.params.id);
    res.json(registrations);
  });

  app.patch("/api/events/registrations/:id", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    const { status } = req.body;
    const registration = await db.prepare(`
      SELECT er.*, e.creatorId 
      FROM event_registrations er
      JOIN events e ON er.eventId = e.id
      WHERE er.id = ?
    `).get(req.params.id) as any;
    
    if (!registration || (registration.creatorId !== req.user.id && req.user.role !== 'SOI Staff')) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    await db.prepare("UPDATE event_registrations SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  // Opportunities
  app.get("/api/opportunities", authenticate, async (req, res) => {
    res.json(await db.prepare("SELECT * FROM opportunities ORDER BY deadline ASC").all());
  });

  app.post("/api/opportunities", authenticate, authorize(["SOI Staff"]), async (req: any, res) => {
    const { title, description, content, deadline, thumbnail, formUrl, websiteUrl, country } = req.body;
    const result = await db.prepare("INSERT INTO opportunities (title, description, content, deadline, thumbnail, formUrl, websiteUrl, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
      title, description, content, deadline, thumbnail, formUrl, websiteUrl, country
    );
    
    // Notify all users about the new opportunity
    await db.prepare(`
      INSERT INTO notifications (userId, type, title, content, link)
      SELECT id, 'update', 'New Opportunity', ?, 'opportunities'
      FROM users
      WHERE id != ?
    `).run(`A new opportunity "${title}" has been added`, req.user.id);

    try {
      // Async email blast (fire and forget so we don't block the request)
      (async () => {
        const usersToNotify = await db.prepare("SELECT email, name FROM users WHERE isActive = 1 AND status = 'approved'").all() as any[];
        const html = `<p>Hi there,</p><p>A new opportunity "<strong>${title}</strong>" has been posted on the portal.</p><p><a href="${process.env.APP_URL || 'https://startupolympus.com'}/dashboard">Check it out here</a></p>`;
        for(let u of usersToNotify) {
          if (u.email) {
            await sendEmail(u.email, '🚀 New Opportunity on Startup Olympus', html);
          }
        }
      })();
    } catch (e) {
      console.error("Bulk email error:", e);
    }

    res.json({ id: result.lastInsertRowid });
  });

  app.delete("/api/opportunities/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    await db.prepare("DELETE FROM opportunities WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Legal Library
  app.get("/api/legal", authenticate, async (req, res) => {
    const { country } = req.query;
    let query = "SELECT * FROM legal_library";
    let params = [];
    if (country) {
      query += " WHERE country = ?";
      params.push(country);
    }
    res.json(await db.prepare(query).all(...params));
  });

  app.post("/api/legal", authenticate, authorize(["SOI Staff"]), async (req: any, res) => {
    const { country, title, description, type, thumbnail, documentUrl } = req.body;
    const result = await db.prepare("INSERT INTO legal_library (country, title, description, type, thumbnail, documentUrl) VALUES (?, ?, ?, ?, ?, ?)").run(country, title, description, type, thumbnail || null, documentUrl || null);
    
    // Notify all users about the new legal resource
    await db.prepare(`
      INSERT INTO notifications (userId, type, title, content, link)
      SELECT id, 'update', 'New Legal Resource', ?, 'legal'
      FROM users
      WHERE id != ?
    `).run(`A new legal resource "${title}" has been added`, req.user.id);

    res.json({ id: result.lastInsertRowid });
  });

  app.delete("/api/legal/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    await db.prepare("DELETE FROM legal_library WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/users/by-role/:role", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    res.json(await db.prepare("SELECT id, name, email, avatar, isVerified, badge FROM users WHERE role = ?").all(req.params.role));
  });

  app.patch("/api/users/:id/verify", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { isVerified } = req.body;
    await db.prepare("UPDATE users SET isVerified = ? WHERE id = ?").run(isVerified ? 1 : 0, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/users/search", authenticate, async (req, res) => {
    const { q } = req.query;
    if (!q) return res.json([]);
    const users = await db.prepare("SELECT id, name, email, role, avatar, badge FROM users WHERE (name LIKE ? OR email LIKE ?) AND status = 'approved' LIMIT 10").all(`%${q}%`, `%${q}%`);
    res.json(users);
  });

  // Wallet Routes
  app.get("/api/wallet", authenticate, async (req: any, res) => {
    try {
      const wallet = await db.prepare("SELECT * FROM wallets WHERE userId = ?").get(req.user.id);
      if (!wallet) {
        // Create if missing (for legacy users)
        const refNum = 'SOI-' + Math.random().toString(36).substring(2, 10).toUpperCase();
        await db.prepare("INSERT INTO wallets (userId, balance, referenceNumber) VALUES (?, ?, ?)").run(req.user.id, 0, refNum);
        return res.json(await db.prepare("SELECT * FROM wallets WHERE userId = ?").get(req.user.id));
      }
      res.json(wallet);
    } catch (err: any) {
      console.error("Error fetching wallet:", err);
      res.status(500).json({ error: "Failed to fetch wallet", details: err.message });
    }
  });

  app.get("/api/wallet/transactions", authenticate, async (req: any, res) => {
    const wallet = await db.prepare("SELECT id FROM wallets WHERE userId = ?").get(req.user.id) as any;
    if (!wallet) return res.json([]);
    const transactions = await db.prepare(`
      SELECT wt.*, 
      f.name as fromUserName, t.name as toUserName
      FROM wallet_transactions wt
      LEFT JOIN wallets fw ON wt.fromWalletId = fw.id
      LEFT JOIN users f ON fw.userId = f.id
      LEFT JOIN wallets tw ON wt.toWalletId = tw.id
      LEFT JOIN users t ON tw.userId = t.id
      WHERE wt.fromWalletId = ? OR wt.toWalletId = ?
      ORDER BY wt.createdAt DESC
    `).all(wallet.id, wallet.id);
    res.json(transactions);
  });

  app.post("/api/wallet/topup", authenticate, async (req: any, res) => {
    const { amount } = req.body;
    const wallet = await db.prepare("SELECT id, balance FROM wallets WHERE userId = ?").get(req.user.id) as any;
    const newBalance = wallet.balance + amount;
    await db.prepare("UPDATE wallets SET balance = ? WHERE id = ?").run(newBalance, wallet.id);
    await db.prepare("INSERT INTO wallet_transactions (toWalletId, amount, type, description) VALUES (?, ?, 'topup', 'Wallet Top-up')").run(wallet.id, amount);
    res.json({ success: true, balance: newBalance });
  });

  app.post("/api/wallet/transfer", authenticate, async (req: any, res) => {
    const { toUserId, amount, description } = req.body;
    const fromWallet = await db.prepare("SELECT id, balance FROM wallets WHERE userId = ?").get(req.user.id) as any;
    const toWallet = await db.prepare("SELECT id, balance FROM wallets WHERE userId = ?").get(toUserId) as any;

    if (!toWallet) return res.status(404).json({ error: "Recipient wallet not found" });
    if (fromWallet.balance < amount) return res.status(400).json({ error: "Insufficient balance" });

    await db.prepare("UPDATE wallets SET balance = balance - ? WHERE id = ?").run(amount, fromWallet.id);
    await db.prepare("UPDATE wallets SET balance = balance + ? WHERE id = ?").run(amount, toWallet.id);
    await db.prepare("INSERT INTO wallet_transactions (fromWalletId, toWalletId, amount, type, description) VALUES (?, ?, ?, 'transfer', ?)").run(
      fromWallet.id, toWallet.id, amount, description || 'Transfer'
    );
    res.json({ success: true });
  });

  app.post("/api/wallet/purchase", authenticate, async (req: any, res) => {
    const { providerId, amount, serviceName } = req.body;
    const fromWallet = await db.prepare("SELECT id, balance FROM wallets WHERE userId = ?").get(req.user.id) as any;
    const toWallet = await db.prepare("SELECT id, balance FROM wallets WHERE userId = ?").get(providerId) as any;

    if (!toWallet) return res.status(404).json({ error: "Provider wallet not found" });
    if (fromWallet.balance < amount) return res.status(400).json({ error: "Insufficient balance" });

    await db.prepare("UPDATE wallets SET balance = balance - ? WHERE id = ?").run(amount, fromWallet.id);
    await db.prepare("UPDATE wallets SET balance = balance + ? WHERE id = ?").run(amount, toWallet.id);
    await db.prepare("INSERT INTO wallet_transactions (fromWalletId, toWalletId, amount, type, description) VALUES (?, ?, ?, 'purchase', ?)").run(
      fromWallet.id, toWallet.id, amount, `Purchase: ${serviceName}`
    );
    res.json({ success: true, newBalance: fromWallet.balance - amount });
  });

  app.post("/api/toolbox/purchase", authenticate, async (req: any, res) => {
    const { amount, item, coupon } = req.body;
    
    let finalAmount = amount;
    if (coupon) {
      const setting = await db.prepare("SELECT value FROM settings WHERE key = 'douzan_coupon'").get() as any;
      if (setting && setting.value && setting.value === coupon) {
        finalAmount = 0;
      } else {
        return res.status(400).json({ error: "Invalid coupon code" });
      }
    }

    if (finalAmount > 0) {
      const wallet = await db.prepare("SELECT id, balance FROM wallets WHERE userId = ?").get(req.user.id) as any;

      if (!wallet) return res.status(404).json({ error: "Wallet not found" });
      if (wallet.balance < finalAmount) return res.status(400).json({ error: "Insufficient balance" });

      const newBalance = wallet.balance - finalAmount;
      await db.prepare("UPDATE wallets SET balance = ? WHERE id = ?").run(newBalance, wallet.id);
      await db.prepare("INSERT INTO wallet_transactions (fromWalletId, amount, type, description) VALUES (?, ?, 'purchase', ?)").run(
        wallet.id, finalAmount, `Douzan Tool: ${item}`
      );
      res.json({ success: true, newBalance });
    } else {
      res.json({ success: true, newBalance: undefined });
    }
  });

  // Mentors List
  app.get("/api/mentors", authenticate, async (req, res) => {
    const mentors = await db.prepare(`
      SELECT mentors.*, users.badge as badge,
      (SELECT AVG(rating) FROM mentor_ratings WHERE mentorId = mentors.id) as rating,
      (SELECT COUNT(*) FROM mentor_ratings WHERE mentorId = mentors.id) as reviewCount
      FROM mentors
      JOIN users ON mentors.userId = users.id
    `).all();
    res.json(mentors);
  });

  app.post("/api/mentors", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { userId, name, bio, bookingLink, avatar, country } = req.body;
    const result = await db.prepare("INSERT INTO mentors (userId, name, bio, bookingLink, avatar, country) VALUES (?, ?, ?, ?, ?, ?)").run(userId, name, bio, bookingLink, avatar, country);
    res.json({ id: result.lastInsertRowid });
  });

  app.delete("/api/mentors/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    await db.prepare("DELETE FROM mentor_ratings WHERE mentorId = ?").run(req.params.id);
    await db.prepare("DELETE FROM mentor_bookings WHERE mentorId = ?").run(req.params.id);
    await db.prepare("DELETE FROM mentors WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/mentors/:id/rate", authenticate, authorize(["Startup Founder"]), async (req: any, res) => {
    const { rating, comment } = req.body;
    try {
      await db.prepare("INSERT INTO mentor_ratings (mentorId, userId, rating, comment) VALUES (?, ?, ?, ?)").run(
        req.params.id, req.user.id, rating, comment
      );
      res.json({ success: true });
    } catch (e) {
      // If unique constraint fails (already rated), update the rating
      await db.prepare("UPDATE mentor_ratings SET rating = ?, comment = ?, createdAt = CURRENT_TIMESTAMP WHERE mentorId = ? AND userId = ?").run(
        rating, comment, req.params.id, req.user.id
      );
      res.json({ success: true, updated: true });
    }
  });

  app.post("/api/mentors/:id/book", authenticate, authorize(["Startup Founder"]), checkPremium, async (req: any, res) => {
    // Log the booking request
    try {
      await db.prepare("INSERT INTO mentor_bookings (mentorId, userId) VALUES (?, ?) ON CONFLICT (mentorId, userId) DO NOTHING").run(req.params.id, req.user.id);
      res.json({ success: true });
    } catch (e) {
      console.error("Mentor booking error:", e);
      res.status(500).json({ error: "Booking failed" });
    }
  });

  app.get("/api/mentors/bookings", authenticate, authorize(["Mentor", "SOI Staff"]), async (req: any, res) => {
    // Get bookings for the logged-in mentor
    // We need to find the mentorId associated with the userId
    const mentor = await db.prepare("SELECT id FROM mentors WHERE userId = ?").get(req.user.id) as any;
    
    if (!mentor && req.user.role !== 'SOI Staff') {
      return res.json([]);
    }

    let bookings;
    if (req.user.role === 'SOI Staff') {
      bookings = await db.prepare(`
        SELECT mb.*, u.name as founderName, u.email as founderEmail, m.name as mentorName
        FROM mentor_bookings mb
        JOIN users u ON mb.userId = u.id
        JOIN mentors m ON mb.mentorId = m.id
        ORDER BY mb.createdAt DESC
      `).all();
    } else {
      bookings = await db.prepare(`
        SELECT mb.*, u.name as founderName, u.email as founderEmail
        FROM mentor_bookings mb
        JOIN users u ON mb.userId = u.id
        WHERE mb.mentorId = ?
        ORDER BY mb.createdAt DESC
      `).all(mentor.id);
    }
    
    res.json(bookings);
  });

  // Acceleration Portal
  app.get("/api/investors", authenticate, async (req, res) => {
    res.json(await db.prepare("SELECT * FROM investors").all());
  });

  app.post("/api/investors", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { name, type, description, platformUrl, thumbnail, country } = req.body;
    const result = await db.prepare("INSERT INTO investors (name, type, description, platformUrl, thumbnail, country) VALUES (?, ?, ?, ?, ?, ?)").run(name, type, description, platformUrl, thumbnail || null, country || null);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/investors/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { name, type, description, platformUrl, thumbnail, country } = req.body;
    await db.prepare("UPDATE investors SET name = ?, type = ?, description = ?, platformUrl = ?, thumbnail = ?, country = ? WHERE id = ?").run(name, type, description, platformUrl, thumbnail || null, country || null, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/investors/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    await db.prepare("DELETE FROM investors WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/portfolio", authenticate, authorize(["Investor", "SOI Staff"]), async (req, res) => {
    res.json(await db.prepare("SELECT * FROM portfolio").all());
  });

  app.post("/api/portfolio", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { investorId, startupName, description } = req.body;
    const result = await db.prepare("INSERT INTO portfolio (investorId, startupName, description) VALUES (?, ?, ?)").run(investorId, startupName, description);
    res.json({ id: result.lastInsertRowid });
  });

  // Toolbox
  app.get("/api/services", authenticate, async (req, res) => {
    res.json(await db.prepare("SELECT * FROM services").all());
  });

  app.post("/api/services", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { name } = req.body;
    const result = await db.prepare("INSERT INTO services (name) VALUES (?)").run(name);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/services/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { name } = req.body;
    await db.prepare("UPDATE services SET name = ? WHERE id = ?").run(name, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/services/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    await db.prepare("DELETE FROM companies WHERE serviceId = ?").run(req.params.id);
    await db.prepare("DELETE FROM services WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/companies", authenticate, async (req, res) => {
    const { serviceId, country } = req.query;
    if (country) {
      res.json(await db.prepare("SELECT * FROM companies WHERE serviceId = ? AND country = ?").all(serviceId, country));
    } else {
      res.json(await db.prepare("SELECT * FROM companies WHERE serviceId = ?").all(serviceId));
    }
  });

  app.post("/api/companies", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { serviceId, providerId, name, description, price, thumbnail, country } = req.body;
    const result = await db.prepare("INSERT INTO companies (serviceId, providerId, name, description, price, thumbnail, country) VALUES (?, ?, ?, ?, ?, ?, ?)").run(serviceId, providerId, name, description, price || 0, thumbnail || null, country || null);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/companies/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { serviceId, providerId, name, description, price, thumbnail, country } = req.body;
    await db.prepare("UPDATE companies SET serviceId = ?, providerId = ?, name = ?, description = ?, price = ?, thumbnail = ?, country = ? WHERE id = ?").run(serviceId, providerId, name, description, price || 0, thumbnail || null, country || null, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/companies/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    await db.prepare("DELETE FROM companies WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Provider Services Endpoints
  app.get("/api/provider-services", authenticate, authorize(["Service Provider"]), async (req: any, res) => {
    res.json(await db.prepare("SELECT * FROM provider_services WHERE providerId = ?").all(req.user.id));
  });

  app.get("/api/provider-services/:providerId", authenticate, async (req, res) => {
    res.json(await db.prepare("SELECT * FROM provider_services WHERE providerId = ?").all(req.params.providerId));
  });

  app.post("/api/provider-services", authenticate, authorize(["Service Provider"]), async (req: any, res) => {
    const { name, description, price } = req.body;
    const result = await db.prepare("INSERT INTO provider_services (providerId, name, description, price) VALUES (?, ?, ?, ?)").run(req.user.id, name, description, price || 0);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/provider-services/:id", authenticate, authorize(["Service Provider"]), async (req: any, res) => {
    const { name, description, price } = req.body;
    await db.prepare("UPDATE provider_services SET name = ?, description = ?, price = ? WHERE id = ? AND providerId = ?").run(name, description, price || 0, req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.delete("/api/provider-services/:id", authenticate, authorize(["Service Provider"]), async (req: any, res) => {
    await db.prepare("DELETE FROM provider_services WHERE id = ? AND providerId = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.post("/api/companies/:id/inquire", authenticate, async (req: any, res) => {
    const { serviceIds } = req.body; // Array of provider_services IDs
    if (!serviceIds || !serviceIds.length) {
      return res.status(400).json({ error: "No services selected" });
    }

    const company: any = await db.prepare("SELECT * FROM companies WHERE id = ?").get(req.params.id);
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    // Get the selected services
    const placeholders = serviceIds.map(() => '?').join(',');
    const services: any[] = await db.prepare(`SELECT * FROM provider_services WHERE id IN (${placeholders}) AND providerId = ?`).all(...serviceIds, company.providerId);
    
    if (services.length !== serviceIds.length) {
      return res.status(400).json({ error: "Invalid services selected" });
    }

    const totalCost = services.reduce((sum, service) => sum + service.price, 0);

    // Get user wallet
    const userWallet: any = await db.prepare("SELECT * FROM wallets WHERE userId = ?").get(req.user.id);
    if (!userWallet || userWallet.balance < totalCost) {
      return res.status(400).json({ error: "Insufficient wallet balance" });
    }

    // Get provider wallet
    let providerWallet: any = await db.prepare("SELECT * FROM wallets WHERE userId = ?").get(company.providerId);
    if (!providerWallet) {
      // Create wallet for provider if it doesn't exist
      const refNumber = 'WAL-' + Math.random().toString(36).substr(2, 9).toUpperCase();
      const result = await db.prepare("INSERT INTO wallets (userId, balance, referenceNumber) VALUES (?, 0, ?)").run(company.providerId, refNumber);
      providerWallet = { id: result.lastInsertRowid, balance: 0 };
    }

    // Perform transaction
    try {
      await db.prepare("BEGIN TRANSACTION").run();
      
      // Deduct from user
      await db.prepare("UPDATE wallets SET balance = balance - ? WHERE id = ?").run(totalCost, userWallet.id);
      
      // Add to provider
      await db.prepare("UPDATE wallets SET balance = balance + ? WHERE id = ?").run(totalCost, providerWallet.id);
      
      // Record transaction
      const serviceNames = services.map(s => s.name).join(', ');
      await db.prepare("INSERT INTO wallet_transactions (fromWalletId, toWalletId, amount, type, description) VALUES (?, ?, ?, ?, ?)").run(
        userWallet.id, providerWallet.id, totalCost, 'purchase', `Purchased services: ${serviceNames} from ${company.name}`
      );
      
      await db.prepare("COMMIT").run();
      res.json({ success: true, totalCost });
    } catch (e) {
      await db.prepare("ROLLBACK").run();
      console.error("Transaction error:", e);
      res.status(500).json({ error: "Transaction failed" });
    }
  });

  app.get("/api/toolbox-documents", authenticate, async (req, res) => {
    res.json(await db.prepare("SELECT * FROM toolbox_documents ORDER BY createdAt DESC").all());
  });

  app.post("/api/toolbox-documents", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    const { title, description, documentUrl } = req.body;
    const result = await db.prepare("INSERT INTO toolbox_documents (title, description, documentUrl) VALUES (?, ?, ?)").run(title, description, documentUrl);
    res.json({ id: result.lastInsertRowid });
  });

  app.delete("/api/toolbox-documents/:id", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    await db.prepare("DELETE FROM toolbox_documents WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Service Provider CMS Routes
  app.get("/api/service-providers", authenticate, authorize(["SOI Staff"]), async (req, res) => {
    res.json(await db.prepare("SELECT id, name, email, badge FROM users WHERE role = 'Service Provider'").all());
  });

  app.get("/api/service-requests", authenticate, authorize(["Service Provider"]), async (req: any, res) => {
    const requests = await db.prepare(`
      SELECT service_requests.*, users.name as founderName 
      FROM service_requests 
      JOIN users ON service_requests.founderId = users.id 
      WHERE service_requests.providerId = ?
      ORDER BY service_requests.createdAt DESC
    `).all(req.user.id);
    res.json(requests);
  });

  app.post("/api/service-requests", authenticate, authorize(["Startup Founder"]), checkPremium, async (req: any, res) => {
    const { providerId, serviceName, message } = req.body;
    const result = await db.prepare("INSERT INTO service_requests (providerId, founderId, serviceName, message) VALUES (?, ?, ?, ?)").run(
      providerId, req.user.id, serviceName, message
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/service-requests/:id", authenticate, authorize(["Service Provider"]), async (req: any, res) => {
    const { status } = req.body;
    await db.prepare("UPDATE service_requests SET status = ? WHERE id = ? AND providerId = ?").run(status, req.params.id, req.user.id);
    res.json({ success: true });
  });

  // Notification Routes
  app.get("/api/notifications", authenticate, async (req: any, res) => {
    console.log(`[GET /api/notifications] Fetching notifications for user: ${req.user.id} (${req.user.email})`);
    try {
      const notifications = await db.prepare("SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC LIMIT 50").all(req.user.id);
      console.log(`[GET /api/notifications] Found ${notifications.length} notifications for user ${req.user.id}`);
      res.json(notifications);
    } catch (err: any) {
      console.error("[GET /api/notifications] Error fetching notifications:", err);
      res.status(500).json({ error: "Failed to fetch notifications", details: err.message });
    }
  });

  app.patch("/api/notifications/:id/read", authenticate, async (req: any, res) => {
    await db.prepare("UPDATE notifications SET isRead = 1 WHERE id = ? AND userId = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.patch("/api/notifications/read-all", authenticate, async (req: any, res) => {
    await db.prepare("UPDATE notifications SET isRead = 1 WHERE userId = ?").run(req.user.id);
    res.json({ success: true });
  });

  app.post("/api/notifications", authenticate, authorize(["SOI Staff"]), async (req: any, res) => {
    const { userId, type, title, content, link } = req.body;
    const result = await db.prepare("INSERT INTO notifications (userId, type, title, content, link) VALUES (?, ?, ?, ?, ?)").run(
      userId, type, title, content, link
    );
    res.json({ id: result.lastInsertRowid });
  });

  // Ably Token Request
  app.get("/api/ably-token", authenticate, async (req, res) => {
    // In a real app, you'd use the Ably SDK to create a token request
    // For this demo, we'll just return the API key if it exists or a mock
    res.json({ key: process.env.ABLY_API_KEY || "mock-key" });
  });

  // Global Error Handler
  app.use((err: any, req: any, res: any, next: any) => {
    console.error("Unhandled Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  if (listen) {
    const PORT = 3000;
    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    // Task Notification Logic
    const checkDueTasks = async () => {
      try {
        // Find tasks due in 24 hours that haven't been notified yet
        const tasks = await db.prepare(`
          SELECT t.id, t.title, t.endDate, t.assignedTo
          FROM cps_tasks t
          WHERE t.endDate <= CURRENT_DATE + INTERVAL '1 day'
          AND t.endDate >= CURRENT_DATE
          AND t.status != 'done'
          AND t.isDueNotificationSent = 0
          AND t.assignedTo IS NOT NULL
        `).all() as any[];

        for (const task of tasks) {
          await db.prepare("INSERT INTO notifications (userId, type, title, content, link) VALUES (?, 'update', 'Task Due Soon', ?, 'groups')").run(
            task.assignedTo,
            `Task "${task.title}" is due on ${task.endDate}.`
          );
          await db.prepare("UPDATE cps_tasks SET isDueNotificationSent = 1 WHERE id = ?").run(task.id);
        }
      } catch (e) {
        console.error("Error checking due tasks:", e);
      }
    };

    // Run every hour
    const notificationInterval = setInterval(checkDueTasks, 60 * 60 * 1000);

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`${signal} received, closing server and database...`);
      clearInterval(notificationInterval);
      server.close(async () => {
        try {
          await db.close();
          console.log('Database connection closed.');
        } catch (err) {
          console.error('Error closing database:', err);
        }
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  }

  return app;
}

const appPromise = startServer();

// In AI Studio or standard Node environment, start the server
if (process.env.AI_STUDIO || !process.env.VERCEL) {
  appPromise.catch(err => {
    console.error("Fatal error during startup:", err);
    process.exit(1);
  });
}

export default async (req: any, res: any) => {
  const app = await appPromise;
  return app(req, res);
};
