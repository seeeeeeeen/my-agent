// 아이콘 SVG — currentColor 사용
const ICONS = {
  share: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7 15.7 6.3M8.3 13.3l7.4 4.4"/></svg>`,
  top: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19.5V5"/><path d="M5.5 11.5 12 5l6.5 6.5"/></svg>`
};

// ── 날짜 표시 ────────────────────────────────────────────────────────────────
function renderDate() {
  const el = document.getElementById('headerDate');
  if (!el) return;
  const edition = (typeof window.edition !== 'undefined') ? window.edition : null;
  if (edition) {
    const d = new Date(edition);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const day = d.getDate();
      const dow = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
      const hh = String(d.getHours()).padStart(2, '0');
      el.textContent = `${m}월 ${day}일 ${dow}요일 ${hh}시 기준`;
      return;
    }
  }
  el.textContent = '0월 0일 0요일 00시 기준';
}

// ── TOP 버튼 ───────────────────────────────────────────────────────────────
const topBtn = document.getElementById('topBtn');

function onScroll() {
  const scrollY = window.scrollY || document.documentElement.scrollTop;
  if (scrollY > window.innerHeight) {
    topBtn.classList.add('visible');
  } else {
    topBtn.classList.remove('visible');
  }
}

function onTopClick() {
  if (!topBtn.classList.contains('visible')) return;
  const start = document.documentElement.scrollTop;
  const duration = 400;
  const startTime = performance.now();

  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    document.documentElement.scrollTop = start * (1 - progress);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function positionTopBtn() {
  const mainArea = document.getElementById('mainArea');
  if (!mainArea) return;
  const cw = document.documentElement.clientWidth;
  const mainRect = mainArea.getBoundingClientRect();
  const btnW = topBtn.offsetWidth || 52;
  const isWide = cw >= 1400;
  const right = isWide
    ? cw - mainRect.right - 20 - btnW
    : cw - mainRect.right;
  topBtn.style.right = right + 'px';

  const footer = document.querySelector('.footer');
  let bottom = 24;
  if (footer) {
    const footerTop = footer.getBoundingClientRect().top;
    const marginClamp = Math.max(18, Math.min(34, 2.7 * cw / 100));
    bottom = Math.max(24, window.innerHeight - footerTop + marginClamp);
  }
  topBtn.style.bottom = bottom + 'px';
}

window.addEventListener('scroll', () => {
  onScroll();
  positionTopBtn();
}, { passive: true });
window.addEventListener('resize', positionTopBtn);
topBtn.addEventListener('click', onTopClick);

// ── 메인 카드 그리기 (막대 그래프형만 사용) ──────────────────────────────────
// window.cards에서 rank 1인 카드 또는 data.js 임시 문구로 그림.
// 구조는 디자인 가이드 14번: { rank, category, title, highlight, shortTitle,
//   caption, visual: { type, title, unit, items: [{label, value}] },
//   highlights: [{value, text, strong}], bullets, photo, press,
//   publishedAt, url, facts }
function drawMainCard(container, card) {
  if (!container || !card) return;

  // 뱃지
  const badge = document.createElement('div');
  badge.className = 'badge';
  badge.textContent = card.category || '';
  container.appendChild(badge);

  // 제목 (핵심 말 강조 — 앞뒤 띄어쓰기 유지)
  const titleEl = document.createElement('div');
  titleEl.className = 'main-title';
  if (card.highlight) {
    const idx = card.title.indexOf(card.highlight);
    if (idx >= 0) {
      const before = card.title.substring(0, idx);
      const after = card.title.substring(idx + card.highlight.length);
      if (before) titleEl.appendChild(document.createTextNode(before));
      const mark = document.createElement('span');
      mark.className = 'highlight';
      mark.textContent = card.highlight;
      titleEl.appendChild(mark);
      if (after) titleEl.appendChild(document.createTextNode(after));
    } else {
      titleEl.textContent = card.title;
    }
  } else {
    titleEl.textContent = card.title || '';
  }
  container.appendChild(titleEl);

  // 설명
  if (card.caption) {
    const cap = document.createElement('div');
    cap.className = 'main-caption';
    cap.textContent = card.caption;
    container.appendChild(cap);
  }

  // 내용 영역
  const content = document.createElement('div');
  content.className = 'main-content';

  // 막대 상자
  const barBox = document.createElement('div');
  barBox.className = 'main-bar-box';

  const barTitle = document.createElement('div');
  barTitle.className = 'main-bar-title';
  barTitle.textContent = (card.visual && card.visual.title) || '';
  barBox.appendChild(barTitle);

  const barRows = document.createElement('div');
  barRows.className = 'main-bar-rows';

  const visual = card.visual || {};
  const items = visual.items || [];
  const maxVal = items.length ? Math.max.apply(null, items.map(i => i.value)) : 0;

  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'main-bar-row';

    const label = document.createElement('div');
    label.className = 'main-bar-label';
    label.textContent = item.label || '';
    row.appendChild(label);

    const track = document.createElement('div');
    track.className = 'main-bar-track';

    const fill = document.createElement('div');
    fill.className = 'main-bar-fill';
    const pct = maxVal > 0 ? (item.value / maxVal) * 100 : 0;
    fill.style.width = pct + '%';
    track.appendChild(fill);
    row.appendChild(track);

    const value = document.createElement('div');
    value.className = 'main-bar-value';
    value.textContent = Number(item.value).toLocaleString('ko-KR') + (visual.unit || '');
    row.appendChild(value);

    barRows.appendChild(row);
  });
  barBox.appendChild(barRows);
  content.appendChild(barBox);

  // 핵심 상자 묶음
  const keyBox = document.createElement('div');
  keyBox.className = 'main-key-boxes';
  (card.highlights || []).forEach((h) => {
    const box = document.createElement('div');
    box.className = 'main-key-box ' + (h.strong ? 'strong' : 'weak');
    const val = document.createElement('div');
    val.className = 'main-key-value';
    val.textContent = h.value || '';
    box.appendChild(val);
    const desc = document.createElement('div');
    desc.className = 'main-key-desc';
    desc.textContent = h.text || '';
    box.appendChild(desc);
    keyBox.appendChild(box);
  });
  content.appendChild(keyBox);

  container.appendChild(content);

  // 맨 아래 줄
  const bottomLine = document.createElement('div');
  bottomLine.className = 'main-bottom-line';

  const pressCol = document.createElement('div');
  pressCol.className = 'press-col';

  const pDate = (card.publishedAt || '').substring(0, 10).replace(/-/g, '.') + ' ' + (card.publishedAt || '').substring(11, 16);
  const pressLine = document.createElement('div');
  pressLine.className = 'press-line';
  pressLine.textContent = (card.press || '') + ' · ' + pDate;
  pressCol.appendChild(pressLine);

  const origLink = document.createElement('a');
  origLink.className = 'original-link';
  origLink.href = card.url || '#';
  origLink.target = '_blank';
  origLink.rel = 'noopener noreferrer';
  origLink.textContent = '원문 보기';
  pressCol.appendChild(origLink);

  bottomLine.appendChild(pressCol);

  // 공유 버튼
  const shareBtn = document.createElement('button');
  shareBtn.className = 'share-btn';
  shareBtn.setAttribute('aria-label', '이 카드 공유');
  shareBtn.innerHTML = ICONS.share;
  shareBtn.addEventListener('click', () => { if (window.openShare) window.openShare(card); });
  bottomLine.appendChild(shareBtn);

  container.appendChild(bottomLine);
}

