// app.js — Application Logic & Routing

import { views, SITE_META, contactHref, isWinterStudentPromo } from './views.js?v=1.424';

// ── 0. STUDIO MAIL ────────────────────────────────────────────────
// Every form posts here. The relay (life.minescout.net/server/mail.js) owns
// the email template and the recipient, so this browser never names one: a
// page that could pick its own `to` would be an open spam relay.
// Override with `window.MAIL_ENDPOINT` to point a local copy at a local relay.
const MAIL_ENDPOINT = window.MAIL_ENDPOINT || 'https://life.minescout.net/api/mail';

async function postStudioMail(form, fields) {
  const res = await fetch(MAIL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ form, fields })
  });
  const result = await res.json().catch(() => null);
  if (!res.ok || !result || !result.ok) {
    throw new Error((result && result.error) || 'The mail service did not accept that message.');
  }
  return result;
}

// ── 1. GLOBAL FIREBASE INITIALIZATION (Fixes memory leaks) ─────────
let globalFirebaseApp = null;
let fbDb = null;
let fbAuth = null;

async function getFirebaseApp() {
  if (globalFirebaseApp) return { app: globalFirebaseApp, db: fbDb, auth: fbAuth };
  try {
    const { getApp, getApps, initializeApp } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js');
    const { getFirestore } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');
    const { getAuth } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js');

    const firebaseConfig = {
      apiKey: "AIzaSyAmZbRI37rbHWGaOSVomMdcG-IvHMf6S3Y",
      authDomain: "minescout-5533a.firebaseapp.com",
      projectId: "minescout-5533a"
    };
    
    globalFirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    fbDb = getFirestore(globalFirebaseApp);
    fbAuth = getAuth(globalFirebaseApp);
    return { app: globalFirebaseApp, db: fbDb, auth: fbAuth };
  } catch (e) {
    console.error("Firebase init failed:", e);
    return { app: null, db: null, auth: null };
  }
}

// ── 2. SIDEBAR CONFIGURATION ──────────────────────────────────────
const MAIN_MENU = [
  { label: 'Home',   href: '/' },
  { label: 'Work',   href: '/work' },
  { label: 'Blog',   href: '/blog' },
  { label: 'Resume', href: '/resume' },
  { label: 'About',  href: '/about' }
];

const MAIN_SECONDARY = [
  { label: 'AI Services',   href: '/studio' },
  { label: 'Photography', href: '/photography' }, // <--- Add this line
  { label: 'Contact',       href: '/contact' },
  { label: 'Guestbook',     href: '/guestbook' },
  { label: 'Now',           href: '/now' },
  { label: 'Ask',           href: '/ask' }
];

const AI_MENU = [
  { label: 'Overview',        href: '/studio' },
  { label: 'Pricing',         href: '/studio/pricing' },
  { label: 'Client Work',     href: '/studio/clients' },
  { label: 'The Process',     href: '/studio/process' },
  { label: 'AI Site Builder', href: '/studio/creation' },
  { label: 'Tools I Use',     href: '/studio/tools' },
  { label: 'ROI Calculator',  href: '/studio/roi' }
];

const AI_SECONDARY = [
  { label: 'Enquire',      href: '/studio/intake' },
  { label: 'Legal',        href: '/studio/legal' },
  { label: 'Portfolio',    href: '/' },
  { label: 'Ask AI',       href: '/ask' },
  { label: 'Client Review',       href: '/studio/review' },
  { label: 'Client Auth Reset', href: 'https://backend.tmcarleton11.workers.dev/authreset' },
];

let sidebarNav, sidebarSecondary, ownerText, aside, overlay, hamBtn;

function buildLinks(links, currentPath) {
  return links.map(link => {
    let isActive = false;
    if (link.href === '/' && currentPath === '/') isActive = true;
    else if (link.href === '/studio' && (currentPath === '/studio' || currentPath === '/studio/')) isActive = true;
    else if (link.href !== '/' && link.href !== '/studio' && currentPath.startsWith(link.href)) isActive = true;

    const activeClass = isActive ? ' class="active"' : '';
    return `<a href="${link.href}"${activeClass}>${link.label}</a>`;
  }).join('\n');
}

function updateSidebarNav(path) {
  if (!sidebarNav || !sidebarSecondary) return;
  const isAiSite = path.startsWith('/studio') || path.startsWith('/hq') || path === '/legal';
  
  sidebarNav.innerHTML = buildLinks(isAiSite ? AI_MENU : MAIN_MENU, path);
  sidebarSecondary.innerHTML = buildLinks(isAiSite ? AI_SECONDARY : MAIN_SECONDARY, path);

  const owner = isAiSite ? 'Minescout Studio' : 'Thomas Carleton';
  ownerText.textContent = `\u00A9 ${new Date().getFullYear()} ${owner}`;
}

function closeSidebarNav() {
  if(aside) aside.classList.remove('open');
  if(hamBtn) hamBtn.classList.remove('open');
  if(overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
}

function initSidebar() {
  overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  
  aside = document.createElement('aside');
  aside.className = 'sidebar';
  aside.innerHTML = `
    <div class="sidebar-header">
      <div class="sidebar-logo-wrap">
        <img src="/assets/favicon-32.png" srcset="/assets/favicon-32.png 32w, /assets/favicon-64.png 64w"
             sizes="32px" width="32" height="32" alt="TC" class="sidebar-logo" />
        <div>
          <div class="sidebar-name">Thomas Carleton</div>
          <div class="sidebar-tagline">minescout.net</div>
        </div>
      </div>
      <button class="hamburger" id="hamburger" aria-label="Toggle navigation">
        <span></span><span></span><span></span>
      </button>
    </div>
    <nav class="sidebar-nav" id="sidebar-nav"></nav>
    <div class="sidebar-spacer"></div>
    <div class="sidebar-secondary" id="sidebar-secondary"></div>
    <div class="sidebar-bottom" id="copyright"></div>
  `;

  document.body.insertBefore(aside, document.body.firstChild);
  document.body.insertBefore(overlay, document.body.firstChild);

  sidebarNav = document.getElementById('sidebar-nav');
  sidebarSecondary = document.getElementById('sidebar-secondary');
  ownerText = document.getElementById('copyright');
  hamBtn = aside.querySelector('#hamburger');

  if (hamBtn) {
    hamBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (aside.classList.contains('open')) {
        closeSidebarNav();
      } else {
        aside.classList.add('open');
        hamBtn.classList.add('open');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  }

  overlay.onclick = closeSidebarNav;
  window.addEventListener('resize', () => { if (window.innerWidth > 768) closeSidebarNav(); });
}

// ── 3. PAGE INITIALIZERS ────────────────────────────────────────

let askHistory = [];

async function initAskChat() {
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send');
  const badge = document.getElementById('status-badge');
  const chatWin = document.getElementById('chat-window');
  if (!input) return;

  if (askHistory.length > 0) {
    const emptyState = document.getElementById('chat-empty');
    if (emptyState) emptyState.remove();
    askHistory.forEach(msg => addMessage(msg.role, msg.content, chatWin));
  }

  await getFirebaseApp(); // Initialize globally
  
  if (fbDb) {
    input.disabled = false; sendBtn.disabled = false;
    input.placeholder = "Ask Sentry AI anything...";
    badge.innerText = "● Sentry AI: Online";
    badge.className = "status-badge status-online";
    setupChatListeners(input, sendBtn, chatWin);
  }
}

function setupChatListeners(input, sendBtn, chatWin) {
  window.sendMessage = async function() {
    const text = input.value.trim();
    if (!text || sendBtn.disabled) return;

    const searchTerms = text.toLowerCase().split(' ').filter(word => word.length > 3);
    let dynamicContext = "";
    const priorityRoutes = ['/', '/resume', '/studio', '/studio/pricing', '/studio/clients'];
    
    priorityRoutes.forEach(path => {
      const rawHtml = views[path] ? views[path].toLowerCase() : "";
      const isRelevant = searchTerms.some(term => rawHtml.includes(term));
      if (isRelevant || (path === '/studio/pricing' && text.toLowerCase().includes('cost'))) {
        const doc = new DOMParser().parseFromString(views[path], 'text/html');
        doc.querySelectorAll('script, style, nav, footer, .btn, aside').forEach(el => el.remove());
        let cleanText = doc.body.textContent.replace(/\s+/g, ' ').trim();
        dynamicContext += `\n[Context from ${path}]: ${cleanText.substring(0, 1000)}`;
      }
    });

    const finalSystemPrompt = `STRICT SYSTEM ROLE: You are Sentry AI, the autonomous representative for Thomas Carleton and Minescout Studio.
    CORE RULE: You cannot book appointments. 
    If a user wants to schedule, book, or get a recap, say: 
    "To keep things organized and ensure 100% accuracy, Thomas handles all scheduling and detailed follow-ups personally. Please head to minescout.net/contact to drop your details—he usually responds within the hour."
    TONE: Professional, direct, and elite. No fluff.
    LOCAL CONTEXT:
    ${dynamicContext || "General portfolio and AI infrastructure info."}`;

    const emptyState = document.getElementById('chat-empty');
    if (emptyState) emptyState.remove();

    addMessage('user', text, chatWin);
    askHistory.push({ role: 'user', content: text });
    input.value = ''; sendBtn.disabled = true;

    const typing = addTyping(chatWin);
    
    try {
      const res = await fetch('https://thomas-chat.tmcarleton11.workers.dev', {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [
            { role: 'user', content: finalSystemPrompt + "\n\nAnswer the user's messages using the context above. Mention a site page only when it appears in LOCAL CONTEXT." },
            ...askHistory.slice(-7)
          ],
          temperature: 0.2 
        })
      });
      
      if (!res.ok) throw new Error('Worker HTTP ' + res.status);

      const data = await res.json();
      typing.remove();
      
      const responseText = data.content || 'I encountered a processing error.';
      const msgEl = addMessage('assistant', '', chatWin);
      const bubble = msgEl.querySelector('.msg-bubble');
      
      let currentHTML = '';
      for (let i = 0; i < responseText.length; i++) {
        currentHTML += responseText[i] === '\n' ? '<br/>' : responseText[i];
        bubble.innerHTML = currentHTML;
        chatWin.scrollTop = chatWin.scrollHeight;
        await new Promise(r => setTimeout(r, 5)); 
      }
      
      askHistory.push({ role: 'assistant', content: responseText });
    } catch(err) {
      if(typing) typing.remove();
      addMessage('assistant', 'Sentry AI is currently optimizing systems. Please check back shortly.', chatWin);
    }
    sendBtn.disabled = false; input.focus();
  };
  
  input.onkeydown = function(e) { if (e.key === 'Enter') window.sendMessage(); };
}

