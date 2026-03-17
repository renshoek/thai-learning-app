/* ─────────────────────────────────────────────────────────────
   explore.js — API-powered discovery cards
   Translation:   MyMemory  (EN → TH, free, no key)
   Romanization:  Google Translate unofficial (TH → romanized)
                  translate.googleapis.com, no key needed
   ───────────────────────────────────────────────────────────── */

const Explore = {

  seeds: {
    'Emotions': [
      'I am happy','I feel sad','I am tired','I am nervous','I feel excited',
      'I am angry','I feel lonely','I am proud','I feel confused','I am grateful',
      'I feel scared','I am relaxed','I feel surprised','I am bored','I feel hopeful',
      'I am embarrassed','I feel homesick','I am jealous','I feel nostalgic','I am content',
      'I feel overwhelmed','I am curious','I feel calm','I am frustrated','I feel cheerful',
    ],
    'At a Restaurant': [
      'Can I see the menu?','I would like to order','Without spice please',
      'The bill please','Is this dish vegetarian?','What do you recommend?',
      'This is delicious','A table for two','Can I have a glass of water?',
      'I am allergic to peanuts','Can I take this to go?','This is too spicy',
      'More rice please','Do you accept credit card?','What is the soup of the day?',
      'Can I get a fork?','No sugar please','Extra sauce on the side',
      'How long is the wait?','We have a reservation',
    ],
    'Getting Around': [
      'Where is the train station?','How far is it?','Turn left here',
      'Turn right at the corner','Go straight ahead','How much is the taxi?',
      'Please stop here','I am lost','Can you show me on the map?',
      'Is there a bus to the airport?','How long does it take?',
      'I need to go to the hospital','Is it far to walk?','Please drive slowly',
      'Where can I rent a bicycle?','Is this the right bus?','One ticket please',
      'Can you wait for me here?','Take me to this address','Where is the exit?',
    ],
    'Shopping': [
      'How much does this cost?','That is too expensive','Can you give a discount?',
      'I am just looking','Do you have a smaller size?','Do you have a larger size?',
      'I would like to buy this','Can I try it on?','Do you have another color?',
      'Where is the fitting room?','I will take it','Can I get a receipt?',
      'This is damaged','Can I exchange this?','Is this on sale?',
      'Do you have a bag for this?','What material is this?','Do you ship overseas?',
      'I want to return this','Do you have a warranty?',
    ],
    'Health': [
      'I need a doctor','My head hurts','I have a stomach ache','I feel sick',
      'I have a fever','I need medicine','I am allergic to this',
      'Where is the pharmacy?','I cannot sleep','My back hurts',
      'I have a cold','I need to rest','Call an ambulance please',
      'How many times a day?','Take with food',
      'I have high blood pressure','I am diabetic','I need a bandage',
      'Where does it hurt?','How long have you felt this way?',
    ],
    'Daily Life': [
      'Good morning','Good night','Have you eaten?','How was your day?',
      'I am going home','See you tomorrow','I am busy today',
      'What time is it?','I woke up late','I need to work',
      'Let us meet later','I will call you','What are you doing?',
      'I am on my way','Wait for me please',
      'I just got here','I am running late','Did you sleep well?',
      'I need to shower','Let me check my phone',
    ],
    'Nature & Weather': [
      'It is very hot today','It is raining','Beautiful sunset',
      'The sea is clear','Watch out for the sun','It is humid',
      'There is a storm coming','The flowers are beautiful',
      'I love the mountains','The river is deep','It is windy today',
      'The sky is clear','Watch out for mosquitoes','The beach is crowded',
      'The water is warm','What a beautiful view','It smells like rain',
      'The tide is coming in','So many stars tonight','The jungle is dense',
    ],
    'Work & Study': [
      'I have a meeting','Can you help me?','I do not understand',
      'Can you explain again?','I made a mistake','Good job',
      'Please send me the file','When is the deadline?','I am studying Thai',
      'This is difficult','I need more practice','Can we talk later?',
      'I finished the work','Let us start the meeting','Do you have any questions?',
      'Please review this document','I need your signature','The project is delayed',
      'Can we reschedule?','I will work from home today',
    ],
    'Compliments': [
      'Your Thai is very good','You are very kind','This place is beautiful',
      'The food is amazing','I love Thailand','Thai people are friendly',
      'You look great today','That is very interesting','I had a great time',
      'Thank you for helping me','You are very talented','This is my favorite food',
      'I will miss you','It was nice meeting you',
      'You are a great cook','Your smile is beautiful','This city is amazing',
      'You are very patient','I love your house','You have good taste',
    ],
    'Time & Planning': [
      'What day is today?','What time do you open?','I will arrive at noon',
      'The shop closes at nine','I have been here for two weeks',
      'My flight is tomorrow morning','Wait five more minutes',
      'I need one more day','See you next week','How many nights?',
      'Two adults one child','Let us meet at six','I am free on Saturday',
      'When does it start?','It takes about one hour',
      'I have an appointment','Can we make it earlier?','I need to leave by ten',
      'How long is the tour?','Is it open on holidays?',
    ],
    'Emergency': [
      'Help me please','Call the police','I have been robbed',
      'I lost my passport','I need an ambulance','There is a fire',
      'I am injured','I cannot find my friend','Please call the embassy',
      'Where is the nearest hospital?','I need a translator',
      'Please help me I am lost','My bag was stolen','Is there a doctor here?',
      'I have a serious allergy','Please hurry','Do not touch me',
      'I need to contact my family','What is the emergency number?',
    ],
  },

  cache: {},

  loadCache() {
    try { const r = sessionStorage.getItem('thai_explore_cache'); if (r) this.cache = JSON.parse(r); } catch (_) {}
  },

  saveCache() {
    try { sessionStorage.setItem('thai_explore_cache', JSON.stringify(this.cache)); } catch (_) {}
  },

  topics() { return Object.keys(this.seeds); },

  getCached(topic) { return this.cache[topic] || []; },

  /* ── Translation: MyMemory EN → TH ──────────────────────── */
  async translateToThai(phrase) {
    const url  = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(phrase)}&langpair=en|th`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('MyMemory error ' + resp.status);
    const data = await resp.json();
    if (data.responseStatus !== 200) throw new Error('Translation failed');
    const thai = data.responseData.translatedText;
    if (!thai || /^[a-zA-Z\s.,?!]+$/.test(thai)) throw new Error('No Thai returned');
    return thai;
  },

  /* ── Romanization: Google Translate unofficial ──────────── */
  /* Translates TH → EN with dt=rm which returns the          */
  /* romanization of the Thai source in the response.         */
  async getRomanization(thaiText) {
    const url  = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=en&dt=t&dt=rm&q=${encodeURIComponent(thaiText)}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('GT error ' + resp.status);
    const data = await resp.json();

    /* Response structure (unofficial, best-effort extraction):
       data[0]    = array of translation segments [[thai, en, romanization?], ...]
       data[0][0] = first segment
       data[0][0][2] or data[0][0][3] may hold romanization
       Also try data[1] which sometimes holds source romanization */
    let rom = null;

    // Try segment-level romanization across all translation chunks
    if (Array.isArray(data[0])) {
      const parts = data[0].map(seg => {
        if (Array.isArray(seg)) {
          // position 2 or 3 sometimes has romanization
          return seg[2] || seg[3] || null;
        }
        return null;
      }).filter(Boolean);
      if (parts.length) rom = parts.join(' ');
    }

    // Fallback: data[1] sometimes holds source transliteration as flat array
    if (!rom && Array.isArray(data[1])) {
      const flat = data[1].flat ? data[1].flat(Infinity) : [];
      const str  = flat.filter(x => typeof x === 'string' && /[a-z]/.test(x)).join(' ');
      if (str.trim()) rom = str.trim();
    }

    return rom || null;
  },

  /* ── Fetch one card: translate + romanize ───────────────── */
  async fetchCard(topic) {
    const phrases   = this.seeds[topic];
    const cached    = this.getCached(topic).map(c => c.english);
    const remaining = phrases.filter(p => !cached.includes(p));

    if (remaining.length === 0) {
      const pool = this.getCached(topic);
      return pool[Math.floor(Math.random() * pool.length)] || null;
    }

    const phrase = remaining[Math.floor(Math.random() * remaining.length)];

    // Run translation + romanization in parallel (romanization needs thai first)
    const thai = await this.translateToThai(phrase);

    // Romanization is best-effort — never block a card on it
    let phonetic = null;
    try { phonetic = await this.getRomanization(thai); } catch (_) {}

    const card = {
      id:       'explore_' + Date.now() + '_' + Math.random().toString(36).slice(2),
      english:  phrase,
      thai:     thai,
      phonetic: phonetic,
      topic:    topic,
    };

    if (!this.cache[topic]) this.cache[topic] = [];
    this.cache[topic].push(card);
    this.saveCache();

    return card;
  },

  /* Build deck: return cached first, then fetch to fill target */
  async buildDeck(topic, target = 8) {
    this.loadCache();
    const deck = [...this.getCached(topic)];
    const needed = Math.max(0, Math.min(target - deck.length, 4));
    const fetches = Array.from({ length: needed }, () => this.fetchCard(topic).catch(() => null));
    const results = await Promise.all(fetches);
    results.forEach(r => {
      if (r && !deck.find(d => d.english === r.english)) deck.push(r);
    });
    return deck;
  },
};