// ── 메인 + 목록 렌더링 ─────────────────────────────────────────────────────
function renderMainAndList() {
  const mainArea = document.getElementById('mainArea');
  if (!mainArea) return;

  // 메인 카드
  const mainEl = document.createElement('div');
  mainEl.className = 'main-card-area';
  const mainCard = document.createElement('div');
  mainCard.className = 'main-card';
  mainEl.appendChild(mainCard);
  mainArea.appendChild(mainEl);

  // 데이터 결정: window.cards에서 rank 1인 카드, 없으면 임시 문구
  let mainCardData = null;
  if (window.cards && window.cards.length) {
    mainCardData = window.cards.find(c => c.rank === 1) || window.cards[0] || null;
  }
  if (!mainCardData) {
    mainCardData = {
      category: '분야',
      title: '메인 제목 자리',
      highlight: '핵심 말 자리',
      caption: '설명 자리',
      visual: {
        type: 'bars',
        title: '그래프 제목 자리',
        unit: '%',
        items: [
          { label: '이름 1', value: 4 },
          { label: '이름 2', value: 3 },
          { label: '이름 3', value: 2 },
          { label: '이름 4', value: 1 }
        ]
      },
      highlights: [
        { value: '0.00%', text: '설명 자리', strong: false },
        { value: '0.00%', text: '설명 자리', strong: true }
      ],
      press: '이름',
      publishedAt: '2026-12-27T09:00:00+09:00',
      url: '#'
    };
  }
  drawMainCard(mainCard, mainCardData);

  // 목록
  const listWrap = document.createElement('div');
  listWrap.className = 'list-wrap';

  const listTitle = document.createElement('div');
  listTitle.className = 'list-title';
  listTitle.textContent = '오늘 나온 다른 이슈';
  listWrap.appendChild(listTitle);

  const list = document.createElement('div');
  list.className = 'list';

  let listItems = [];
  if (window.cards && window.cards.length) {
    listItems = window.cards
      .filter(c => c.rank !== 1)
      .map(c => ({ id: c.id, category: c.category || '', shortTitle: c.shortTitle || '' }));
  }
  if (!listItems.length && window.listItems && window.listItems.length) {
    listItems = window.listItems;
  }
  if (!listItems.length) {
    listItems = [
      { category: '분야', shortTitle: '짧은 제목 자리 1' },
      { category: '분야', shortTitle: '짧은 제목 자리 2' },
      { category: '분야', shortTitle: '짧은 제목 자리 3' }
    ];
  }

  listItems.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'list-item';
    row.tabIndex = 0;
    row.style.scrollMarginTop = 'clamp(84px, 8.5vw, 112px)';

    const cat = document.createElement('div');
    cat.className = 'list-item-category';
    cat.textContent = item.category || '';

    const title = document.createElement('div');
    title.className = 'list-item-title';
    title.textContent = item.shortTitle || '';

    row.appendChild(cat);
    row.appendChild(title);

    row.addEventListener('click', () => {
      const target = document.getElementById('card-' + item.id);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        row.click();
      }
    });

    list.appendChild(row);
  });

  listWrap.appendChild(list);
  mainArea.appendChild(listWrap);
}

