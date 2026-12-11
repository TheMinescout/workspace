import { useEffect, useState } from "react";
import {
  fetchCurrentUser, loginUser, logoutUser, registerUser, updateProfile,
} from "../data/posts";

// One shared session snapshot, so the header, comments and profile page all
// change together when a name is saved. Each component using useUser() subscribes.
let state = { user: null, ready: false };
const listeners = new Set();
let bootPromise = null;
// A sign-in/out before /api/me resolves must not be overwritten by that reply.
let sessionTouched = false;

function emit(next) {
  state = { ...state, ...next };
  for (const listener of listeners) listener(state);
}

function toUser(res) {
  return {
    username: res.username,
    displayName: res.displayName || res.username,
  };
}

function loadSession() {
  if (!bootPromise) {
    bootPromise = fetchCurrentUser()
      .then(res => {
        if (sessionTouched) return;
        emit(res?.ok ? { user: toUser(res), ready: true } : { user: null, ready: true });
      })
      .catch(() => { if (!sessionTouched) emit({ user: null, ready: true }); });
  }
  return bootPromise;
}

export function useUser() {
  const [snapshot, setSnapshot] = useState(state);

  useEffect(() => {
    const listener = next => setSnapshot(next);
    listeners.add(listener);
    listener(state);
    loadSession();
    return () => { listeners.delete(listener); };
  }, []);

  const login = async (username, password) => {
    const res = await loginUser(username, password);
    if (res?.ok) {
      sessionTouched = true;
      emit({ user: toUser(res), ready: true });
    }
    return res;
  };

  const register = async (username, password) => {
    const res = await registerUser(username, password);
    if (res?.ok) {
      sessionTouched = true;
      emit({ user: toUser(res), ready: true });
    }
    return res;
  };

  const logout = async () => {
    sessionTouched = true;
    emit({ user: null, ready: true });
    await logoutUser();
  };

  const updateDisplayName = async (displayName) => {
    const res = await updateProfile(displayName);
    if (res?.ok) emit({ user: toUser(res) });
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