function addMessage(role, text, chatWin) {
  const msg = document.createElement('div'); msg.className = `msg ${role}`;
  const cleanText = text.replace(/\n/g, '<br/>');
  msg.innerHTML = `<div class="msg-bubble">${cleanText}</div>`;
  chatWin.appendChild(msg); chatWin.scrollTop = chatWin.scrollHeight;
  return msg;
}

function addTyping(chatWin) {
  const wrap = document.createElement('div'); wrap.className = 'msg assistant';
  wrap.innerHTML = `<div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
  chatWin.appendChild(wrap); chatWin.scrollTop = chatWin.scrollHeight;
  return wrap;
}

async function initGuestbook() {
  try {
    await getFirebaseApp();
    const { collection, addDoc, getDocs, deleteDoc, doc, orderBy, query, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js");

    function esc(str) { return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

    async function loadEntries() {
      const container = document.getElementById('gb-entries');
      if (!container) return; 
      const q = query(collection(fbDb, 'guestbook'), orderBy('timestamp', 'desc'));
      const snap = await getDocs(q);
      if (snap.empty) { container.innerHTML = '<p class="gb-empty">No entries yet — be the first!</p>'; return; }
      container.innerHTML = '';
      snap.forEach(docSnap => {
        const d = docSnap.data();
        const date = d.timestamp?.toDate ? d.timestamp.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Just now';
        const entry = document.createElement('div'); entry.className = 'gb-entry';
        entry.innerHTML = `
          <div class="gb-entry-main">
            <div class="gb-entry-name">${esc(d.name)}${d.location ? ' · <span style="font-weight:300;color:var(--muted)">' + esc(d.location) + '</span>' : ''}</div>
            <div class="gb-entry-date">${date}</div>
            <div class="gb-entry-message">${esc(d.message)}</div>
          </div>
          <button class="gb-delete" title="Delete entry" onclick="window._deleteEntry('${docSnap.id}', this)">✕</button>
        `;
        container.appendChild(entry);
      });
    }

    const submitBtn = document.getElementById('gb-submit');
    if(submitBtn) {
      submitBtn.onclick = async () => {
        const name = document.getElementById('gb-name').value.trim();
        const location = document.getElementById('gb-location').value.trim();
        const message = document.getElementById('gb-message').value.trim();
        if (!name || !message) return alert('Name and message required.');
        submitBtn.disabled = true; submitBtn.textContent = 'Posting...';
        try {
          await addDoc(collection(fbDb, 'guestbook'), { name, location, message, timestamp: serverTimestamp() });
          document.getElementById('gb-name').value = ''; document.getElementById('gb-location').value = ''; document.getElementById('gb-message').value = '';
          await loadEntries();
        } catch (err) { alert('Something went wrong.'); }
        submitBtn.disabled = false; submitBtn.textContent = 'Post to Guestbook';
      };
    }

    window._deleteEntry = async (id, btn) => {
      if (!confirm('Delete this entry?')) return;
      try { await deleteDoc(doc(fbDb, 'guestbook', id)); btn.closest('.gb-entry').remove(); }
      catch (err) { alert('Could not delete.'); }
    };

    const ADMIN_PIN = '1294';
    window.gbShowPin = () => { document.getElementById('admin-pin-wrap').classList.add('visible'); document.getElementById('admin-pin').focus(); };
    window.gbCheckPin = () => {
      if (document.getElementById('admin-pin').value === ADMIN_PIN) {
        document.getElementById('gb-wrap').classList.add('admin-mode');
        document.getElementById('admin-pin-wrap').classList.remove('visible');
      } else { alert('Incorrect PIN.'); document.getElementById('admin-pin').value = ''; }
    };
    const pinInput = document.getElementById('admin-pin');
    if(pinInput) pinInput.onkeydown = e => { if (e.key === 'Enter') window.gbCheckPin(); };

    loadEntries();
  } catch(e) { console.error("Guestbook Error:", e); }
}

function initHQ() {
  const WORKER_URL = "https://backend.tmcarleton11.workers.dev/"; 
  const MASTER_SITE_ID = "minescout_master_registry"; 
  
  let hqState = {
    isAuthed: false, adminKey: "", registry: { nodes: [] }, loading: false,
    showAddModal: false, newNode: { id: '', name: '', url: '', tier: 'Digital Remodel' }
  };

  function getTierClass(tier) {
    if (tier.includes('Charter')) return 'tier-charter';
    if (tier.includes('AI')) return 'tier-ai';
    return 'tier-classic';
  }

  function getTierPrice(tier) {
    if (tier.includes('Charter')) return '$0/mo';
    if (tier.includes('AI')) return '$59/mo';
    return '$29/mo';
  }

  function calculateMRR() {
    return hqState.registry.nodes.reduce((total, node) => {
      if (node.tier.includes('AI')) return total + 59;
      if (node.tier.includes('Remodel')) return total + 29;
      return total;
    }, 0);
  }

  window.hqAuth = async () => {
    hqState.loading = true; renderHQ();
    try {
      const res = await fetch(WORKER_URL, { headers: { 'X-Site-Id': MASTER_SITE_ID } });
      if (res.ok) {
        const data = await res.json();
        hqState.registry = (data && data.nodes) ? data : {
          nodes: [
            { id: "handmadebyjayme", name: "Jayme M. Carleton", url: "https://jaymecarleton.com", tier: "Charter Spot", lastSync: "2026-03-15" }
          ]
        };
      } else {
        hqState.registry = { nodes: [{ id: "handmadebyjayme", name: "Jayme M. Carleton", url: "https://jaymecarleton.com", tier: "Charter Spot", lastSync: "2026-03-15" }] };
      }
      hqState.isAuthed = true;
    } catch (e) { alert("Could not connect to Edge Network."); }
    hqState.loading = false; renderHQ();
  };

  window.hqSaveRegistry = async (updated) => {
    const res = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Site-Id': MASTER_SITE_ID },
      body: JSON.stringify({ key: hqState.adminKey, data: updated })
    });
    if (res.ok) {
      hqState.registry = updated; hqState.showAddModal = false;
      hqState.newNode = { id: '', name: '', url: '', tier: 'Digital Remodel' };
      renderHQ();
    } else { alert("Invalid Reason Key. Cannot save to Master Registry."); }
  };

  window.hqAddNode = () => {
    const updated = {
      nodes: [...hqState.registry.nodes, { 
        ...hqState.newNode, 
        id: hqState.newNode.id.toLowerCase().replace(/[^a-z0-9_]/g, ''),
        lastSync: new Date().toISOString().split('T')[0] 
      }]
    };
    window.hqSaveRegistry(updated);
  };

  window.hqRemoveNode = (index) => {
    if(!confirm("Are you sure you want to remove this node from the registry?")) return;
    const updated = { nodes: [...hqState.registry.nodes] };
    updated.nodes.splice(index, 1);
    window.hqSaveRegistry(updated);
  };

  window.hqToggleModal = (show) => { hqState.showAddModal = show; renderHQ(); };

  function renderHQ() {
    const root = document.getElementById('hq-root');
    if (!root) return;

    if (!hqState.isAuthed) {
      root.innerHTML = '<div class="hq-overlay"><div class="hq-modal-card" style="text-align: center">' +
        '<h2 style="font-family:var(--sans); font-weight:700; margin-bottom:2rem">MINESCOUT HQ</h2>' +
        '<div class="hq-input-group">' +
          '<input type="password" id="hq-key-input" placeholder="Master Key..." value="' + hqState.adminKey + '" style="text-align:center; font-size:1.2rem; letter-spacing:0.2em; padding:10px; border:1px solid #ccc; border-radius:4px;" />' +
        '</div>' +
        '<button class="hq-btn hq-primary" onclick="window.hqAuth()" style="width:100%; padding:15px; margin-top:10px;">' +
          (hqState.loading ? 'INITIALIZING...' : 'AUTHORIZE TERMINAL') +
        '</button></div></div>';
      
      const keyInput = document.getElementById('hq-key-input');
      keyInput.oninput = e => hqState.adminKey = e.target.value;
      keyInput.onkeydown = e => { if(e.key === 'Enter') window.hqAuth() };
      keyInput.focus();
      return;
    }

    const nodesHtml = hqState.registry.nodes.map((node, i) => 
      '<div class="hq-node-card">' +
        '<div class="hq-node-header">' +
          '<div><div class="hq-node-id">' + node.id + '</div><div class="hq-node-name">' + node.name + '</div></div>' +
          '<span class="hq-tier-badge ' + getTierClass(node.tier) + '">' + node.tier + '</span>' +
        '</div>' +
        '<div class="hq-node-details">' +
          '<div class="hq-detail-row"><span class="hq-detail-label">PROD_URL</span><span class="hq-detail-value hq-link"><a href="' + node.url + '" target="_blank">' + node.url.replace('https://', '') + '</a></span></div>' +
          '<div class="hq-detail-row"><span class="hq-detail-label">LAST_SYNC</span><span class="hq-detail-value">' + node.lastSync + '</span></div>' +
          '<div class="hq-detail-row"><span class="hq-detail-label">REVENUE</span><span class="hq-detail-value" style="color: #4caf82">' + getTierPrice(node.tier) + '</span></div>' +
        '</div>' +
        '<div class="hq-node-actions">' +
          '<a href="' + node.url + '#admin" target="_blank" class="hq-btn hq-primary">Open Backstage</a>' +
          '<button class="hq-btn hq-danger" onclick="window.hqRemoveNode(' + i + ')">Unlink</button>' +
        '</div>' +
      '</div>'
    ).join('');

    let modalHtml = '';
    if (hqState.showAddModal) {
      modalHtml = 
        '<div class="hq-overlay"><div class="hq-modal-card">' +
          '<h3 style="font-family:var(--sans); margin-bottom:2rem">Provision New Client</h3>' +
          '<div class="hq-input-group"><label>Minescout Site ID</label><input id="hq-new-id" value="' + hqState.newNode.id + '" placeholder="Lowercase, no spaces" /></div>' +
          '<div class="hq-input-group"><label>Client / Business Name</label><input id="hq-new-name" value="' + hqState.newNode.name + '" placeholder="Jane\'s Bakery LLC" /></div>' +
          '<div class="hq-input-group"><label>Production URL</label><input id="hq-new-url" value="' + hqState.newNode.url + '" placeholder="https://..." /></div>' +
          '<div class="hq-input-group"><label>Service Tier</label><select id="hq-new-tier">' +
            '<option value="Digital Remodel" ' + (hqState.newNode.tier === 'Digital Remodel' ? 'selected' : '') + '>Digital Remodel ($29/mo)</option>' +
            '<option value="Full AI Upgrade" ' + (hqState.newNode.tier === 'Full AI Upgrade' ? 'selected' : '') + '>Full AI Upgrade ($59/mo)</option>' +
            '<option value="Charter Spot" ' + (hqState.newNode.tier === 'Charter Spot' ? 'selected' : '') + '>Charter Spot ($0/mo - 1yr)</option>' +
          '</select></div>' +
          '<div style="display:flex; gap:10px; margin-top:2rem">' +
            '<button class="hq-btn" onclick="window.hqToggleModal(false)">Cancel</button>' +
            '<button class="hq-btn hq-primary" onclick="window.hqAddNode()">Provision Node</button>' +
          '</div>' +
        '</div></div>';
    }

    root.innerHTML = 
      '<div class="hq-terminal">' +
        '<header class="hq-header">' +
          '<div class="hq-brand"><h1><span class="hq-status-indicator"></span> MINESCOUT COMMAND</h1></div>' +
          '<div class="hq-stats-bar">' +
            '<div class="hq-stat-item"><span class="hq-stat-label">Active Nodes</span><span class="hq-stat-value">' + hqState.registry.nodes.length + '</span></div>' +
            '<div class="hq-stat-item"><span class="hq-stat-label">Projected MRR</span><span class="hq-stat-value" style="color:#4caf82">$' + calculateMRR() + '</span></div>' +
          '</div>' +
        '</header>' +
        '<div class="hq-node-grid">' + nodesHtml + '<button class="hq-add-node-btn" onclick="window.hqToggleModal(true)">+ PROVISION NEW NODE</button></div>' +
        modalHtml +
      '</div>';

    if(hqState.showAddModal) {
      document.getElementById('hq-new-id').oninput = e => hqState.newNode.id = e.target.value;
      document.getElementById('hq-new-name').oninput = e => hqState.newNode.name = e.target.value;
      document.getElementById('hq-new-url').oninput = e => hqState.newNode.url = e.target.value;
      document.getElementById('hq-new-tier').onchange = e => hqState.newNode.tier = e.target.value;
    }
  }
  renderHQ();
}

function initROI() {
  const CHAT_WORKER = 'https://thomas-chat.tmcarleton11.workers.dev/';

  window.calcROI = function() {
    const volEl = document.getElementById('volume');
    if (!volEl) return; 
    
    const vol = parseFloat(volEl.value) || 0;
    const time = parseFloat(document.getElementById('time').value) || 0;
    const traffic = parseFloat(document.getElementById('traffic').value) || 0;
    const val = parseFloat(document.getElementById('value').value) || 0;
    const cov = (parseFloat(document.getElementById('aiCoverage').value) || 80) / 100;
    
    const planEl = document.getElementById('plan');
    const monthlyCost = parseInt(planEl.value);
    const setupCost = parseInt(planEl.options[planEl.selectedIndex].getAttribute('data-setup'));

    const monthlyHours = (vol * time * 4.33) / 60; 
    const hourlyRate = 35; 
    const efficiencyValue = (monthlyHours * cov) * hourlyRate;

    const leadIncrease = traffic * 0.02; 
    const conversionToSale = 0.25; 
    const growthValue = leadIncrease * conversionToSale * val;

    const totalMonthlyImpact = efficiencyValue + growthValue;
    const net = totalMonthlyImpact - monthlyCost;
    const totalAnnualImpact = net * 12;
    const paybackMo = net > 0 ? (setupCost / net) : null;

    document.getElementById('hours-saved').innerText = (monthlyHours * cov).toFixed(1);
    document.getElementById('new-leads').innerText = (leadIncrease * conversionToSale).toFixed(1);
    document.getElementById('total-impact').innerText = '$' + Math.round(totalAnnualImpact).toLocaleString();
    
    const netEl = document.getElementById('netMonthly');
    netEl.innerText = net >= 0 ? '+$' + net.toFixed(0) : '-$' + Math.abs(net).toFixed(0);
    netEl.style.color = net >= 0 ? '#2f7350' : 'var(--accent)';

    if (paybackMo !== null) {
      document.getElementById('payback').innerText = paybackMo < 1 ? '< 1 mo' : paybackMo.toFixed(1) + ' mos';
    } else {
      document.getElementById('payback').innerText = 'Adjust';
    }

    const vt = document.getElementById('verdict-text');
    const aiBtn = document.getElementById('ai-verdict-btn');
    
    if(vt) vt.innerHTML = `<strong>Projected Net: ${net >= 0 ? '+$' : '-$'}${Math.abs(net).toFixed(0)}/month.</strong> Click below for a detailed AI analysis based on these specific numbers.`;

    const contactCta = document.getElementById('roi-contact-cta');
    if (contactCta) {
      const planName = planEl.options[planEl.selectedIndex].text;
      const paybackText = paybackMo !== null ? (paybackMo < 1 ? '< 1 mo' : paybackMo.toFixed(1) + ' mos') : 'n/a';
      contactCta.href = contactHref(
        'Hi Thomas — I ran the ROI calculator on your site.\n\nMy numbers:\n' +
          `- Weekly inquiries: ${vol}\n- Avg. time per response: ${time} min\n` +
          `- Monthly visitors: ${traffic}\n- Avg. customer value: $${val}\n- Plan: ${planName}\n\n` +
          'Projected results:\n' +
          `- Net monthly value: ${net >= 0 ? '+' : '-'}$${Math.abs(net).toFixed(0)}\n` +
          `- Hours reclaimed per month: ${(monthlyHours * cov).toFixed(1)}\n` +
          `- Annual impact: $${Math.round(totalAnnualImpact).toLocaleString()}\n` +
          `- Payback period: ${paybackText}\n\n` +
          'I would like to talk about whether this makes sense for my business.',
      );
    }
    
    if (aiBtn) {
      aiBtn.style.display = 'inline-block';
      aiBtn.textContent = "✨ Generate Custom AI Analysis";
    }
  };

  window.getAIVerdict = function() {
    const vt = document.getElementById('verdict-text');
    if (!vt) return;
    
    const vol = document.getElementById('volume').value;
    const traffic = document.getElementById('traffic').value;
    const val = document.getElementById('value').value;
    const planEl = document.getElementById('plan');
    const planName = planEl.options[planEl.selectedIndex].text;
    
    const netMonthly = document.getElementById('netMonthly').innerText;
    const hoursSaved = document.getElementById('hours-saved').innerText;
    const totalImpact = document.getElementById('total-impact').innerText;
    const payback = document.getElementById('payback').innerText;
    const isNegative = netMonthly.includes('-');

    const btn = document.getElementById('ai-verdict-btn');
    
    vt.innerHTML = '<span class="ai-loading">Consulting Minescout Studio...</span>';
    btn.style.display = 'none';

    const prompt = `You are a Lead Architect and technical advisor for Minescout Studio. A potential client just used our ROI calculator.
    
    Their Business Inputs:
    - Weekly inquiries: ${vol}
    - Monthly website visitors: ${traffic}
    - Value of a new customer: $${val}
    - Selected Plan: ${planName}
    
    Calculated Outcomes:
    - Projected Net Monthly Value: ${netMonthly}
    - Hours Saved per month: ${hoursSaved}
    - Annual Financial Impact: ${totalImpact}
    - Payback Period: ${payback}

    Write exactly 1 short paragraph analyzing these numbers. 
    CRITICAL INSTRUCTION: Be brutally honest and objective. Ensure your analysis perfectly aligns with the selected plan rules: 1. Starter Site ($499 one-time), 2. Digital Remodel ($599 one-time), 3. Full AI Upgrade ($799 + $59/mo), 4. Widget ($150 one-time).
    If the "Projected Net Monthly Value" is negative (shows a loss), you MUST politely advise them that Minescout Studio is NOT a good financial fit for them right now, explaining that their current traffic/inquiry volume doesn't justify the infrastructure cost yet. Tell them to wait until they scale.
    If the net value is positive, write a compelling summary of why they should upgrade, focusing on the financial ROI, payback period, and hours reclaimed. 
    Speak directly and professionally to the client ("you"). Do not use markdown headers or greetings. Make it candid and sharp.`;

    fetch(CHAT_WORKER, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        task: 'roi-analysis',
        messages: [{ role: "user", content: prompt + "\n\nAnalyze my projected ROI honestly using these figures." }],
        temperature: 0.5 
      })
    })
    .then(res => {
      if (!res.ok) throw new Error('Worker HTTP ' + res.status);
      return res.json();
    })
    .then(async data => {
      const text = data.content || (isNegative
        ? 'Based on your inputs, upgrading right now projects a net loss of ' + netMonthly + '. Your current traffic and inquiry volume do not justify the cost of this infrastructure yet — we would recommend waiting until the operation scales further.'
        : 'Based on your inputs, the ' + planName.split('—')[0].trim() + ' is a strong fit: you recover the setup cost while reclaiming ' + hoursSaved + ' hours a month and generating ' + netMonthly + ' in net monthly value.');
      vt.innerHTML = '<strong>Minescout Studio Analysis:</strong> <span id="roi-typing"></span>';
      const typeSpan = document.getElementById('roi-typing');
      
      for (let i = 0; i < text.length; i++) {
        typeSpan.innerHTML += text[i] === '\n' ? '<br/>' : text[i];
        await new Promise(r => setTimeout(r, 5));
      }
      
      btn.style.display = 'inline-block';
      btn.textContent = "✨ Recalculate AI Analysis";
    })
    .catch(async err => {
      let fallbackText = isNegative 
        ? `Based on your inputs, upgrading right now would result in a net loss of ${netMonthly}. Your current traffic and inquiry volume do not justify the cost of this infrastructure. We recommend holding off until your operation scales further.`
        : `Based on your inputs, the ${planName.split('—')[0]} is a strong fit. You recover your costs while reclaiming ${hoursSaved} hours a month and generating ${netMonthly} in net monthly value.`;
        
      vt.innerHTML = '<strong>Architect\'s Assessment:</strong> <span id="roi-typing"></span>';
      const typeSpan = document.getElementById('roi-typing');
      
      for (let i = 0; i < fallbackText.length; i++) {
        typeSpan.innerHTML += fallbackText[i] === '\n' ? '<br/>' : fallbackText[i];
        await new Promise(r => setTimeout(r, 5));
      }
      
      btn.style.display = 'inline-block';
      btn.textContent = "✨ Retry AI Analysis";
    });
  };

  window.calcROI(); 
}

function initIntake() {
  const dateEl = document.getElementById('p_date');
  if (dateEl) {
    dateEl.innerText = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  window.openIntakePreview = function() {
    document.getElementById('p_client').innerText = document.getElementById('f_business').value;
    document.getElementById('p_business').innerText = document.getElementById('f_business').value;
    document.getElementById('p_contact').innerText = document.getElementById('f_contact').value;
    document.getElementById('p_website').innerText = document.getElementById('f_website').value || "None provided";
    document.getElementById('p_contactInfo').innerText = document.getElementById('f_email').value + " | " + document.getElementById('f_phone').value;
    
    document.getElementById('p_faqs').innerText = document.getElementById('f_faqs').value;
    document.getElementById('p_pricing').innerText = document.getElementById('f_pricing').value;
    document.getElementById('p_logistics').innerText = document.getElementById('f_logistics').value;
    document.getElementById('p_tone').innerText = document.getElementById('f_tone').value;

    document.getElementById('previewModal').style.display = 'flex';
    document.body.style.overflow = 'hidden'; 
  };

  window.closeIntakePreview = function() {
    document.getElementById('previewModal').style.display = 'none';
    document.body.style.overflow = 'auto';
  };

  window.closeIntakeSuccess = function() {
    document.getElementById('loading-screen').style.display = 'none';
    document.getElementById('previewModal').style.display = 'none';
    document.body.style.overflow = 'auto';
    navigate('/studio'); 
  };

  window.submitIntakeToCloudflare = async function() {
    document.getElementById('previewModal').style.display = 'none';
    document.getElementById('loading-screen').style.display = 'block';

    const business = document.getElementById('f_business').value;
    const contact = document.getElementById('f_contact').value;
    const email = document.getElementById('f_email').value;
    const phone = document.getElementById('f_phone').value;
    const website = document.getElementById('f_website').value || 'N/A';
    
    const faqs = document.getElementById('f_faqs').value;
    const pricing = document.getElementById('f_pricing').value;
    const logistics = document.getElementById('f_logistics').value;
    const tone = document.getElementById('f_tone').value;

    // The mail relay owns the template and the recipients; the browser only
    // sends fields. See life.minescout.net/server/mail.js.
    try {
      await postStudioMail('minescout/studio-intake', {
        business, contact, email, phone, website, faqs, pricing, logistics, tone,
      });


      document.getElementById('loading-screen').innerHTML = `
        <div style="max-width: 450px; margin: 0 auto; text-align: center;">
          <div style="font-size: 3rem; margin-bottom: 1rem;">✅</div>
          <h2 style="font-family: var(--serif); color: #10b981; margin-bottom: 15px;">Transmission Complete</h2>
          <p style="color: var(--muted); margin-bottom: 10px;">Your Intelligence File has been securely submitted to the Minescout Engine.</p>
          <p style="color: var(--muted); margin-bottom: 30px;">A confirmation copy has been sent to <strong>${email}</strong>.</p>
          <button class="btn-primary" onclick="window.closeIntakeSuccess()" style="width: 100%;">Return to Dashboard</button>
        </div>
      `;

    } catch (err) {
      console.error(err);
      alert("There was an issue connecting to the edge network. Please try again.");
      document.getElementById('loading-screen').style.display = 'none';
      document.getElementById('previewModal').style.display = 'flex';
    }
  };
}

function initPricing() {
  window.toggleFaq = function(btn) {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  };

  const CHAT_WORKER = 'https://thomas-chat.tmcarleton11.workers.dev/';
  const planQuizEl = document.getElementById('plan-quiz');
  const openQuizBtn = document.getElementById('open-plan-quiz');

  if (openQuizBtn && planQuizEl) {
    openQuizBtn.addEventListener('click', function () {
      planQuizEl.classList.remove('is-hidden');
      planQuizEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // ── 1. AUTO-GRAB PRICING PLANS ──
  let plansText = '';
  document.querySelectorAll('.tier--horizontal').forEach((tier, idx) => {
    const name = tier.querySelector('.tier-name')?.textContent || '';
    const priceSub = tier.querySelector('.tier-price-sub')?.textContent || '';
    const price = tier.querySelector('.tier-price')?.textContent || '';
    const desc = tier.querySelector('.tier-target')?.textContent || '';
    
    let perks = [];
    tier.querySelectorAll('.tier-feature').forEach(feature => {
      perks.push(feature.textContent.trim());
    });

    if(name) {
      plansText += `Plan ${idx + 1}: ${name} (${priceSub} ${price})\nTarget: ${desc}\nFeatures: ${perks.join(', ')}\n\n`;
    }
  });

  if (!plansText) {
    plansText = "1. Portfolio Website 2. Professional Website 3. Business Website 4. Business + AI";
  }

  const TOTAL_STEPS = 5;
  const progressFill = document.getElementById('quiz-progress');
  const quizBody = document.getElementById('quiz-body');
  const quizResult = document.getElementById('quiz-result');
  const resultTitle = document.getElementById('quiz-result-title');
  const resultDesc = document.getElementById('quiz-result-desc');
  const resultCta = document.getElementById('quiz-result-cta');
  const retryBtn = document.getElementById('quiz-retry');
  const backBtn = document.getElementById('quiz-back');
  const nextBtn = document.getElementById('quiz-next');

  let step = 1;
  let conversationHistory = []; 
  let selectedText = "";
  const quizAnswers = [];
  const initialStepHTML = quizBody ? quizBody.innerHTML : '';
  const quizSkipEl = document.getElementById('quiz-skip');

  function quizContactBody(planName) {
    const answers = quizAnswers.length
      ? '\n\nMy quiz answers:\n' + quizAnswers.map((answer) => '- ' + answer).join('\n')
      : '';
    const intro = planName
      ? `Hi Thomas — the plan quiz suggested the ${planName} plan for me.`
      : 'Hi Thomas — I started the plan quiz but would rather just write to you.';
    return `${intro}${answers}\n\nA bit about my project:\n- What I need:\n- Who it is for:\n- Budget or timeline:`;
  }

  function refreshQuizSkip() {
    if (quizSkipEl) quizSkipEl.href = contactHref(quizContactBody(''));
  }

  refreshQuizSkip();

  function updateProgress() {
    const pct = step <= TOTAL_STEPS ? (step / TOTAL_STEPS) * 100 : 100;
    if (progressFill) progressFill.style.width = pct + '%';
  }

  function renderAIQuestion(questionText, options) {
    quizBody.innerHTML = ''; 
    
    const stepDiv = document.createElement('div');
    stepDiv.className = 'plan-quiz-step active';
    stepDiv.setAttribute('data-step', step);

    const qDiv = document.createElement('div');
    qDiv.className = 'plan-quiz-q';
    qDiv.textContent = questionText;
    stepDiv.appendChild(qDiv);

    const optsDiv = document.createElement('div');
    optsDiv.className = 'plan-quiz-options';

    options.slice(0, 4).forEach(optText => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plan-quiz-opt';
      btn.textContent = optText;
      optsDiv.appendChild(btn);
    });

    stepDiv.appendChild(optsDiv);
    quizBody.appendChild(stepDiv);

    if (nextBtn) {
      nextBtn.disabled = true;
      nextBtn.textContent = step >= TOTAL_STEPS ? 'See Recommendation' : 'Next Step';
    }
    
    if (backBtn) backBtn.style.visibility = 'hidden'; 
    updateProgress();
  }

  function showLoading() {
    quizBody.innerHTML = '<div style="text-align:center; padding: 3rem 1rem; color: var(--muted);"><div class="spinner" style="margin: 0 auto 1rem;"></div>Analyzing responses...</div>';
    if(nextBtn) nextBtn.disabled = true;
  }

  function showResult(planName, reason) {
    if (quizBody) quizBody.style.display = 'none';
    const nav = document.querySelector('.plan-quiz-nav');
    if (nav) nav.style.display = 'none';
    if (quizResult) quizResult.classList.add('active');
    if (progressFill) progressFill.style.width = '100%';

    if (resultTitle) resultTitle.textContent = planName;
    if (resultDesc) {
      resultDesc.innerHTML = '';
      let i = 0;
      function typeWriter() {
        if (i < reason.length) {
          resultDesc.innerHTML += reason.charAt(i) === '\n' ? '<br/>' : reason.charAt(i);
          i++;
          setTimeout(typeWriter, 5); 
        }
      }
      typeWriter();
    }
    
    if (resultCta) {
      resultCta.textContent = 'Get started with ' + planName;
      resultCta.href = contactHref(quizContactBody(planName));
      resultCta.style.display = 'inline-flex';
    }
  }

  // ── 3. STRICT JSON FETCH FROM LLAMA 3.1 ──
  async function fetchNextStep() {
    showLoading();

    const systemPrompt = `You are a technical sales advisor for Minescout Studio.

AVAILABLE PLANS:
${plansText}

CRITICAL INSTRUCTIONS:
You MUST respond ONLY with a raw, valid JSON object. Do not include markdown formatting (like \`\`\`json) or conversational text.

SCENARIO 1: Ask a question
To narrow down their needs, ask ONE multiple-choice question with EXACTLY 4 options. Output this exact JSON format:
{
  "question": "Your question here?",
  "options": ["Option 1", "Option 2", "Option 3", "Option 4"]
}

SCENARIO 2: Final Recommendation
If they have answered enough questions, give a final recommendation using this exact JSON format:
{
  "plan": "Exact Plan Name",
  "reason": "1-2 persuasive paragraphs explaining why this plan fits."
}`;

    let rawContent = "";
    try {
      const res = await fetch(CHAT_WORKER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'pricing-quiz',
          messages: [
            { role: 'user', content: systemPrompt + "\n\nUse this brief for every question you ask." },
            ...conversationHistory.slice(-10)
          ],
          temperature: 0.2 // Very low for strict JSON compliance
        })
      });

      if (!res.ok) throw new Error('Worker HTTP ' + res.status);

      const data = await res.json();
      rawContent = data.content || "";
      
      let parsed;

      // Check if the Worker already parsed it into an object for us
      if (typeof rawContent === 'object' && rawContent !== null) {
        parsed = rawContent;
      } else {
        // If it's a string, strip any markdown and parse it manually
        let cleanJsonText = String(rawContent).replace(/```json/gi, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleanJsonText);
      }

      // Check which JSON schema it returned
      if (parsed.plan && parsed.reason) {
        showResult(parsed.plan, parsed.reason);
      } 
      else if (parsed.question && parsed.options && parsed.options.length > 1) {
        renderAIQuestion(parsed.question, parsed.options);
      } 
      else {
        throw new Error("Missing required JSON fields.");
      }

    } catch(err) {
      console.error("AI JSON Parse Error. Raw output was:", rawContent);
      console.error("Exact Error:", err); // Added this so we can see the exact crash if it happens again
      
      // The ultimate failsafe: gracefully render a fallback question if the AI glitches
      renderAIQuestion("What is your main priority for the new site?", [
        "Focusing on high-end design",
        "Maximum load speed and SEO",
        "Automating my customer support",
        "Keeping initial costs low"
      ]);
    }
  }

  // ── 4. EVENT LISTENERS ──
  if (planQuizEl) {
    planQuizEl.addEventListener('click', function(e) {
      const opt = e.target.closest('.plan-quiz-opt');
      if (opt) {
        const stepEl = opt.closest('.plan-quiz-step');
        stepEl.querySelectorAll('.plan-quiz-opt').forEach(el => el.classList.remove('selected'));
        opt.classList.add('selected');
        selectedText = opt.textContent;
        
        if (nextBtn) nextBtn.disabled = false;
        return;
      }

      if (e.target.closest('#quiz-next')) {
        const activeStep = document.querySelector('.plan-quiz-step.active');
        if (activeStep) {
          const qText = activeStep.querySelector('.plan-quiz-q').textContent;
          // Keep the conversation history clean for JSON generation
          conversationHistory.push({ role: 'assistant', content: qText });
          conversationHistory.push({ role: 'user', content: "My answer: " + selectedText });
          if (selectedText) {
            quizAnswers.push(selectedText.trim().slice(0, 200));
            refreshQuizSkip();
          }
        }

        step++;
        
        if (step > TOTAL_STEPS) {
          conversationHistory.push({ role: 'user', content: "I have answered enough questions. Output the final recommendation JSON now."});
        }
        
        fetchNextStep();
        return;
      }
    });
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      step = 1;
      conversationHistory = [];
      quizAnswers.length = 0;
      refreshQuizSkip();
      if (quizBody) {
        quizBody.style.display = 'block';
        quizBody.innerHTML = initialStepHTML; 
      }
      const nav = document.querySelector('.plan-quiz-nav');
      if (nav) nav.style.display = 'flex';
      if (quizResult) quizResult.classList.remove('active');
      if (backBtn) backBtn.style.visibility = 'hidden';
      if (nextBtn) {
        nextBtn.disabled = true;
        nextBtn.textContent = 'Next Step';
      }
      updateProgress();
    });
  }
}

function initLegal() {
  const dateEl = document.getElementById('legal-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }
}
function initResume() {
  window.downloadResume = function() {
    const originalTitle = document.title;
    document.title = "Thomas Carleton Resume";
    window.print();
    setTimeout(() => { document.title = originalTitle; }, 1000);
  };
}
async function initAdmin() {
  await getFirebaseApp();
  const { onAuthStateChanged, signInWithEmailAndPassword, signOut } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js');
  const { doc, getDoc, setDoc, addDoc, getDocs, collection, query, where, deleteDoc, serverTimestamp, limit, updateDoc, writeBatch } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');

  let currentAdmin = null;
  let allClients   = [];
  let pendingDeleteId = null;
  let bypassAuthCheck = false;

  window.showPanel = function(id, el) {
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.sidenav a').forEach(a => a.classList.remove('active'));
    document.getElementById('panel-' + id).classList.add('active');
    if (el) el.classList.add('active');
    return false;
  };

  function hideLoading() { const ls = document.getElementById('admin-loading-screen'); if(ls) { ls.style.opacity = '0'; setTimeout(() => ls.style.display = 'none', 300); } }
  function showLoginScreen() { const ls = document.getElementById('login-screen'); if(ls) ls.style.display = 'flex'; }
  function showAdmin() { const a = document.getElementById('admin'); if(a) a.style.display = 'block'; }
  function openModal(id)  { document.getElementById(id).classList.add('open'); }
  window.closeModal = id => document.getElementById(id).classList.remove('open');
  function showErr(msg) { const el = document.getElementById('l-err'); if(el) { el.textContent = msg; el.style.display = 'block'; } }
  
  let toastT;
  window.showToast = function(msg, type='') {
    const el = document.getElementById('toast');
    if(el) {
      el.textContent = msg; el.className = 'toast show ' + type;
      clearTimeout(toastT);
      toastT = setTimeout(() => el.className = 'toast', 3200);
    }
  };
  function esc(str) { return String(str||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  window.doLogin = async function() {
    const email = document.getElementById('l-email').value.trim();
    const pass  = document.getElementById('l-pass').value;
    const btn   = document.getElementById('l-btn');
    const err   = document.getElementById('l-err');
    if (!email || !pass) { showErr('Enter email and password.'); return; }
    btn.disabled = true; btn.textContent = 'Signing in...'; err.style.display = 'none';
    try {
      await signInWithEmailAndPassword(fbAuth, email, pass);
    } catch (e) {
      btn.disabled = false; btn.textContent = 'Sign In';
      showErr("Sign-in failed. Try again.");
    }
  };
  
  document.addEventListener('keydown', e => { if (e.key === 'Enter') window.doLogin?.(); });

  window.doSignOut = async function() { await signOut(fbAuth); window.location.reload(); };

  async function loadAll() { await loadClients(); await loadAllCorrections(); }

  async function loadClients() {
    try {
      const snap = await getDocs(collection(fbDb, 'clients'));
      allClients = [];
      for (const d of snap.docs) {
        const bizSnap   = await getDoc(doc(fbDb, 'clients', d.id, 'data', 'businessInfo'));
        const statsSnap = await getDoc(doc(fbDb, 'clients', d.id, 'data', 'stats'));
        const faqSnap   = await getDocs(collection(fbDb, 'clients', d.id, 'faqs'));
        const biz       = bizSnap.exists()   ? bizSnap.data()   : {};
        const stats     = statsSnap.exists() ? statsSnap.data() : {};
        allClients.push({ uid: d.id, email: biz.email || '', name: biz.name || 'Unnamed client', plan: biz.plan || 'Unknown', total: stats.total || 0, faqCount: faqSnap.size, biz });
      }
      renderClientList(); updateDashStats();
    } catch (err) { console.error('loadClients error:', err); }
  }

  async function loadAllCorrections() {
    try {
      let all = [];
      for (const client of allClients) {
        const corrSnap = await getDocs(query(collection(fbDb, 'clients', client.uid, 'corrections'), where('status', '==', 'pending'), limit(50)));
        corrSnap.forEach(d => all.push({ id: d.id, clientId: client.uid, clientName: client.name, ...d.data() }));
      }
      renderCorrections(all);
      const dp = document.getElementById('d-pending');
      const pcl = document.getElementById('pending-count-label');
      if(dp) dp.textContent = all.length;
      if(pcl) pcl.textContent = all.length + ' pending';
    } catch (err) { console.error(err); }
  }

  function renderClientList() {
    const dashList    = document.getElementById('dash-client-list');
    const clientsList = document.getElementById('clients-list');
    if (allClients.length === 0) {
      dashList.innerHTML = clientsList.innerHTML = '<div class="empty-state">No clients yet. Create one with the New Client tab.</div>';
      return;
    }
    const html = allClients.map(c => `
      <div class="client-row">
        <div><div class="client-name">${esc(c.name)}</div><div class="client-meta">${esc(c.email || c.uid)} &nbsp;&middot;&nbsp; ${esc(c.plan)} &nbsp;&middot;&nbsp; ${c.faqCount} FAQs &nbsp;&middot;&nbsp; ${c.total} conversations</div></div>
        <div class="client-actions"><span class="tag tag-active">Active</span><button class="btn btn-ghost btn-sm" onclick="openClientModal('${c.uid}')">View</button><button class="btn btn-danger btn-sm" onclick="confirmDelete('${c.uid}','${esc(c.name)}')">Delete</button></div>
      </div>
    `).join('');
    dashList.innerHTML = clientsList.innerHTML = html;
  }

  function updateDashStats() {
    const dc = document.getElementById('d-clients');
    const dco = document.getElementById('d-convos');
    if(dc) dc.textContent = allClients.length;
    if(dco) dco.textContent = allClients.reduce((s, c) => s + (c.total || 0), 0);
  }

  function renderCorrections(corrections) {
    const list = document.getElementById('corrections-list');
    if (corrections.length === 0) { list.innerHTML = '<div class="empty-state">No pending corrections. Great job!</div>'; return; }
    list.innerHTML = corrections.map(c => `
      <div class="corr-row" id="corr-row-${c.id}">
        <div><div class="corr-col-label">Client</div><div class="corr-text">${esc(c.clientName)}</div><div class="corr-q" style="margin-top:0.5rem;">${esc(c.question || '—')}</div></div>
        <div><div class="corr-col-label">Correct answer</div><div class="corr-text">${esc(c.correction || '—')}</div>${c.wrongAnswer ? `<div class="corr-col-label" style="margin-top:0.5rem;">AI said (wrong)</div><div class="corr-text" style="text-decoration:line-through;opacity:0.6;">${esc(c.wrongAnswer)}</div>` : ''}</div>
        <div style="display:flex;flex-direction:column;gap:0.4rem;"><button class="btn btn-green btn-sm" onclick="markApplied('${c.clientId}','${c.id}')">Mark applied</button><span class="tag tag-pending" style="text-align:center;">Pending</span></div>
      </div>
    `).join('');
  }

  window.openClientModal = async function(uid) {
    const c = allClients.find(x => x.uid === uid);
    if (!c) return;
    document.getElementById('cm-title').textContent = c.name;
    document.getElementById('cm-uid').textContent   = uid;
    document.getElementById('cm-email').textContent = c.email || '(no email stored)';
    document.getElementById('cm-plan').textContent  = c.plan;
    document.getElementById('cm-convos').textContent = c.total;
    const faqSnap = await getDocs(collection(fbDb, 'clients', uid, 'faqs'));
    const faqs = [];
    faqSnap.forEach(d => faqs.push(d.data()));
    document.getElementById('cm-faqs').innerHTML = faqs.length ? faqs.map(f => `<div style="margin-bottom:0.5rem;"><strong style="color:var(--fg);">Q:</strong> ${esc(f.question)}<br><strong style="color:var(--fg);">A:</strong> ${esc(f.answer)}</div>`).join('') : '<span style="color:var(--muted);">No FAQs yet.</span>';
    document.getElementById('cm-delete-btn').onclick = () => { closeModal('client-modal'); confirmDelete(uid, c.name); };
    openModal('client-modal');
  };

  window.confirmDelete = function(uid, name) {
    pendingDeleteId = uid;
    document.getElementById('del-client-name').textContent = name;
    openModal('delete-modal');
    document.getElementById('del-confirm-btn').onclick = () => deleteClient(uid);
  };

  async function deleteClient(uid) {
    try {
      const subcols = ['faqs', 'corrections', 'conversations'];
      for (const col of subcols) {
        const snap = await getDocs(collection(fbDb, 'clients', uid, col));
        const batch = writeBatch(fbDb);
        snap.forEach(d => batch.delete(d.ref));
        await batch.commit();
      }
      for (const docName of ['businessInfo', 'stats']) await deleteDoc(doc(fbDb, 'clients', uid, 'data', docName)).catch(() => {});
      await deleteDoc(doc(fbDb, 'clients', uid)).catch(() => {});
      closeModal('delete-modal'); closeModal('client-modal');
      showToast('Client data deleted.', 'ok');
      allClients = allClients.filter(c => c.uid !== uid);
      renderClientList(); updateDashStats();
    } catch (err) { showToast('Error deleting client.', 'err'); }
  }

  window.markApplied = async function(clientId, corrId) {
    try {
      await updateDoc(doc(fbDb, 'clients', clientId, 'corrections', corrId), { status: 'applied' });
      document.getElementById('corr-row-' + corrId)?.remove();
      showToast('Marked as applied ✓', 'ok');
      const pendingRows = document.querySelectorAll('#corrections-list .corr-row').length;
      document.getElementById('d-pending').textContent = pendingRows;
      document.getElementById('pending-count-label').textContent = pendingRows + ' pending';
      if (pendingRows === 0) document.getElementById('corrections-list').innerHTML = '<div class="empty-state">No pending corrections. Great job!</div>';
    } catch (err) { showToast('Error updating correction.', 'err'); }
  };

  let ncFaqCount = 0;
  window.addNcFaqRow = function() {
    const id = ncFaqCount++;
    const row = document.createElement('div');
    row.id = 'nc-faq-' + id;
    row.style.cssText = 'border:1px solid var(--border);border-radius:4px;padding:0.85rem;margin-bottom:0.75rem;background:var(--light);';
    row.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
        <span style="font-size:0.6rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted);">FAQ #${id+1}</span>
        <button class="btn btn-ghost btn-sm" onclick="document.getElementById('nc-faq-${id}').remove()">Remove</button>
      </div>
      <div class="field"><label>Question</label><input type="text" id="nc-faq-q-${id}" placeholder="e.g. What are your hours?" /></div>
      <div class="field"><label>Answer</label><textarea id="nc-faq-a-${id}" placeholder="e.g. We are open Mon–Fri 9am–5pm."></textarea></div>
    `;
    document.getElementById('nc-faqs').appendChild(row);
  };

  window.createClient = async function() {
    const email  = document.getElementById('nc-email').value.trim();
    const pass   = document.getElementById('nc-pass').value.trim();
    const name   = document.getElementById('nc-name').value.trim();
    const phone  = document.getElementById('nc-phone').value.trim();
    const addr   = document.getElementById('nc-address').value.trim();
    const site   = document.getElementById('nc-website').value.trim();
    const plan   = document.getElementById('nc-plan').value;
    const hours  = document.getElementById('nc-hours').value.trim();
    const desc   = document.getElementById('nc-description').value.trim();
    const svc    = document.getElementById('nc-services').value.trim();

    if (!email || !pass || !name) { showToast('Email, password, and business name are required.', 'err'); return; }
    if (pass.length < 6) { showToast('Password must be at least 6 characters.', 'err'); return; }

    const btn      = document.getElementById('nc-submit-btn');
    const progress = document.getElementById('seed-progress');
    btn.disabled   = true; btn.textContent = 'Creating...';
    progress.style.display = 'block'; progress.innerHTML = '';

    const step = (icon, text) => progress.innerHTML += `<div class="seed-step"><span class="seed-step-icon">${icon}</span>${text}</div>`;

    try {
      step('⏳', 'Creating Firebase account...');
      const apiKey  = "AIzaSyAmZbRI37rbHWGaOSVomMdcG-IvHMf6S3Y";
      const signUpRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, returnSecureToken: false })
      });
      const signUpData = await signUpRes.json();
      if (signUpData.error) throw new Error(signUpData.error.message);
      
      const uid = signUpData.localId;
      step('✅', `Account created (UID: ${uid.slice(0,8)}...)`);

      step('⏳', 'Writing business info to Firestore...');
      await setDoc(doc(fbDb, 'clients', uid, 'data', 'businessInfo'), {
        name, phone, address: addr, website: site, plan, hours, description: desc, services: svc, email, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      step('✅', 'Business info saved.');

      await setDoc(doc(fbDb, 'clients', uid, 'data', 'stats'), { total: 0, thumbsUp: 0, thumbsDown: 0 });

      const faqContainer = document.getElementById('nc-faqs');
      const faqRows = faqContainer.querySelectorAll('[id^="nc-faq-"]');
      let faqCount = 0;
      for (const row of faqRows) {
        const id = row.id.replace('nc-faq-', '');
        const q  = document.getElementById('nc-faq-q-' + id)?.value.trim();
        const a  = document.getElementById('nc-faq-a-' + id)?.value.trim();
        if (q && a) {
          await addDoc(collection(fbDb, 'clients', uid, 'faqs'), { question: q, answer: a, createdAt: serverTimestamp() });
          faqCount++;
        }
      }
      if (faqCount > 0) step('✅', `${faqCount} FAQ(s) seeded.`);

      await setDoc(doc(fbDb, 'clients', uid), { createdAt: serverTimestamp() });

      step('🎉', `Done! Send ${email} their temp password: ${pass}`);
      showToast('Client created successfully ✓', 'ok');

      ['nc-email','nc-pass','nc-name','nc-phone','nc-address','nc-website','nc-hours','nc-description','nc-services']
        .forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
      document.getElementById('nc-faqs').innerHTML = ''; ncFaqCount = 0;

      await loadClients();
    } catch (err) { step('❌', 'Error: ' + err.message); showToast('Error: ' + err.message, 'err'); } 
    finally { btn.disabled = false; btn.textContent = 'Create client account'; }
  };

  onAuthStateChanged(fbAuth, async user => {
    if (bypassAuthCheck) return;
    if (!user) { hideLoading(); showLoginScreen(); return; }

    try {
      const adminDoc = await getDoc(doc(fbDb, 'admins', user.uid));
      if (!adminDoc.exists()) {
        hideLoading(); await signOut(fbAuth); showLoginScreen(); showErr('Access denied. This page is admin-only.'); return;
      }
      currentAdmin = user;
      const aul = document.getElementById('admin-user-label');
      if(aul) aul.textContent = user.email;
      hideLoading(); showAdmin(); await loadAll();
    } catch (e) {
      hideLoading(); await signOut(fbAuth); showLoginScreen(); showErr('Access denied. This page is admin-only.');
    }
  });
}

