// strategy.js — Strategy & Development Hub data and navigation.
//
// This module is the single source of truth for the hub's navigation, the 2027
// plan, development stages, objectives and change history. Public pages render
// from it, and scripts/strategy-hub.test.mjs checks that the content stays
// honest: targets are never rendered as results, a stage cannot be marked
// complete without evidence, and every report link resolves to a real route.
//
// Update cadence: edit this file, then run `npm run seo:build:write` so the
// prerendered pages, manifest and sitemap pick up any new hub destination.

export const HUB_ROOT = '/studio/strategy';

/** The seven destinations in the third sidebar. Order is display order. */
export const HUB_NAV = [
  { key: 'roadmap', label: 'Roadmap', href: HUB_ROOT, exact: true },
  { key: 'development', label: 'Development', href: `${HUB_ROOT}/development` },
  { key: 'plan', label: 'Our Plan', href: `${HUB_ROOT}/plan` },
  { key: 'reports', label: 'Monthly Reports', href: `${HUB_ROOT}/reports` },
  { key: 'objectives', label: 'Objectives & Metrics', href: `${HUB_ROOT}/objectives` },
  { key: 'stages', label: 'Development Stages', href: `${HUB_ROOT}/stages` },
  { key: 'changes', label: 'Change History', href: `${HUB_ROOT}/changes` },
];

/** Studio links that stay one tap away while the hub sidebar is active. */
export const HUB_SECONDARY = [
  { label: 'Studio Overview', href: '/studio' },
  { label: 'Pricing', href: '/studio/pricing' },
  { label: 'Client Work', href: '/studio/clients' },
  { label: 'The Process', href: '/studio/process' },
  { label: 'Contact', href: '/contact' },
];

function cleanPath(path = '') {
  return String(path).split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
}

/** True for the roadmap root and every destination beneath it. */
export function isHubPath(path = '') {
  const clean = cleanPath(path);
  return clean === HUB_ROOT || clean.startsWith(`${HUB_ROOT}/`);
}

/** The section key for a hub URL, or null when the URL is outside the hub. */
export function activeHubKey(path = '') {
  const clean = cleanPath(path);
  const entry = HUB_NAV.find((item) => item.href === clean);
  return entry ? entry.key : null;
}

export const STRATEGY = {
  year: 2027,
  mission: 'Build excellent digital solutions that help small businesses grow.',
  direction:
    'In 2027 the priority shifts from primarily building the platform to proving its value with real small-business clients and measurable outcomes, while keeping the same engineering standards.',
  audience: {
    title: 'Small local service businesses',
    description:
      'The current intended focus is small local service businesses in Sammamish, Issaquah, Redmond, Bellevue, and the wider Eastside: owner-operated shops, contractors, tutors, studios, clubs, and small nonprofits that need a fast, clear website and a straightforward way to keep it current.',
  },
  positioning:
    'A direct, custom-built alternative to slow templates and agency overhead: one person designs and builds the site, the client owns the domain and content, and the stack is the same one used in production rather than a cut-down reseller plan.',
  priorities: [
    {
      title: 'Acquire suitable small-business clients',
      description:
        'Find prospects whose problem the Studio can actually solve, start respectful conversations, and qualify for fit before proposing a project.',
    },
    {
      title: 'Deliver measurable value to those clients',
      description:
        'Ship the agreed scope, make the site fast and useful, and record the outcome the client cares about instead of only the feature list.',
    },
    {
      title: 'Improve the platform from real customer needs',
      description:
        'Prioritise capabilities that keep showing up in delivery work or remove a known engineering risk, not features that only look impressive.',
    },
    {
      title: 'Establish professional, repeatable operations',
      description:
        'Use the same onboarding, delivery, handover, and reporting steps for every engagement so quality does not depend on memory or heroics.',
    },
  ],
  objectives: [
    'Establish approximately 2–5 paying clients.',
    'Deliver and document at least one genuine client success story.',
    'Establish a repeatable client onboarding and delivery process.',
    'Build and prioritise platform capabilities around real customer needs.',
    'Publish honest, useful progress updates.',
  ],
  operatingApproach: [
    'Keep the offer and starting prices public so a prospect can self-qualify before contacting the Studio.',
    'Run a short discovery conversation, confirm scope and price in writing, then build in small reviewable stages.',
    'Hand over a site the client owns: domain, branding, content, and access stay with the business.',
    'Record what changed, what was measured, and what was learned; publish monthly progress without inventing results.',
    'Review the plan when evidence changes. Priorities may move; the change history records why.',
  ],
  caveat:
    'The year-end objectives are targets, not guaranteed outcomes. Public pages distinguish goals, work in progress, completed work, and verified results. A target is never presented as achieved before the evidence exists.',
};

