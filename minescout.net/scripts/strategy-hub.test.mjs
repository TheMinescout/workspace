import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

import {
  CHANGE_HISTORY,
  HUB_NAV,
  HUB_ROOT,
  HUB_SECONDARY,
  MONTHLY_REPORTS,
  OBJECTIVES,
  PUBLIC_UPDATE_LINKS,
  STAGES,
  STRATEGY,
  activeHubKey,
  isHubPath,
  stageStats,
} from "../public/strategy.js";
import { views } from "../public/views.js";

const APP_JS = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const VIEWS_JS = readFileSync(new URL("../public/views.js", import.meta.url), "utf8");
const INDEX_HTML = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const MANIFEST = JSON.parse(readFileSync(new URL("../public/seo/manifest.json", import.meta.url), "utf8"));
const SITEMAP = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");

const VALID_STATUSES = new Set(["complete", "in-progress", "planned"]);

function count(html, pattern) {
  return [...html.matchAll(pattern)].length;
}

function h1Of(html) {
  const match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  return match ? match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : null;
}

function cleanHref(href) {
  return href.split("#")[0].split("?")[0].replace(/\/+$/, "") || "/";
}

function routeExists(href) {
  const clean = cleanHref(href);
  if (views[clean]) return true;
  if (MANIFEST.pages.some((page) => page.path === clean)) return true;
  return existsSync(new URL(`../public${clean}`, import.meta.url));
}

test("the hub lists the seven requested destinations in order", () => {
  assert.deepEqual(
    HUB_NAV.map((item) => item.label),
    ["Roadmap", "Development", "Our Plan", "Monthly Reports", "Objectives & Metrics", "Development Stages", "Change History"],
  );
  assert.equal(HUB_NAV[0].href, HUB_ROOT);
  assert.equal(new Set(HUB_NAV.map((item) => item.href)).size, HUB_NAV.length);
  for (const item of HUB_NAV) {
    assert.ok(item.href.startsWith(HUB_ROOT), `${item.label} is outside the hub`);
    assert.ok(views[item.href], `${item.href} has no registered view`);
  }
});

test("each hub page has one H1, its own active tab, and every hub destination", () => {
  for (const item of HUB_NAV) {
    const html = views[item.href];
    assert.equal(count(html, /<h1\b/g), 1, `${item.href} must have exactly one H1`);
    assert.ok(h1Of(html), `${item.href} has an empty H1`);
    assert.match(html, /<nav class="hub-nav" aria-label="Strategy and Development Hub">/, `${item.href} has no hub nav`);
    assert.ok(
      html.includes(`href="${item.href}" class="active" aria-current="page"`),
      `${item.href} does not mark its own tab active`,
    );
    for (const destination of HUB_NAV) {
      assert.ok(html.includes(`href="${destination.href}"`), `${item.href} is missing ${destination.href}`);
    }
  }
});

test("the third sidebar is wired without replacing the two existing menus", () => {
  assert.match(APP_JS, /import \{[^}]*HUB_NAV[^}]*HUB_SECONDARY[^}]*isHubPath[^}]*\} from '\.\/strategy\.js\?v=/s);
  assert.match(APP_JS, /const isHub = isHubPath\(path\)/);
  assert.match(APP_JS, /isHub \? HUB_NAV : isAiSite \? AI_MENU : MAIN_MENU/);
  assert.match(APP_JS, /isHub \? HUB_SECONDARY : isAiSite \? AI_SECONDARY : MAIN_SECONDARY/);
  assert.match(APP_JS, /classList\.toggle\('sidebar--hub', isHub\)/);
  assert.match(APP_JS, /const MAIN_MENU =/);
  assert.match(APP_JS, /const AI_MENU =/);
  assert.match(APP_JS, /\{ label: 'Strategy & Roadmap', href: '\/studio\/strategy' \}/);
  assert.ok(views["/studio"].includes('href="/studio/strategy"'), "the Studio overview does not link to the hub");
  for (const link of HUB_SECONDARY) {
    assert.ok(views[cleanHref(link.href)] || cleanHref(link.href).startsWith("/contact"), `${link.href} is not a real Studio destination`);
  }
});

