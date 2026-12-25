/* ClinicRank demo MVP. Vanilla JS, no backend. All business data is sample data. */
(function () {
  'use strict';

  /* ---------- Sample data ---------- */
  const DEFAULTS = {
    physio: {
      name: 'Ahmedabad Physio Care',
      category: 'Physiotherapy',
      extraCategories: '',
      location: 'Satellite, Ahmedabad',
      owner: 'Demo Owner',
      phone: '+91 00000 00001',
      website: 'https://example.com/physio-care',
      appointmentUrl: '',
      description: 'Physiotherapy clinic in Ahmedabad offering treatment for pain and injuries.',
      holidayHours: false,
      reviewUrl: '',
      photos: 8,
      stars: { 5: 54, 4: 21, 3: 6, 2: 3, 1: 2 },
      services: [
        { name: 'Back pain physiotherapy', described: true },
        { name: 'Sports injury rehabilitation', described: false },
        { name: 'Post-surgery rehabilitation', described: false },
        { name: 'Neck and shoulder care', described: true }
      ],
      hours: 'Mon–Sat: 9:00 AM – 8:00 PM, Sunday closed',
      suggestedCategories: 'Sports injury clinic, Rehabilitation centre',
      reviews: [
        { author: 'Sample Patient A', rating: 5, daysAgo: 3, replied: false, text: 'The exercises were explained clearly and the staff were patient with my questions.' },
        { author: 'Sample Patient B', rating: 4, daysAgo: 9, replied: true, text: 'Good sessions and a clean clinic. Evening slots fill up quickly.' },
        { author: 'Sample Patient C', rating: 2, daysAgo: 16, replied: false, text: 'I had to wait 35 minutes past my appointment time.' },
        { author: 'Sample Patient D', rating: 5, daysAgo: 27, replied: false, text: 'Friendly team. They took time to plan my sessions.' },
        { author: 'Sample Patient E', rating: 3, daysAgo: 41, replied: true, text: 'Treatment was fine, but parking near the clinic is difficult.' }
      ]
    },
    dental: {
      name: 'Smile Dental Studio',
      category: 'Dental Clinic',
      extraCategories: 'Cosmetic dentist',
      location: 'Navrangpura, Ahmedabad',
      owner: 'Demo Owner',
      phone: '+91 00000 00002',
      website: 'https://example.com/smile-dental',
      appointmentUrl: '',
      description: 'Smile Dental Studio is a dental clinic in Navrangpura, Ahmedabad.',
      holidayHours: false,
      reviewUrl: '',
      photos: 14,
      stars: { 5: 101, 4: 27, 3: 7, 2: 4, 1: 3 },
      services: [
        { name: 'Root canal treatment', described: true },
        { name: 'Dental implants', described: false },
        { name: 'Teeth cleaning', described: true },
        { name: 'Braces and aligners', described: false },
        { name: 'Children’s dentistry', described: false }
      ],
      hours: 'Mon–Sat: 10:00 AM – 8:30 PM, Sunday closed',
      suggestedCategories: 'Dental implants periodontist, Orthodontist (only if a qualified specialist practises here)',
      reviews: [
        { author: 'Sample Patient F', rating: 5, daysAgo: 2, replied: false, text: 'The dentist explained each step before starting. I felt at ease.' },
        { author: 'Sample Patient G', rating: 5, daysAgo: 7, replied: true, text: 'Clean clinic and helpful reception team.' },
        { author: 'Sample Patient H', rating: 3, daysAgo: 13, replied: false, text: 'Treatment was good, but the cost estimate could have been clearer.' },
        { author: 'Sample Patient I', rating: 4, daysAgo: 22, replied: false, text: 'Easy to book. Short wait before my cleaning.' },
        { author: 'Sample Patient J', rating: 1, daysAgo: 35, replied: true, text: 'My appointment was moved twice at short notice.' }
      ]
    }
  };

  // keyword, intent, relevance, location, opportunity, category
  const KEYWORDS = {
    physio: [
      ['Physiotherapy clinic near me', 'Local', 'High', 'Near searcher', 'High', 'General'],
      ['Back pain treatment Ahmedabad', 'Transactional', 'High', 'Ahmedabad', 'High', 'Pain care'],
      ['Sports injury physiotherapy', 'Transactional', 'High', 'Ahmedabad', 'High', 'Sports'],
      ['Physiotherapist in Satellite', 'Local', 'High', 'Satellite', 'High', 'General'],
      ['Knee pain physiotherapy Ahmedabad', 'Transactional', 'High', 'Ahmedabad', 'Medium', 'Pain care'],
      ['Post surgery rehabilitation Ahmedabad', 'Transactional', 'High', 'Ahmedabad', 'Medium', 'Rehabilitation'],
      ['Frozen shoulder exercises', 'Informational', 'Medium', 'Ahmedabad', 'Medium', 'Pain care'],
      ['Home visit physiotherapy Ahmedabad', 'Transactional', 'Medium', 'Ahmedabad', 'Medium', 'Rehabilitation'],
      ['How physiotherapy helps neck pain', 'Informational', 'Medium', 'Any', 'Low', 'Pain care'],
      ['Physiotherapy fees in Ahmedabad', 'Commercial', 'Medium', 'Ahmedabad', 'Low', 'General']
    ],
    dental: [
      ['Dentist near me', 'Local', 'High', 'Near searcher', 'High', 'General'],
      ['Dental clinic Ahmedabad', 'Local', 'High', 'Ahmedabad', 'High', 'General'],
      ['Root canal treatment Ahmedabad', 'Transactional', 'High', 'Ahmedabad', 'High', 'Restorative'],
      ['Dentist in Navrangpura', 'Local', 'High', 'Navrangpura', 'High', 'General'],
      ['Dental implants Ahmedabad', 'Commercial', 'High', 'Ahmedabad', 'Medium', 'Restorative'],
      ['Teeth cleaning near me', 'Transactional', 'High', 'Near searcher', 'Medium', 'Preventive'],
      ['Braces cost Ahmedabad', 'Commercial', 'Medium', 'Ahmedabad', 'Medium', 'Orthodontics'],
      ['Kids dentist Ahmedabad', 'Local', 'Medium', 'Ahmedabad', 'Medium', 'Preventive'],
      ['Why do gums bleed while brushing', 'Informational', 'Medium', 'Any', 'Low', 'Preventive'],
      ['Aligners vs braces', 'Informational', 'Medium', 'Any', 'Low', 'Orthodontics']
    ]
  };

  const STORE_KEY = 'clinicrank.v1';
  const PAGES = ['overview', 'audit', 'keywords', 'reviews', 'studio', 'analytics', 'settings'];
  const LEVEL = { High: 3, Medium: 2, Low: 1 };

  /* ---------- State and storage ---------- */
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const emptyState = () => ({ business: 'physio', profiles: {}, audits: {}, shortlist: {}, content: {}, invites: {}, replies: {} });

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      const state = Object.assign(emptyState(), saved || {});
      if (!DEFAULTS[state.business]) state.business = 'physio';
      return state;
    } catch (error) {
      return emptyState();
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      return false; // Private mode or blocked storage: the demo keeps working in memory.
    }
  }

  let state = loadState();
  const ui = {
    page: 'overview',
    filters: { q: '', category: 'All', intent: 'All', opportunity: 'All', saved: false },
    priority: 'All',
    reviewFilter: 'All',
    studio: null,
    range: 28,
    metric: 'views',
    auditRun: 0,
    auditTimer: null
  };
  let charts = [];

  /* ---------- Helpers ---------- */
  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (name) => `<i data-lucide="${name}" aria-hidden="true"></i>`;
  const number = (value) => value.toLocaleString('en-IN');
  const bizId = () => state.business;
  const business = (id = bizId()) => Object.assign(clone(DEFAULTS[id]), state.profiles[id] || {});
  const formatDate = (date) => date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const daysAgo = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return d; };
  const levelPill = (level) => `<span class="pill pill-${level.toLowerCase()}">${level}</span>`;
  const stars = (rating) => `<span class="stars" role="img" aria-label="${rating} out of 5 stars">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</span>`;
  const options = (list, selected) => list.map((o) => `<option${o === selected ? ' selected' : ''}>${esc(o)}</option>`).join('');

  function refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function copyText(text, message) {
    if (!text.trim()) return toast('There is nothing to copy yet.');
    const fallback = () => {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
      area.remove();
      toast(ok ? message : 'Copy was blocked. Please select the text and copy it.');
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast(message), fallback);
    } else {
      fallback();
    }
  }

  function reviewStats(b) {
    const total = Object.values(b.stars).reduce((a, n) => a + n, 0);
    const sum = Object.entries(b.stars).reduce((a, [star, n]) => a + Number(star) * n, 0);
    return { total, average: (sum / total).toFixed(1) };
  }

  const isReplied = (id, index) => business(id).reviews[index].replied || Boolean((state.replies[id] || {})[index]);
  const unrepliedCount = (b, id) => b.reviews.filter((r, i) => !isReplied(id, i)).length;

  /* ---------- Audit engine (rule based) ---------- */
  function generateAudit(id = bizId()) {
    const b = business(id);
    const categories = b.extraCategories.split(',').map((s) => s.trim()).filter(Boolean);
    const described = b.services.filter((s) => s.described).length;
    const unreplied = unrepliedCount(b, id);
    const length = b.description.trim().length;
    const checks = [
      {
        area: 'Business description', icon: 'file-text', max: 18, priority: 'High', fix: 'settings',
        score: length >= 250 ? 18 : length >= 120 ? 12 : length > 0 ? 6 : 0,
        found: `The description has ${length} characters.`,
        issue: 'Description is too short to explain your services and area',
        action: 'Write at least 250 characters covering your main services, neighbourhood and how to book. Google allows up to 750.'
      },
      {
        area: 'Business categories', icon: 'tags', max: 10, priority: 'Medium', fix: 'settings',
        score: categories.length ? 10 : 4,
        found: `Primary: ${b.category}. Additional: ${categories.length ? categories.join(', ') : 'none'}.`,
        issue: 'No additional categories selected',
        action: `Consider only categories that truly describe your practice, such as: ${b.suggestedCategories}.`
      },
      {
        area: 'Services', icon: 'list-checks', max: 16, priority: 'High', fix: 'studio',
        score: Math.round((16 * described) / b.services.length),
        found: `${described} of ${b.services.length} services have a description.`,
        issue: `${b.services.length - described} services have no description`,
        action: `Add a short, factual description for: ${b.services.filter((s) => !s.described).map((s) => s.name).join(', ')}.`
      },
      {
        area: 'Business hours', icon: 'clock', max: 10, priority: 'Medium', fix: 'settings',
        score: b.holidayHours ? 10 : 6,
        found: `${b.hours}. Holiday hours ${b.holidayHours ? 'are set' : 'are not set'}.`,
        issue: 'Holiday hours are not set',
        action: 'Confirm hours for upcoming public holidays, including New Year, so patients do not arrive to a closed clinic.'
      },
      {
        area: 'Contact details', icon: 'phone', max: 14, priority: 'High', fix: 'settings',
        score: (b.phone.trim() ? 5 : 0) + (b.website.trim() ? 4 : 0) + (b.appointmentUrl.trim() ? 5 : 0),
        found: `Phone ${b.phone.trim() ? 'added' : 'missing'}, website ${b.website.trim() ? 'added' : 'missing'}, appointment link ${b.appointmentUrl.trim() ? 'added' : 'missing'}.`,
        issue: 'Contact or booking details are incomplete',
        action: 'Add a phone number, website and direct appointment link so patients can act straight from your profile.'
      },
      {
        area: 'Photos', icon: 'image', max: 14, priority: 'Medium', fix: 'studio',
        score: Math.min(14, Math.round((14 * b.photos) / 25)),
        found: `${b.photos} photos on the sample profile (demo target: 25).`,
        issue: 'Too few photos of the clinic',
        action: 'Add recent photos of the entrance, reception, treatment rooms and team. Get written consent before showing any patient.'
      },
      {
        area: 'Reviews', icon: 'message-square', max: 18, priority: unreplied >= 3 ? 'High' : 'Low', fix: 'reviews',
        score: 18 - Math.min(12, unreplied * 3),
        found: `${reviewStats(b).average} average from ${reviewStats(b).total} reviews. ${unreplied} recent sample reviews have no reply.`,
        issue: `${unreplied} recent reviews are waiting for a reply`,
        action: 'Reply politely to every review, positive or critical, without mentioning any patient’s health details.'
      }
    ];
    checks.forEach((c) => { c.passed = c.score === c.max; });
    const issues = checks.filter((c) => !c.passed).sort((a, z) => LEVEL[z.priority] - LEVEL[a.priority] || (z.max - z.score) - (a.max - a.score));
    return { score: checks.reduce((a, c) => a + c.score, 0), checks, issues };
  }

  /* ---------- Shared page parts ---------- */
  const pageHead = (title, subtitle, extra = '') => `<div class="page-head"><div><h1>${title}</h1><p>${subtitle}</p></div>${extra}</div>`;
  const stat = (iconName, label, value, sub) => `<div class="card stat"><div class="label">${icon(iconName)}${label}</div><div class="value">${value}</div><div class="sub">${sub}</div></div>`;
  const scoreRing = (score) => {
    const color = score >= 80 ? 'var(--green)' : score >= 55 ? '#c98a1b' : 'var(--red)';
    return `<div class="score" style="--value:${score};--color:${color}" role="img" aria-label="Demo profile health score ${score} out of 100"><div><strong>${score}</strong><small>out of 100 · demo</small></div></div>`;
  };
  const fixLabel = { settings: 'Update profile', studio: 'Create content', reviews: 'Open reviews' };

  /* ---------- Pages ---------- */
  function renderOverview() {
    const b = business();
    const audit = generateAudit();
    const reviews = reviewStats(b);
    const high = KEYWORDS[bizId()].filter((k) => k[4] === 'High');
    return `${pageHead('Overview', 'Where your clinic stands and what to do next. <strong>All figures are demo data.</strong>')}
    <div class="stack">
      <section class="card hero">
        <div class="hero-info">
          <p class="eyebrow">Sample business</p>
          <h2>${esc(b.name)}</h2>
          <div class="hero-meta"><span>${icon('stethoscope')}${esc(b.category)}</span><span>${icon('map-pin')}${esc(b.location)}</span></div>
          <p>Your demo profile has <strong>${audit.issues.length} areas to improve</strong>. A fuller, clearer profile helps patients choose with confidence.</p>
          <div class="actions" style="margin-top:14px"><a class="btn" href="#audit">${icon('scan-search')}See the audit</a></div>
        </div>
        ${scoreRing(audit.score)}
      </section>
      <div class="grid cols-4">
        ${stat('gauge', 'Profile health', audit.score + '/100', 'Demo score')}
        ${stat('star', 'Google rating', reviews.average + ' ★', 'Sample data')}
        ${stat('messages-square', 'Total reviews', number(reviews.total), 'Sample data')}
        ${stat('search', 'Keyword opportunities', high.length, 'High priority · illustrative')}
      </div>
      <section class="card">
        <div class="card-head"><h2>2-minute tour</h2><span class="muted small">Follow these four steps</span></div>
        <div class="steps">
          <a class="step" href="#audit"><b>STEP 1</b><strong>Find problems</strong><span>Run the profile audit</span></a>
          <a class="step" href="#keywords"><b>STEP 2</b><strong>See searches</strong><span>What patients may type</span></a>
          <a class="step" href="#reviews"><b>STEP 3</b><strong>Earn trust</strong><span>Ask for honest reviews</span></a>
          <a class="step" href="#studio"><b>STEP 4</b><strong>Stay visible</strong><span>Draft a clinic post</span></a>
        </div>
      </section>
      <div class="grid cols-main">
        <section class="card">
          <div class="card-head"><h2>Recommended actions</h2><a href="#audit" class="small">View full audit</a></div>
          <ul class="list">${audit.issues.slice(0, 4).map((c) => `<li><div class="grow"><h3>${esc(c.issue)}</h3><p class="muted small">${esc(c.action)}</p></div>${levelPill(c.priority)}<a class="btn btn-ghost btn-sm" href="#${c.fix}">${fixLabel[c.fix]}</a></li>`).join('') || '<li>Everything in the demo checklist is complete.</li>'}</ul>
        </section>
        <section class="card">
          <div class="card-head"><h2>Local keyword opportunities</h2><a href="#keywords" class="small">View all</a></div>
          <ul class="list">${high.map((k) => `<li><div class="grow"><strong>${esc(k[0])}</strong><div class="muted small">${k[1]} intent · ${esc(k[3])}</div></div>${levelPill(k[4])}</li>`).join('')}</ul>
          <p class="muted small" style="margin-top:12px">Illustrative data, not real search volume.</p>
        </section>
      </div>
    </div>`;
  }

  function auditReport() {
    const audit = generateAudit();
    const shown = audit.issues.filter((c) => ui.priority === 'All' || c.priority === ui.priority);
    return `<div class="stack">
      <section class="card hero">
        <div class="hero-info">
          <p class="eyebrow">Sample audit report</p>
          <h2>${audit.issues.length ? `${audit.issues.length} improvement opportunities found` : 'All demo checks passed'}</h2>
          <p class="muted">Last run ${esc(state.audits[bizId()])}. The report follows your current demo profile.</p>
          <div class="actions" style="margin-top:12px">${['High', 'Medium', 'Low'].map((l) => `<span class="pill pill-${l.toLowerCase()}">${audit.issues.filter((c) => c.priority === l).length} ${l}</span>`).join('')}</div>
        </div>
        ${scoreRing(audit.score)}
      </section>
      <section class="card">
        <div class="card-head"><h2>Issues and recommendations</h2>
          <div class="tabs" role="group" aria-label="Filter by priority">${['All', 'High', 'Medium', 'Low'].map((l) => `<button class="tab${ui.priority === l ? ' active' : ''}" aria-pressed="${ui.priority === l}" data-action="priority" data-value="${l}">${l}</button>`).join('')}</div>
        </div>
        <ul class="list">${shown.map((c) => `<li><div class="grow"><p class="eyebrow">${c.area}</p><h3>${esc(c.issue)}</h3><p class="muted small">Found: ${esc(c.found)}</p><p><strong>Do this:</strong> ${esc(c.action)}</p></div>${levelPill(c.priority)}<a class="btn btn-ghost btn-sm" href="#${c.fix}">${fixLabel[c.fix]}</a></li>`).join('') || '<li class="muted">No issues at this priority.</li>'}</ul>
      </section>
      <section class="card">
        <div class="card-head"><h2>Profile checklist</h2></div>
        <div class="grid cols-2">${audit.checks.map((c) => `<div><div class="card-head" style="margin-bottom:6px"><h3 style="display:flex;gap:8px;align-items:center">${icon(c.icon)}${c.area}</h3><span class="pill ${c.passed ? 'pill-good' : ''}">${c.score}/${c.max}</span></div><div class="progress"><span style="width:${(c.score / c.max) * 100}%"></span></div><p class="muted small" style="margin-top:6px">${esc(c.found)}</p></div>`).join('')}</div>
      </section>
    </div>`;
  }

  function renderAudit() {
    const b = business();
    const hasRun = Boolean(state.audits[bizId()]);
    return `${pageHead('AI Business Audit', `Checks the sample profile of ${esc(b.name)}. This demo uses built-in rules, not a live AI model.`, `<button class="btn" id="run-audit" data-action="run-audit">${icon('sparkles')}Run AI Audit</button>`)}
    <div id="audit-area">${hasRun ? auditReport() : `<section class="card empty">${icon('scan-search')}<h2>No audit yet</h2><p>Press “Run AI Audit” to check the description, categories, services, hours, contact details, photos and reviews.</p></section>`}</div>`;
  }

  function runAudit() {
    const run = ++ui.auditRun;
    const id = bizId();
    const stages = ['Reading business description', 'Checking categories and services', 'Reviewing hours and contact details', 'Looking at photos and reviews', 'Preparing recommendations'];
    const button = $('#run-audit');
    button.disabled = true;
    $('#audit-area').innerHTML = `<section class="card loading" role="status"><div class="spinner"></div><h2>Auditing your profile…</h2><p class="muted" id="audit-stage">${stages[0]}</p><div class="progress"><span id="audit-bar"></span></div></section>`;
    let step = 0;
    const next = () => {
      if (run !== ui.auditRun) return;
      if (step < stages.length) {
        $('#audit-stage').textContent = stages[step];
        $('#audit-bar').style.width = `${((step + 1) / stages.length) * 100}%`;
        step += 1;
        ui.auditTimer = setTimeout(next, 480);
        return;
      }
      state.audits[id] = formatDate(new Date());
      saveSettings();
      ui.priority = 'All';
      $('#audit-area').innerHTML = auditReport();
      button.disabled = false;
      refreshIcons();
      toast('Audit complete');
    };
    next();
  }

  function cancelAudit() {
    ui.auditRun += 1;
    clearTimeout(ui.auditTimer);
  }

  function filterKeywords() {
    const f = ui.filters;
    const saved = state.shortlist[bizId()] || [];
    const q = f.q.trim().toLowerCase();
    return KEYWORDS[bizId()].filter((k) =>
      (!q || k[0].toLowerCase().includes(q)) &&
      (f.category === 'All' || k[5] === f.category) &&
      (f.intent === 'All' || k[1] === f.intent) &&
      (f.opportunity === 'All' || k[4] === f.opportunity) &&
      (!f.saved || saved.includes(k[0])));
  }

  function keywordResults() {
    const list = filterKeywords();
    const saved = state.shortlist[bizId()] || [];
    const count = `<p class="muted small" style="margin-bottom:8px">${list.length} of ${KEYWORDS[bizId()].length} keywords · ${saved.length} shortlisted</p>`;
    if (!list.length) return `${count}<div class="empty"><p>No keywords match these filters.</p><button class="btn btn-ghost" data-action="clear-filters" style="margin-top:12px">Clear filters</button></div>`;
    return `${count}<table><thead><tr><th>Keyword</th><th>Search intent</th><th>Relevance</th><th>Location</th><th>Opportunity</th><th>Actions</th></tr></thead><tbody>${list.map((k) => {
      const isSaved = saved.includes(k[0]);
      return `<tr><td data-label="Keyword"><div><strong>${esc(k[0])}</strong><div class="muted small">${k[5]}</div></div></td><td data-label="Intent">${k[1]}</td><td data-label="Relevance">${k[2]}</td><td data-label="Location">${esc(k[3])}</td><td data-label="Opportunity">${levelPill(k[4])}</td>
      <td data-label="Actions"><span class="actions"><button class="btn btn-ghost btn-sm" data-action="toggle-keyword" data-value="${esc(k[0])}" aria-pressed="${isSaved}">${isSaved ? 'Saved ✓' : 'Save'}</button><button class="btn btn-ghost btn-sm" data-action="use-keyword" data-value="${esc(k[0])}">Write post</button></span></td></tr>`;
    }).join('')}</tbody></table>`;
  }

  function renderKeywords() {
    const f = ui.filters;
    const unique = (i) => ['All', ...new Set(KEYWORDS[bizId()].map((k) => k[i]))];
    return `${pageHead('Keyword Research', 'Local searches that match your services.', `<button class="btn btn-ghost" data-action="copy-shortlist">${icon('copy')}Copy shortlist</button>`)}
    <div class="stack">
      <p class="notice"><strong>Illustrative data.</strong> Relevance and opportunity levels are examples. No real search volume or keyword difficulty is shown.</p>
      <section class="card">
        <div class="filters">
          <label class="field"><span>Search keywords</span><input type="search" id="kw-q" value="${esc(f.q)}" placeholder="e.g. back pain"></label>
          <label class="field"><span>Category</span><select id="kw-category">${options(unique(5), f.category)}</select></label>
          <label class="field"><span>Intent</span><select id="kw-intent">${options(unique(1), f.intent)}</select></label>
          <label class="field"><span>Opportunity</span><select id="kw-opportunity">${options(['All', 'High', 'Medium', 'Low'], f.opportunity)}</select></label>
        </div>
        <div class="tabs" role="group" aria-label="Keyword list" style="margin-bottom:12px">
          <button class="tab${f.saved ? '' : ' active'}" aria-pressed="${!f.saved}" data-action="kw-view" data-value="all">All keywords</button>
          <button class="tab${f.saved ? ' active' : ''}" aria-pressed="${f.saved}" data-action="kw-view" data-value="saved">Shortlist</button>
        </div>
        <div id="kw-results">${keywordResults()}</div>
      </section>
    </div>`;
  }

  /* ---------- Reviews ---------- */
  function reviewLink() {
    const b = business();
    return b.reviewUrl || `https://example.com/demo-review/${bizId()}`;
  }

  function generateReviewMessage(patient, tone) {
    const b = business();
    const name = patient.trim() ? ` ${patient.trim()}` : '';
    const link = reviewLink();
    if (tone === 'Short') return `Hi${name}, thank you for visiting ${b.name}. If you would like to share honest feedback, here is the link: ${link}`;
    if (tone === 'Formal') return `Dear${name || ' Patient'},\n\nThank you for visiting ${b.name}. We would value your honest feedback about your experience, whether positive or critical. Sharing a review is entirely optional.\n\nReview link: ${link}\n\nRegards,\n${b.name}`;
    return `Hi${name}! Thank you for visiting ${b.name}. Your honest feedback, good or bad, helps us improve and helps others choose. If you have a minute (no obligation), you can share it here: ${link}`;
  }

  function inviteWarnings(text) {
    const plain = text.replace(/https?:\/\/\S+/g, '');
    const warnings = [];
    if (/(\b(5|five)[\s-]*stars?\b|★|positive review|good review|great review)/i.test(plain)) warnings.push('Do not ask for a particular rating or a positive review.');
    if (/\b(discount|free|gift|voucher|cashback|reward|offer|coupon|prize)s?\b/i.test(plain)) warnings.push('Do not offer anything in return for a review.');
    if (/\bif you (were|are|had)\b[^.!?]*\b(happy|satisfied|good|great|enjoyed)/i.test(plain)) warnings.push('Do not invite only happy patients. Ask everyone in the same way.');
    return warnings;
  }

  function replyDraft(review) {
    const b = business();
    if (review.rating >= 4) return `Thank you for taking the time to share your feedback. We appreciate your kind words and will pass them on to our team.\n\n– ${b.name}`;
    if (review.rating === 3) return `Thank you for your honest feedback. We are glad to hear what worked and take note of what could be better. Please call us on ${b.phone || 'the clinic number'} if you would like to tell us more.\n\n– ${b.name}`;
    return `Thank you for telling us about this. We are sorry to hear you were disappointed. We would like to understand what happened, so please call us on ${b.phone || 'the clinic number'} to speak with us privately.\n\n– ${b.name}`;
  }

  function reviewList() {
    const b = business();
    const list = b.reviews.map((r, i) => ({ r, i, replied: isReplied(bizId(), i) }))
      .filter((x) => ui.reviewFilter === 'All' || (ui.reviewFilter === 'Needs reply' ? !x.replied : x.replied));
    if (!list.length) return '<p class="empty">No reviews in this view.</p>';
    return `<ul class="list">${list.map(({ r, i, replied }) => {
      const stored = (state.replies[bizId()] || {})[i];
      return `<li class="review"><div class="review-top"><span><strong>${r.author}</strong> ${stars(r.rating)}</span><span class="muted small">${formatDate(daysAgo(r.daysAgo))} · Sample review</span></div>
      <p>${esc(r.text)}</p>
      <div class="actions"><span class="pill ${replied ? 'pill-good' : 'pill-medium'}">${replied ? 'Replied (demo)' : 'Needs reply'}</span>
      ${replied && !stored ? '' : `<button class="btn btn-ghost btn-sm" data-action="draft-reply" data-index="${i}">${icon('pen-line')}${stored ? 'View reply' : 'Draft response'}</button>`}</div>
      <div id="reply-${i}" hidden style="margin-top:10px">
        <label class="field"><span>Response draft (edit before posting)</span><textarea rows="5" id="reply-text-${i}">${esc(stored || replyDraft(r))}</textarea></label>
        <div class="actions" style="margin-top:8px"><button class="btn btn-sm" data-action="copy-reply" data-index="${i}">${icon('copy')}Copy</button><button class="btn btn-ghost btn-sm" data-action="mark-replied" data-index="${i}">Mark as replied</button><button class="btn btn-ghost btn-sm" data-action="draft-reply" data-index="${i}">Close</button></div>
      </div></li>`;
    }).join('')}</ul>`;
  }

  function renderReviews() {
    const b = business();
    const stats = reviewStats(b);
    const invite = state.invites[bizId()] || { patient: '', tone: 'Friendly', text: generateReviewMessage('', 'Friendly'), link: reviewLink() };
    // Keep a saved message in step with the current review link.
    const text = invite.link && invite.link !== reviewLink() ? invite.text.split(invite.link).join(reviewLink()) : invite.text;
    const qr = makeQr(reviewLink());
    return `${pageHead('Review Management', 'Ask every patient for honest feedback and reply with care. Sample data.')}
    <div class="stack">
      <div class="grid cols-3">
        ${stat('messages-square', 'Total reviews', number(stats.total), 'Sample data')}
        ${stat('star', 'Average rating', stats.average + ' ★', 'Sample data')}
        <div class="card"><h3>Rating spread</h3>${[5, 4, 3, 2, 1].map((s) => `<div class="bar-row"><span>${s} ★</span><div class="progress"><span style="width:${(b.stars[s] / stats.total) * 100}%"></span></div><span>${b.stars[s]}</span></div>`).join('')}</div>
      </div>
      <div class="grid cols-2">
        <section class="card">
          <div class="card-head"><h2>Review QR code</h2><span class="pill ${b.reviewUrl ? 'pill-good' : 'pill-demo'}">${b.reviewUrl ? 'Your configured link' : 'DEMO LINK – not a real review page'}</span></div>
          <div class="qr-box">
            <div class="qr">${qr || '<p class="small">This link is too long for the QR code. Use a shorter Google review link.</p>'}</div>
            <div class="grow" style="min-width:180px">
              <p class="url">${esc(reviewLink())}</p>
              <p class="muted small" style="margin:8px 0 12px">${b.reviewUrl ? 'Test the code with your phone before printing.' : 'Add your real Google review link in Settings before printing.'}</p>
              <div class="actions">${qr ? `<button class="btn btn-sm" data-action="download-qr">${icon('download')}Download QR</button>` : ''}<button class="btn btn-ghost btn-sm" data-action="copy-link">${icon('link')}Copy link</button><a class="btn btn-ghost btn-sm" href="#settings">Set link</a></div>
            </div>
          </div>
        </section>
        <section class="card">
          <div class="card-head"><h2>Our review policy</h2>${icon('shield-check')}</div>
          <ul class="checks">
            <li>Patients are free to leave honest feedback.</li>
            <li>We never pre-select 5 stars.</li>
            <li>We never filter patients by how they feel.</li>
            <li>We never reward positive reviews.</li>
            <li>No review is published without the patient’s approval. Patients write and post it themselves.</li>
          </ul>
        </section>
      </div>
      <section class="card">
        <div class="card-head"><h2>Review invitation message</h2></div>
        <div class="grid cols-2">
          <label class="field"><span>Patient first name (optional)</span><input id="inv-name" maxlength="40" value="${esc(invite.patient)}" placeholder="Leave blank for a general message"></label>
          <label class="field"><span>Style</span><select id="inv-tone">${options(['Friendly', 'Short', 'Formal'], invite.tone)}</select></label>
        </div>
        <label class="field" style="margin-top:12px"><span>Message (editable)</span><textarea id="inv-text" rows="6">${esc(text)}</textarea></label>
        <div id="inv-warning" class="notice notice-warn" style="margin-top:10px" role="alert" ${inviteWarnings(text).length ? '' : 'hidden'}>${esc(inviteWarnings(text).join(' '))}</div>
        <div class="actions" style="margin-top:12px"><button class="btn" data-action="make-invite">${icon('refresh-cw')}Generate message</button><button class="btn btn-ghost" id="inv-copy" data-action="copy-invite" ${inviteWarnings(text).length ? 'disabled' : ''}>${icon('copy')}Copy message</button></div>
      </section>
      <section class="card">
        <div class="card-head"><h2>Recent reviews</h2>
          <div class="tabs" role="group" aria-label="Filter reviews">${['All', 'Needs reply', 'Replied'].map((f) => `<button class="tab${ui.reviewFilter === f ? ' active' : ''}" aria-pressed="${ui.reviewFilter === f}" data-action="review-filter" data-value="${f}">${f}</button>`).join('')}</div>
        </div>
        <div id="review-list">${reviewList()}</div>
      </section>
    </div>`;
  }

  function saveInvite() {
    state.invites[bizId()] = { patient: $('#inv-name').value, tone: $('#inv-tone').value, text: $('#inv-text').value, link: reviewLink() };
    saveSettings();
    const warnings = inviteWarnings($('#inv-text').value);
    $('#inv-warning').hidden = !warnings.length;
    $('#inv-warning').textContent = warnings.join(' ');
    $('#inv-copy').disabled = warnings.length > 0;
  }

  /* ---------- Marketing studio ---------- */
  const CONTENT_TYPES = { post: 'Google Business Profile post', promo: 'Service promotion', education: 'Educational content', announcement: 'Clinic announcement' };

  function generateContent(type, input) {
    const { name, service, location, description } = input;
    const note = description ? `${description.replace(/[.!?\s]+$/, '')}.\n\n` : '';
    const phone = business().phone;
    const contact = phone ? `call ${phone}` : 'contact the clinic';
    const templates = {
      post: `${service} at ${name}, ${location}\n\n${note}Looking for ${service.toLowerCase()} in ${location}? Our team will listen to your concerns, assess your needs and explain the options.\n\nTo book a visit, ${contact}.`,
      promo: `Now booking: ${service}\n\n${note}${name} offers ${service.toLowerCase()} in ${location}. Ask us about appointment times, what a visit involves and the fees.\n\nTo enquire, ${contact}.`,
      education: `Understanding ${service.toLowerCase()}\n\n${note}If you are considering ${service.toLowerCase()}, it helps to ask:\n• What does the assessment involve?\n• What are the options, benefits and risks?\n• How many visits might be needed?\n• What should I do between visits?\n\nEvery person is different. This is general information, not medical advice. ${name} in ${location} can discuss your situation; ${contact}.`,
      announcement: `An update from ${name}\n\n${note}We would like to share news about ${service.toLowerCase()} at our ${location} clinic. For timings and details, ${contact}.\n\nThank you for being part of our community.`
    };
    return templates[type];
  }

  function claimWarnings(text) {
    return /(guarantee|\bcure[sd]?\b|painless|pain[\s-]?free|100\s?%|\bbest\b|no\.?\s?1\b|#1|permanent(ly)?|instant(ly)?|risk[\s-]?free)/i.test(text)
      ? 'Check this text: words such as “guarantee”, “cure”, “painless”, “best” or “100%” can be unsupported medical claims.' : '';
  }

  function studioDraft() {
    const id = bizId();
    const b = business();
    const saved = state.content[id];
    if (saved) return saved;
    const input = { name: b.name, service: b.services[0].name, location: b.location, description: '' };
    return { type: 'post', input, text: generateContent('post', input) };
  }

  function renderStudio() {
    const b = business();
    const draft = ui.studio || studioDraft();
    ui.studio = draft;
    const i = draft.input;
    return `${pageHead('AI Marketing Studio', 'Draft clinic content from ready-made templates, then edit it. No live AI model is used in this demo.')}
    <div class="grid cols-main">
      <section class="card stack">
        <div class="tabs" role="group" aria-label="Content type">${Object.entries(CONTENT_TYPES).map(([key, label]) => `<button class="tab${draft.type === key ? ' active' : ''}" aria-pressed="${draft.type === key}" data-action="content-type" data-value="${key}">${label}</button>`).join('')}</div>
        <form id="studio-form" class="stack" novalidate>
          <div class="grid cols-2">
            <label class="field"><span>Business name</span><input name="name" maxlength="80" required value="${esc(i.name)}"></label>
            <label class="field"><span>Service name</span><input name="service" maxlength="80" required value="${esc(i.service)}" list="service-list"></label>
          </div>
          <datalist id="service-list">${b.services.map((s) => `<option value="${esc(s.name)}"></option>`).join('')}</datalist>
          <label class="field"><span>Target location</span><input name="location" maxlength="80" required value="${esc(i.location)}"></label>
          <label class="field"><span>Short description (optional)</span><textarea name="description" rows="2" maxlength="300" placeholder="e.g. Evening appointments are available on weekdays">${esc(i.description)}</textarea></label>
          <div class="actions"><button class="btn" type="submit">${icon('sparkles')}Generate</button></div>
        </form>
        <label class="field"><span>Generated text (editable)</span><textarea id="content-text" rows="12">${esc(draft.text)}</textarea><small id="char-count"></small></label>
        <div id="claim-warning" class="notice notice-warn" role="alert" hidden></div>
        <div class="actions"><button class="btn" data-action="copy-content">${icon('copy')}Copy</button><button class="btn btn-ghost" data-action="save-content">${icon('save')}Save draft</button></div>
      </section>
      <section class="card">
        <div class="card-head"><h2>Preview</h2><span class="pill">Not published</span></div>
        <div class="preview">
          <div class="preview-head"><span class="avatar" id="pv-avatar"></span><div><strong id="pv-name"></strong><div class="muted small" id="pv-type"></div></div></div>
          <div class="preview-art" id="pv-art"></div>
          <div class="preview-body" id="pv-body"></div>
        </div>
        <p class="muted small" style="margin-top:12px">Before posting, check facts, fees and the advertising rules that apply to your profession.</p>
      </section>
    </div>`;
  }

  const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'CO';

  function updatePreview() {
    const d = ui.studio;
    d.text = $('#content-text').value;
    $('#pv-avatar').textContent = initials(d.input.name);
    $('#pv-name').textContent = d.input.name;
    $('#pv-type').textContent = `${CONTENT_TYPES[d.type]} · ${d.input.location}`;
    $('#pv-art').textContent = d.input.service;
    $('#pv-body').textContent = d.text;
    $('#char-count').textContent = `${d.text.length} characters${d.text.length > 1500 ? ' – over the 1,500 limit for a Google post' : ' (Google posts allow up to 1,500)'}`;
    const warning = claimWarnings(d.text);
    $('#claim-warning').textContent = warning;
    $('#claim-warning').hidden = !warning;
  }

  function readStudioForm() {
    const data = new FormData($('#studio-form'));
    const input = {};
    ['name', 'service', 'location', 'description'].forEach((key) => { input[key] = String(data.get(key)).trim(); });
    return input;
  }

  function createContent() {
    const input = readStudioForm();
    const missing = ['name', 'service', 'location'].filter((key) => !input[key]);
    ['name', 'service', 'location'].forEach((key) => $(`#studio-form [name="${key}"]`).setAttribute('aria-invalid', String(missing.includes(key))));
    if (missing.length) return toast('Please fill in business name, service and location.');
    ui.studio.input = input;
    $('#content-text').value = generateContent(ui.studio.type, input);
    updatePreview();
    toast('Draft generated');
  }

  /* ---------- Analytics ---------- */
  const METRICS = { views: ['Profile views', 'eye'], searches: ['Search interactions', 'search'], web: ['Website clicks', 'mouse-pointer-click'], calls: ['Call clicks', 'phone'] };

  // Repeatable pseudo-random sample series: same numbers on every load.
  function dailySeries(id, metric) {
    const base = { physio: { views: 42, searches: 27, web: 6, calls: 4 }, dental: { views: 66, searches: 41, web: 10, calls: 7 } }[id][metric];
    let seed = Array.from(id + metric).reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7);
    return Array.from({ length: 180 }, (_, day) => {
      seed = (seed * 48271) % 2147483647;
      const noise = seed / 2147483647;
      const weekly = day % 7 === 6 ? 0.65 : 1;
      return Math.max(0, Math.round(base * (0.85 + day / 900) * weekly * (0.75 + noise * 0.5)));
    });
  }

  // New sample reviews per day. The last 180 days stay well below the all-time total.
  function reviewSeries(id) {
    const every = id === 'dental' ? 3 : 5;
    return Array.from({ length: 180 }, (_, day) => (day % every === 1 ? 1 : 0) + (day % 29 === 4 ? 1 : 0));
  }

  const sum = (list) => list.reduce((a, n) => a + n, 0);

  function bucket(series, range) {
    const recent = series.slice(-range);
    const size = range > 28 ? 7 : 1;
    const points = [];
    const labels = [];
    // Group from the newest day backwards so the latest week is always complete.
    for (let end = recent.length; end > 0; end -= size) {
      const start = Math.max(0, end - size);
      points.unshift(sum(recent.slice(start, end)));
      labels.unshift(daysAgo(range - start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
    }
    return { points, labels };
  }

  function renderAnalytics() {
    const range = ui.range;
    const cards = Object.entries(METRICS).map(([key, [label, iconName]]) => {
      const series = dailySeries(bizId(), key);
      const now = sum(series.slice(-range));
      const before = sum(series.slice(-range * 2, -range));
      const change = before ? ((now - before) / before) * 100 : 0;
      return stat(iconName, label, number(now), `<span class="${change >= 0 ? 'up' : 'down'}">${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(1)}%</span> vs previous period`);
    }).join('');
    const newReviews = sum(reviewSeries(bizId()).slice(-range));
    const rangeText = range === 90 ? '3 months, grouped by week' : `${range} days`;
    return `${pageHead('Performance Analytics', 'How patients might interact with your profile.', `<div class="tabs" role="group" aria-label="Date range">${[[7, '7 days'], [28, '28 days'], [90, '3 months']].map(([v, l]) => `<button class="tab${range === v ? ' active' : ''}" aria-pressed="${range === v}" data-action="range" data-value="${v}">${l}</button>`).join('')}</div>`)}
    <div class="stack">
      <p class="notice"><strong>Sample data.</strong> These are not real Google analytics.</p>
      <div class="grid cols-4">${cards}</div>
      <section class="card">
        <div class="card-head"><h2>Trend · last ${rangeText}</h2>
          <div class="tabs" role="group" aria-label="Metric">${Object.entries(METRICS).map(([k, [l]]) => `<button class="tab${ui.metric === k ? ' active' : ''}" aria-pressed="${ui.metric === k}" data-action="metric" data-value="${k}">${l}</button>`).join('')}</div>
        </div>
        <div class="chart-box"><canvas id="trend-chart" aria-label="${METRICS[ui.metric][0]} sample trend" role="img"></canvas></div>
      </section>
      <section class="card">
        <div class="card-head"><h2>Customer review trend</h2><span class="muted small">${newReviews} new sample reviews in this period</span></div>
        <div class="chart-box short"><canvas id="review-chart" aria-label="New sample reviews over time" role="img"></canvas></div>
      </section>
    </div>`;
  }

  function destroyCharts() {
    charts.forEach((chart) => chart.destroy());
    charts = [];
  }

  function renderCharts() {
    destroyCharts();
    const sets = [
      ['#trend-chart', 'line', METRICS[ui.metric][0], bucket(dailySeries(bizId(), ui.metric), ui.range), '#2c5cbf'],
      ['#review-chart', 'bar', 'New reviews', bucket(reviewSeries(bizId()), ui.range), '#d29032']
    ];
    sets.forEach(([selector, type, label, data, color]) => {
      const canvas = $(selector);
      if (!canvas) return;
      if (!window.Chart) {
        canvas.parentElement.innerHTML = `<p class="muted">The chart library could not load (check your internet connection). Total for this period: ${number(sum(data.points))}.</p>`;
        return;
      }
      charts.push(new window.Chart(canvas, {
        type,
        data: { labels: data.labels, datasets: [{ label: `${label} (sample)`, data: data.points, borderColor: color, backgroundColor: type === 'line' ? 'rgba(44,92,191,.10)' : color, fill: true, tension: 0.3, borderWidth: 2, pointRadius: data.points.length > 15 ? 0 : 3, borderRadius: 5, maxBarThickness: 34 }] },
        options: {
          responsive: true, maintainAspectRatio: false, animation: { duration: 300 },
          interaction: { mode: 'index', intersect: false },
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#655d52', maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } },
            y: { beginAtZero: true, grid: { color: '#efe6da' }, ticks: { color: '#655d52', precision: 0 } }
          }
        }
      }));
    });
  }

  /* ---------- Settings ---------- */
  function renderSettings() {
    const b = business();
    const input = (name, label, type = 'text', hint = '', max = 200) => `<label class="field"><span>${label}</span><input name="${name}" type="${type}" maxlength="${max}" value="${esc(b[name])}">${hint ? `<small>${hint}</small>` : ''}</label>`;
    return `${pageHead('Settings', `Demo profile for ${esc(b.name)}. Saved only in this browser.`)}
    <div class="stack">
      <form id="settings-form" class="card stack" novalidate>
        <h2>Business profile</h2>
        <div class="grid cols-2">
          ${input('name', 'Business name', 'text', '', 80)}
          ${input('owner', 'Your name', 'text', '', 60)}
          ${input('category', 'Primary category', 'text', '', 60)}
          ${input('extraCategories', 'Additional categories', 'text', 'Separate with commas')}
          ${input('location', 'Location', 'text', '', 80)}
          ${input('phone', 'Phone', 'tel', '', 30)}
          ${input('website', 'Website', 'url', 'Starts with https://')}
          ${input('appointmentUrl', 'Appointment link', 'url', 'Starts with https://')}
        </div>
        <label class="field"><span>Business description</span><textarea name="description" rows="4" maxlength="750">${esc(b.description)}</textarea><small>Up to 750 characters.</small></label>
        <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="holidayHours" style="width:18px;min-height:18px" ${b.holidayHours ? 'checked' : ''}>Holiday hours have been confirmed</label>
        ${input('reviewUrl', 'Google review link', 'url', 'Copy it from your Google Business Profile (“Ask for reviews”). Leave blank to keep the demo link.')}
        <div id="settings-error" class="notice notice-warn" role="alert" hidden></div>
        <div class="actions"><button class="btn" type="submit">${icon('save')}Save settings</button></div>
      </form>
      <section class="card">
        <div class="card-head"><h2>Reset demo</h2></div>
        <p class="muted">Removes saved settings, drafts, shortlists and audit history from this browser.</p>
        <button class="btn btn-ghost" data-action="reset-demo" style="margin-top:12px">${icon('trash-2')}Reset all demo data</button>
      </section>
    </div>`;
  }

  function validHttps(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && url.hostname.includes('.');
    } catch (error) {
      return false;
    }
  }

  function isGoogleLink(value) {
    if (!validHttps(value)) return false;
    const host = new URL(value).hostname;
    return ['g.page', 'maps.app.goo.gl', 'goo.gl'].includes(host) || /(^|\.)google\.(com|co\.in)$/.test(host);
  }

  function saveProfile() {
    const form = $('#settings-form');
    const data = new FormData(form);
    const profile = {};
    ['name', 'owner', 'category', 'extraCategories', 'location', 'phone', 'website', 'appointmentUrl', 'description', 'reviewUrl'].forEach((key) => { profile[key] = String(data.get(key)).trim(); });
    profile.holidayHours = data.get('holidayHours') === 'on';
    const errors = {};
    ['name', 'category', 'location'].forEach((key) => { if (!profile[key]) errors[key] = 'Name, category and location are required.'; });
    ['website', 'appointmentUrl'].forEach((key) => { if (profile[key] && !validHttps(profile[key])) errors[key] = 'Website and appointment links must be full https:// addresses.'; });
    if (profile.reviewUrl && !isGoogleLink(profile.reviewUrl)) errors.reviewUrl = 'The review link must be a Google https:// link (for example from g.page or google.com).';
    else if (profile.reviewUrl && !makeQr(profile.reviewUrl)) errors.reviewUrl = 'That review link is too long for a QR code. Use the short link from Google.';
    $$('input', form).forEach((el) => el.setAttribute('aria-invalid', String(Boolean(errors[el.name]))));
    const box = $('#settings-error');
    box.textContent = [...new Set(Object.values(errors))].join(' ');
    box.hidden = !box.textContent;
    if (box.textContent) return;
    state.profiles[bizId()] = profile;
    delete state.content[bizId()]; // old drafts may carry old business details
    delete state.invites[bizId()];
    ui.studio = null;
    const stored = saveSettings();
    updateChrome();
    render();
    toast(stored ? 'Settings saved' : 'Saved for this visit only (browser storage is blocked)');
  }

  /* ---------- QR code (byte mode, error correction M, versions 1–10) ---------- */
  function makeQr(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    // [error-correction bytes per block, data bytes of each block]
    const table = [null,
      [10, [16]], [16, [28]], [26, [44]], [18, [32, 32]], [24, [43, 43]],
      [16, [27, 27, 27, 27]], [18, [31, 31, 31, 31]], [22, [38, 38, 39, 39]],
      [22, [36, 36, 36, 37, 37]], [26, [43, 43, 43, 43, 44]]];
    const align = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
    let version = 1;
    while (version <= 10 && 4 + (version < 10 ? 8 : 16) + bytes.length * 8 > sum(table[version][1]) * 8) version += 1;
    if (version > 10) return '';
    const [ecLength, blocks] = table[version];
    const capacity = sum(blocks) * 8;

    const bits = [];
    const push = (value, length) => { for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1); };
    push(4, 4);
    push(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach((b) => push(b, 8));
    push(0, Math.min(4, capacity - bits.length));
    while (bits.length % 8) bits.push(0);
    for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) push(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));

    // Reed–Solomon over GF(256)
    const multiply = (x, y) => { let z = 0; for (let i = 7; i >= 0; i -= 1) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
    const divisor = new Array(ecLength).fill(0);
    divisor[ecLength - 1] = 1;
    let root = 1;
    for (let i = 0; i < ecLength; i += 1) {
      for (let j = 0; j < ecLength; j += 1) { divisor[j] = multiply(divisor[j], root); if (j + 1 < ecLength) divisor[j] ^= divisor[j + 1]; }
      root = multiply(root, 2);
    }
    let offset = 0;
    const dataBlocks = blocks.map((length) => data.slice(offset, (offset += length)));
    const ecBlocks = dataBlocks.map((block) => {
      const result = new Array(ecLength).fill(0);
      block.forEach((b) => { const factor = b ^ result.shift(); result.push(0); divisor.forEach((d, i) => { result[i] ^= multiply(d, factor); }); });
      return result;
    });
    const codewords = [];
    for (let i = 0; i < Math.max(...blocks); i += 1) dataBlocks.forEach((b) => { if (i < b.length) codewords.push(b[i]); });
    for (let i = 0; i < ecLength; i += 1) ecBlocks.forEach((b) => codewords.push(b[i]));

    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => new Array(size).fill(false));
    const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, dark) => { grid[y][x] = Boolean(dark); fixed[y][x] = true; };
    for (let i = 0; i < size; i += 1) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(([cx, cy]) => {
      for (let dy = -4; dy <= 4; dy += 1) for (let dx = -4; dx <= 4; dx += 1) {
        const x = cx + dx;
        const y = cy + dy;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
      }
    });
    const spots = align[version];
    spots.forEach((cy, i) => spots.forEach((cx, j) => {
      const last = spots.length - 1;
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
    const drawFormat = (mask) => {
      const value = mask; // level M format bits are 00
      let rem = value;
      for (let i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const format = ((value << 10) | rem) ^ 0x5412;
      const bit = (i) => (format >>> i) & 1;
      for (let i = 0; i <= 5; i += 1) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i += 1) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i += 1) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i += 1) set(8, size - 15 + i, bit(i));
      set(8, size - 8, 1);
    };
    drawFormat(0);
    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const info = (version << 12) | rem;
      for (let i = 0; i < 18; i += 1) {
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        set(a, b, (info >>> i) & 1);
        set(b, a, (info >>> i) & 1);
      }
    }
    let index = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step += 1) {
        for (let j = 0; j < 2; j += 1) {
          const x = right - j;
          const y = ((right + 1) & 2) === 0 ? size - 1 - step : step;
          if (!fixed[y][x] && index < codewords.length * 8) {
            grid[y][x] = Boolean((codewords[index >>> 3] >>> (7 - (index & 7))) & 1);
            index += 1;
          }
        }
      }
    }
    // Mask pattern 0 (checkerboard). Any of the eight patterns is valid to a scanner.
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) if (!fixed[y][x] && (x + y) % 2 === 0) grid[y][x] = !grid[y][x];

    let path = '';
    grid.forEach((row, y) => row.forEach((dark, x) => { if (dark) path += `M${x + 4} ${y + 4}h1v1h-1z`; }));
    const total = size + 8;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="Review QR code"><rect width="${total}" height="${total}" fill="#fff"/><path fill="#14203a" d="${path}"/></svg>`;
  }

  function downloadQr() {
    const svg = $('.qr svg');
    if (!svg) return;
    const isDemo = !business().reviewUrl;
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 880;
    const context = canvas.getContext('2d');
    const image = new Image();
    image.onload = () => {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, 800, 880);
      context.imageSmoothingEnabled = false;
      context.drawImage(image, 0, 0, 800, 800);
      context.fillStyle = '#14203a';
      context.font = 'bold 30px sans-serif';
      context.textAlign = 'center';
      context.fillText(isDemo ? 'DEMO LINK – do not print' : 'Scan to share your honest feedback', 400, 842);
      const link = document.createElement('a');
      link.download = `${bizId()}-review-qr${isDemo ? '-demo' : ''}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast('QR image downloaded');
    };
    const copy = svg.cloneNode(true);
    copy.setAttribute('width', '800');
    copy.setAttribute('height', '800');
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  }

  /* ---------- Navigation and business switching ---------- */
  const RENDERERS = { overview: renderOverview, audit: renderAudit, keywords: renderKeywords, reviews: renderReviews, studio: renderStudio, analytics: renderAnalytics, settings: renderSettings };

  function render() {
    cancelAudit();
    destroyCharts();
    $('#content').innerHTML = RENDERERS[ui.page]();
    $$('.sidebar nav a').forEach((a) => {
      const active = a.dataset.page === ui.page;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    refreshIcons();
    if (ui.page === 'analytics') renderCharts();
    if (ui.page === 'studio') updatePreview();
  }

  function navigate() {
    const page = location.hash.slice(1);
    if (!PAGES.includes(page)) return showWelcome();
    ui.page = page;
    $('#welcome').hidden = true;
    $('#app').hidden = false;
    closeMenu();
    updateChrome();
    render();
    window.scrollTo(0, 0);
    document.title = `${$(`.sidebar nav a[data-page="${page}"]`).textContent.trim()} – ClinicRank (Demo)`;
  }

  function showWelcome() {
    cancelAudit();
    closeMenu();
    $('#app').hidden = true;
    $('#welcome').hidden = false;
    document.title = 'ClinicRank – AI Local SEO for Clinics (Demo)';
    window.scrollTo(0, 0);
    refreshIcons();
  }

  function updateChrome() {
    const select = $('#business-select');
    Array.from(select.options).forEach((o) => { o.textContent = business(o.value).name; });
    select.value = bizId();
    const owner = business().owner || 'Clinic Owner';
    $('#owner-name').textContent = owner;
    $('#avatar').textContent = initials(owner);
  }

  function switchBusiness(id) {
    if (!DEFAULTS[id]) return;
    state.business = id;
    saveSettings();
    ui.filters = { q: '', category: 'All', intent: 'All', opportunity: 'All', saved: false };
    ui.priority = 'All';
    ui.reviewFilter = 'All';
    ui.studio = null;
    updateChrome();
  }

  function openMenu() {
    $('#sidebar').classList.add('open');
    $('#scrim').hidden = false;
    $('#menu-btn').setAttribute('aria-expanded', 'true');
    $('.sidebar nav a').focus();
  }

  function closeMenu() {
    $('#sidebar').classList.remove('open');
    $('#scrim').hidden = true;
    $('#menu-btn').setAttribute('aria-expanded', 'false');
  }

  /* ---------- Events ---------- */
  const rerenderKeeping = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };

  const ACTIONS = {
    'start-demo': (el) => { switchBusiness(el.dataset.business); if (location.hash === '#overview') navigate(); else location.hash = 'overview'; },
    'restart-demo': () => { history.pushState('', document.title, location.pathname + location.search); showWelcome(); },
    'open-menu': openMenu,
    'close-menu': closeMenu,
    'run-audit': runAudit,
    priority: (el) => { ui.priority = el.dataset.value; $('#audit-area').innerHTML = auditReport(); refreshIcons(); },
    'clear-filters': () => { ui.filters = { q: '', category: 'All', intent: 'All', opportunity: 'All', saved: false }; rerenderKeeping(); },
    'kw-view': (el) => { ui.filters.saved = el.dataset.value === 'saved'; rerenderKeeping(); },
    'toggle-keyword': (el) => {
      const list = state.shortlist[bizId()] || [];
      const word = el.dataset.value;
      const exists = list.includes(word);
      state.shortlist[bizId()] = exists ? list.filter((w) => w !== word) : [...list, word];
      saveSettings();
      $('#kw-results').innerHTML = keywordResults();
      toast(exists ? 'Removed from shortlist' : 'Added to shortlist');
    },
    'copy-shortlist': () => {
      const list = state.shortlist[bizId()] || [];
      if (!list.length) return toast('Your shortlist is empty. Press “Save” on a keyword first.');
      copyText(list.join('\n'), 'Shortlist copied');
    },
    'use-keyword': (el) => {
      const b = business();
      const keyword = KEYWORDS[bizId()].find((k) => k[0] === el.dataset.value);
      const match = { General: 0, 'Pain care': 0, Sports: 1, Rehabilitation: 2, Restorative: 0, Preventive: 2, Orthodontics: 3 };
      let service = b.services[match[keyword[5]] || 0].name;
      if (/implant/i.test(keyword[0])) service = 'Dental implants';
      if (/kids/i.test(keyword[0])) service = 'Children’s dentistry';
      const input = { name: b.name, service, location: b.location, description: '' };
      ui.studio = { type: /Informational/.test(keyword[1]) ? 'education' : 'post', input, text: '' };
      ui.studio.text = generateContent(ui.studio.type, input);
      location.hash = 'studio';
    },
    'make-invite': () => { $('#inv-text').value = generateReviewMessage($('#inv-name').value, $('#inv-tone').value); saveInvite(); toast('Message generated'); },
    'copy-invite': () => copyText($('#inv-text').value, 'Invitation message copied'),
    'copy-link': () => copyText(reviewLink(), 'Link copied'),
    'download-qr': downloadQr,
    'review-filter': (el) => { ui.reviewFilter = el.dataset.value; rerenderKeeping(); },
    'draft-reply': (el) => { const box = $(`#reply-${el.dataset.index}`); box.hidden = !box.hidden; },
    'copy-reply': (el) => copyText($(`#reply-text-${el.dataset.index}`).value, 'Response copied'),
    'mark-replied': (el) => {
      const i = el.dataset.index;
      const text = $(`#reply-text-${i}`).value.trim();
      if (!text) return toast('Write a response first.');
      state.replies[bizId()] = Object.assign({}, state.replies[bizId()], { [i]: text });
      saveSettings();
      rerenderKeeping();
      toast('Marked as replied. Nothing was posted to Google.');
    },
    'content-type': (el) => {
      ui.studio.type = el.dataset.value;
      const input = readStudioForm();
      if (input.name && input.service && input.location) ui.studio.input = input;
      ui.studio.text = generateContent(ui.studio.type, ui.studio.input);
      rerenderKeeping();
    },
    'copy-content': () => copyText($('#content-text').value, 'Content copied'),
    'save-content': () => {
      state.content[bizId()] = clone(ui.studio);
      toast(saveSettings() ? 'Draft saved in this browser' : 'Browser storage is blocked, so the draft is kept for this visit only');
    },
    range: (el) => { ui.range = Number(el.dataset.value); rerenderKeeping(); },
    metric: (el) => { ui.metric = el.dataset.value; rerenderKeeping(); },
    'reset-demo': () => {
      if (!window.confirm('Reset all demo data saved in this browser?')) return;
      try { localStorage.removeItem(STORE_KEY); } catch (error) { /* storage blocked */ }
      const current = bizId();
      state = emptyState();
      switchBusiness(current);
      render();
      toast('Demo data reset');
    }
  };

  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (el && ACTIONS[el.dataset.action]) ACTIONS[el.dataset.action](el);
    // Tapping the current page in the mobile menu should still close it.
    else if (event.target.closest('.sidebar nav a')) closeMenu();
  });

  document.addEventListener('input', (event) => {
    const id = event.target.id;
    if (id === 'kw-q') { ui.filters.q = event.target.value; $('#kw-results').innerHTML = keywordResults(); }
    if (id === 'content-text') updatePreview();
    if (id === 'inv-text' || id === 'inv-name') saveInvite();
  });

  document.addEventListener('change', (event) => {
    const { id, value } = event.target;
    if (id === 'business-select') { switchBusiness(value); render(); toast(`Showing ${business().name}`); }
    if (['kw-category', 'kw-intent', 'kw-opportunity'].includes(id)) { ui.filters[id.slice(3)] = value; $('#kw-results').innerHTML = keywordResults(); }
    if (id === 'inv-tone') { $('#inv-text').value = generateReviewMessage($('#inv-name').value, value); saveInvite(); }
  });

  document.addEventListener('submit', (event) => {
    event.preventDefault();
    if (event.target.id === 'studio-form') createContent();
    if (event.target.id === 'settings-form') saveProfile();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && $('#sidebar').classList.contains('open')) { closeMenu(); $('#menu-btn').focus(); }
  });

  window.addEventListener('hashchange', navigate);

  navigate(); // No page in the address → welcome screen (Demo Mode).
})();