/**
 * Development stages. A stage is `complete` only when its completion criteria
 * are met and at least one piece of evidence is linked. Calendar dates alone
 * never complete a stage.
 */
export const STAGES = [
  {
    id: 'foundation',
    number: '01',
    name: 'Foundation',
    status: 'in-progress',
    statusLabel: 'In progress',
    description:
      'Define the services, positioning, business operations, and client-ready materials that the rest of the plan depends on.',
    objectives: [
      'Make the offer, audience, and starting prices understandable without a sales call.',
      'Document how a project runs from first conversation to handover.',
      'Publish clear terms, ownership, and payment boundaries.',
      'Prepare a reusable onboarding package so the first client does not require a one-off process.',
    ],
    milestones: [
      { label: 'Service offer and positioning published', status: 'complete', evidenceHref: '/studio', evidenceLabel: 'Studio overview' },
      { label: 'Starting prices and scope published', status: 'complete', evidenceHref: '/studio/pricing', evidenceLabel: 'Pricing' },
      { label: 'Delivery process documented', status: 'complete', evidenceHref: '/studio/process', evidenceLabel: 'The Process' },
      { label: 'Terms, ownership, and payment boundaries published', status: 'complete', evidenceHref: '/studio/legal', evidenceLabel: 'Studio legal' },
      { label: '2027 objectives and measurement approach defined', status: 'complete', evidenceHref: `${HUB_ROOT}/objectives`, evidenceLabel: 'Objectives & Metrics' },
      { label: 'Reusable client onboarding checklist prepared', status: 'in-progress' },
    ],
    completionCriteria:
      'The published offer, prices, process, and terms can support a real engagement, and a reusable onboarding checklist is ready to send without ad-hoc work.',
    evidence: [
      { label: 'Studio overview', href: '/studio' },
      { label: 'Pricing', href: '/studio/pricing' },
      { label: 'The Process', href: '/studio/process' },
      { label: 'Studio legal', href: '/studio/legal' },
    ],
  },
  {
    id: 'acquisition',
    number: '02',
    name: 'Acquisition',
    status: 'planned',
    statusLabel: 'Planned',
    description:
      'Identify suitable prospects, begin conversations, and establish relationships with businesses that have a real problem the Studio can solve.',
    objectives: [
      'Build a short list of local service businesses with outdated or missing websites.',
      'Start conversations without pressure or exaggerated claims.',
      'Qualify for fit before proposing a project.',
    ],
    milestones: [
      { label: 'Define a prospect qualification checklist', status: 'planned' },
      { label: 'Identify an initial prospect list', status: 'planned' },
      { label: 'Hold first discovery conversations', status: 'planned' },
      { label: 'Send the first tailored proposal', status: 'planned' },
    ],
    completionCriteria:
      'A qualified prospect agrees to a scoped engagement, or enough conversations have been held to show the acquisition approach needs revision.',
    evidence: [],
  },
  {
    id: 'delivery',
    number: '03',
    name: 'Delivery',
    status: 'planned',
    statusLabel: 'Planned',
    description:
      'Secure client engagements and deliver the agreed solution with the same engineering standard used on every Minescout project.',
    objectives: [
      'Agree scope, price, and success measures before work starts.',
      'Deliver in reviewable stages with clear handover points.',
      'Leave the client with a site and access they own.',
    ],
    milestones: [
      { label: 'Complete a first paid engagement', status: 'planned' },
      { label: 'Launch the client site', status: 'planned' },
      { label: 'Document the delivery steps that actually worked', status: 'planned' },
    ],
    completionCriteria:
      'At least one client site is delivered against an agreed scope, launched, and handed over with documented access and next steps.',
    evidence: [],
  },
  {
    id: 'validation',
    number: '04',
    name: 'Validation',
    status: 'planned',
    statusLabel: 'Planned',
    description:
      'Measure outcomes, gather feedback, and document what changed for the client instead of assuming the work helped.',
    objectives: [
      'Define the outcome the client cares about before launch.',
      'Collect honest post-launch feedback.',
      'Document results that can be verified and published without exposing private client information.',
    ],
    milestones: [
      { label: 'Agree success measures with the client', status: 'planned' },
      { label: 'Collect post-launch feedback', status: 'planned' },
      { label: 'Publish one verified client success story', status: 'planned' },
    ],
    completionCriteria:
      'At least one client outcome is measured, reviewed with the client, and documented as a public case study with permission.',
    evidence: [],
  },
  {
    id: 'growth',
    number: '05',
    name: 'Growth',
    status: 'planned',
    statusLabel: 'Planned',
    description:
      'Refine the service and turn the delivery experience into repeatable processes that hold quality as volume increases.',
    objectives: [
      'Standardise onboarding and delivery from real engagements.',
      'Add platform capabilities that remove repeated delivery friction.',
      'Keep the business manageable alongside school and other commitments.',
    ],
    milestones: [
      { label: 'Publish a repeatable onboarding process', status: 'planned' },
      { label: 'Review the service offer against delivery evidence', status: 'planned' },
      { label: 'Set a sustainable client capacity', status: 'planned' },
    ],
    completionCriteria:
      'The Studio can repeat the onboarding and delivery process for a new client without inventing the process again, and capacity is defined and respected.',
    evidence: [],
  },
];

