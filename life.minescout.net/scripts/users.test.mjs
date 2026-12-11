// Unit tests for display names and multi-email accounts. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyDisplayDefaults,
  cleanDisplayName,
  displayNameFor,
  fallbackDisplayName,
  findUserByLogin,
  localPart,
  mergeAccount,
  mergeVaultProgress,
  normalizeAliases,
  resolveDisplayName,
} from "../server/users.js";

test("localPart returns the part of an email before @", () => {
  assert.equal(localPart("jordan@e-carleton"), "jordan");
  assert.equal(localPart("Dad@Example.com"), "dad");
  assert.equal(localPart("plainname"), "plainname");
  assert.equal(localPart(""), "");
});

test("cleanDisplayName trims, collapses whitespace and caps length", () => {
  assert.equal(cleanDisplayName("  Big   Dad \n"), "Big Dad");
  assert.equal(cleanDisplayName("x".repeat(80)).length, 40);
  assert.equal(cleanDisplayName(null), "");
});

test("displayNameFor prefers the stored name, then the configured default, then the email", () => {
  assert.equal(displayNameFor({ username: "someone@example.com", displayName: "Sam" }), "Sam");
  assert.equal(displayNameFor({ username: "jordan@e-carleton", displayName: "" }), "Dad");
  assert.equal(displayNameFor({ username: "someone@example.com" }), "someone");
  assert.equal(displayNameFor(null), "");
});

test("a configured default also applies when the address is an alias", () => {
  const user = { username: "dad@home.test", aliases: ["jordan@e-carleton"], displayName: "" };
  assert.equal(displayNameFor(user), "Dad");
});

test("fallbackDisplayName ignores a stored name and returns the configured or email fallback", () => {
  assert.equal(fallbackDisplayName({ username: "jordan@e-carleton", displayName: "Papa" }), "Dad");
  assert.equal(fallbackDisplayName({ username: "sam@example.com", displayName: "Sam" }), "sam");
  assert.equal(fallbackDisplayName(null), "");
});

test("findUserByLogin matches the account name and its aliases", () => {
  const users = [{ username: "dad@home.test", aliases: ["dad@work.test"] }];
  assert.equal(findUserByLogin(users, "dad@home.test"), users[0]);
  assert.equal(findUserByLogin(users, "DAD@WORK.TEST"), users[0]);
  assert.equal(findUserByLogin(users, "nobody@home.test"), null);
  assert.equal(findUserByLogin(null, "dad@home.test"), null);
});

test("resolveDisplayName falls back to the email for an unknown commenter", () => {
  assert.equal(resolveDisplayName([], "old@example.com"), "old");
});

test("normalizeAliases keeps valid unique aliases and drops the account itself", () => {
  assert.deepEqual(
    normalizeAliases(["Dad@Work.test", "dad@work.test", "dad@home.test", "bad name", ""], "dad@home.test"),
    ["dad@work.test"],
  );
  assert.deepEqual(normalizeAliases("not-an-array", "x"), []);
});

test("applyDisplayDefaults fills only blank names", () => {
  const users = [
    { username: "jordan@e-carleton" },
    { username: "other@example.com", displayName: "Other" },
  ];
  assert.equal(applyDisplayDefaults(users), true);
  assert.equal(users[0].displayName, "Dad");
  assert.equal(users[1].displayName, "Other");
  assert.equal(applyDisplayDefaults(users), false);
});

test("mergeAccount folds an account, its comments and its votes into one user", () => {
  const users = [
    { username: "dad@home.test", displayName: "Dad" },
    { username: "dad@work.test", displayName: "", aliases: ["old-dad@work.test"] },
  ];
  const comments = [
    { id: "1", username: "dad@work.test", text: "hi" },
    { id: "2", username: "old-dad@work.test", text: "hello" },
    { id: "3", username: "mom@home.test", text: "hey" },
  ];
  const ratings = {
    "a-post": {
      up: 2,
      down: 1,
      votes: { "dad@work.test": "up", "mom@home.test": "down", "dad@home.test": "up" },
    },
  };

  const result = mergeAccount(users, comments, ratings, "dad@home.test", "dad@work.test");

  assert.equal(result.merged, true);
  assert.deepEqual(result.users.map(u => u.username), ["dad@home.test"]);
  assert.deepEqual(result.users[0].aliases, ["dad@work.test", "old-dad@work.test"]);
  assert.deepEqual(result.comments.map(c => c.username), ["dad@home.test", "dad@home.test", "mom@home.test"]);
  assert.deepEqual(result.ratings["a-post"].votes, { "dad@home.test": "up", "mom@home.test": "down" });
  assert.equal(result.ratings["a-post"].up, 1);
  assert.equal(result.ratings["a-post"].down, 1);
});

test("mergeAccount transfers vault progress to the canonical account", () => {
  const users = [
    {
      username: "dad@home.test",
      vault: { level: 2, highestLevel: 3, unlockedFiles: ["first.txt"], hacksCompleted: 2, hacksWon: 1, hacksLost: 1 },
    },
    {
      username: "dad@work.test",
      vault: { level: 5, highestLevel: 5, unlockedFiles: ["second.txt", "first.txt"], hacksCompleted: 4, hacksWon: 3, hacksLost: 1 },
    },
  ];

  const result = mergeAccount(users, [], {}, "dad@home.test", "dad@work.test");

  assert.deepEqual(result.users[0].vault, {
    level: 5,
    highestLevel: 5,
    unlockedFiles: ["first.txt", "second.txt"],
    hacksCompleted: 6,
    hacksWon: 4,
    hacksLost: 2,
  });
});

test("mergeVaultProgress copies a vault when the target has none", () => {
  const source = { level: 4, highestLevel: 4, unlockedFiles: ["x.txt"], hacksCompleted: 1, hacksWon: 1, hacksLost: 0 };
  assert.deepEqual(mergeVaultProgress(null, source), source);
  assert.equal(mergeVaultProgress(null, null), null);
  assert.deepEqual(mergeVaultProgress({ level: "3" }, { unlockedFiles: "bad" }).unlockedFiles, []);
});

test("mergeAccount refuses a missing or identical account", () => {
  const users = [{ username: "dad@home.test" }];
  assert.equal(mergeAccount(users, [], {}, "dad@home.test", "dad@work.test").merged, false);
  assert.equal(mergeAccount(users, [], {}, "dad@home.test", "dad@home.test").merged, false);
});