test("hub detection is exact and active keys are unambiguous", () => {
  assert.equal(isHubPath("/studio/strategy"), true);
  assert.equal(isHubPath("/studio/strategy/"), true);
  assert.equal(isHubPath("/studio/strategy/plan?x=1"), true);
  assert.equal(isHubPath("/studio/strategy/unknown"), true);
  assert.equal(isHubPath("/studio/strategy-other"), false);
  assert.equal(isHubPath("/studio"), false);
  assert.equal(isHubPath("/blog"), false);

  assert.equal(activeHubKey("/studio/strategy"), "roadmap");
  assert.equal(activeHubKey("/studio/strategy/"), "roadmap");
  assert.equal(activeHubKey("/studio/strategy/stages"), "stages");
  assert.equal(activeHubKey("/studio/strategy/unknown"), null);
});

test("stages use valid statuses and complete only with evidence", () => {
  assert.ok(STAGES.length >= 5, "the plan should define the five initial stages");
  for (const stage of STAGES) {
    assert.ok(VALID_STATUSES.has(stage.status), `${stage.name} has an invalid status`);
    assert.ok(stage.statusLabel, `${stage.name} has no status label`);
    assert.ok(stage.description.length > 20, `${stage.name} has no description`);
    assert.ok(stage.objectives.length > 0, `${stage.name} has no objectives`);
    assert.ok(stage.milestones.length > 0, `${stage.name} has no milestones`);
    assert.ok(stage.completionCriteria.length > 20, `${stage.name} has no completion criteria`);
    assert.ok(Array.isArray(stage.evidence), `${stage.name} evidence must be an array`);

    for (const milestone of stage.milestones) {
      assert.ok(VALID_STATUSES.has(milestone.status), `${stage.name} milestone "${milestone.label}" has an invalid status`);
      if (milestone.evidenceHref) {
        assert.ok(routeExists(milestone.evidenceHref), `${stage.name} evidence link ${milestone.evidenceHref} is missing`);
      }
    }
    for (const evidence of stage.evidence) {
      assert.ok(routeExists(evidence.href), `${stage.name} evidence link ${evidence.href} is missing`);
    }

    if (stage.status === "complete") {
      assert.ok(stage.evidence.length > 0, `${stage.name} is complete without evidence`);
      assert.ok(
        stage.milestones.every((milestone) => milestone.status === "complete"),
        `${stage.name} is complete while milestones are unfinished`,
      );
    }
  }

  const stats = stageStats();
  assert.equal(stats.total, STAGES.length);
  assert.equal(stats.complete + stats.inProgress + stats.planned, STAGES.length);
  assert.equal(stats.milestonesTotal, STAGES.reduce((sum, stage) => sum + stage.milestones.length, 0));
});

test("the roadmap and stages pages report real stage state, not elapsed time", () => {
  const roadmap = views["/studio/strategy"];
  const stages = views["/studio/strategy/stages"];
  const stats = stageStats();

  assert.ok(roadmap.includes(STRATEGY.mission), "roadmap omits the mission");
  assert.ok(roadmap.includes(`${stats.milestonesDone}<em>/${stats.milestonesTotal}</em>`), "roadmap milestone count is not derived from the stage data");
  assert.ok(roadmap.includes("Targets, not guarantees"), "roadmap does not label targets");
  assert.ok(roadmap.includes("Stage detail"), "roadmap does not link to stage detail");

  for (const stage of STAGES) {
    assert.ok(stages.includes(`id="${stage.id}"`), `stages page is missing #${stage.id}`);
    assert.ok(stages.includes(stage.name), `stages page is missing ${stage.name}`);
    assert.ok(stages.includes(stage.statusLabel), `stages page is missing the ${stage.name} status`);
    assert.ok(stages.includes(stage.completionCriteria), `stages page is missing the ${stage.name} completion criteria`);
  }
  assert.ok(stages.includes("Passing a date does not complete a stage"), "stages page does not explain evidence-based completion");
});

