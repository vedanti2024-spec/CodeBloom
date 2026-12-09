import { Router } from 'express';
import crypto from 'node:crypto';
import { db, uuid } from '../db.ts';
import {
  hashPassword,
  verifyPassword,
  signToken,
  requireAuth,
  validatePasswordStrength,
  type AuthRequest,
} from '../services/auth.ts';
import { addNotification } from '../services/gamification.ts';

export const authRouter = Router();

function sanitizeProfile(row: Record<string, unknown>) {
  const {
    password_hash,
    verification_token,
    reset_token,
    reset_token_expires_at,
    google_id,
    ...safe
  } = row;
  return {
    ...safe,
    email_verified: Boolean(safe.email_verified),
    is_active: safe.is_active === undefined ? true : Boolean(safe.is_active),
    must_rotate_password: Boolean(safe.must_rotate_password),
    privacy_public: safe.privacy_public === undefined ? true : Boolean(safe.privacy_public),
    show_achievements_public:
      safe.show_achievements_public === undefined ? true : Boolean(safe.show_achievements_public),
    show_streak_public: safe.show_streak_public === undefined ? true : Boolean(safe.show_streak_public),
    notify_streak: safe.notify_streak === undefined ? true : Boolean(safe.notify_streak),
    notify_achievements: safe.notify_achievements === undefined ? true : Boolean(safe.notify_achievements),
    notify_community: safe.notify_community === undefined ? true : Boolean(safe.notify_community),
  };
}

function initializeStudentRecords(userId: string) {
  db.prepare(
    'INSERT OR IGNORE INTO user_xp (id, user_id, total_xp, current_level, level_title) VALUES (?, ?, 0, 1, ?)'
  ).run(uuid(), userId, 'Seedling Coder');
  db.prepare(
    'INSERT OR IGNORE INTO learning_streaks (id, user_id, current_streak, longest_streak) VALUES (?, ?, 0, 0)'
  ).run(uuid(), userId);

  const defaultMascot = db.prepare("SELECT id FROM mascots WHERE slug = 'default'").get() as
    | { id: string }
    | undefined;
  if (defaultMascot) {
    db.prepare('INSERT OR IGNORE INTO user_mascots (id, user_id, mascot_id) VALUES (?, ?, ?)').run(
      uuid(),
      userId,
      defaultMascot.id
    );
  }
}

authRouter.post('/register', (req, res) => {
  const { email, username, fullName, password, confirmPassword, preferredLanguage } = req.body as {
    email?: string;
    username?: string;
    fullName?: string;
    password?: string;
    confirmPassword?: string;
    preferredLanguage?: 'en' | 'hi';
  };

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  let normalizedUser = '';
  if (username && username.trim()) {
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
      res.status(400).json({ error: 'Username must be 3-24 characters (letters, numbers, underscores).' });
      return;
    }
    normalizedUser = username.trim().toLowerCase();
  } else {
    const rawBase = (fullName || normalizedEmail.split('@')[0])
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 18);
    const base = rawBase.length >= 3 ? rawBase : `coder_${rawBase || 'py'}`;
    normalizedUser = base;
    let suffix = 1;
    while (db.prepare('SELECT id FROM profiles WHERE username = ?').get(normalizedUser)) {
      normalizedUser = `${base.slice(0, 16)}_${suffix++}`;
    }
  }
  if (!password) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }
  const strengthError = validatePasswordStrength(password);
  if (strengthError) {
    res.status(400).json({ error: strengthError });
    return;
  }
  if (confirmPassword !== undefined && confirmPassword !== password) {
    res.status(400).json({ error: 'Passwords do not match.' });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM profiles WHERE email = ? OR username = ?')
    .get(normalizedEmail, normalizedUser);
  if (existing) {
    res.status(409).json({ error: 'An account with this email or username already exists.' });
    return;
  }

  const userId = uuid();
  const verifyToken = crypto.randomBytes(20).toString('hex');
  const lang = preferredLanguage === 'hi' ? 'hi' : 'en';

  // Role is hardcoded to 'student'; admin cannot be chosen on public signup
  db.prepare(`
    INSERT INTO profiles (
      id, email, username, password_hash, full_name, preferred_language, role,
      email_verified, verification_token, active_mascot, auth_provider
    )
    VALUES (?, ?, ?, ?, ?, ?, 'student', 0, ?, 'default', 'password')
  `).run(
    userId,
    normalizedEmail,
    normalizedUser,
    hashPassword(password),
    (fullName || normalizedUser).trim(),
    lang,
    verifyToken
  );

  initializeStudentRecords(userId);

  addNotification(
    userId,
    'Welcome to CodeBloom!',
    'Your Python journey begins today. Complete your first lesson to earn your first badge!',
    'info',
    '/courses'
  );

  const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(userId) as Record<string, unknown>;
  const token = signToken({ sub: userId, email: normalizedEmail, role: 'student' });

  res.status(201).json({
    token,
    user: sanitizeProfile(profile),
    verificationNote: process.env.SMTP_HOST
      ? 'Verification email sent.'
      : 'Email delivery is not configured on this local server; use the verification action in Settings if needed.',
    devVerificationToken: process.env.NODE_ENV === 'production' ? undefined : verifyToken,
  });
});

