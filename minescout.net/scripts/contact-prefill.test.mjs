import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { contactHref, views } from "../public/views.js";

const APP_JS = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");

/** Every /contact?body= link in every registered view, decoded. */
function prefilledLinks() {
  const links = [];
  for (const [route, html] of Object.entries(views)) {
    if (typeof html !== "string") continue;
    for (const match of html.matchAll(/href="(\/contact\?body=[^"]*)"/g)) {
      links.push({ route, href: match[1], body: decodeURIComponent(match[1].split("?body=")[1]) });
    }
  }
  return links;
}

test("contactHref encodes the body into a /contact link", () => {
  const href = contactHref("Hi Thomas — line one\nline two & more");
  assert.equal(href, "/contact?body=Hi%20Thomas%20%E2%80%94%20line%20one%0Aline%20two%20%26%20more");
  assert.equal(decodeURIComponent(href.split("?body=")[1]), "Hi Thomas — line one\nline two & more");
});

test("the contact page has the message field and the prefill note", () => {
  const contact = views["/contact"];
  assert.match(contact, /<textarea id="message" name="message"/);
  assert.match(contact, /id="contact-prefill-note"/);
});

test("every prefilled contact link carries a short, useful message", () => {
  const links = prefilledLinks();
  assert.ok(links.length >= 10, `expected prefilled CTAs across the site, found ${links.length}`);
  for (const { route, href, body } of links) {
    assert.ok(body.trim().length > 40, `${route} has a stub body: ${href}`);
    assert.ok(body.length < 2000, `${route} body is too long for a URL (${body.length} chars)`);
    assert.match(body, /^Hi Thomas/, `${route} body does not address Thomas: ${body.slice(0, 40)}`);
    assert.ok(!body.includes("undefined"), `${route} body leaks "undefined"`);
  }
});

test("pricing tiers hand over the plan they were clicked from", () => {
  const pricing = views["/studio/pricing"];
  for (const [plan, price] of [
    ["Portfolio Website", "750"],
    ["Professional Website", "1,500"],
    ["Business Website", "2,500"],
    ["Business + AI", "3,500"],
  ]) {
    const decoded = [...pricing.matchAll(/href="(\/contact\?body=[^"]*)"/g)]
      .map((match) => decodeURIComponent(match[1]))
      .find((body) => body.includes(plan));
    assert.ok(decoded, `the ${plan} tier does not link to a prefilled contact message`);
    assert.ok(decoded.includes(price), `the ${plan} prefilled body omits its price`);
  }
});

test("the pricing quiz offers a skip link and fills its result CTA", () => {
  const pricing = views["/studio/pricing"];
  assert.match(pricing, /id="quiz-skip"/);
  assert.match(pricing, /id="quiz-result-cta"/);
  assert.match(APP_JS, /resultCta\.href = contactHref\(quizContactBody\(planName\)\)/);
  assert.match(APP_JS, /quizAnswers\.push\(selectedText/);
  assert.match(APP_JS, /refreshQuizSkip\(\)/);
});

test("the ROI calculator puts the numbers it just used into the contact link", () => {
  assert.match(views["/studio/roi"], /id="roi-contact-cta"/);
  assert.match(APP_JS, /contactCta\.href = contactHref\(/);
  assert.match(APP_JS, /Weekly inquiries: \$\{vol\}/);
});

test("the AI Site Builder offers a prefilled contact fallback", () => {
  assert.match(views["/studio/creation"], /id="creation-contact-link"/);
  assert.match(APP_JS, /link\.href = contactHref\(/);
  assert.match(APP_JS, /updateCreationContactLink\(\)/);
});

test("app.js reads ?body= and fills the message field", () => {
  assert.match(APP_JS, /import\s*\{[^}]*contactHref[^}]*\}\s*from\s*["']\.\/views\.js/);
  assert.match(APP_JS, /new URLSearchParams\(/);
  assert.match(APP_JS, /initContact\(params\)/);
  assert.match(APP_JS, /params\.get\('body'\)/);
  assert.match(APP_JS, /messageEl\.value = body\.slice\(0, MAX_CONTACT_BODY\)/);
  assert.match(APP_JS, /window\.location\.pathname \+ window\.location\.search/);
});
