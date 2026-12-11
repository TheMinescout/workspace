import { cleanText, isUsername } from "./security.js";

// Accounts that should show a friendly name even before the owner edits it.
// The value is only used while the account has no display name of its own.
export const DEFAULT_DISPLAY_NAMES = {
  "jordan@e-carleton": "Dad",
};

export function localPart(value) {
  const s = String(value ?? "").trim();
  const at = s.indexOf("@");
  return (at > 0 ? s.slice(0, at) : s).toLowerCase();
}

export function cleanDisplayName(value) {
  if (typeof value !== "string") return "";
  return cleanText(value, 40).replace(/\s+/g, " ").trim();
}

export function identityKeys(user) {
  if (!user) return [];
  const keys = [user.username];
  if (Array.isArray(user.aliases)) keys.push(...user.aliases);
  return keys
    .filter(k => typeof k === "string" && k)
    .map(k => k.trim().toLowerCase());
}

export function defaultDisplayName(user) {
  for (const key of identityKeys(user)) {
    if (DEFAULT_DISPLAY_NAMES[key]) return DEFAULT_DISPLAY_NAMES[key];
  }
  return "";
}

// Stored name, then a configured default, then the email local part.
export function displayNameFor(user) {
  if (!user) return "";
  return cleanDisplayName(user.displayName) || defaultDisplayName(user) || localPart(user.username);
}

export function findUserByLogin(users, login) {
  const clean = String(login ?? "").trim().toLowerCase();
  if (!clean || !Array.isArray(users)) return null;
  const direct = users.find(u => String(u?.username || "").trim().toLowerCase() === clean);
  if (direct) return direct;
  return users.find(u => identityKeys(u).includes(clean)) || null;
}

export function resolveDisplayName(users, login) {
  const user = findUserByLogin(users, login);
  return user ? displayNameFor(user) : localPart(login) || String(login ?? "");
}

export function normalizeAliases(value, canonical = "") {
  const self = String(canonical || "").trim().toLowerCase();
  const out = [];
  for (const item of Array.isArray(value) ? value : []) {
    const alias = String(item ?? "").trim().toLowerCase();
    if (!alias || alias === self || !isUsername(alias) || out.includes(alias)) continue;
    out.push(alias);
    if (out.length >= 20) break;
  }
  return out;
}

// Persist a configured default name once the matching account exists.
export function applyDisplayDefaults(users) {
  let changed = false;
  for (const user of Array.isArray(users) ? users : []) {
    if (cleanDisplayName(user.displayName)) continue;
    const name = defaultDisplayName(user);
    if (name) {
      user.displayName = name;
      changed = true;
    }
  }
  return changed;
}

// Fold one account into another so a person can sign in with several emails.
// The merged account's comments and votes move to the canonical username.
export function mergeAccount(users, comments, ratings, canonicalName, mergedName) {
  const list = Array.isArray(users) ? users : [];
  const canonicalIndex = list.findIndex(u => u.username === canonicalName);
  const merged = list.find(u => u.username === mergedName);
  if (canonicalIndex === -1 || !merged || merged.username === canonicalName) {
    return { users: list, comments, ratings, merged: false };
  }

  const canonicalAliases = Array.isArray(list[canonicalIndex].aliases) ? list[canonicalIndex].aliases : [];
  const mergedAliases = Array.isArray(merged.aliases) ? merged.aliases : [];
  const canonical = {
    ...list[canonicalIndex],
    aliases: normalizeAliases(
      [...canonicalAliases, merged.username, ...mergedAliases],
      canonicalName,
    ),
  };
  if (!cleanDisplayName(canonical.displayName)) {
    canonical.displayName = cleanDisplayName(merged.displayName);
  }

  const movedNames = new Set([merged.username, ...mergedAliases]);
  const nextUsers = list
    .filter(u => u !== merged)
    .map(u => (u.username === canonicalName ? canonical : u));

  for (const user of nextUsers) {
    if (user.username === canonicalName || !Array.isArray(user.aliases)) continue;
    user.aliases = normalizeAliases(user.aliases.filter(a => !movedNames.has(a)), user.username);
  }

  const nextComments = (Array.isArray(comments) ? comments : []).map(c =>
    c && movedNames.has(c.username) ? { ...c, username: canonicalName } : c,
  );

  const nextRatings = {};
  for (const [postId, entry] of Object.entries(ratings && typeof ratings === "object" ? ratings : {})) {
    if (!entry || typeof entry !== "object" || !entry.votes || typeof entry.votes !== "object") {
      nextRatings[postId] = entry;
      continue;
    }
    const votes = { ...entry.votes };
    for (const name of movedNames) {
      if (votes[name] === undefined) continue;
      if (votes[canonicalName] === undefined) votes[canonicalName] = votes[name];
      delete votes[name];
    }
    nextRatings[postId] = {
      ...entry,
      votes,
      up: Object.values(votes).filter(v => v === "up").length,
      down: Object.values(votes).filter(v => v === "down").length,
    };
  }

  return { users: nextUsers, comments: nextComments, ratings: nextRatings, merged: true };
}
