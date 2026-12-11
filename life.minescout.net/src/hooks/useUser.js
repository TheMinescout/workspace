import { useEffect, useState } from "react";
import {
  fetchCurrentUser, loginUser, logoutUser, registerUser, updateProfile,
} from "../data/posts";

// One shared session snapshot, so the header, comments and profile page all
// change together when a name is saved. Each component using useUser() subscribes.
let state = { user: null, ready: false };
const listeners = new Set();
let sessionPromise = null;
let lastChecked = 0;
let authVersion = 0;
const SESSION_CHECK_MS = 5_000;

function emit(next) {
  state = { ...state, ...next };
  for (const listener of listeners) listener(state);
}

function toUser(res) {
  return {
    username: res.username,
    displayName: res.displayName || res.username,
    fallbackName: res.fallbackName || res.displayName || res.username,
  };
}

function applySession(res) {
  lastChecked = Date.now();
  emit(res?.ok ? { user: toUser(res), ready: true } : { user: null, ready: true });
}

// Refetch /api/me on remount and when the tab regains focus, so a sign-out or
// sign-in in another tab does not leave stale controls enabled here.
function refreshSession({ force = false } = {}) {
  if (sessionPromise) return sessionPromise;
  if (!force && Date.now() - lastChecked < SESSION_CHECK_MS) return Promise.resolve();
  const version = authVersion;
  sessionPromise = fetchCurrentUser()
    .then(res => {
      if (version === authVersion) applySession(res);
    })
    .catch(() => {
      lastChecked = Date.now();
      if (version === authVersion) emit({ user: null, ready: true });
    })
    .finally(() => { sessionPromise = null; });
  return sessionPromise;
}

function noteAuthChange() {
  authVersion += 1;
  lastChecked = Date.now();
}

export function useUser() {
  const [snapshot, setSnapshot] = useState(state);

  useEffect(() => {
    let active = true;
    const listener = next => { if (active) setSnapshot(next); };
    listeners.add(listener);
    listener(state);
    refreshSession();

    const onFocus = () => refreshSession({ force: true });
    const onVisible = () => {
      if (document.visibilityState === "visible") refreshSession({ force: true });
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      active = false;
      listeners.delete(listener);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const login = async (username, password) => {
    const res = await loginUser(username, password);
    if (res?.ok) {
      noteAuthChange();
      emit({ user: toUser(res), ready: true });
    }
    return res;
  };

  const register = async (username, password) => {
    const res = await registerUser(username, password);
    if (res?.ok) {
      noteAuthChange();
      emit({ user: toUser(res), ready: true });
    }
    return res;
  };

  const logout = async () => {
    noteAuthChange();
    emit({ user: null, ready: true });
    await logoutUser();
  };

  const updateDisplayName = async (displayName) => {
    const res = await updateProfile(displayName);
    if (res?.ok) emit({ user: toUser(res) });
    else if (res?.status === 401) refreshSession({ force: true });
    return res;
  };

  return {
    user: snapshot.user,
    ready: snapshot.ready,
    login,
    register,
    logout,
    updateDisplayName,
  };
}