// ── 일반 카드 한 장 그리기 ────────────────────────────────────────────────────
// window.cards에서 rank 1을 뺀 카드 하나를 그린다. visual 타입(bars/boxes/none)에
// 따라 내용 영역을 다르게 구성하고, 맨 아래 줄은 항상 카드 바닥에 붙인다.
function drawGeneralCard(container, card, isPhotoCard) {
  if (!container || !card) return;

  // 사진 카드: 좌우 분리 레이아웃을 위해 .photo-card-body로 글 부분을 감싼다.
  if (isPhotoCard) {
    const cardEl = document.createElement('div');
    cardEl.className = 'general-card photo-card';
    cardEl.id = 'card-' + card.id;
    cardEl.style.scrollMarginTop = 'clamp(84px, 8.5vw, 112px)';

    const imgWrap = document.createElement('div');
    imgWrap.className = 'photo-img';
    const img = document.createElement('img');
    img.src = card.photo.src;
    img.alt = card.photo.alt || '';
    img.style.objectFit = 'cover';
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.display = 'block';
    imgWrap.appendChild(img);
    cardEl.appendChild(imgWrap);

    const body = document.createElement('div');
    body.className = 'photo-card-body';
    body.appendChild(makeCardContent(card));
    cardEl.appendChild(body);

    container.appendChild(cardEl);
    return;
  }

  const cardEl = document.createElement('div');
  cardEl.className = 'general-card';
  cardEl.id = 'card-' + card.id;
  cardEl.style.scrollMarginTop = 'clamp(84px, 8.5vw, 112px)';
  if (isTopPhoto(card)) {
    cardEl.classList.add('top-photo-card');
    const topImg = document.createElement('div');
    topImg.className = 'top-photo';
    const pic = document.createElement('img');
    pic.src = card.photo.src;
    pic.alt = card.photo.alt || '';
    topImg.appendChild(pic);
    cardEl.appendChild(topImg);
  }
  cardEl.appendChild(makeCardContent(card));
  container.appendChild(cardEl);
  cardEl.dataset.card = JSON.stringify(card);
}

