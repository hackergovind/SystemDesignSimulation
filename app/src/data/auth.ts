export interface DemoUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface StoredUserRecord extends DemoUser {
  password: string;
}

const USERS_KEY = 'sds-demo-users-v1';
const SESSION_KEY = 'sds-demo-session-v1';

const DEFAULT_DEMO_ACCOUNT: StoredUserRecord = {
  id: 'demo-user-1',
  name: 'Demo Architect',
  email: 'demo@systemdesign.dev',
  password: 'demo1234',
  createdAt: '2026-12-22',
};

function readUsers(): StoredUserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [DEFAULT_DEMO_ACCOUNT];
}

function writeUsers(users: StoredUserRecord[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

export function getCurrentUser(): DemoUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoUser;
    if (parsed && parsed.email && parsed.name) return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

function setCurrentUser(user: DemoUser | null) {
  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function demoSignUp(
  name: string,
  email: string,
  password: string
): { ok: true; user: DemoUser } | { ok: false; error: string } {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (cleanName.length < 2) return { ok: false, error: 'Please enter your full name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' };
  }

  const users = readUsers();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists. Please log in.' };
  }

  const newRecord: StoredUserRecord = {
    id: `user-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    password,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  writeUsers([...users, newRecord]);

  const publicUser: DemoUser = {
    id: newRecord.id,
    name: newRecord.name,
    email: newRecord.email,
    createdAt: newRecord.createdAt,
  };
  setCurrentUser(publicUser);
  return { ok: true, user: publicUser };
}

export function demoLogIn(
  email: string,
  password: string
): { ok: true; user: DemoUser } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, error: 'Please enter both email and password.' };
  }
  const users = readUsers();
  const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!found || found.password !== password) {
    return { ok: false, error: 'Invalid email or password. Try demo@systemdesign.dev / demo1234.' };
  }
  const publicUser: DemoUser = {
    id: found.id,
    name: found.name,
    email: found.email,
    createdAt: found.createdAt,
  };
  setCurrentUser(publicUser);
  return { ok: true, user: publicUser };
}

export function demoSignOut() {
  setCurrentUser(null);
}

export const DEMO_CREDENTIALS = {
  email: DEFAULT_DEMO_ACCOUNT.email,
  password: DEFAULT_DEMO_ACCOUNT.password,
};
