/* ============================================================
   DEATH NOTE — 오늘 빡치게 한 사람 이름을 적는 노트
   ============================================================ */
(() => {
  'use strict';

  const TZ = 'Asia/Seoul';
  const KEY = 'deathnote.v1';
  const MUTE_KEY = 'deathnote.muted';

  const $ = (id) => document.getElementById(id);
  const bodyEl = document.body;
  const bookEl = $('book');
  const pageEl = $('page');
  const coverEl = $('cover');
  const entriesEl = $('entries');
  const listWrap = $('listwrap');
  const formEl = $('form');
  const nameEl = $('name');
  const noteEl = $('note');
  const dateLabel = $('dateLabel');
  const countEl = $('count');
  const calBtn = $('calBtn');
  const calEl = $('calendar');
  const calTitle = $('calTitle');
  const calGrid = $('calGrid');
  const todayBtn = $('todayBtn');
  const calToday = $('calToday');
  const closeBtn = $('closeBtn');
  const rulesBtn = $('rulesBtn');
  const rulesModal = $('rulesModal');
  const modalBody = $('modalBody');
  const modalClose = $('modalClose');
  const rulesEl = $('rules');
  const toastEl = $('toast');
  const soundBtn = $('soundBtn');
  const sheenEl = $('sheen');

  /* ---------------- 날짜 ---------------- */
  const WD = ['일', '월', '화', '수', '목', '금', '토'];

  function isoOf(d = new Date()) {
    const p = new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(d);
    const get = (t) => p.find((x) => x.type === t).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  function timeOf(d = new Date()) {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false
    }).format(d);
  }
  function parseISO(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return { y, m, d, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
  }
  const pad2 = (n) => String(n).padStart(2, '0');
  function labelOf(iso) {
    const { y, m, d, wd } = parseISO(iso);
    return `${y}.${pad2(m)}.${pad2(d)} (${WD[wd]})`;
  }

  /* ---------------- 저장 ---------------- */
  let store = load();
  let selected = isoOf();
  const TODAY = isoOf();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const o = raw ? JSON.parse(raw) : {};
      return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 저장 불가 */ }
  }
  const listOf = (iso) => (Array.isArray(store[iso]) ? store[iso] : []);

  /* ---------------- 진정 문구 ---------------- */
  const LINES = [
    '이름을 적었다. 이제 그 사람은 종이 안에만 있다.',
    '잘 적었다. 오늘의 화는 여기 두고 가자.',
    '그 사람은 지금 아무 일도 모르고 잘 살고 있을 거야.',
    '억울한 마음은 노트에 맡기고, 너는 저녁이나 챙겨.',
    '한 줄 적었다고 네 하루가 망가지진 않아.',
    '화내는 데도 체력이 들어. 이만 아껴 쓰자.',
    '적고 나면 조금은 가벼워질 거야. 진짜로.',
    '네 잘못이 아니면, 굳이 이해해 줄 필요는 없어.',
    '이 노트는 쓰레기통 대신 받아 줄게.',
    '내일의 너는 오늘의 너보다 조금 덜 화나 있을 거야.',
    '누가 뭐라 해도 오늘 너 할 만큼 했어.',
    '그 사람 이름 빼고, 오늘 좋았던 것도 하나 떠올려 봐.',
    '물 한 잔. 진심으로 권함.',
    '씁쓸한 하루였으면, 지금이라도 뭐 좀 먹어.',
    '적는 동안 화가 조금은 빠져나갔으면 좋겠어.',
    '이름 하나 적었다고 네가 나쁜 사람이 되는 건 아니야.',
    '빡친 마음도 기록되면 그냥 데이터야. 괜찮아.',
    '그 사람 몫까지 네가 혼자 안고 있지 마.',
    '세상에, 너 참 성실하게 화내는구나. 이만 쉬어.',
    '고생했어. 오늘 하루 진짜로.',
    '노트를 덮으면, 그 일도 조금은 접어 둘 수 있어.',
    '화가 안 풀려도 괜찮아. 적어 둔 것만으로 반은 한 거야.',
    '그 사람 얼굴은 잊어도, 너의 저녁은 남아.',
    '이 정도면 충분히 속 시원히 적었다.',
    '토닥토닥. 노트가 대신 맞아 줄게.',
    '오늘은 여기까지. 나머지는 내일의 너에게.',
    '억지로 웃지 않아도 돼. 그냥 오늘은 그런 날이야.',
    '기분 나쁜 건 기분 나쁜 거야. 이유가 부족하지 않아.',
    '적어 두면, 나중에 보면 웃기게 느껴질지도 몰라.',
    '잘 버텼어. 이 노트가 증인이다.',
    '잠깐 창문 열고 숨 한 번 크게 쉬어 봐.',
    '네가 화날 만한 일이었어. 그건 확실해.'
  ];
  let bag = [];
  function nextLine() {
    if (!bag.length) {
      bag = LINES.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    return LINES[bag.pop()];
  }

  /* ---------------- 소리 ---------------- */
  const Sfx = {
    ctx: null,
    buf: null,
    muted: localStorage.getItem(MUTE_KEY) === '1',
    ensure() {
      if (!this.ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        try { this.ctx = new C(); } catch (e) { return null; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    noise(ctx) {
      if (this.buf && this.buf.sampleRate === ctx.sampleRate) return this.buf;
      const len = Math.floor(ctx.sampleRate * 1.2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.buf = buf;
      return buf;
    },
    scratch() {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + 0.01;
      for (let i = 0; i < 4; i++) {
        const t0 = now + i * 0.085 + Math.random() * 0.02;
        const src = ctx.createBufferSource();
        src.buffer = this.noise(ctx);
        src.playbackRate.value = 0.9 + Math.random() * 0.3;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1500 + Math.random() * 1900;
        bp.Q.value = 1.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06 + Math.random() * 0.03);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(t0);
        src.stop(t0 + 0.14);
      }
    },
    flip() {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + 0.01;
      const src = ctx.createBufferSource();
      src.buffer = this.noise(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.7;
      bp.frequency.setValueAtTime(360, t0);
      bp.frequency.exponentialRampToValueAtTime(2500, t0 + 0.3);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.075, t0 + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.44);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + 0.5);

      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(96, t0 + 0.02);
      o.frequency.exponentialRampToValueAtTime(58, t0 + 0.26);
      og.gain.setValueAtTime(0.0001, t0 + 0.02);
      og.gain.exponentialRampToValueAtTime(0.05, t0 + 0.05);
      og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
      o.connect(og);
      og.connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.34);
    }
  };

  function paintSoundBtn() {
    soundBtn.setAttribute('aria-pressed', Sfx.muted ? 'false' : 'true');
    soundBtn.setAttribute('aria-label', Sfx.muted ? '소리 켜기' : '소리 끄기');
  }
  function setMuted(v) {
    Sfx.muted = v;
    try { localStorage.setItem(MUTE_KEY, v ? '1' : '0'); } catch (e) {}
    paintSoundBtn();
  }
  soundBtn.addEventListener('click', () => {
    setMuted(!Sfx.muted);
    if (!Sfx.muted) Sfx.scratch();
  });

  /* ---------------- 목록 ---------------- */
  function renderList(newId) {
    const list = listOf(selected);
    entriesEl.textContent = '';

    if (!list.length) {
      const box = document.createElement('div');
      box.className = 'empty';
      const e1 = document.createElement('div');
      e1.className = 'e1';
      const e2 = document.createElement('div');
      e2.className = 'e2';
      const rule = document.createElement('div');
      rule.className = 'rule';
      if (selected === TODAY) {
        e1.textContent = '아직 아무도 없네.';
        e2.textContent = '오늘은 평화로운 하루 — 적을 사람이 없으면 그걸로 충분해.';
      } else {
        e1.textContent = '이 날은 기록이 없어.';
        e2.textContent = '달력에서 다른 날을 골라 봐.';
      }
      box.append(e1, rule, e2);
      entriesEl.appendChild(box);
      countEl.textContent = '0명';
      return;
    }

    const frag = document.createDocumentFragment();
    list.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'entry' + (item.id === newId ? ' writing' : '');
      row.dataset.id = item.id;

      const no = document.createElement('span');
      no.className = 'no';
      no.textContent = pad2(i + 1);

      const bodyBox = document.createElement('div');
      bodyBox.className = 'body';
      const nm = document.createElement('div');
      nm.className = 'name';
      nm.textContent = item.name;
      bodyBox.appendChild(nm);
      if (item.note) {
        const nt = document.createElement('div');
        nt.className = 'note';
        nt.textContent = item.note;
        bodyBox.appendChild(nt);
      }

      const meta = document.createElement('div');
      meta.className = 'meta';
      if (item.at) {
        const tm = document.createElement('time');
        tm.textContent = item.at;
        meta.appendChild(tm);
      }
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'del';
      del.textContent = '×';
      del.setAttribute('aria-label', `'${item.name}' 기록 지우기`);
      meta.appendChild(del);

      row.append(no, bodyBox, meta);
      frag.appendChild(row);
    });
    entriesEl.appendChild(frag);
    countEl.textContent = `${list.length}명`;
  }

  function renderDate() {
    dateLabel.textContent = labelOf(selected);
    const { m, d } = parseISO(selected);
    nameEl.placeholder = selected === TODAY ? '이름' : `${m}.${pad2(d)}에 적을 이름`;
    todayBtn.style.opacity = selected === TODAY ? '.45' : '1';
    todayBtn.style.pointerEvents = selected === TODAY ? 'none' : 'auto';
  }

  function renderAll(newId) {
    renderDate();
    renderList(newId);
  }

  /* ---------------- 토스트 ---------------- */
  let toastTimer = null;
  function hideToast() {
    toastEl.classList.remove('show');
    clearTimeout(toastTimer);
  }
  function showToast(msg, action) {
    toastEl.textContent = '';
    const t = document.createElement('span');
    t.className = 't-text';
    t.textContent = msg;
    toastEl.appendChild(t);
    if (action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 't-act';
      b.textContent = action.label;
      b.addEventListener('click', () => { hideToast(); action.run(); });
      toastEl.appendChild(b);
    }
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, action ? 6800 : 5400);
  }

  /* ---------------- 달력 ---------------- */
  let calY = 0;
  let calM = 0;

  function openCal() {
    const p = parseISO(selected);
    calY = p.y; calM = p.m;
    buildCal();
    calEl.hidden = false;
    requestAnimationFrame(() => calEl.classList.add('show'));
    calBtn.setAttribute('aria-expanded', 'true');
  }
  function closeCal() {
    calEl.classList.remove('show');
    calBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!calEl.classList.contains('show')) calEl.hidden = true; }, 220);
  }
  const calOpen = () => calEl.classList.contains('show') || !calEl.hidden;

  function buildCal() {
    calTitle.textContent = `${calY}. ${pad2(calM)}`;
    calGrid.textContent = '';
    const startWd = new Date(Date.UTC(calY, calM - 1, 1)).getUTCDay();
    const daysIn = new Date(Date.UTC(calY, calM, 0)).getUTCDate();
    const prevDays = new Date(Date.UTC(calY, calM - 1, 0)).getUTCDate();

    const cells = [];
    for (let i = startWd - 1; i >= 0; i--) {
      const y = calM === 1 ? calY - 1 : calY;
      const m = calM === 1 ? 12 : calM - 1;
      cells.push({ d: prevDays - i, y, m, out: true });
    }
    for (let d = 1; d <= daysIn; d++) cells.push({ d, y: calY, m: calM, out: false });
    while (cells.length % 7 !== 0 || cells.length < 35) {
      const last = cells[cells.length - 1];
      const nd = new Date(Date.UTC(last.y, last.m - 1, last.d + 1));
      cells.push({ d: nd.getUTCDate(), y: nd.getUTCFullYear(), m: nd.getUTCMonth() + 1, out: true });
    }

    const frag = document.createDocumentFragment();
    cells.forEach((c) => {
      const iso = `${c.y}-${pad2(c.m)}-${pad2(c.d)}`;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(c.d);
      if (c.out) b.classList.add('out');
      if (iso === TODAY) b.classList.add('today');
      if (iso === selected) b.classList.add('sel');
      if (listOf(iso).length) b.classList.add('has');
      b.dataset.iso = iso;
      b.setAttribute('aria-label', `${c.y}년 ${c.m}월 ${c.d}일${listOf(iso).length ? `, 기록 ${listOf(iso).length}건` : ''}`);
      frag.appendChild(b);
    });
    calGrid.appendChild(frag);
  }

  function pickDate(iso) {
    selected = iso;
    closeCal();
    renderAll();
    listWrap.scrollTop = 0;
  }

  calBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (calOpen()) closeCal(); else openCal();
  });
  calGrid.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-iso]');
    if (b) pickDate(b.dataset.iso);
  });
  calEl.querySelectorAll('.cal-nav').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const delta = Number(btn.dataset.nav);
      let m = calM + delta;
      let y = calY;
      while (m < 1) { m += 12; y -= 1; }
      while (m > 12) { m -= 12; y += 1; }
      calY = y; calM = m;
      buildCal();
    });
  });
  calToday.addEventListener('click', (e) => { e.stopPropagation(); pickDate(TODAY); });
  calEl.addEventListener('click', (e) => e.stopPropagation());
  todayBtn.addEventListener('click', () => { if (selected !== TODAY) pickDate(TODAY); });
  document.addEventListener('click', () => { if (calOpen()) closeCal(); });

  /* ---------------- 적기 ---------------- */
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameEl.value.replace(/\s+/g, ' ').trim();
    if (!name) {
      nameEl.classList.remove('nudge');
      void nameEl.offsetWidth;
      nameEl.classList.add('nudge');
      nameEl.focus();
      return;
    }
    const entry = {
      id: (crypto && crypto.randomUUID) ? crypto.randomUUID() : `e${Date.now()}${Math.random().toString(16).slice(2)}`,
      name,
      note: noteEl.value.replace(/\s+/g, ' ').trim(),
      at: timeOf()
    };
    if (!Array.isArray(store[selected])) store[selected] = [];
    store[selected].push(entry);
    save();
    renderAll(entry.id);
    showToast(nextLine());
    Sfx.scratch();
    nameEl.value = '';
    noteEl.value = '';

    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      listWrap.scrollTo({ top: listWrap.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    });
    if (window.matchMedia('(pointer: fine)').matches) nameEl.focus();
  });

  entriesEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.del');
    if (!btn) return;
    const row = btn.closest('.entry');
    if (!row) return;
    const dateKey = selected;
    const arr = listOf(dateKey);
    const idx = arr.findIndex((x) => x.id === row.dataset.id);
    if (idx < 0) return;
    const removed = arr[idx];
    arr.splice(idx, 1);
    if (!arr.length) delete store[dateKey];
    save();
    renderList();
    showToast('지웠어. 그 기록은 노트에서 사라졌어.', {
      label: '되돌리기',
      run() {
        if (!Array.isArray(store[dateKey])) store[dateKey] = [];
        store[dateKey].splice(Math.min(idx, store[dateKey].length), 0, removed);
        save();
        if (selected === dateKey) renderAll();
      }
    });
  });

  /* ---------------- 노트 열고 닫기 ---------------- */
  let opening = false;

  function openBook() {
    if (bodyEl.classList.contains('open') || opening) return;
    opening = true;
    Sfx.flip();
    bodyEl.classList.add('open');
    pageEl.removeAttribute('inert');
    closeCal();
    setTimeout(() => {
      opening = false;
      if (window.matchMedia('(pointer: fine)').matches && bodyEl.classList.contains('open')) nameEl.focus({ preventScroll: true });
    }, 900);
  }
  function closeBook() {
    if (!bodyEl.classList.contains('open')) return;
    Sfx.flip();
    closeCal();
    closeRules();
    bodyEl.classList.remove('open');
    pageEl.setAttribute('inert', '');
    if (document.activeElement && pageEl.contains(document.activeElement)) document.activeElement.blur();
    coverEl.focus({ preventScroll: true });
  }

  coverEl.addEventListener('click', openBook);
  coverEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      openBook();
    }
  });
  closeBtn.addEventListener('click', closeBook);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (rulesModal.classList.contains('show')) { closeRules(); return; }
      if (calOpen()) { closeCal(); return; }
      if (bodyEl.classList.contains('open')) closeBook();
    }
  });

  pageEl.setAttribute('inert', '');

  /* ---------------- 사용법 모달 ---------------- */
  function openRules() {
    modalBody.textContent = '';
    const clone = rulesEl.cloneNode(true);
    clone.removeAttribute('id');
    modalBody.appendChild(clone);
    rulesModal.hidden = false;
    requestAnimationFrame(() => rulesModal.classList.add('show'));
  }
  function closeRules() {
    rulesModal.classList.remove('show');
    setTimeout(() => { if (!rulesModal.classList.contains('show')) rulesModal.hidden = true; }, 240);
  }
  rulesBtn.addEventListener('click', openRules);
  modalClose.addEventListener('click', closeRules);
  rulesModal.addEventListener('click', (e) => { if (e.target === rulesModal) closeRules(); });

  /* ---------------- 표지 광택 ---------------- */
  let raf = null;
  document.addEventListener('pointermove', (e) => {
    if (bodyEl.classList.contains('open') || e.pointerType === 'touch') return;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const r = coverEl.getBoundingClientRect();
      if (!r.width) return;
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      sheenEl.style.setProperty('--sx', `${Math.max(-20, Math.min(120, x)).toFixed(1)}%`);
      sheenEl.style.setProperty('--sy', `${Math.max(-20, Math.min(120, y)).toFixed(1)}%`);
    });
  }, { passive: true });

  /* ---------------- 시작 ---------------- */
  paintSoundBtn();
  renderAll();

  // 다른 탭에서 기록이 바뀌면 반영
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    store = load();
    renderAll();
  });
})();