test("stage deep links resolve to the stages page and scroll to the stage", () => {
  // The router must remove a fragment before looking up a view, or a link such
  // as /studio/strategy/stages#foundation falls through to the 404 view.
  assert.match(APP_JS, /const hashIndex = path\.indexOf\('#'\)/);
  assert.match(APP_JS, /const hash = hashIndex === -1 \? '' : path\.slice\(hashIndex \+ 1\)/);
  assert.match(APP_JS, /const routePath = hashIndex === -1 \? path : path\.slice\(0, hashIndex\)/);
  assert.match(APP_JS, /function scrollToAnchor\(hash\)/);
  assert.match(APP_JS, /document\.getElementById\(id\)/);
  assert.match(APP_JS, /scrollIntoView\(\)/);
  // Direct loads and history navigation must pass the fragment to render too.
  assert.match(APP_JS, /render\(window\.location\.pathname \+ window\.location\.search \+ window\.location\.hash\)/);

  for (const stage of STAGES) {
    assert.ok(views["/studio/strategy/stages"].includes(`id="${stage.id}"`), `the stages page has no #${stage.id} target`);
    assert.ok(
      views["/studio/strategy"].includes(`href="/studio/strategy/stages#${stage.id}"`),
      `the roadmap does not link to /studio/strategy/stages#${stage.id}`,
    );
  }
});

test("the development page explains the gate and engineering exceptions", () => {
  const html = views["/studio/strategy/development"];
  for (const phrase of [
    "Customer Value Gate",
    "Problem identification",
    "Beneficiary",
    "Business alignment",
    "Expected impact",
    "Necessity and timing",
    "Alternatives and scope",
    "Maintenance, bug fixes, security, privacy, infrastructure, reliability, accessibility, compliance, and technical-debt work",
    "reflexive agreement",
  ]) {
    assert.ok(html.includes(phrase), `development page is missing "${phrase}"`);
  }
  assert.ok(html.includes("customer interview"), "development page should not demand an interview for every small change");
});

test("the plan page carries the audience, priorities, and objectives", () => {
  const html = views["/studio/strategy/plan"];
  assert.ok(html.toLowerCase().includes("small local service business"), "plan page omits the intended audience");
  assert.ok(html.includes(STRATEGY.positioning), "plan page omits the positioning");
  for (const priority of STRATEGY.priorities) {
    assert.ok(html.includes(priority.title), `plan page is missing priority "${priority.title}"`);
  }
  for (const objective of STRATEGY.objectives) {
    assert.ok(html.includes(objective), `plan page is missing objective "${objective}"`);
  }
  assert.ok(html.includes("This plan is maintained, not frozen"), "plan page does not explain that the plan can evolve");
});

test("objectives keep targets separate from unverified actuals", () => {
  assert.ok(OBJECTIVES.length > 0);
  const html = views["/studio/strategy/objectives"];
  assert.ok(html.includes("Targets are not results"), "objectives page does not label targets");

  for (const objective of OBJECTIVES) {
    assert.ok(objective.label, "objective has no label");
    assert.ok(objective.target, `${objective.label} has no target`);
    assert.ok(Object.hasOwn(objective, "actual"), `${objective.label} does not declare an actual value`);
    assert.ok(objective.measure, `${objective.label} has no measurement method`);

    if (objective.actual === null) {
      assert.ok(objective.actualNote, `${objective.label} has no note explaining why the actual is missing`);
      assert.ok(html.includes(objective.actualNote), `${objective.label} does not render its unmeasured note`);
      assert.ok(html.includes("Not yet measured"), "unmeasured objectives are not labelled");
    } else {
      assert.ok(objective.actualSource, `${objective.label} shows an actual without a source`);
    }
  }
  assert.ok(OBJECTIVES.some((objective) => objective.actual === null), "the suite should cover at least one unmeasured objective");
});