// ── 카드 내용(뱃지·제목·설명·내용·불릿·맨 아래 줄)을 만들어 반환하는 헬퍼 ──────
function makeCardContent(card) {
  const frag = document.createDocumentFragment();

  // 뱃지
  const badge = document.createElement('div');
  badge.className = 'badge';
  badge.textContent = card.category || '';
  frag.appendChild(badge);

  // 제목 — 전체에서 highlight만 span으로 감싼다 (쉼표 뒤 빈칸도 그대로)
  const titleEl = document.createElement('div');
  titleEl.className = 'card-title';
  if (card.title) {
    if (card.highlight) {
      const idx = card.title.indexOf(card.highlight);
      if (idx >= 0) {
        const before = card.title.substring(0, idx);
        const after = card.title.substring(idx + card.highlight.length);
        if (before) titleEl.appendChild(document.createTextNode(before));
        const mark = document.createElement('span');
        mark.className = 'highlight';
        mark.textContent = card.highlight;
        titleEl.appendChild(mark);
        if (after) titleEl.appendChild(document.createTextNode(after));
      } else {
        titleEl.textContent = card.title;
      }
    } else {
      titleEl.textContent = card.title;
    }
  }
  frag.appendChild(titleEl);

  // 설명
  if (card.caption) {
    const cap = document.createElement('div');
    cap.className = 'card-caption';
    cap.textContent = card.caption;
    frag.appendChild(cap);
  }

  // 위쪽 사진 카드는 그래프와 상자를 빼고 사진, 제목, 설명, 불릿만 보여준다
  const visual = isTopPhoto(card) ? null : card.visual;

  // bars: .card-content 안에 막대 상자 넣기
  if (visual && visual.type === 'bars') {
    const content = document.createElement('div');
    content.className = 'card-content';

    const barBox = document.createElement('div');
    barBox.className = 'visual-bars';

    const barTitle = document.createElement('div');
    barTitle.className = 'visual-bars-title';
    barTitle.textContent = visual.title || '';
    barBox.appendChild(barTitle);

    const barRows = document.createElement('div');
    barRows.className = 'visual-bars-rows';

    const items = visual.items || [];
    const maxVal = items.length ? Math.max.apply(null, items.map(i => Number(i.value) || 0)) : 0;

    items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'visual-bars-row';

      const label = document.createElement('div');
      label.className = 'visual-bars-label';
      label.textContent = item.label || '';
      row.appendChild(label);

      const track = document.createElement('div');
      track.className = 'visual-bars-track';

      const fill = document.createElement('div');
      fill.className = 'visual-bars-fill';
      const num = Number(item.value);
      const pct = maxVal > 0 ? (num / maxVal) * 100 : 0;
      fill.style.width = pct + '%';
      track.appendChild(fill);
      row.appendChild(track);

      const value = document.createElement('div');
      value.className = 'visual-bars-value';
      value.textContent = (typeof item.value === 'number' ? item.value.toLocaleString('ko-KR') : String(item.value)) + (visual.unit || '');
      value.style.whiteSpace = 'nowrap';
      row.appendChild(value);

      barRows.appendChild(row);
    });
    barBox.appendChild(barRows);
    content.appendChild(barBox);
    frag.appendChild(content);
  }
  // boxes: .card-content 없이 .visual-boxes를 바로 넣기
  else if (visual && visual.type === 'boxes') {
    const boxArea = document.createElement('div');
    boxArea.className = 'visual-boxes';
    const items = visual.items || [];
    // 값이 넓으면 상자를 위아래로 쌓는다. 한글은 1, 콤마는 0.3, 나머지는 0.6으로 센다.
    const textWidth = s => Array.from(String(s || '')).reduce((w, ch) => w + (/[가-힣]/.test(ch) ? 1 : ch === ',' ? 0.3 : 0.6), 0);
    const longValue = items.some(i => textWidth(i.value) > 5);
    if (items.length === 3 || longValue) {
      boxArea.classList.add('stacked');
    }
    items.forEach((item) => {
      const itemRow = document.createElement('div');
      itemRow.className = 'visual-boxes-item';

      const label = document.createElement('div');
      label.className = 'visual-boxes-label';
      label.textContent = item.label || '';
      itemRow.appendChild(label);

      const val = document.createElement('div');
      val.className = 'visual-boxes-value';
      val.textContent = item.value || '';
      val.style.whiteSpace = 'nowrap';
      itemRow.appendChild(val);

      boxArea.appendChild(itemRow);
    });
    frag.appendChild(boxArea);
  }
  // none이거나 null: 아무것도 넣지 않음

  // 불릿
  if (card.bullets && card.bullets.length) {
    const bullets = document.createElement('div');
    bullets.className = 'card-bullets';
    card.bullets.forEach((b) => {
      const li = document.createElement('div');
      li.className = 'card-bullet';
      li.textContent = b;
      bullets.appendChild(li);
    });
    frag.appendChild(bullets);
  }

  // 맨 아래 줄 — margin-top: auto로 카드 바닥에 붙인다.
  const bottomLine = document.createElement('div');
  bottomLine.className = 'card-bottom-line';

  const pressCol = document.createElement('div');
  pressCol.className = 'card-bottom-press';

  const rawDate = card.publishedAt || '';
  const datePart = rawDate.substring(0, 10).replace(/-/g, '.');
  const timePart = rawDate.substring(11, 16);
  const pressLine = document.createElement('div');
  pressLine.className = 'card-bottom-press-line';
  pressLine.textContent = (card.press || '') + ' · ' + datePart + ' ' + timePart;
  pressCol.appendChild(pressLine);

  const origLink = document.createElement('a');
  origLink.className = 'card-bottom-original';
  origLink.href = card.url || '#';
  origLink.target = '_blank';
  origLink.rel = 'noopener noreferrer';
  origLink.textContent = '원문 보기';
  pressCol.appendChild(origLink);

  bottomLine.appendChild(pressCol);

  const shareBtn = document.createElement('button');
  shareBtn.className = 'card-share-btn';
  shareBtn.setAttribute('aria-label', '이 카드 공유');
  shareBtn.innerHTML = ICONS.share;
  shareBtn.addEventListener('click', () => { if (window.openShare) window.openShare(card); });
  bottomLine.appendChild(shareBtn);

  frag.appendChild(bottomLine);

  return frag;
}

