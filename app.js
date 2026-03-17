/* app.js — Thai learning app */

const App = {
  section:      'characters',
  category:     'consonants',
  pool:         [],
  poolIndex:    0,
  isExplore:    false,
  exploreTopic: null,
  exploreCards: [],
  exploreIndex: 0,
  _currentCard: null,

  /* ── Init ────────────────────────────────────────────── */
  init() {
    this.restoreState();
    this.bindBottomTabs();
    document.getElementById('btn-next').addEventListener('click', () => this.next());
    document.getElementById('btn-random-section').addEventListener('click', () => this.randomFromSection());
    document.getElementById('speak-all-btn').addEventListener('click', () => this.speakCurrent());
    document.getElementById('btn-overview').addEventListener('click', () => this.openOverview());
    document.getElementById('btn-close-overview').addEventListener('click', () => this.closeOverview());
    document.getElementById('ov-search').addEventListener('input', e => this.filterOverview(e.target.value));
    this.bindWordPanel();
    this.bindSwipe();
    this.bindKeys();

    if (this.isExplore) this.loadExplore(this.exploreTopic);
    else this.loadSection(this.section, this.category);
  },

  /* ── State ───────────────────────────────────────────── */
  restoreState() {
    try {
      const s = JSON.parse(localStorage.getItem('thai_state') || '{}');
      if (s.section && LESSONS[s.section]) { this.section = s.section; this.category = s.category || Object.keys(LESSONS[s.section])[0]; }
      if (s.isExplore) { this.isExplore = true; this.exploreTopic = s.exploreTopic || Explore.topics()[0]; }
    } catch (_) {}
  },

  saveState() {
    localStorage.setItem('thai_state', JSON.stringify({ section: this.section, category: this.category, isExplore: this.isExplore, exploreTopic: this.exploreTopic }));
  },

  /* ── Bottom tabs ─────────────────────────────────────── */
  bindBottomTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sec = btn.dataset.section;
        if (sec === 'explore') this.loadExplore(this.exploreTopic || Explore.topics()[0]);
        else { this.isExplore = false; this.loadSection(sec); }
      });
    });
  },

  updateBottomTabs(active) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.section === active));
  },

  /* ── Section loading ─────────────────────────────────── */
  loadSection(section, category) {
    this.isExplore = false;
    this.section   = section;
    const cats     = Object.keys(LESSONS[section]);
    this.category  = (category && LESSONS[section][category]) ? category : cats[0];
    this.updateBottomTabs(section);
    this.showCategoryNav(true);
    this.renderCategoryTabs(cats);
    this.buildPool();
    this.renderCard('fade-in');
    this.saveState();
  },

  loadCategory(cat) {
    this.category = cat;
    this.updateCategoryTabs();
    this.buildPool();
    this.renderCard('fade-in');
    this.saveState();
  },

  buildPool(cards) {
    const source   = cards || LESSONS[this.section][this.category] || [];
    this.pool      = shuffle([...source]);
    this.poolIndex = 0;
  },

  /* ── Category tabs ───────────────────────────────────── */
  showCategoryNav(v) { document.getElementById('category-nav').style.display = v ? '' : 'none'; },

  renderCategoryTabs(cats) {
    const wrap = document.getElementById('cat-tabs');
    wrap.innerHTML = cats.map(c =>
      `<button class="cat-tab ${c === this.category ? 'active' : ''}" data-category="${c}">${CAT_LABELS[c] || c}</button>`
    ).join('');
    wrap.querySelectorAll('.cat-tab').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.category !== this.category) this.loadCategory(b.dataset.category);
    }));
    requestAnimationFrame(() => {
      const a = wrap.querySelector('.cat-tab.active');
      if (a) a.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
    });
  },

  updateCategoryTabs() {
    document.querySelectorAll('.cat-tab').forEach(b => b.classList.toggle('active', b.dataset.category === this.category));
    const a = document.querySelector('.cat-tab.active');
    if (a) a.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
  },

  /* ── Next ────────────────────────────────────────────── */
  next() {
    if (this.isExplore) { this._nextExplore(); return; }
    this.poolIndex++;
    if (this.poolIndex >= this.pool.length) {
      this.pool = shuffle([...LESSONS[this.section][this.category]]);
      this.poolIndex = 0;
    }
    this.renderCard('slide-in-right');
  },

  /* Random card from ANY category in the current section */
  randomFromSection() {
    if (this.isExplore) { this.loadExplore(Explore.topics()[Math.floor(Math.random() * Explore.topics().length)]); return; }
    const allCards = Object.values(LESSONS[this.section]).flat();
    const card     = allCards[Math.floor(Math.random() * allCards.length)];
    if (!card) return;

    // Find which category this card belongs to and update nav
    const cats = Object.keys(LESSONS[this.section]);
    for (const cat of cats) {
      if (LESSONS[this.section][cat].find(c => c.id === card.id)) {
        this.category = cat;
        break;
      }
    }
    this.updateCategoryTabs();

    // Put this card in a fresh shuffled pool at position 0
    this.buildPool(Object.values(LESSONS[this.section]).flat());
    // Move the specific card to front
    const idx = this.pool.findIndex(c => c.id === card.id);
    if (idx > 0) { const tmp = this.pool[0]; this.pool[0] = this.pool[idx]; this.pool[idx] = tmp; }
    this.poolIndex = 0;

    this.renderCard('fade-in');
  },

  /* ── Card rendering ──────────────────────────────────── */
  renderCard(animClass) {
    const card = this.pool[this.poolIndex];
    if (!card) return;
    this._currentCard = card;

    if (card.breakdown) this._renderSentenceCard(card, animClass);
    else this._renderStandardCard(card, animClass);

    document.getElementById('card-counter').textContent = `${this.poolIndex + 1} of ${this.pool.length}`;
  },

  _renderStandardCard(card, animClass) {
    const isMulti = card.thai && card.thai.length > 6;
    document.getElementById('card-container').innerHTML = `
      <div class="card ${animClass || ''}" id="current-card">
        <div class="card-top"><span class="card-tag">${card.tag || ''}</span></div>
        <div class="card-main">
          <div class="card-thai ${isMulti ? 'multi' : ''}">${card.thai}</div>
          <div class="card-phonetic">${card.phonetic}</div>
          ${card.label && card.label !== card.thai ? `<div class="card-label">${card.label}</div>` : ''}
          <div class="card-meaning">${card.meaning}</div>
        </div>
        <button class="expand-btn" id="expand-btn">
          <span>explanation</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </button>
        <div class="card-detail" id="card-detail"><div class="detail-text">${this._fmt(card.detail)}</div></div>
      </div>`;
    document.getElementById('expand-btn').addEventListener('click', () => this._toggleDetail());
  },

  _renderSentenceCard(card, animClass) {
    const chipsHtml = card.breakdown.map((item, i) =>
      `<span class="word-chip" data-index="${i}">${item.word}</span>`
    ).join('');
    document.getElementById('card-container').innerHTML = `
      <div class="card ${animClass || ''}" id="current-card">
        <div class="card-top"><span class="card-tag">${card.tag || ''}</span></div>
        <div class="card-main">
          <div class="word-chips" id="word-chips">${chipsHtml}</div>
          <div class="sentence-phonetic">${card.phonetic}</div>
          <div class="sentence-meaning">${card.meaning}</div>
        </div>
        <button class="expand-btn" id="expand-btn">
          <span>explanation</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </button>
        <div class="card-detail" id="card-detail"><div class="detail-text">${this._fmt(card.detail)}</div></div>
      </div>`;
    document.getElementById('expand-btn').addEventListener('click', () => this._toggleDetail());
    document.querySelectorAll('.word-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.word-chip').forEach(c => c.classList.remove('highlighted'));
        chip.classList.add('highlighted');
        const item = card.breakdown[parseInt(chip.dataset.index)];
        if (item) this._openWordPanel({ thai: item.word, phonetic: null, meaning: item.meaning, context: card.meaning });
      });
    });
  },

  /* ── Explore ─────────────────────────────────────────── */
  async loadExplore(topic) {
    this.isExplore = true; this.exploreTopic = topic || Explore.topics()[0];
    this.updateBottomTabs('explore');
    this.showCategoryNav(true);
    this._renderExploreTabs();
    this._renderExploreLoading();
    this.saveState();
    try {
      const deck = await Explore.buildDeck(this.exploreTopic, 8);
      if (!deck.length) throw new Error('No cards');
      this.exploreCards = shuffle(deck); this.exploreIndex = 0;
      this._renderExploreCard('fade-in');
    } catch (e) { this._renderExploreError(); }
  },

  _nextExplore() {
    this.exploreIndex++;
    if (this.exploreIndex >= this.exploreCards.length) { this.exploreCards = shuffle([...this.exploreCards]); this.exploreIndex = 0; }
    this._renderExploreCard('slide-in-right');
    Explore.fetchCard(this.exploreTopic).then(c => { if (c && !this.exploreCards.find(x => x.english === c.english)) this.exploreCards.push(c); }).catch(() => {});
  },

  _renderExploreTabs() {
    const wrap = document.getElementById('cat-tabs');
    wrap.innerHTML = Explore.topics().map(t =>
      `<button class="cat-tab ${t === this.exploreTopic ? 'active' : ''}" data-topic="${t}">${t}</button>`
    ).join('');
    wrap.querySelectorAll('.cat-tab').forEach(b => b.addEventListener('click', () => { if (b.dataset.topic !== this.exploreTopic) this.loadExplore(b.dataset.topic); }));
    requestAnimationFrame(() => { const a = wrap.querySelector('.cat-tab.active'); if (a) a.scrollIntoView({ inline:'center', behavior:'smooth', block:'nearest' }); });
  },

  _renderExploreLoading() {
    this._currentCard = null;
    document.getElementById('card-counter').textContent = '';
    document.getElementById('card-container').innerHTML = `
      <div class="card fade-in">
        <div class="card-top"><span class="card-tag">fetching · MyMemory + Google</span></div>
        <div class="card-main"><div class="loading-spinner"></div><div class="card-meaning" style="margin-top:14px;color:var(--text-faint)">Translating & romanizing…</div></div>
      </div>`;
  },

  _renderExploreError() {
    document.getElementById('card-container').innerHTML = `
      <div class="card fade-in">
        <div class="card-top"><span class="card-tag">connection error</span></div>
        <div class="card-main">
          <div class="card-thai" style="font-size:38px;margin-bottom:8px">⚠</div>
          <div class="card-meaning">Could not fetch translations.<br>Check your connection.</div>
          <button class="retry-btn" id="retry-btn">Try again</button>
        </div>
      </div>`;
    document.getElementById('retry-btn')?.addEventListener('click', () => this.loadExplore(this.exploreTopic));
  },

  _renderExploreCard(animClass) {
    const card = this.exploreCards[this.exploreIndex];
    if (!card) return;
    this._currentCard = card;
    document.getElementById('card-counter').textContent = `${this.exploreIndex + 1} of ${this.exploreCards.length}`;

    const segments = (card.thai || '').trim().split(/\s+/).filter(Boolean);
    const phonParts = card.phonetic ? card.phonetic.trim().split(/\s+/) : [];
    const useChips  = segments.length > 1;

    let mainHtml;
    if (useChips) {
      mainHtml = `
        <div class="word-chips explore" id="word-chips">${segments.map((seg, i) =>
          `<span class="word-chip" data-seg="${enc(seg)}" data-phon="${enc(phonParts[i]||'')}">${seg}</span>`
        ).join('')}</div>
        ${card.phonetic ? `<div class="sentence-phonetic">${card.phonetic}</div>` : `<div class="sentence-phonetic api-note">romanization unavailable</div>`}
        <div class="sentence-meaning">${card.english}</div>`;
    } else {
      mainHtml = `
        <div class="word-chips explore" id="word-chips">
          <span class="word-chip" data-seg="${enc(card.thai||'')}" data-phon="${enc(card.phonetic||'')}">${card.thai}</span>
        </div>
        ${card.phonetic ? `<div class="sentence-phonetic">${card.phonetic}</div>` : `<div class="sentence-phonetic api-note">romanization unavailable</div>`}
        <div class="sentence-meaning">${card.english}</div>`;
    }

    document.getElementById('card-container').innerHTML = `
      <div class="card ${animClass || ''}" id="current-card">
        <div class="card-top"><span class="card-tag">${card.topic} · live</span></div>
        <div class="card-main">${mainHtml}</div>
        <button class="expand-btn" id="expand-btn">
          <span>about this card</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </button>
        <div class="card-detail" id="card-detail">
          <div class="detail-text"><p>Fetched from <strong>MyMemory</strong> (translation) and <strong>Google Translate</strong> (romanization). Translation of: <em>"${card.english}"</em>.</p><p>Tap any word to hear it spoken. Machine translation is generally accurate for everyday phrases.</p></div>
        </div>
      </div>`;

    document.getElementById('expand-btn').addEventListener('click', () => this._toggleDetail());
    document.querySelectorAll('.word-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.word-chip').forEach(c => c.classList.remove('highlighted'));
        chip.classList.add('highlighted');
        this._openWordPanel({ thai: dec(chip.dataset.seg||''), phonetic: dec(chip.dataset.phon||'')||null, meaning: null, context: card.english });
      });
    });
  },

  /* ── Word panel ──────────────────────────────────────── */
  _openWordPanel({ thai, phonetic, meaning, context }) {
    document.getElementById('wp-thai').textContent    = thai;
    const phEl = document.getElementById('wp-phonetic'); phEl.textContent = phonetic || ''; phEl.style.display = phonetic ? '' : 'none';
    const mEl  = document.getElementById('wp-meaning');  mEl.textContent  = meaning  || ''; mEl.style.display  = meaning  ? '' : 'none';
    const cEl  = document.getElementById('wp-context');  cEl.textContent  = context ? `"${context}"` : ''; cEl.style.display = context ? '' : 'none';
    const btn  = document.getElementById('wp-speak-btn');
    btn.onclick = () => { this._speak(thai); btn.classList.add('speaking'); setTimeout(() => btn.classList.remove('speaking'), 1800); };
    document.getElementById('word-panel').classList.add('open');
    document.getElementById('word-overlay').classList.add('visible');
  },

  _closeWordPanel() {
    document.getElementById('word-panel').classList.remove('open');
    document.getElementById('word-overlay').classList.remove('visible');
    document.querySelectorAll('.word-chip').forEach(c => c.classList.remove('highlighted'));
  },

  bindWordPanel() {
    document.getElementById('word-overlay').addEventListener('click', () => this._closeWordPanel());
    const panel = document.getElementById('word-panel');
    let sy = 0;
    panel.addEventListener('touchstart', e => { sy = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener('touchend',   e => { if (e.changedTouches[0].clientY - sy > 60) this._closeWordPanel(); }, { passive: true });
  },

  /* ── Overview panel ──────────────────────────────────── */
  _ovAllRows: [],

  openOverview() {
    const overlay = document.getElementById('overview-overlay');
    const panel   = document.getElementById('overview-panel');
    document.getElementById('ov-search').value = '';
    overlay.classList.add('visible');
    panel.classList.add('open');
    this._buildOverviewRows();
    this._renderOverviewList(this._ovAllRows);
  },

  closeOverview() {
    document.getElementById('overview-overlay').classList.remove('visible');
    document.getElementById('overview-panel').classList.remove('open');
  },

  _buildOverviewRows() {
    const rows = [];
    const sections = { characters: 'Characters', words: 'Words', sentences: 'Sentences' };
    for (const [secKey, secLabel] of Object.entries(sections)) {
      for (const [catKey, cards] of Object.entries(LESSONS[secKey])) {
        const catLabel = CAT_LABELS[catKey] || catKey;
        for (const card of cards) {
          rows.push({
            thai:     card.thai,
            phonetic: card.phonetic,
            meaning:  card.meaning || card.label || '',
            subject:  `${secLabel} · ${catLabel}`,
            tag:      card.tag || catKey,
            speak:    card.speak || card.thai,
          });
        }
      }
    }
    // Add cached explore cards
    try {
      const cache = JSON.parse(sessionStorage.getItem('thai_explore_cache') || '{}');
      for (const [topic, cards] of Object.entries(cache)) {
        for (const card of cards) {
          if (card.thai) {
            rows.push({
              thai:     card.thai,
              phonetic: card.phonetic || '',
              meaning:  card.english || '',
              subject:  `Explore · ${topic}`,
              tag:      'explore',
              speak:    card.thai,
            });
          }
        }
      }
    } catch (_) {}
    this._ovAllRows = rows;
  },

  _renderOverviewList(rows) {
    const container = document.getElementById('ov-list');
    if (!rows.length) {
      container.innerHTML = `<div class="ov-empty">No cards found.</div>`;
      return;
    }

    // Group by subject
    const groups = {};
    for (const row of rows) {
      if (!groups[row.subject]) groups[row.subject] = [];
      groups[row.subject].push(row);
    }

    let html = '';
    for (const [subject, items] of Object.entries(groups)) {
      html += `<div class="ov-section-label">${subject}</div>`;
      for (const item of items) {
        html += `
          <div class="ov-row">
            <div class="ov-thai">${item.thai}</div>
            <div class="ov-info">
              ${item.phonetic ? `<div class="ov-phonetic">${item.phonetic}</div>` : ''}
              <div class="ov-meaning">${item.meaning}</div>
            </div>
            <div class="ov-tag">${item.tag}</div>
            <button class="ov-speak" data-speak="${enc(item.speak || item.thai)}" title="Hear it">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              </svg>
            </button>
          </div>`;
      }
    }
    container.innerHTML = html;

    container.querySelectorAll('.ov-speak').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        this._speak(dec(btn.dataset.speak));
        btn.style.color = 'var(--accent)';
        setTimeout(() => btn.style.color = '', 1000);
      });
    });
  },

  filterOverview(query) {
    if (!query.trim()) { this._renderOverviewList(this._ovAllRows); return; }
    const q = query.toLowerCase();
    const filtered = this._ovAllRows.filter(r =>
      r.thai.includes(query) ||
      (r.phonetic && r.phonetic.toLowerCase().includes(q)) ||
      r.meaning.toLowerCase().includes(q) ||
      r.subject.toLowerCase().includes(q) ||
      r.tag.toLowerCase().includes(q)
    );
    this._renderOverviewList(filtered);
  },

  /* ── Detail ──────────────────────────────────────────── */
  _toggleDetail() {
    const d = document.getElementById('card-detail'), b = document.getElementById('expand-btn');
    if (!d) return;
    const open = d.classList.toggle('open');
    b.classList.toggle('open', open);
  },

  _fmt(text) {
    if (!text) return '';
    return text.split('\n\n').map(p => `<p>${p.replace(/\n/g,'<br>')}</p>`).join('');
  },

  /* ── Speak ───────────────────────────────────────────── */
  speakCurrent() {
    const card = this._currentCard;
    if (!card) return;
    const btn = document.getElementById('speak-all-btn');
    btn.classList.add('speaking');
    this._speak(card.speak || card.thai || '', () => btn.classList.remove('speaking'));
  },

  _speak(text, onEnd) {
    if (!('speechSynthesis' in window) || !text) return;
    speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'th-TH'; utt.rate = 0.82; utt.pitch = 1.0;
    if (onEnd) utt.onend = utt.onerror = onEnd;
    const go = () => { const v = speechSynthesis.getVoices().find(v => v.lang === 'th-TH' || v.lang.startsWith('th')); if (v) utt.voice = v; speechSynthesis.speak(utt); };
    if (speechSynthesis.getVoices().length > 0) go();
    else { speechSynthesis.onvoiceschanged = go; setTimeout(() => { if (!speechSynthesis.speaking) speechSynthesis.speak(utt); }, 300); }
  },

  /* ── Swipe ───────────────────────────────────────────── */
  bindSwipe() {
    const el = document.getElementById('card-area');
    let sx = 0, sy = 0;
    el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
      const dx = sx - e.changedTouches[0].clientX, dy = sy - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) this.next();
    }, { passive: true });
  },

  bindKeys() {
    document.addEventListener('keydown', e => {
      if (document.getElementById('overview-panel').classList.contains('open')) {
        if (e.key === 'Escape') this.closeOverview();
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); this.next(); }
      if (e.key === 'r' || e.key === 'R') this.randomFromSection();
      if (e.key === 'Escape') this._closeWordPanel();
      if (e.key === 's' || e.key === 'S') this.speakCurrent();
    });
  },
};

function shuffle(arr) { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function enc(s) { return encodeURIComponent(s||''); }
function dec(s) { try{return decodeURIComponent(s||'');}catch(_){return s||'';} }

document.addEventListener('DOMContentLoaded', () => App.init());
