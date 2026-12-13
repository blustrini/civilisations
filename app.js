(function () {
  'use strict';
  var D = window.ChronoData;
  var C = window.ChronoCore;
  var V = window.ChronoVisuals;
  var main = document.getElementById('main');
  var key = 'chronoatlas-v1';
  var state = C.initial();
  var history = [];
  var filter = { query: '', era: '', region: '', narrow: false };
  var storageWorks = true;
  var resumeError = false;
  var activeView = '';
  var copyTimer;
  var compass = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="30"/><circle cx="40" cy="40" r="22"/><path d="m40 9 6 25 25 6-25 6-6 25-6-25-25-6 25-6Z"/><path d="m40 22 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"/><circle cx="40" cy="40" r="3"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(s) { return JSON.parse(JSON.stringify(s)); }
  function announce(text) { document.getElementById('announcement').textContent = text; }
  function save() {
    try { localStorage.setItem(key, JSON.stringify({ state: state, history: history })); } catch (e) { storageWorks = false; }
  }
  try {
    var saved = JSON.parse(localStorage.getItem(key));
    if (saved && C.validState(saved.state) && Array.isArray(saved.history) && saved.history.length <= 100 && saved.history.every(C.validState)) {
      state = saved.state; history = saved.history;
    } else if (saved) { resumeError = true; }
  } catch (e) { storageWorks = false; }

  function mapArt() {
    return '<div class="map-art" aria-hidden="true"><div class="map-grid"></div><svg class="world-map" viewBox="0 0 600 330"><defs><pattern id="land-lines" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V7" stroke="currentColor" stroke-width=".6" opacity=".3"/></pattern></defs><g class="land"><path d="m44 74 31-14 26-13 34 6 21-8 24 20-10 17-27-1-7 20-22 8-5 19-18 4 7 16 19 9 10 25-9 12-16-11-9-30-16-11-8-21-16-9-8-24Z"/><path d="m133 182 24-12 26 14 24 24-13 29-9 23-21 25-12-8 1-29-15-17 2-23Z"/><path d="m175 40 19-18 31 2 9 19-20 23-23-3Z"/><path d="m267 92 14-19 22-3 5-18 18 1 3 28 21-6 12 16 37-7 17-17 37-4 20 13 34-5 23 11 31-2 14 24-20 11-10 18-26 1-9 18-27-6-19 13-18-6-12 18-10 29-13-8-11-31-18-15-12 10-20-4-6-18-23-3-8-17-20 5-19-14Z"/><path d="m277 130 30-9 30 15 12 31-12 29-16 27-22-11-7-26-15-15-12-23Z"/><path d="m444 171 14 2 8 22 20 11-5 10-18-10-14-16Z"/><path d="m481 231 20-15 34 7 15 27-15 16-41-2-20-18Z"/><path d="m548 279 12-5-2 18-11 10-6-7Z"/><path d="m521 136 9-16 4 13-9 18-6-3Z"/><path d="m345 213 8 5-6 23-7-4Z"/></g><g class="map-borders"><path d="m291 80 5 26 20 9-4 27m-34-13 28 18 32-3m-41 9 4 32 30 2m25-80 12 22 33 4 14 24m-2-65 9 31 26 9 15 28m-300 37 27 17-5 37m-56-132 23 10 15-10m350 149 29 14"/></g><g class="map-route"><path d="M128 112Q225 35 310 128T478 133"/><circle cx="128" cy="112" r="4"/><circle cx="310" cy="128" r="5"/><circle cx="478" cy="133" r="4"/></g></svg><span class="map-label label-egypt">EGYPT & MESOPOTAMIA</span><span class="map-label label-china">THE WORLD, IN FLUX</span><div class="map-compass">' + compass + '</div><span class="map-coordinates">30° N &nbsp; 31° E</span></div>';
  }
  function hero() {
    return '<section class="hero"><div class="hero-copy"><p class="eyebrow"><span class="tiny-line"></span> THE HISTORICAL MAP DETECTIVE</p><h1>What year is<br>your <em>world?</em></h1><p class="hero-description">Every border tells a story. Follow the clues on your map to find its place in history.</p><div class="hero-meta"><span>3100 BCE <span aria-hidden="true">⟶</span> 2026 CE</span><span class="meta-divider"></span><span>No history degree required</span></div></div>' + mapArt() + '</section>';
  }
  function currentStep() { return state.stage === 'era' ? 0 : state.stage === 'refine' ? 2 : state.stage === 'result' ? 3 : 1; }
  function progress() {
    var step = currentStep();
    return '<ol class="progress" aria-label="Dating progress">' + ['Choose an era', 'Follow the clues', 'Cross-check', 'Find your window'].map(function (label, i) {
      return '<li class="' + (i === step ? 'current' : i < step ? 'complete' : '') + '"' + (i === step ? ' aria-current="step"' : '') + '><span class="step-number">' + (i < step ? '✓' : '0' + (i + 1)) + '</span><span>' + label + '</span></li>';
    }).join('') + '</ol>';
  }
  function breadcrumbs() {
    var era = C.byId(D.eras, state.eraId);
    var chapter = C.byId(D.chapters, state.chapterId);
    return '<div class="trail"><span class="trail-label">YOUR TRAIL</span><button data-action="restart">World map</button>' + (era ? '<span aria-hidden="true">/</span><span>' + esc(era.title) + '</span>' : '') + (chapter && era.chapters.length > 1 ? '<span aria-hidden="true">/</span><span>' + esc(chapter.title) + '</span>' : '') + '</div>';
  }
  function eraChoices() {
    return '<div class="question-header"><div><p class="eyebrow">01 / GET YOUR BEARINGS</p><h2 id="question-title" tabindex="-1">What does your map look like?</h2><p>Start with the political world you recognize. You can always go back.</p></div><span class="quiet-tag">5 eras to explore</span></div><div class="era-list">' + D.eras.map(function (era) {
      return '<button class="era-option" data-era="' + era.id + '"><span class="era-icon" aria-hidden="true">' + era.icon + '</span><span class="era-text"><span class="era-option-title">' + esc(era.question) + '</span><span class="era-option-description">' + esc(era.description) + '</span></span><span class="era-time"><span>' + esc(era.span) + '</span><span class="era-time-name">' + esc(era.title) + '</span></span><span class="choice-arrow" aria-hidden="true">↗</span></button>';
    }).join('') + '</div><div class="unsure"><span aria-hidden="true">⊕</span><span>Not sure where to start? <a href="#atlas">Browse all the clues in the reference atlas</a></span></div>';
  }
  function chapterChoices() {
    var era = C.byId(D.eras, state.eraId);
    return '<div class="question-header"><div><p class="eyebrow">02 / NARROW THE WORLD</p><h2 id="question-title" tabindex="-1">Which world do you recognize?</h2><p>Choose the collection of powers that best matches your map.</p></div></div><div class="chapter-options">' + era.chapters.map(function (id, i) {
      var c = C.byId(D.chapters, id);
      return '<button class="chapter-option" data-chapter="' + id + '"><span class="option-index">0' + (i + 1) + '</span><span class="chapter-time">' + esc(c.span) + '</span><strong>' + esc(c.title) + '</strong><span>' + esc(c.description) + '</span><span class="chapter-anchors">' + esc(c.anchors || '') + '</span><span class="choice-arrow" aria-hidden="true">↗</span></button>';
    }).join('') + '</div>';
  }
  function choiceTells(tells) {
    if (!tells) return '';
    return '<span class="choice-tells"><span class="choice-tell"><span class="tell-label">Look for</span><span>' + esc(tells.lookFor) + '</span></span>' + (tells.laterIf ? '<span class="choice-tell later-tell"><span class="tell-label">Later if</span><span>' + esc(tells.laterIf) + '</span></span>' : '') + '</span>';
  }
  function groupChoices() {
    var chapter = C.byId(D.chapters, state.chapterId);
    return '<div class="question-header"><div><p class="eyebrow">02 / FOLLOW THE BIG CHANGES</p><h2 id="question-title" tabindex="-1">Which landmarks fit your map?</h2><p>' + esc(chapter.description) + '</p><p>Compare “Look for” with “Later if.” A familiar border can persist into several later blocks.</p></div></div><div class="group-options">' + C.groups(chapter.id).map(function (g, i) {
      return '<button class="group-option" data-group="' + g.id + '"><span class="option-index">0' + (i + 1) + '</span><span class="group-content"><span class="group-time">' + esc(C.range(g.start, g.end)) + '</span><strong>' + esc(g.title) + '</strong><span>Through: ' + esc(g.last) + '</span>' + choiceTells(g.tells) + '</span><span class="choice-arrow" aria-hidden="true">→</span></button>';
    }).join('') + '</div>';
  }
  function neighboringGroups() {
    var groups = C.groups(state.chapterId);
    var index = groups.findIndex(function (g) { return g.id === state.groupId; });
    if (groups.length < 2) return '';
    return '<nav class="choice-navigation" aria-label="Neighboring landmark blocks">' + [index - 1, index + 1].map(function (i, direction) {
      var g = groups[i];
      if (!g) return '';
      return '<button data-group="' + g.id + '"><span class="tell-label">' + (direction ? 'Compare later →' : '← Compare earlier') + '</span><span>' + esc(C.range(g.start, g.end)) + '</span><span>' + esc(g.title) + '</span></button>';
    }).join('') + '</nav>';
  }
  function windowChoices() {
    var group = C.byId(C.groups(state.chapterId), state.groupId);
    var hasTells = group.windows.some(function (w) { return !!w.tells; });
    return '<div class="question-header"><div><p class="eyebrow">02 / READ THE BORDERS</p><h2 id="question-title" tabindex="-1">Which political picture matches?</h2><p>' + (hasTells ? 'Use “Look for” to find a match and “Later if” to know when to compare a later window. Read the other clues as a cross-check.' : 'Look for a combination of clues, not just one familiar name. Changes may occur within each range.') + '</p></div></div>' + (hasTells ? '<p class="choice-note">Changes can happen within a range. “Later if” is a comparison prompt, not an exact cutoff. A cropped region or missing label is not evidence that a change has not happened.</p>' : '') + '<div class="window-options">' + group.windows.map(function (w) {
      return '<button class="window-option" data-window="' + w.id + '"><span class="window-option-top"><span class="chapter-time">' + esc(C.range(w.start, w.end)) + '</span><span class="choice-arrow" aria-hidden="true">↗</span></span><strong>' + esc(w.title) + '</strong>' + choiceTells(w.tells) + '<ul>' + w.clues.map(function (clue) { return '<li>' + esc(clue) + '</li>'; }).join('') + '</ul><span class="region-label">' + esc(w.regions.join(' / ')) + '</span></button>';
    }).join('') + '</div>' + neighboringGroups();
  }
  function refine() {
    var w = C.byId(D.windows, state.windowId);
    var b = C.bounds(w.id, state.answers);
    var m = C.nextMilestone(w.id, state.answers);
    if (!m) return result();
    return '<div class="question-header"><div><p class="eyebrow">03 / A SECOND LOOK · ' + esc(m.region.toUpperCase()) + '</p><h2 id="question-title" tabindex="-1">' + esc(m.question) + '</h2><p>Check this independent marker to refine <strong>' + esc(C.range(b.start, b.end)) + '</strong>.</p></div></div><div class="transition-note"><span aria-hidden="true">⊕</span><span>Transition marker: <strong>' + esc(C.year(m.year)) + '</strong>. Choose only what the map explicitly supports. An unlabeled or cropped region is not a “before.”</span></div><div class="refine-options"><button data-answer="before" class="refine-option"><span class="answer-icon" aria-hidden="true">←</span><span><strong>Before the change</strong><span>' + esc(m.before) + '</span></span><span aria-hidden="true">↗</span></button><button data-answer="after" class="refine-option"><span class="answer-icon" aria-hidden="true">→</span><span><strong>After the change</strong><span>' + esc(m.after) + '</span></span><span aria-hidden="true">↗</span></button><button data-answer="skip" class="refine-option unsure-option"><span class="answer-icon" aria-hidden="true">?</span><span><strong>I can’t tell from this map</strong><span>Keep the range open and try another marker.</span></span><span aria-hidden="true">→</span></button></div><button class="text-button finish-button" data-action="finish">Keep this range and see my result <span aria-hidden="true">→</span></button>';
  }
  function result() {
    var w = C.byId(D.windows, state.windowId);
    var b = C.bounds(w.id, state.answers);
    var n = C.count(b.start, b.end);
    var target = C.target(b.start);
    var met = n <= target.limit;
    var confirmed = state.answers.filter(function (a) { return a.value !== 'skip'; });
    var skipped = state.answers.length - confirmed.length;
    var url = location.href.split('#')[0] + '#result/' + w.id + (state.answers.length ? '/' + state.answers.map(function (a) { return a.id + ':' + a.value; }).join(',') : '');
    return '<div class="result-top"><p class="eyebrow">04 / YOUR MAP’S PLACE IN TIME</p><span class="result-badge">' + (confirmed.length ? 'Cross-checked candidate' : 'Starting estimate') + '</span></div><div class="result-heading"><h2 id="question-title" tabindex="-1">' + esc(C.range(b.start, b.end)) + '</h2><p>' + esc(w.title) + '</p></div><div class="result-metrics"><div><span class="metric-label">POSSIBLE YEARS</span><strong>' + n.toLocaleString('en-US') + '</strong></div><div><span class="metric-label">YOUR PRECISION TARGET</span><strong class="small-metric">' + esc(target.label) + '</strong></div><div><span class="metric-label">STATUS</span><strong class="small-metric ' + (met ? 'green-text' : 'amber-text') + '">' + (met ? 'Within target' : 'More clues needed') + '</strong></div></div><div class="result-caveat"><span aria-hidden="true">' + (met ? '⊕' : '↗') + '</span><p>' + (met ? 'This range meets the requested window size, but is not a verified exact date.' : 'This is the narrowest range supported by your answers and the supplied markers. The outline does not provide enough evidence to guarantee the requested precision.') + ' Neighboring ranges can overlap in a transition year. Different maps may show claims, control, or different stages of the same year.</p></div><div class="result-evidence"><div><h3>What brought you here</h3><ul class="evidence-list">' + w.clues.map(function (clue) { return '<li><span aria-hidden="true">✓</span><span>' + esc(clue) + '<small>Clue in your selected starting window</small></span></li>'; }).join('') + confirmed.map(function (a) {
      var m = C.byId(D.milestones, a.id);
      return '<li><span aria-hidden="true">✓</span><span>' + esc(a.value === 'before' ? m.before : m.after) + '<small>Your cross-check · ' + esc(m.region) + ' · transition in ' + esc(C.year(m.year)) + '</small></span></li>';
    }).join('') + '</ul>' + (skipped ? '<p class="muted">' + skipped + ' unclear marker' + (skipped === 1 ? '' : 's') + ' left the range unchanged.</p>' : '') + '</div><aside class="next-clue"><span class="eyebrow">GO ONE STEP FURTHER</span><h3>Look beyond the obvious.</h3><p>Compare a second region. A Chinese dynasty, a colonial port, or one independent kingdom can be more revealing than the largest empire.</p><a href="#atlas" data-related="' + esc(C.byId(D.chapters, w.chapter).era) + '">Open the reference atlas <span aria-hidden="true">↗</span></a></aside></div><div class="result-actions"><button class="primary-button" data-action="copy" data-url="' + esc(url) + '">Copy shareable result <span aria-hidden="true">↗</span></button>' + (C.nextMilestone(w.id, state.answers) ? '<button class="secondary-button" data-action="continue">Try another cross-check</button>' : '') + '<button class="text-button" data-action="restart">Date another map</button></div><div id="share-fallback"></div><p class="source-note">Editorial dataset adapted from your supplied outline, not an independently fact-checked chronology. See <a href="#about">field notes and limitations</a>.</p>';
  }
  function sidebar() {
    var windows = state.chapterId ? C.chapterWindows(state.chapterId) : D.windows;
    return '<aside class="field-sidebar"><div class="sidebar-heading"><span class="eyebrow">A GOOD PLACE TO START</span><span aria-hidden="true">✧</span></div><h3>Think like a<br>map detective.</h3><ol class="detective-tips"><li><span>01</span><div><strong>Find the big players</strong><p>Look for empires and kingdoms you recognize, then follow their borders.</p></div></li><li><span>02</span><div><strong>Check another region</strong><p>China, Persia, and India often reveal what Europe alone cannot.</p></div></li><li><span>03</span><div><strong>Notice what’s missing</strong><p>A clearly independent state matters. A missing label might just be a map choice.</p></div></li></ol><div class="sidebar-note"><span aria-hidden="true">↳</span><p><strong>Reading a Yearth-style map?</strong> Follow de facto control, not just treaty borders. Wars in progress can be your best clue.</p></div><div class="sidebar-stat"><strong>' + windows.length + '</strong><span>date windows<br>' + (state.chapterId ? 'in this chapter' : 'across five millennia') + '</span></div></aside>';
  }
  function guide() {
    var content = state.stage === 'era' ? eraChoices() : state.stage === 'chapter' ? chapterChoices() : state.stage === 'group' ? groupChoices() : state.stage === 'window' ? windowChoices() : state.stage === 'refine' ? refine() : result();
    content += V.render(state.chapterId);
    return hero() + '<section class="workspace" aria-label="Interactive map dating guide">' + progress() + '<div class="workspace-body"><div class="guide-main">' + (state.stage !== 'era' ? breadcrumbs() : '') + content + (history.length ? '<div class="guide-controls"><button class="back-button" data-action="back"><span aria-hidden="true">←</span> Previous question</button><button class="text-button" data-action="restart">Start over</button></div>' : '') + '</div>' + sidebar() + '</div></section><div class="below-guide"><div><span class="mini-icon" aria-hidden="true">⌘</span><p><strong>A branching guide, not a giant chart.</strong><span>Pick an era. Follow the evidence. Find your date window.</span></p></div><span>' + (storageWorks ? 'Your progress stays in this browser' : 'Progress is available for this visit only') + ' <span aria-hidden="true">↗</span></span></div>' + (resumeError ? '<p class="source-note">An older or invalid saved session could not be restored. A fresh guide is ready.</p>' : '');
  }
  function atlasCard(w) {
    var target = C.target(w.start);
    var narrow = C.count(w.start, w.end) <= target.limit;
    return '<article class="atlas-card"><div class="atlas-card-top"><span class="chapter-time">' + esc(C.range(w.start, w.end)) + '</span><span class="precision-chip ' + (narrow ? '' : 'wide') + '">' + C.count(w.start, w.end) + ' possible years</span></div><h3>' + esc(w.title) + '</h3>' + choiceTells(w.tells) + '<ul>' + w.clues.map(function (clue) { return '<li>' + esc(clue) + '</li>'; }).join('') + '</ul><div class="atlas-card-bottom"><span class="region-label">' + esc(w.regions.join(' / ')) + '</span><button data-open="' + w.id + '">Investigate <span aria-hidden="true">↗</span></button></div></article>';
  }
  function atlasResults() {
    var list = C.filterWindows(filter);
    var visual = list.some(function (w) { return w.chapter === 'rome'; }) ? V.render('rome') : '';
    return visual + '<div class="atlas-count" role="status">' + list.length + ' of ' + D.windows.length + ' date windows' + (filter.query ? ' matching “' + esc(filter.query) + '”' : '') + '</div><div class="atlas-grid">' + (list.length ? list.map(atlasCard).join('') : '<div class="empty-state"><span aria-hidden="true">⌕</span><h2>No matching windows.</h2><p>Try a different empire, region, or date—or clear your filters.</p><button class="secondary-button" data-action="clear-filters">Clear all filters</button></div>') + '</div>';
  }
  function atlas() {
    var regions = Array.from(new Set([].concat.apply([], D.windows.map(function (w) { return w.regions; })))).sort();
    return '<section class="page-intro"><p class="eyebrow">THE REFERENCE ATLAS</p><h1>History, at a <em>glance.</em></h1><p>Every candidate window, all in one place. Search a civilization, compare clues, or jump back into the guide.</p></section><section class="atlas-section" aria-label="Search historical date windows"><div class="atlas-filters"><label class="search-label"><span class="sr-only">Search dates, empires, or clues</span><span aria-hidden="true">⌕</span><input id="atlas-search" type="search" placeholder="Try “Parthia”, “Qing”, or “1861”…" value="' + esc(filter.query) + '"></label><label class="select-label"><span class="sr-only">Filter by era</span><select id="era-filter"><option value="">All eras</option>' + D.eras.map(function (e) { return '<option value="' + e.id + '"' + (filter.era === e.id ? ' selected' : '') + '>' + esc(e.title) + '</option>'; }).join('') + '</select></label><label class="select-label"><span class="sr-only">Filter by region</span><select id="region-filter"><option value="">All regions</option>' + regions.map(function (r) { return '<option' + (filter.region === r ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') + '</select></label></div><div class="atlas-filter-bottom"><label class="checkbox-label"><input id="precision-filter" type="checkbox"' + (filter.narrow ? ' checked' : '') + '> Only starting windows within their precision target</label><button class="text-button" data-action="clear-filters">Clear filters</button></div><p class="atlas-warning">These are starting windows, not exact dates. Clues can describe changes within a window. Use “Investigate” to cross-check and narrow a match.</p><div id="atlas-results">' + atlasResults() + '</div></section>';
  }
  function about() {
    return '<section class="page-intro"><p class="eyebrow">FIELD NOTES / HOW TO READ THIS GUIDE</p><h1>A little context.<br>A better <em>estimate.</em></h1><p>Maps hold clues, not timestamps. Here’s what this guide can—and cannot—tell you.</p></section><div class="notes-grid"><article class="note-card"><span class="eyebrow">01 / THE METHOD</span><h2>Route. Recognize. Refine.</h2><p>Choose a broad era, identify the combination of powers on your map, then test independent before-and-after markers. Your answer is an inclusive range of possible years, never an automatically invented exact date.</p><p>The router is intentionally non-exclusive: early civilizations existed beyond Egypt and Mesopotamia, and later maps need not contain Assyria, Persia, or a unified Rome. Use the reference atlas if no route looks right.</p></article><article class="note-card"><span class="eyebrow">02 / PRECISION, HONESTLY</span><h2>Not every branch gets there.</h2><p>The requested targets are roughly 250-year windows before 1000 BCE, fewer than 100 years from 1000 BCE to 1 CE, and fewer than 10 years in CE. Many supplied windows are wider. Cross-checks improve some, but not all.</p><p>The result reports the actual number of possible calendar years and flags when more clues are needed. There is no year zero. Transition years remain on both sides because control can change partway through a year.</p></article><article class="note-card"><span class="eyebrow">03 / CONTROL ≠ SOVEREIGNTY</span><h2>Know what your map depicts.</h2><p>Some atlases show de facto control; others show claims, legal borders, influence, or administrative divisions. Use the same convention throughout a dating session. Modern disputed territories are not necessarily recognized as belonging to the controlling state.</p><p>A label missing from a small-scale map is not evidence of absence. If the region is cropped, unclear, or lacks the needed detail, choose “I can’t tell.”</p></article><article class="note-card"><span class="eyebrow">04 / THE DATASET</span><h2>An editorial starting point.</h2><p>This site adapts the event list supplied for this project. It has not been independently fact-checked. Some wording was qualified, and a 26–1 BCE bridge was added to cover the outline’s largest calendar gap. Preserve uncertainty around approximate ancient chronologies and mapmaking conventions.</p><p>The final supplied window ends in 2026; this is the dataset’s coverage, not a live “present.” A change such as Syria’s late-2024 transition cannot date every map in a 2022–2026 bucket by itself.</p></article><article class="note-card full-note"><span class="eyebrow">05 / A FEW FIELD CLUES</span><h2>For animated historical atlases.</h2><div class="field-examples"><div><strong>Confederate states shaded separately?</strong><p>Start with the American Civil War window, 1861–1865.</p></div><div><strong>Fragmented northern China with European colonies?</strong><p>Investigate the Warlord Era, roughly 1916–1928, rather than assuming ancient China.</p></div><div><strong>A rapidly moving wartime frontier?</strong><p>Cross-check another theater. Wartime maps may depict different months of the same year.</p></div></div></article><article class="note-card full-note"><span class="eyebrow">06 / YOUR BROWSER, YOUR PROGRESS</span><h2>Small site. No account.</h2><p>Your guide progress is saved locally in this browser when storage is available. “Start over” clears the current trail. A shareable result encodes the starting window and your cross-checks in the URL fragment; it contains no uploaded map or personal details. There are no third-party fonts, analytics, APIs, or scripts.</p><a class="primary-button inline-button" href="#guide">Let’s date a map <span aria-hidden="true">↗</span></a></article></div>';
  }
  function render(focus) {
    var hash = location.hash.slice(1);
    var view = hash === 'atlas' ? 'atlas' : hash === 'about' ? 'about' : 'guide';
    activeView = view;
    document.querySelectorAll('[data-view]').forEach(function (link) {
      if (link.dataset.view === view) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    main.innerHTML = view === 'atlas' ? atlas() : view === 'about' ? about() : guide();
    document.title = (view === 'atlas' ? 'Reference atlas' : view === 'about' ? 'Field notes' : state.stage === 'result' ? C.range(C.bounds(state.windowId, state.answers).start, C.bounds(state.windowId, state.answers).end) : 'What year is your world?') + ' — Chronoatlas';
    if (focus) {
      var el = document.getElementById('question-title') || main;
      el.focus({ preventScroll: true });
      if (el.getBoundingClientRect().top < 40) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function restartGuide() {
    state = C.initial(); history = []; window.history.replaceState(null, '', '#guide'); save(); render(true); announce('A fresh map dating guide is ready.');
  }
  document.querySelectorAll('.brand, [data-view="guide"]').forEach(function (link) {
    link.addEventListener('click', function (event) { event.preventDefault(); restartGuide(); });
  });
  function go(next) {
    history.push(clone(state)); state = next;
    if (state.stage === 'refine' && !C.nextMilestone(state.windowId, state.answers)) state.stage = 'result';
    // A shared fragment is an entry point, not a permanently forced result.
    // Replace it when the visitor starts interacting so reload respects progress.
    if (location.hash !== '#guide') window.history.replaceState(null, '', '#guide');
    save(); render(true);
    announce(state.stage === 'result' ? 'Your candidate date window is ready.' : 'Question updated.');
  }
  function setChapter(next, chapterId) {
    next.chapterId = chapterId;
    var gs = C.groups(chapterId);
    next.stage = gs.length > 1 ? 'group' : 'window';
    next.groupId = gs.length === 1 ? gs[0].id : null;
  }
  function openWindow(id) {
    var w = C.byId(D.windows, id);
    if (!w) return;
    var next = C.initial();
    next.eraId = C.byId(D.chapters, w.chapter).era;
    next.chapterId = w.chapter;
    next.groupId = C.groups(w.chapter).find(function (g) { return !!C.byId(g.windows, id); }).id;
    next.windowId = id; next.stage = 'refine';
    // Atlas selections begin a coherent new trail, rather than restoring an unrelated question.
    history = []; state = C.initial();
    go(next);
  }
  function readShared() {
    if (location.hash.indexOf('#result/') !== 0) return;
    var parts = location.hash.slice(1).split('/');
    var w = C.byId(D.windows, parts[1]);
    var next = C.initial();
    if (!w || parts.length > 3 || (parts[2] || '').length > 2000) { announce('This shared result is not valid. Start a new guide.'); return; }
    next.eraId = C.byId(D.chapters, w.chapter).era; next.chapterId = w.chapter;
    next.groupId = C.groups(w.chapter).find(function (g) { return !!C.byId(g.windows, w.id); }).id;
    next.windowId = w.id; next.stage = 'result';
    next.answers = parts[2] ? parts[2].split(',').map(function (p) { var pair = p.split(':'); return { id: pair[0], value: pair.length === 2 ? pair[1] : '' }; }) : [];
    if (C.validState(next)) { state = next; history = [C.initial()]; save(); } else { announce('This shared result contains invalid cross-checks. Your previous progress was kept.'); }
  }
  async function copyResult(button) {
    var url = button.dataset.url;
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      if (!button.isConnected) return;
      button.textContent = 'Link copied ✓'; announce('Shareable result link copied.');
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { if (button.isConnected) button.textContent = 'Copy shareable result ↗'; }, 2500);
    } catch (e) {
      var fallback = document.getElementById('share-fallback');
      if (!fallback) return;
      fallback.innerHTML = '<label class="share-label">Copy this result link<input type="text" readonly value="' + esc(url) + '"></label>';
      var input = fallback.querySelector('input'); input.focus(); input.select();
      announce('Automatic copying is unavailable. The result link is selected for you to copy.');
    }
  }
  main.addEventListener('click', function (event) {
    var el = event.target.closest('button, a[data-related]');
    if (!el) return;
    var next = clone(state);
    if (el.dataset.era) {
      next = C.initial(); next.eraId = el.dataset.era;
      var era = C.byId(D.eras, next.eraId);
      if (era.chapters.length === 1) setChapter(next, era.chapters[0]); else next.stage = 'chapter';
      go(next);
    } else if (el.dataset.chapter) { setChapter(next, el.dataset.chapter); go(next);
    } else if (el.dataset.group !== undefined) { next.groupId = el.dataset.group; next.stage = 'window'; go(next);
    } else if (el.dataset.window) { next.windowId = el.dataset.window; next.answers = []; next.stage = 'refine'; go(next);
    } else if (el.dataset.answer) {
      var m = C.nextMilestone(state.windowId, state.answers);
      if (m) { next.answers.push({ id: m.id, value: el.dataset.answer }); go(next); }
    } else if (el.dataset.open) { openWindow(el.dataset.open);
    } else if (el.dataset.related) { filter.era = el.dataset.related; filter.query = ''; filter.region = ''; filter.narrow = false;
    } else if (el.dataset.action === 'back') {
      if (history.length) { state = history.pop(); window.history.replaceState(null, '', '#guide'); save(); render(true); }
    } else if (el.dataset.action === 'restart') {
      restartGuide();
    } else if (el.dataset.action === 'finish') { next.stage = 'result'; go(next);
    } else if (el.dataset.action === 'continue') { next.stage = 'refine'; go(next);
    } else if (el.dataset.action === 'copy') { copyResult(el);
    } else if (el.dataset.action === 'clear-filters') {
      filter = { query: '', era: '', region: '', narrow: false }; render(false);
      var search = document.getElementById('atlas-search'); if (search) search.focus();
    }
  });
  main.addEventListener('input', function (event) {
    if (event.target.id === 'atlas-search') { filter.query = event.target.value; document.getElementById('atlas-results').innerHTML = atlasResults(); }
  });
  main.addEventListener('change', function (event) {
    if (event.target.id === 'era-filter') filter.era = event.target.value;
    else if (event.target.id === 'region-filter') filter.region = event.target.value;
    else if (event.target.id === 'precision-filter') filter.narrow = event.target.checked;
    else return;
    document.getElementById('atlas-results').innerHTML = atlasResults();
  });
  window.addEventListener('hashchange', function () {
    var previousView = activeView;
    readShared(); render(false);
    if (previousView !== activeView) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  });
  readShared(); render(false);
})();
