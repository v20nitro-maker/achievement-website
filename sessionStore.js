// Shared localStorage-backed session store for current user/role.

const STORAGE_KEY = 'aiAchievementVerifierSession';
const LISTENERS = [];

let currentSession = readSession();
let currentRole = currentSession ? currentSession.role : 'Student';

export function getRole() {
  return currentRole;
}

export function getSession() {
  return currentSession;
}

export function isAuthenticated() {
  return !!currentSession;
}

export function login({ name, email, role }) {
  currentSession = {
    name: name || 'Demo User',
    email: email || '',
    role: role || 'Student',
    signedInAt: new Date().toISOString(),
  };
  currentRole = currentSession.role;
  writeSession();
  notify();
  return currentSession;
}

export function logout() {
  currentSession = null;
  currentRole = 'Student';
  clearSession();
  notify();
}

export function setRole(role) {
  if (currentRole !== role) {
    currentRole = role;
    if (currentSession) {
      currentSession = { ...currentSession, role };
      writeSession();
    }
    notify();
  }
}

export function subscribe(callback) {
  LISTENERS.push(callback);
  return () => {
    const idx = LISTENERS.indexOf(callback);
    if (idx > -1) LISTENERS.splice(idx, 1);
  };
}

function notify() {
  LISTENERS.forEach(cb => cb(currentRole, currentSession));
}

function readSession() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function writeSession() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSession));
    }
  } catch (err) {
    // Storage unavailable; keep the in-memory session for this page load.
  }
}

function clearSession() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch (err) {
    // Storage unavailable; nothing else to clear.
  }
}