/**
 * Year-end objectives and measures. `actual` stays `null` until a verified value
 * exists; the page renders that as "Not yet measured" rather than inventing a
 * number.
 */
export const OBJECTIVES = [
  {
    id: 'paying-clients',
    label: 'Paying clients',
    target: '2–5 signed clients by the end of 2027',
    actual: null,
    actualNote: 'No verified count is published yet.',
    measure: 'Signed client engagements with an agreed scope and a completed agreement.',
  },
  {
    id: 'prospects',
    label: 'Qualified prospects and conversations',
    target: 'A maintained monthly prospect and conversation log',
    actual: null,
    actualNote: 'Not yet measured or published.',
    measure: 'Qualified prospects identified and discovery conversations held, recorded in the monthly report.',
  },
  {
    id: 'success-story',
    label: 'Documented client success story',
    target: 'At least 1 verified case study',
    actual: null,
    actualNote: 'No client result has been published yet.',
    measure: 'A client outcome measured with the client, reviewed for accuracy, and published with permission.',
  },
  {
    id: 'delivery-process',
    label: 'Onboarding and delivery maturity',
    target: 'A repeatable process in use',
    actual: null,
    actualNote: 'The process is not yet complete or proven on a paid engagement.',
    measure: 'The same onboarding checklist and delivery stages are used for every engagement and refined from the result.',
  },
  {
    id: 'platform-needs',
    label: 'Development responds to validated needs',
    target: 'Every new capability traces to a validated need or an engineering risk',
    actual: null,
    actualNote: 'Tracked through the Customer Value Gate and monthly reports.',
    measure: 'A written justification for each proposed capability, plus monthly evidence that the work was used.',
  },
  {
    id: 'reports',
    label: 'Monthly progress reports',
    target: 'At least 6 honest reports during 2027',
    actual: null,
    actualNote: 'No monthly reports have been published yet.',
    measure: 'A dated report covering work completed, activity, outcomes, development, lessons, and next priorities.',
  },
];

/**
 * Monthly reports. Add one entry per published report with the real URL; the
 * destination renders an honest empty state until the first report exists. Do
 * not create entries for reports that were not written.
 */
export const MONTHLY_REPORTS = [];

/** Existing public updates that are not monthly reports. */
export const PUBLIC_UPDATE_LINKS = [
  { label: 'Now — a current work snapshot', href: '/now' },
  { label: 'Minescout Studio blog', href: '/blog' },
];

/** Dated, factual changes to the strategy, roadmap, or stages. */
export const CHANGE_HISTORY = [
  {
    date: '2026-12-31',
    title: 'Strategy & Development Hub published',
    description:
      'Added a public roadmap, development approach, 2027 business plan, development stages, objectives and metrics, monthly report destination, and this change history. No client results are claimed.',
    changes: [
      'Published the first 2027 plan and year-end objectives.',
      'Defined five development stages with evidence-based completion criteria.',
      'Made the objectives page distinguish targets from not-yet-measured actuals.',
    ],
  },
];

/** Counts used by the roadmap and stages pages. */
export function stageStats(stages = STAGES) {
  const stats = { total: stages.length, complete: 0, inProgress: 0, planned: 0, milestonesDone: 0, milestonesTotal: 0 };
  for (const stage of stages) {
    if (stage.status === 'complete') stats.complete += 1;
    else if (stage.status === 'in-progress') stats.inProgress += 1;
    else stats.planned += 1;
    stats.milestonesTotal += stage.milestones.length;
    stats.milestonesDone += stage.milestones.filter((milestone) => milestone.status === 'complete').length;
  }
  return stats;
}

/** Every hub link, in display order. */
export const HUB_LINKS = HUB_NAV.map(({ label, href }) => ({ label, href }));