authRouter.post('/login', (req, res) => {
  try {
    const { email, password, portal } = (req.body || {}) as {
      email?: string;
      password?: string;
      portal?: 'student' | 'admin';
    };
    if (!email || !password) {
      res.status(400).json({ error: 'Email/username and password are required.' });
      return;
    }

    const normalized = String(email).trim().toLowerCase();
    const profile = db
      .prepare('SELECT * FROM profiles WHERE LOWER(email) = ? OR LOWER(username) = ?')
      .get(normalized, normalized) as Record<string, unknown> | undefined;

    if (!profile || !verifyPassword(String(password), String(profile.password_hash || ''))) {
      res.status(401).json({ error: 'Invalid email/username or password.' });
      return;
    }
    if (profile.is_active === 0) {
      res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
      return;
    }

    if (portal === 'admin' && profile.role !== 'admin') {
      res.status(403).json({ error: 'This Admin portal is restricted to authorized administrators.' });
      return;
    }

    const token = signToken({
      sub: String(profile.id),
      email: String(profile.email),
      role: (profile.role === 'admin' ? 'admin' : 'student'),
    });

    res.json({ token, user: sanitizeProfile(profile) });
  } catch (err) {
    console.error('[CodeBloom Login Error]', err);
    res.status(500).json({ error: 'Unable to complete sign-in right now. Please try again.' });
  }
});

authRouter.post('/admin/login', (req, res) => {
  try {
    const { email, password } = (req.body || {}) as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: 'Administrator email and password are required.' });
      return;
    }

    const normalized = String(email).trim().toLowerCase();
    const profile = db
      .prepare('SELECT * FROM profiles WHERE LOWER(email) = ? OR LOWER(username) = ?')
      .get(normalized, normalized) as Record<string, unknown> | undefined;

    if (!profile || !verifyPassword(String(password), String(profile.password_hash || ''))) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }
    if (profile.is_active === 0) {
      res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
      return;
    }

    if (profile.role !== 'admin') {
      res.status(403).json({ error: 'Access denied. Only administrator accounts can sign in here.' });
      return;
    }

    const token = signToken({
      sub: String(profile.id),
      email: String(profile.email),
      role: 'admin',
    });

    res.json({ token, user: sanitizeProfile(profile) });
  } catch (err) {
    console.error('[CodeBloom Admin Login Error]', err);
    res.status(500).json({ error: 'Unable to complete administrator sign-in right now.' });
  }
});

function getOAuthStateSecret(): string {
  return process.env.JWT_SECRET || 'codebloom-dev-secret-change-in-production';
}