// ── 3b. CREATION PAGE (AI Site Builder) ─────────────────────────────────
function initCreation() {
  const CHAT_WORKER = 'https://thomas-chat.tmcarleton11.workers.dev/';
  let selectedTemplate = '';
  let chatHistory = [];

  function addMessage(role, text) {
    const container = document.getElementById('creation-messages');
    if (!container) return;
    const emptyHint = container.querySelector('p');
    if (emptyHint && chatHistory.length === 0) emptyHint.remove();

    const msgDiv = document.createElement('div');
    msgDiv.style.cssText = 'margin-bottom: 0.75rem; line-height: 1.5;';
    msgDiv.innerHTML = `<strong style="color: var(--fg);">${role === 'user' ? 'You' : 'Builder'}:</strong> <span style="color: var(--fg);">${text}</span>`;
    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
  }

  // Keep the contact-form fallback in step with the conversation. A URL cannot
  // carry an unbounded transcript, so it is clipped and the visitor can expand
  // on it in the message field.
  const MAX_TRANSCRIPT = 900;

  function updateCreationContactLink() {
    const link = document.getElementById('creation-contact-link');
    if (!link) return;
    const transcript = chatHistory
      .map((m) => `${m.role === 'user' ? 'Me' : 'Builder'}: ${m.content}`)
      .join('\n');
    const clipped = transcript.length > MAX_TRANSCRIPT
      ? transcript.slice(0, MAX_TRANSCRIPT).trimEnd() + '…'
      : transcript;
    link.href = contactHref(
      'Hi Thomas — I used the AI Site Builder. Here is the conversation so far:\n\n' +
        clipped +
        '\n\nA bit more:',
    );
  }

  // Removed: extractCode() and generatePreview() — no longer AI-generating code here.
  // The chat now focuses on getting a detailed spec, which gets sent to Thomas.

  window.selectTemplate = function(tpl) {
    selectedTemplate = tpl;
    document.querySelectorAll('.template-pill').forEach(b => b.style.borderColor = 'var(--border)');
    const btn = document.querySelector(`.template-pill[data-template="${tpl}"]`);
    if (btn) btn.style.borderColor = 'var(--accent)';

    const prompts = {
      portfolio: "I need a portfolio website to showcase my creative work with a gallery, about section, and contact form.",
      business: "I need a local business website with services, hours, contact info, and a booking option.",
      photography: "I need a photography portfolio with a full-screen gallery, lightbox viewer, and client booking.",
      landing: "I need a single-page landing site with a hero section, features list, and a call-to-action button.",
      custom: ""
    };
    const prompt = prompts[tpl] || "";
    if (prompt) {
      const input = document.getElementById('creation-input');
      if (input) { input.value = prompt; input.focus(); }
    }
  };

  window.sendCreationMessage = async function() {
    const input = document.getElementById('creation-input');
    const sendBtn = document.getElementById('creation-send');
    const text = input.value.trim();
    if (!text || sendBtn.disabled) return;

    input.value = '';
    sendBtn.disabled = true;
    sendBtn.textContent = 'Thinking...';

    addMessage('user', text);
    chatHistory.push({ role: 'user', content: text });
    updateCreationContactLink();

    const systemPrompt = `You are the Minescout Studio project consultant. Your ONLY job is to interview the client and gather a complete, detailed project specification. You do NOT generate code or previews.

INTERVIEW PROCESS — ask about these topics over multiple turns (don't ask everything at once):
1. What kind of site they need (portfolio, business, photography, landing page, e-commerce, etc.)
2. Key pages and sections they need
3. Design preferences (colors, style, tone, inspiration sites)
4. Functionality (contact forms, booking, galleries, payments, CMS)
5. Content (do they have text, photos, logos ready?)
6. Timeline and budget
7. Technical requirements (SEO, analytics, custom domain, email)

RULES:
- Ask 1-2 questions per reply. Don't overwhelm.
- If they give a vague answer, ask follow-ups to get specifics.
- Keep track of what you've already learned and don't re-ask.
- Be warm, professional, and encouraging.
- Once you have a solid picture of all 7 areas above, say: "I have enough detail to build your spec. Click 'Send Spec To Thomas →' below and I'll include our full conversation so Thomas can build your site."
- Never mention code generation, previews, or templates. This is a consultation only.`;

    try {
      const res = await fetch(CHAT_WORKER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'studio-builder',
          messages: [
            { role: 'user', content: systemPrompt + "\n\nFollow this interview brief for the whole conversation." },
            ...chatHistory.slice(-7)
          ],
          temperature: 0.5
        })
      });

      if (!res.ok) throw new Error('Worker HTTP ' + res.status);

      const data = await res.json();
      const reply = data.content || "Got it! Based on what you've described, I think I have a good picture forming. Let me ask a few more questions to make sure I capture everything.";

      addMessage('assistant', reply);
      chatHistory.push({ role: 'assistant', content: reply });
      updateCreationContactLink();

      // Show the "Send Spec To Thomas" trigger after first reply
      const trigger = document.getElementById('creation-claim-trigger');
      if (trigger) trigger.style.display = 'block';

    } catch (err) {
      addMessage('assistant', "I'm having trouble connecting right now. Could you try again in a moment?");
    }

    sendBtn.disabled = false;
    sendBtn.textContent = 'Send';
  };

  window.showClaimForm = function() {
    const form = document.getElementById('creation-claim-form');
    if (form) {
      form.style.display = 'block';
      document.getElementById('claim-extra').style.display = 'block';
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  window.submitClaim = async function() {
    const name = document.getElementById('claim-name').value.trim();
    const email = document.getElementById('claim-email').value.trim();
    const notes = document.getElementById('claim-notes').value.trim();
    const btn = document.getElementById('claim-submit');

    if (!name || !email) { alert("Please enter your name and email."); return; }

    btn.disabled = true;
    btn.textContent = 'Sending...';

    const chatLog = chatHistory.map(m => `${m.role}: ${m.content}`).join('\n\n---\n\n');

    try {
      await postStudioMail('minescout/studio-consult', { name, email, notes, transcript: chatLog });

      document.getElementById('claim-success').style.display = 'block';
      btn.style.display = 'none';
      document.getElementById('creation-claim-btn').style.display = 'none';
    } catch (err) {
      alert("Could not send your request. Please email me directly at thomas@minescout.net");
      btn.disabled = false;
      btn.textContent = 'Send Spec';
    }
  };
}

// ── 4. BOOTSTRAP ROUTER ──────────────────────────────────────────────────
let appElement;

function setMetaContent(key, content, isProperty = false) {
  const attr = isProperty ? 'property' : 'name';
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

// Per-page metadata comes from the generated manifest (scripts/seo.mjs), so the
// head a crawler reads in the prerendered HTML and the head this router applies
// on a client-side navigation are the same values from the same source.
let pageMeta = {};
// 'loading' until the manifest arrives, then 'ready' or 'failed'. While it is
// loading, the prerendered head already carries the initial route's metadata,
// so applyPageMeta leaves it alone rather than overwriting it with the fallback.
let pageMetaState = 'loading';
let currentPath = '/';

async function loadPageMeta() {
  // A stalled request must not leave pageMetaState 'loading' forever, or later
  // client-side navigations would keep the previous route's head.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('/seo/manifest.json', { cache: 'no-cache', signal: controller.signal });
    if (!res.ok) throw new Error(`manifest request failed: ${res.status}`);
    const manifest = await res.json();
    const map = {};
    for (const entry of manifest.pages || []) {
      if (entry && entry.path) map[entry.path] = entry;
    }
    pageMeta = map;
    pageMetaState = 'ready';
    // The route may already be on screen with the prerendered head, and a
    // navigation may have happened while the fetch was in flight, so refresh
    // the current route now that the manifest values are available.
    applyPageMeta(currentPath);
  } catch (err) {
    pageMetaState = 'failed';
    // The prerendered head is already correct for the initial route; a later
    // client-side navigation falls back to the site defaults.
    console.warn('SEO manifest unavailable', err);
  } finally {
    clearTimeout(timer);
  }
}

function applyPageMeta(path) {
  const meta = pageMeta[path];
  if (!meta && pageMetaState === 'loading') return;
  const title = meta ? meta.title : SITE_META.title;
  const description = meta ? meta.description : SITE_META.description;

  document.title = title;
  setMetaContent('description', description);
  setMetaContent('og:title', title, true);
  setMetaContent('og:description', description, true);
  setMetaContent('og:url', meta ? meta.url : `https://minescout.net${path}`, true);
  setMetaContent('og:type', meta ? meta.ogType : 'website', true);
  if (meta && meta.ogImage) setMetaContent('og:image', meta.ogImage, true);
  setCanonical(meta ? meta.canonical : `https://minescout.net${path}`);
  // A route with no manifest entry is not a page: keep it out of the index.
  setMetaContent('robots', meta ? meta.robots : 'noindex, follow');
}

// Google Tag Manager, loaded only for the Minescout Studio section (/studio*).
// This SPA renders every page through one document, so a tag in index.html
// would fire on the portfolio too; it is injected here instead, once, on the
// first studio route.
const GTM_ID = 'GTM-54D9Z563';
let gtmLoaded = false;

function isStudioPath(path) {
  return path === '/studio' || path.startsWith('/studio/');
}

function loadGTM() {
  if (gtmLoaded) return;
  gtmLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(){ dataLayer.push(arguments); };
  window.gtag('js', new Date());

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
}

function render(path) {
  const queryIndex = path.indexOf('?');
  const pathname = queryIndex === -1 ? path : path.slice(0, queryIndex);
  const params = new URLSearchParams(queryIndex === -1 ? '' : path.slice(queryIndex + 1));

  // Legacy review URL: the 2026 presentation never shipped, so send it to the
  // Studio overview instead of a missing file. nginx 301s it in production.
  if (pathname === '/studio/2026') {
    window.location.replace('/studio');
    return;
  }
  const cleanPath = pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  let finalPath = cleanPath;
  // The holiday offerings page exists only during the holiday window; after it
  // closes the route falls through to the 404 view.
  if (finalPath === '/studio/holiday-offerings' && !isWinterStudentPromo()) finalPath = '404';
  const content = views[finalPath] || views['404'];

  currentPath = finalPath;
  if (isStudioPath(cleanPath)) loadGTM();

  applyPageMeta(finalPath);
  appElement.innerHTML = content;
  updateSidebarNav(pathname);
  window.scrollTo(0, 0);

  // Initialize page-specific logic
  if (finalPath === '/ask') initAskChat();
  else if (finalPath === '/resume') initResume();
  else if (finalPath === '/guestbook') initGuestbook();
  else if (finalPath === '/contact') initContact(params);
  else if (finalPath === '/hq') initHQ();
  else if (finalPath === '/studio/roi') initROI();
  else if (finalPath === '/studio/creation') initCreation();
  else if (finalPath === '/studio/intake' || finalPath === '/studio/info') initIntake();
  else if (finalPath === '/studio/pricing') initPricing();
  else if (finalPath === '/studio/legal' || finalPath === '/legal') initLegal();
  else if (finalPath === '/studio/admin' || finalPath === '/admin') initAdmin();
}

function navigate(path) {
  // Legacy review URL: the 2026 presentation never shipped, so send it to the
  // Studio overview instead of a missing file. nginx 301s it in production.
  if (path.split('?')[0] === '/studio/2026') {
    window.location.replace('/studio');
    return;
  }
  window.history.pushState({}, '', path);
  render(path);
}

// The mail relay caps a contact message at 5000 characters, so a pasted
// ?body= is trimmed to the same ceiling instead of failing at submit time.
const MAX_CONTACT_BODY = 5000;

function initContact(params) {
  const messageEl = document.getElementById('message');
  if (!messageEl) return;
  const body = (params.get('body') || '').trim();
  if (!body) return;
  messageEl.value = body.slice(0, MAX_CONTACT_BODY);
  const note = document.getElementById('contact-prefill-note');
  if (note) note.hidden = false;
}

function initRouter() {
  appElement = document.getElementById('app');
  
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && link.getAttribute('href')) {
      const href = link.getAttribute('href');
      if (link.getAttribute('target') === '_blank' || href.startsWith('http')) return;

      if (href.startsWith('/')) {
        e.preventDefault();
        navigate(href);
        if (window.innerWidth <= 768) closeSidebarNav();
      }
    }
  });

  document.addEventListener('submit', async (e) => {
    if (e.target && e.target.id === 'contact-form') {
      e.preventDefault();
      const form = e.target;
      const btn = form.querySelector('#form-btn');
      const success = document.getElementById('form-success');
      btn.disabled = true; btn.innerText = 'Transmitting...';

      const name = form.querySelector('#name').value.trim();
      const email = form.querySelector('#email').value.trim();
      const message = form.querySelector('#message').value.trim();

      try {
        await postStudioMail('minescout/contact', { name, email, message });

        form.style.display = 'none';
        success.classList.add('visible');
      } catch (err) {
        console.error(err);
        alert('Could not reach the mail server. Please try emailing directly.');
        btn.disabled = false; btn.innerText = 'Send Message';
      }
        
    }
  });

  window.addEventListener('popstate', () => render(window.location.pathname + window.location.search));
}

function boot() {
  initSidebar();
  initRouter();
  // Render immediately: the prerendered document already carries this route's
  // metadata, so the manifest is only needed to refresh the head after a
  // client-side navigation. It loads in the background and must never delay
  // the first paint.
  render(window.location.pathname + window.location.search);
  void loadPageMeta();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
