import assert from "node:assert/strict";
import { test } from "node:test";

import { views } from "../public/views.js";

const RESUME = views["/resume"];
const ENTRY_ROWS = [...RESUME.matchAll(/<tr class="entry-row"[\s\S]*?<\/tr>/g)].map((match) => match[0]);

function rowFor(title) {
  return ENTRY_ROWS.find((row) => row.includes(`<td class="resume-title">${title}</td>`));
}

test("resume lists the Braille Club vice presidency for 2026–2027", () => {
  const row = rowFor("Braille Club");

  assert.ok(row, "Braille Club entry is missing from the resume");
  assert.match(row, /<td class="resume-date">2026–2027<\/td>/);
  assert.match(row, /<strong>Vice President<\/strong>/);
});

test("resume keeps the existing entries around the new one", () => {
  assert.ok(rowFor("Troop 571"), "Eagle Scout entry is missing");
  assert.ok(rowFor("FRC Team 1294"), "FRC Team 1294 entry is missing");
  assert.ok(rowFor("Eastlake High School"), "Eastlake High School entry is missing");
});