test("monthly reports only link to real content and never invent a report", () => {
  const html = views["/studio/strategy/reports"];
  for (const report of MONTHLY_REPORTS) {
    assert.ok(report.month, "report has no month");
    assert.ok(report.date, "report has no date");
    assert.ok(report.summary, "report has no summary");
    assert.ok(routeExists(report.href), `report link ${report.href} is missing`);
    assert.ok(html.includes(report.href), `reports page does not link ${report.href}`);
  }
  if (!MONTHLY_REPORTS.length) {
    assert.ok(html.includes("No monthly reports have been published yet"), "empty reports page must say so");
  }
  for (const link of PUBLIC_UPDATE_LINKS) {
    assert.ok(routeExists(link.href), `public update link ${link.href} is missing`);
    assert.ok(html.includes(link.href), `reports page does not link ${link.href}`);
  }
  assert.ok(html.includes('href="/studio/strategy"'), "reports page has no route back to the roadmap");
});

test("change history entries are dated, factual, and newest first", () => {
  assert.ok(CHANGE_HISTORY.length > 0);
  const html = views["/studio/strategy/changes"];
  for (const entry of CHANGE_HISTORY) {
    assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/, "change entry is not dated");
    assert.ok(entry.title, "change entry has no title");
    assert.ok(entry.description, "change entry has no description");
    assert.ok(entry.changes.length > 0, "change entry has no listed changes");
    assert.ok(html.includes(`datetime="${entry.date}"`), `changes page is missing ${entry.date}`);
  }
  const dates = CHANGE_HISTORY.map((entry) => entry.date);
  assert.deepEqual(dates, [...dates].sort().reverse(), "change history should be newest first");
  assert.ok(html.includes("Routine code commits are not business progress"), "changes page does not distinguish commits from strategy changes");
});

test("every internal link on every hub page resolves", () => {
  for (const item of HUB_NAV) {
    const html = views[item.href];
    for (const match of html.matchAll(/href="(\/[^"]*)"/g)) {
      const href = match[1];
      if (href.startsWith("/assets/")) continue;
      assert.ok(routeExists(href), `${item.href} links to missing ${href}`);
    }
  }
});

test("the manifest and sitemap describe every hub page as indexable", () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const item of HUB_NAV) {
    const page = MANIFEST.pages.find((entry) => entry.path === item.href);
    assert.ok(page, `manifest is missing ${item.href}`);
    assert.equal(page.indexable, true, `${item.href} should be indexable`);
    assert.equal(page.robots, "index, follow", `${item.href} should be indexable`);
    assert.ok(page.title.length >= 15 && page.title.length <= 75, `${item.href} title length is out of range`);
    assert.ok(page.description.length >= 50 && page.description.length <= 180, `${item.href} description length is out of range`);
    assert.ok(SITEMAP.includes(`<loc>${page.url}</loc>`), `${item.href} is missing from sitemap.xml`);
    titles.add(page.title);
    descriptions.add(page.description);
  }
  assert.equal(titles.size, HUB_NAV.length, "hub pages share a title");
  assert.equal(descriptions.size, HUB_NAV.length, "hub pages share a description");
});

test("the hub's source modules are cache-busted", () => {
  assert.match(VIEWS_JS, /from '\.\/strategy\.js\?v=[\d.]+'/);
  assert.match(APP_JS, /from '\.\/strategy\.js\?v=[\d.]+'/);
  assert.match(APP_JS, /from '\.\/views\.js\?v=[\d.]+'/);
  assert.match(INDEX_HTML, /app\.js\?v=[\d.]+/);
  assert.match(INDEX_HTML, /main\.css\?v=[\d.]+/);
});