// ── 일반 카드 목록 렌더링 ─────────────────────────────────────────────────────
// #mainArea 바로 다음에 카드 영역을 만들고, window.cards에서 rank 1을 뺀 카드를
// planCards가 정한 줄 순서대로 그린다. 넓은 사진 카드는 한 줄 전체, 나머지는
// 한 줄에 2장이나 3장씩 놓는다. (919px 이하에서 사진·글 분리 레이아웃은 CSS가 처리)
function renderCardGrid() {
  const mainArea = document.getElementById('mainArea');
  if (!mainArea) return;

  const container = document.createElement('div');
  container.id = 'cardArea';
  mainArea.parentNode.insertBefore(container, mainArea.nextSibling);

  if (!window.cards || !window.cards.length) return;

  let grid = null;
  layoutRows.forEach(row => {
    if (row.wide) {
      const photoRow = document.createElement('div');
      photoRow.className = 'photo-row' + (row.flip ? ' flip' : '');
      drawGeneralCard(photoRow, row.cards[0], true);
      container.appendChild(photoRow);
      grid = null;
      return;
    }
    if (!grid) {
      grid = document.createElement('div');
      grid.className = 'non-photo-grid';
      container.appendChild(grid);
    }
    row.cards.forEach((c, k) => {
      drawGeneralCard(grid, c, false);
      const el = grid.lastElementChild;
      el.classList.add('in-row-' + row.cards.length);
      if (k === row.cards.length - 1) el.classList.add('row-last');
    });
  });
}

// ── 카드 흐름 ──────────────────────────────────────────────────────────────
// 넓은 사진 카드는 첫 줄 다음부터 고르게 끼우고, 위쪽 사진 카드는 한 줄에 한 장씩 아래쪽 줄부터 넣는다.
// 정한 순서대로 window.cards를 다시 늘어놓아 "다른 이슈" 목록과 카드 순서를 맞춘다.
let layoutRows = [];

function isTopPhoto(card) {
  return !!(card.photo && card.photo.src && card.photo.place === 'top');
}

function planCards() {
  if (!window.cards || !window.cards.length) return;
  const rest = window.cards.filter(c => c.rank !== 1);
  // 가로 800px 이상인 사진은 두 장까지 넓은 카드로, 나머지 사진은 카드 위쪽에 넣는다
  let wideCount = 0;
  rest.forEach(c => {
    if (!c.photo || !c.photo.src) return;
    const big = !c.photo.width || c.photo.width >= 800;
    c.photo.place = big && wideCount < 2 ? 'wide' : 'top';
    if (c.photo.place === 'wide') wideCount++;
  });
  const wide = rest.filter(c => c.photo && c.photo.place === 'wide');
  const top = rest.filter(isTopPhoto);
  const plain = rest.filter(c => !c.photo || !c.photo.src);
  const sizes = rowPlan(rest.length - wide.length);

  // 줄마다 위쪽 사진 카드가 들어갈 자리를 정한다. 줄 수보다 많으면 남는 카드는 사진 없이 그린다.
  const extra = top.splice(sizes.length);
  extra.forEach(c => { c.photo = null; });
  const others = plain.concat(extra).sort((a, b) => a.rank - b.rank);
  const firstTopRow = sizes.length - top.length;
  const rows = sizes.map((size, r) => {
    const cards = [];
    const spot = size === 3 ? 1 : (r % 2 ? 1 : 0);
    for (let k = 0; k < size; k++) {
      cards.push(r >= firstTopRow && k === spot ? top.shift() : others.shift());
    }
    return { cards: cards };
  });

  layoutRows = [];
  let used = 0;
  rows.forEach((row, r) => {
    layoutRows.push(row);
    while (used < wide.length && Math.max(1, Math.floor((used + 1) * rows.length / (wide.length + 1))) <= r + 1) {
      layoutRows.push({ wide: true, flip: used % 2 === 1, cards: [wide[used]] });
      used++;
    }
  });
  while (used < wide.length) {
    layoutRows.push({ wide: true, flip: used % 2 === 1, cards: [wide[used]] });
    used++;
  }

  const main = window.cards.filter(c => c.rank === 1);
  window.cards = main.concat(...layoutRows.map(row => row.cards));
}