function createSignedOAuthState(): string {
  const payload = `${Date.now()}.${crypto.randomBytes(12).toString('hex')}`;
  const sig = crypto.createHmac('sha256', getOAuthStateSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedOAuthState(state: string): boolean {
  try {
    const parts = state.split('.');
    if (parts.length !== 3) return false;
    const [tsStr, nonce, sig] = parts;
    const ts = Number(tsStr);
    if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > 10 * 60 * 1000) return false;
    const expected = crypto.createHmac('sha256', getOAuthStateSecret()).update(`${tsStr}.${nonce}`).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

authRouter.get('/google/config', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const firebaseProjectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '';
  const googleOAuthConfigured = Boolean(clientId && clientSecret);
  const firebaseConfigured = Boolean(firebaseProjectId && process.env.VITE_FIREBASE_API_KEY);
  const configured = googleOAuthConfigured || firebaseConfigured;
  const origin = `${req.protocol}://${req.get('host')}`;
  const missingEnv: string[] = [];
  if (!clientId) missingEnv.push('GOOGLE_CLIENT_ID');
  if (!clientSecret) missingEnv.push('GOOGLE_CLIENT_SECRET');
  if (!process.env.GOOGLE_REDIRECT_URI) missingEnv.push('GOOGLE_REDIRECT_URI (optional override)');

  res.json({
    configured,
    googleOAuthConfigured,
    firebaseConfigured,
    startUrl: googleOAuthConfigured ? '/api/auth/google/start' : null,
    redirectUri: process.env.GOOGLE_REDIRECT_URI || `${origin}/api/auth/google/callback`,
    missingEnv: googleOAuthConfigured ? [] : missingEnv,
    message: googleOAuthConfigured
      ? 'Google Sign-In is ready.'
      : firebaseConfigured
      ? 'Firebase project keys detected without GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend .env for server-side Google OAuth.'
      : 'Google Sign-In is awaiting GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server .env.',
  });
});

authRouter.post('/firebase/google', async (req, res) => {
  const { idToken } = req.body as { idToken?: string };
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId) {
    res.status(503).json({
      error: 'Firebase Authentication is not configured on this server (missing FIREBASE_PROJECT_ID in .env).',
    });
    return;
  }
  if (!idToken || typeof idToken !== 'string' || idToken.split('.').length !== 3) {
    res.status(400).json({ error: 'Valid Firebase ID token is required.' });
    return;
  }
  try {
    const [hdrB64, payB64, sigB64] = idToken.split('.');
    const header = JSON.parse(Buffer.from(hdrB64, 'base64url').toString('utf8')) as { kid?: string; alg?: string };
    const payload = JSON.parse(Buffer.from(payB64, 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      exp?: number;
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };
    if (
      header.alg !== 'RS256' ||
      !header.kid ||
      payload.aud !== projectId ||
      payload.iss !== `https://securetoken.google.com/${projectId}` ||
      !payload.exp ||
      payload.exp < Math.floor(Date.now() / 1000) ||
      !payload.email ||
      !payload.sub
    ) {
      res.status(401).json({ error: 'Invalid or expired Firebase ID token claims.' });
      return;
    }

    const certsResp = await fetch(
      'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
      { signal: AbortSignal.timeout(10000) }
    );
    const certs = (await certsResp.json()) as Record<string, string>;
    const certPem = certs[header.kid];
    if (!certPem) {
      res.status(401).json({ error: 'Unable to match Firebase signing key.' });
      return;
    }
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${hdrB64}.${payB64}`);
    if (!verifier.verify(certPem, Buffer.from(sigB64, 'base64url'))) {
      res.status(401).json({ error: 'Firebase token signature verification failed.' });
      return;
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    let profile = db.prepare('SELECT * FROM profiles WHERE LOWER(email) = ? OR google_id = ?').get(normalizedEmail, payload.sub) as
      | Record<string, unknown>
      | undefined;

    if (profile && profile.is_active === 0) {
      res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
      return;
    }

    if (!profile) {
      const userId = uuid();
      const baseUsername = normalizedEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'coder';
      let candidate = baseUsername;
      let suffix = 1;
      while (db.prepare('SELECT id FROM profiles WHERE username = ?').get(candidate)) {
        candidate = `${baseUsername.slice(0, 14)}_${suffix++}`;
      }
      db.prepare(`
        INSERT INTO profiles (
          id, email, username, password_hash, full_name, avatar_url, preferred_language,
          role, email_verified, google_id, auth_provider, active_mascot
        )
        VALUES (?, ?, ?, ?, ?, ?, 'en', 'student', ?, ?, 'firebase_google', 'default')
      `).run(
        userId,
        normalizedEmail,
        candidate.toLowerCase(),
        hashPassword(crypto.randomBytes(24).toString('hex')),
        (payload.name || candidate).trim(),
        payload.picture || '',
        payload.email_verified ? 1 : 0,
        payload.sub
      );
      initializeStudentRecords(userId);
      profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(userId) as Record<string, unknown>;
    }

    const jwtToken = signToken({
      sub: String(profile.id),
      email: String(profile.email),
      role: profile.role as 'student' | 'admin',
    });
    res.json({ token: jwtToken, user: sanitizeProfile(profile) });
  } catch {
    res.status(502).json({ error: 'Failed to verify Firebase Google token.' });
  }
});

authRouter.get('/google/start', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    res.status(503).json({
      error:
        'Google OAuth is not configured on this server. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env to enable Google Sign-In.',
    });
    return;
  }

  const origin = `${req.protocol}://${req.get('host')}`;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${origin}/api/auth/google/callback`;
  const state = createSignedOAuthState();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
    state,
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

authRouter.get('/google/callback', async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const oauthError = typeof req.query.error === 'string' ? req.query.error : '';
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const frontendOrigin = (process.env.FRONTEND_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');

  if (oauthError) {
    const safeErr = encodeURIComponent(oauthError === 'access_denied' ? 'access_denied' : 'google_cancelled');
    res.redirect(`${frontendOrigin}/login?oauth_error=${safeErr}`);
    return;
  }

  if (!clientId || !clientSecret) {
    res.redirect(`${frontendOrigin}/login?oauth_error=google_not_configured`);
    return;
  }

  if (!code || !state || !verifySignedOAuthState(state)) {
    res.redirect(`${frontendOrigin}/login?oauth_error=invalid_state`);
    return;
  }

  try {
    const origin = `${req.protocol}://${req.get('host')}`;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${origin}/api/auth/google/callback`;
    const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(12000),
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokenJson = (await tokenResp.json()) as { access_token?: string; error?: string };
    if (!tokenResp.ok || !tokenJson.access_token) {
      res.redirect(`${frontendOrigin}/login?oauth_error=token_exchange_failed`);
      return;
    }

    const userResp = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      signal: AbortSignal.timeout(10000),
    });
    const googleUser = (await userResp.json()) as {
      id?: string;
      email?: string;
      name?: string;
      picture?: string;
      verified_email?: boolean;
    };

    if (!googleUser.email || !googleUser.id) {
      res.redirect(`${frontendOrigin}/login?oauth_error=missing_email`);
      return;
    }

    const normalizedEmail = googleUser.email.trim().toLowerCase();
    let profile = db
      .prepare('SELECT * FROM profiles WHERE google_id = ? OR LOWER(email) = ?')
      .get(googleUser.id, normalizedEmail) as Record<string, unknown> | undefined;

    if (profile && profile.is_active === 0) {
      res.redirect(`${frontendOrigin}/login?oauth_error=account_deactivated`);
      return;
    }

    if (!profile) {
      const userId = uuid();
      const baseUsername = normalizedEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'coder';
      let candidate = baseUsername;
      let suffix = 1;
      while (db.prepare('SELECT id FROM profiles WHERE LOWER(username) = ?').get(candidate.toLowerCase())) {
        candidate = `${baseUsername.slice(0, 14)}_${suffix++}`;
      }
      db.prepare(`
        INSERT INTO profiles (
          id, email, username, password_hash, full_name, avatar_url, preferred_language,
          role, email_verified, google_id, auth_provider, active_mascot
        )
        VALUES (?, ?, ?, ?, ?, ?, 'en', 'student', ?, ?, 'google', 'default')
      `).run(
        userId,
        normalizedEmail,
        candidate.toLowerCase(),
        hashPassword(crypto.randomBytes(24).toString('hex')),
        (googleUser.name || candidate).trim(),
        googleUser.picture || '',
        googleUser.verified_email ? 1 : 0,
        googleUser.id
      );
      initializeStudentRecords(userId);
      profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(userId) as Record<string, unknown>;
    } else {
      db.prepare(
        `UPDATE profiles
         SET google_id = COALESCE(NULLIF(google_id, ''), ?),
             email_verified = CASE WHEN ? = 1 THEN 1 ELSE email_verified END,
             avatar_url = CASE WHEN avatar_url = '' THEN ? ELSE avatar_url END,
             updated_at = datetime('now')
         WHERE id = ?`
      ).run(googleUser.id, googleUser.verified_email ? 1 : 0, googleUser.picture || '', String(profile.id));
    }

    const jwtToken = signToken({
      sub: String(profile.id),
      email: String(profile.email),
      role: profile.role as 'student' | 'admin',
    });
    res.redirect(`${frontendOrigin}/login?oauth_token=${encodeURIComponent(jwtToken)}`);
  } catch {
    res.redirect(`${frontendOrigin}/login?oauth_error=google_callback_failed`);
  }
});

authRouter.post('/logout', (_req, res) => {
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req: AuthRequest, res) => {
  const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.user!.id) as Record<string, unknown> | undefined;
  if (!profile) {
    res.status(404).json({ error: 'Profile not found' });
    return;
  }
  const xp = db.prepare('SELECT * FROM user_xp WHERE user_id = ?').get(req.user!.id);
  const streak = db.prepare('SELECT * FROM learning_streaks WHERE user_id = ?').get(req.user!.id);
  res.json({ user: sanitizeProfile(profile), xp, streak });
});

authRouter.patch('/profile', requireAuth, (req: AuthRequest, res) => {
  const {
    fullName,
    username,
    bio,
    avatarUrl,
    avatarFrame,
    preferredLanguage,
    skillLevel,
    themePreference,
    privacyPublic,
    showAchievementsPublic,
    showStreakPublic,
    notifyStreak,
    notifyAchievements,
    notifyCommunity,
  } = req.body as Record<string, unknown>;

  if (typeof username === 'string') {
    const clean = username.trim().toLowerCase();
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(clean)) {
      res.status(400).json({ error: 'Username must be 3-24 letters, numbers, or underscores.' });
      return;
    }
    const conflict = db.prepare('SELECT id FROM profiles WHERE username = ? AND id != ?').get(clean, req.user!.id);
    if (conflict) {
      res.status(409).json({ error: 'Username is already taken.' });
      return;
    }
    db.prepare('UPDATE profiles SET username = ? WHERE id = ?').run(clean, req.user!.id);
  }

  if (typeof fullName === 'string') {
    db.prepare('UPDATE profiles SET full_name = ? WHERE id = ?').run(fullName.trim().slice(0, 80), req.user!.id);
  }
  if (typeof bio === 'string') {
    db.prepare('UPDATE profiles SET bio = ? WHERE id = ?').run(bio.trim().slice(0, 300), req.user!.id);
  }
  if (typeof avatarUrl === 'string') {
    db.prepare('UPDATE profiles SET avatar_url = ? WHERE id = ?').run(avatarUrl.trim().slice(0, 500), req.user!.id);
  }
  if (typeof avatarFrame === 'string') {
    const unlockedFrames = (
      db
        .prepare(
          `SELECT a.reward_avatar_frame FROM user_achievements ua
           JOIN achievements a ON a.id = ua.achievement_id
           WHERE ua.user_id = ? AND a.reward_avatar_frame IS NOT NULL`
        )
        .all(req.user!.id) as Array<{ reward_avatar_frame: string }>
    ).map((r) => r.reward_avatar_frame);
    if (avatarFrame !== 'sprout' && !unlockedFrames.includes(avatarFrame)) {
      res.status(403).json({ error: 'Unlock the corresponding achievement first to equip this avatar frame.' });
      return;
    }
    db.prepare('UPDATE profiles SET avatar_frame = ? WHERE id = ?').run(avatarFrame, req.user!.id);
  }
  if (preferredLanguage === 'en' || preferredLanguage === 'hi') {
    db.prepare('UPDATE profiles SET preferred_language = ? WHERE id = ?').run(preferredLanguage, req.user!.id);
  }
  if (skillLevel === 'beginner' || skillLevel === 'intermediate' || skillLevel === 'advanced') {
    db.prepare('UPDATE profiles SET skill_level = ? WHERE id = ?').run(skillLevel, req.user!.id);
  }
  if (themePreference === 'light' || themePreference === 'dark') {
    db.prepare('UPDATE profiles SET theme_preference = ? WHERE id = ?').run(themePreference, req.user!.id);
  }
  if (typeof privacyPublic === 'boolean') {
    db.prepare('UPDATE profiles SET privacy_public = ? WHERE id = ?').run(privacyPublic ? 1 : 0, req.user!.id);
  }
  if (typeof showAchievementsPublic === 'boolean') {
    db.prepare('UPDATE profiles SET show_achievements_public = ? WHERE id = ?').run(
      showAchievementsPublic ? 1 : 0,
      req.user!.id
    );
  }
  if (typeof showStreakPublic === 'boolean') {
    db.prepare('UPDATE profiles SET show_streak_public = ? WHERE id = ?').run(showStreakPublic ? 1 : 0, req.user!.id);
  }
  if (typeof notifyStreak === 'boolean') {
    db.prepare('UPDATE profiles SET notify_streak = ? WHERE id = ?').run(notifyStreak ? 1 : 0, req.user!.id);
  }
  if (typeof notifyAchievements === 'boolean') {
    db.prepare('UPDATE profiles SET notify_achievements = ? WHERE id = ?').run(
      notifyAchievements ? 1 : 0,
      req.user!.id
    );
  }
  if (typeof notifyCommunity === 'boolean') {
    db.prepare('UPDATE profiles SET notify_community = ? WHERE id = ?').run(notifyCommunity ? 1 : 0, req.user!.id);
  }

  db.prepare("UPDATE profiles SET updated_at = datetime('now') WHERE id = ?").run(req.user!.id);
  const updated = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.user!.id) as Record<string, unknown>;
  res.json({ user: sanitizeProfile(updated) });
});

authRouter.post('/change-password', requireAuth, (req: AuthRequest, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body as {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  };
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Current password and new password are required.' });
    return;
  }
  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    res.status(400).json({ error: strengthError });
    return;
  }
  if (confirmPassword !== undefined && confirmPassword !== newPassword) {
    res.status(400).json({ error: 'New passwords do not match.' });
    return;
  }
  const profile = db.prepare('SELECT password_hash FROM profiles WHERE id = ?').get(req.user!.id) as
    | { password_hash: string }
    | undefined;
  if (!profile || !verifyPassword(currentPassword, profile.password_hash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  db.prepare(
    "UPDATE profiles SET password_hash = ?, must_rotate_password = 0, updated_at = datetime('now') WHERE id = ?"
  ).run(hashPassword(newPassword), req.user!.id);
  res.json({ ok: true, message: 'Password updated successfully.' });
});

authRouter.post('/verify-email', requireAuth, (req: AuthRequest, res) => {
  const { token } = req.body as { token?: string };
  const profile = db.prepare('SELECT verification_token, email_verified FROM profiles WHERE id = ?').get(req.user!.id) as
    | { verification_token: string | null; email_verified: number }
    | undefined;
  if (!profile) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  if (profile.email_verified) {
    res.json({ verified: true, message: 'Email is already verified.' });
    return;
  }
  if (!token || token !== profile.verification_token) {
    res.status(400).json({ error: 'Invalid verification token.' });
    return;
  }
  db.prepare("UPDATE profiles SET email_verified = 1, verification_token = NULL, updated_at = datetime('now') WHERE id = ?").run(
    req.user!.id
  );
  res.json({ verified: true, message: 'Email verified successfully.' });
});

authRouter.post('/forgot-password', (req, res) => {
  const { email } = req.body as { email?: string };
  if (!email) {
    res.status(400).json({ error: 'Email is required.' });
    return;
  }
  const profile = db.prepare('SELECT id FROM profiles WHERE email = ?').get(email.trim().toLowerCase()) as
    | { id: string }
    | undefined;
  if (!profile) {
    res.json({ ok: true, message: 'If an account matches that email, reset instructions have been generated.' });
    return;
  }
  const resetToken = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
  db.prepare('UPDATE profiles SET reset_token = ?, reset_token_expires_at = ? WHERE id = ?').run(
    resetToken,
    expiresAt,
    profile.id
  );

  res.json({
    ok: true,
    message: process.env.SMTP_HOST
      ? 'Password reset email sent.'
      : 'Email SMTP is not configured locally; use the issued reset token below to complete password reset.',
    devResetToken: process.env.NODE_ENV === 'production' ? undefined : resetToken,
  });
});

authRouter.post('/reset-password', (req, res) => {
  const { token, newPassword } = req.body as { token?: string; newPassword?: string };
  if (!token || !newPassword) {
    res.status(400).json({ error: 'Reset token and new password are required.' });
    return;
  }
  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    res.status(400).json({ error: strengthError });
    return;
  }
  const profile = db
    .prepare('SELECT id, reset_token_expires_at FROM profiles WHERE reset_token = ?')
    .get(token) as { id: string; reset_token_expires_at: string | null } | undefined;

  if (!profile || !profile.reset_token_expires_at || new Date(profile.reset_token_expires_at) < new Date()) {
    res.status(400).json({ error: 'Reset token is invalid or expired.' });
    return;
  }

  db.prepare(
    "UPDATE profiles SET password_hash = ?, reset_token = NULL, reset_token_expires_at = NULL, updated_at = datetime('now') WHERE id = ?"
  ).run(hashPassword(newPassword), profile.id);

  res.json({ ok: true, message: 'Password updated. You can now sign in with your new password.' });
});