// ── 숫자 콤마 ──────────────────────────────────────────────────────────────
// 화면 문구의 네 자리 이상 숫자에 콤마를 넣는다. 연도(1900~2099)는 뒤에 단위가 있을 때만 넣는다.
function addCommas(text) {
  return String(text).replace(/(^|[^\d.,])(\d{4,})(?![\d,])(\s*[가-힣㎡%]?)/g, (all, before, num, after) => {
    const year = num.length === 4 && num >= '1900' && num <= '2099';
    if (year && !/^(명|원|억|만|조|건|개|곳|대(?!비)|장|톤|세|㎡|여)/.test(after.trim())) return all;
    return before + num.replace(/\B(?=(\d{3})+$)/g, ',') + after;
  });
}

function formatCardNumbers() {
  (window.cards || []).forEach(c => {
    ['title', 'highlight', 'shortTitle', 'caption'].forEach(k => { if (c[k]) c[k] = addCommas(c[k]); });
    c.bullets = (c.bullets || []).map(addCommas);
    (c.highlights || []).forEach(h => { h.value = addCommas(h.value || ''); h.text = addCommas(h.text || ''); });
    if (c.visual) {
      if (c.visual.title) c.visual.title = addCommas(c.visual.title);
      (c.visual.items || []).forEach(i => {
        i.label = addCommas(i.label || '');
        if (typeof i.value === 'string') i.value = addCommas(i.value);
      });
    }
  });
}

// 카드 수에 맞춰 한 줄에 2장 또는 3장씩 나눈다. 마지막 줄에도 빈칸이 남지 않는다.
function rowPlan(n) {
  const fixed = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 7: [2, 3, 2], 8: [3, 2, 3], 9: [2, 3, 2, 2] };
  if (fixed[n]) return fixed[n];
  return n === 6 ? [3, 3] : [3, 2].concat(rowPlan(n - 5));
}

// ── 초기 실행 ──────────────────────────────────────────────────────────────
function init() {
  formatCardNumbers();
  planCards();
  renderDate();
  renderMainAndList();
  renderCardGrid();
  positionTopBtn();
  onScroll();
}

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  init();
} else {
  document.addEventListener('DOMContentLoaded', init);
}

// ── 제목 줄바꿈: … 와 쉼표 뒤에서 나누기 ──
function splitTitles() {
  document.querySelectorAll('.main-title, .card-title').forEach(function (el) {
    if (!el.dataset.split) {
      el.dataset.split = '1';
      el.innerHTML = el.innerHTML.replace(/(…|, )(?=.)/g, function (m, p, pos, all) {
        const lead = all.slice(0, pos).replace(/<[^>]*>/g, '').length;
        return p === '…' || lead >= 6 ? p + '<br class="title-br">' : p;
      });
    }
    el.classList.remove('title-split');
    el.style.fontSize = '';
    if (!el.querySelector('.title-br')) return;
    const before = el.offsetHeight;
    const size = parseFloat(getComputedStyle(el).fontSize);
    el.classList.add('title-split');
    for (const scale of [1, 0.95, 0.9, 0.85]) {
      el.style.fontSize = scale === 1 ? '' : size * scale + 'px';
      if (el.offsetHeight <= before) return;
    }
    el.style.fontSize = '';
    el.classList.remove('title-split');
  });
}
splitTitles();
document.fonts.ready.then(splitTitles);
window.addEventListener('resize', splitTitles);
