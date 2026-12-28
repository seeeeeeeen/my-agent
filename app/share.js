// ── 공유 기능 (share.js) ──────────────────────────────────────────────────────
// 디자인 가이드 13번 기준. 외부 라이브러리 없이 Canvas에 직접 그린다.

(function () {
  'use strict';

  // ── 캔버스 상수 (13번) ───────────────────────────────────────────────────────
  var W = 1080;
  var H = 1350;
  var PAD = 72;

  // 색상 (4번 + 13번)
  var C = {
    black: '#1a1a1c',
    blackBox: '#2c2c30',
    blackText: '#dcdcdd',
    purpleOnBlack: '#ab8cff',
    badgeBlack: '#392f55',
    badgeBlackText: '#c4aeff',
    icon: '#8a8a90',
    line: '#333337',
    purple: '#ab8cff',
    white: '#ffffff'
  };

  var FONT_BASE = 'Pretendard';
  var FONTS = [
    { w: 400, url: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/static/woff2-subset/Pretendard-Regular.subset.woff2' },
    { w: 600, url: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/static/woff2-subset/Pretendard-SemiBold.subset.woff2' },
    { w: 700, url: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/static/woff2-subset/Pretendard-Bold.subset.woff2' },
    { w: 800, url: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/web/static/woff2-subset/Pretendard-ExtraBold.subset.woff2' }
  ];

  // ── 날짜·분야 정리 ──────────────────────────────────────────────────────────
  function formatDate(edition) {
    var d = new Date(edition);
    if (isNaN(d.getTime())) return '';
    return d.getMonth() + 1 + '월 ' + d.getDate() + '일 ' + d.getHours() + '시 기준';
  }

  function formatDateFile(edition) {
    var d = new Date(edition);
    if (isNaN(d.getTime())) return '';
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + m + day;
  }

  function cleanCategory(cat) {
    if (!cat) return '';
    return cat.replace(/[\/\\]/g, '');
  }

  // ── 글자 측정 (띄어쓰기에서만 줄바꿈, 13번 준수) ───────────────────────────
  function measureLines(text, font, maxW, isTitle) {
    var words = text.split(/\s+/).filter(function (w) { return w; });
    var lines = [];
    var line = '';
    words.forEach(function (w) {
      var next = line ? line + ' ' + w : w;
      if (line && measureTextWidth(next, font) > maxW) {
        lines.push(line);
        line = w;
      } else {
        line = next;
      }
      if (isTitle && isTitle.test(w)) {
        lines.push(line);
        line = '';
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function measureTextWidth(text, font) {
    var ctx = getContext();
    ctx.save();
    ctx.font = font;
    var w = ctx.measureText(text).width;
    ctx.restore();
    return w;
  }

  function getContext() {
    var c = document.getElementById('shareCanvas');
    return c ? c.getContext('2d') : null;
  }

  function fontStr(weight, size) {
    return weight + ' ' + size + 'px ' + FONT_BASE;
  }

  // ── PNG blob 미리 생성 ──────────────────────────────────────────────────────
  function buildPNGBlob(card, onReady, onError) {
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    drawCanvas(ctx, card);
    canvas.toBlob(function (blob) {
      if (blob) onReady(blob);
      else if (onError) onError();
    }, 'image/png');
  }

  // ── Canvas 그리기 ───────────────────────────────────────────────────────────
  function drawCanvas(ctx, card) {
    ctx.textBaseline = 'middle';

    // 1. 바탕 전체 black
    ctx.fillStyle = C.black;
    ctx.fillRect(0, 0, W, H);

    // 2. y 88: 왼쪽 "숏"(purpleOnBlack) + "경제"(흰색), 40px 800. 오른쪽 끝 date, 28px 400 icon
    ctx.font = fontStr(800, 40);
    ctx.fillStyle = C.purpleOnBlack;
    ctx.fillText('숏', PAD, 88);
    ctx.fillStyle = C.white;
    ctx.fillText('경제', PAD + ctx.measureText('숏').width, 88);

    var dateStr = formatDate(window.edition);
    ctx.font = fontStr(400, 28);
    ctx.fillStyle = C.icon;
    ctx.textAlign = 'right';
    ctx.fillText(dateStr, W - PAD, 88);
    ctx.textAlign = 'left';

    // 3. y 138 · y 1250: 두께 2px 선, line 색
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PAD, 138);
    ctx.lineTo(W - PAD, 138);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(PAD, 1250);
    ctx.lineTo(W - PAD, 1250);
    ctx.stroke();

    // 4. y 1291: 왼쪽 "언론사 · YYYY.MM.DD HH:MM", 오른쪽 "AI 요약", 28px 400 icon
    var press = card.press || '';
    var pubAt = card.publishedAt || '';
    var dp = pubAt.substring(0, 10).replace(/-/g, '.');
    var tp = pubAt.substring(11, 16);
    var footerLeft = (press ? press + ' \u00B7 ' : '') + dp + ' ' + tp;
    var footerRight = 'AI 요약';
    ctx.font = fontStr(400, 28);
    ctx.fillStyle = C.icon;
    ctx.textAlign = 'left';
    ctx.fillText(footerLeft, PAD, 1291);
    ctx.textAlign = 'right';
    ctx.fillText(footerRight, W - PAD, 1291);
    ctx.textAlign = 'left';

    // ── 줄 나누기와 높이 계산 ───────────────────────────────────────────────────
    var CONTENT_L = 72;
    var CONTENT_R = 1008;
    var CONTENT_W = 936;
    var shareTitle = (card.title || '').replace(/…(?=\S)/g, '… ');
    var breakAt = /[…,]$/;
    if (/^.{0,5}, /.test(shareTitle) ||
        measureLines(shareTitle, fontStr(800, 72), CONTENT_W, breakAt).length > 3) breakAt = /…$/;

    // 설명 (42px 600, 폭 936, 줄 높이 60)
    var descLines = measureLines(card.caption || '', fontStr(600, 42), CONTENT_W);
    var descLineH = 60;
    var hasDesc = descLines.length > 0;

    // 불릿: bullets 우선, 없으면 highlights → "text value", 최대 3개, 36px 400, 폭 908, 줄 높이 54
    var bullets = card.bullets || [];
    var highlights = card.highlights || [];
    var bulletLinesTotal = 0;
    var bulletData = [];

    if (bullets.length > 0) {
      var bShow = Math.min(bullets.length, 3);
      for (var bi = 0; bi < bShow; bi++) {
        var bLines = measureLines(bullets[bi], fontStr(400, 36), CONTENT_W - 28);
        bulletData.push({ lines: bLines });
        bulletLinesTotal += bLines.length;
      }
    } else if (highlights.length > 0) {
      var hlShow = Math.min(highlights.length, 3);
      for (var hci = 0; hci < hlShow; hci++) {
        var h = highlights[hci];
        var hlText = (h.text || '') + ' ' + (h.value || '');
        var hlLines = measureLines(hlText, fontStr(400, 36), CONTENT_W - 28);
        bulletData.push({ lines: hlLines });
        bulletLinesTotal += hlLines.length;
      }
    }

    // 도식 높이
    var visual = card.visual;
    var diagramH = 0;
    var diagramType = null;
    if (visual && visual.type === 'bars') {
      diagramType = 'bars';
      var barItems = visual.items || [];
      var barTitleLines = measureLines(visual.title || '', fontStr(700, 30), CONTENT_W - 80);
      diagramH = 72 + barTitleLines.length * 44 + 12 + barItems.length * 60;
    } else if (visual && visual.type === 'boxes') {
      diagramType = 'boxes';
      var boxItems = visual.items || [];
      diagramH = boxItems.length * 100 - 12;
    }

    // 아래 묶음 높이 = 도식 높이 + 불릿 총 줄 수×54 + (도식+불릿 둘 다 있으면 32)
    var bottomGap = (diagramH > 0 && bulletLinesTotal > 0) ? 32 : 0;
    var bottomH = diagramH + bulletLinesTotal * 54 + bottomGap;

    // 제목 크기 선택: 100px(122)·84px(104)·72px(90) 순서로, 세 줄 이하이고
    // 위 묶음 높이 + topAdd + 아래 묶음 높이 + 64 ≤ 990인 첫 크기.
    // 마지막 크기(72px)는 조건에 맞지 않아도 선택한다.
    var titleSizes = [
      { size: 100, lh: 122 },
      { size: 84,  lh: 104 },
      { size: 72,  lh: 90  }
    ];
    var chosenSize = titleSizes[2];
    var titleLines = [];
    var titleLinesCount = 0;
    var titleLH = 0;

    // topAdd는 제목 크기와 무관하게 고정
    var topAdd = hasDesc ? (24 + descLines.length * descLineH) : 0;

    // 72px의 줄 수·이용 높이 미리 계산 (루프에서 선택되지 않았을 때 폴백)
    var tl3 = measureLines(shareTitle, fontStr(800, 72), CONTENT_W, breakAt);
    var titleLines3 = tl3;
    var titleLinesCount3 = tl3.length;
    var titleLH3 = 90;

    var parts = shareTitle.split(' ').filter(function (w, i, arr) { return i < arr.length - 1 && breakAt.test(w); }).length + 1;
    if (parts > 1) {
      var fit = titleSizes.filter(function (t) {
        return measureLines(shareTitle, fontStr(800, t.size), CONTENT_W, breakAt).length === parts;
      });
      if (fit.length) titleSizes = fit;
    }

    for (var si = 0; si < titleSizes.length; si++) {
      var ts = titleSizes[si];
      var tl = measureLines(shareTitle, fontStr(800, ts.size), CONTENT_W, breakAt);
      if (tl.length <= 3) {
        var topH = 90 + tl.length * ts.lh;
        var cond = topH + topAdd + bottomH + 64 <= 990;
        if (cond) {
          chosenSize = ts;
          titleLines = tl;
          titleLinesCount = tl.length;
          titleLH = ts.lh;
          break;
        }
      }
    }
    // 루프에서 선택되지 않았으면 72px 값을 적용한다.
    if (chosenSize.size === 72) {
      titleLines = titleLines3;
      titleLinesCount = titleLinesCount3;
      titleLH = titleLH3;
    }

    var topH = 90 + titleLinesCount * titleLH + topAdd;

    // ── 위 묶음: y 200에서 시작 (아래 묶음 계산에 따라 조정됨) ──────────────────

    // 설명·도식 간격을 64px로 고정하고, 남는 공간을 도식 항목에 균등 분배
    var contentTop = 200;
    var contentBottom = 1190;
    var contentH = contentBottom - contentTop;   // 990
    var gap = 64;

    // 1. 남는 공간 계산 (0 미만이면 0)
    var free = contentH - (topH + gap + bottomH);
    if (free < 0) free = 0;

    // 2. 도식이 있으면 항목 수로 나눠 항목마다 높이를 똑같이 키움 (boxes 최대 40px, bars 최대 24px)
    var extraPerItem = 0;
    var extraTotal = 0;
    if (diagramType !== null && visual.items.length > 0) {
      extraPerItem = free / visual.items.length;
      if (diagramType === 'boxes') {
        if (extraPerItem > 64) extraPerItem = 64;
      } else if (diagramType === 'bars') {
        if (extraPerItem > 24) extraPerItem = 24;
      }
      extraTotal = extraPerItem * visual.items.length;
    }

    // 3. 키운 만큼 도식 높이와 아래 묶음 높이에 반영
    diagramH += extraTotal;
    bottomH = diagramH + bulletLinesTotal * 54 + bottomGap;

    var TOP_Y = contentTop;

    // 5. 아래 묶음은 위 묶음이 끝나는 곳에서 64px 아래에 시작
    var bottomStartY = TOP_Y + topH + gap;

    // 뱃지: x=72, 높이 60, 좌우 여백 22, 모서리 18, badgeBlack 바탕, badgeBlackText 34px 700, 왼쪽 정렬
    var badgeY = TOP_Y;
    var badgeH = 60;
    var badgePadX = 22;
    var badgeRad = 18;
    var cat = card.category || '';
    ctx.font = fontStr(700, 34);
    var badgeTextW = ctx.measureText(cat).width;
    var badgeW = badgeTextW + badgePadX * 2;
    var badgeX = CONTENT_L;
    ctx.fillStyle = C.badgeBlack;
    roundRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeRad);
    ctx.fill();
    ctx.fillStyle = C.badgeBlackText;
    ctx.font = fontStr(700, 34);
    ctx.textAlign = 'left';
    ctx.fillText(cat, badgeX + badgePadX, badgeY + badgeH / 2);

    // 뱃지 아래 30 → 제목 (800, 흰색, 왼쪽 정렬)
    // 제목 줄바꿈을 추적: 각 줄의 원본 title 내 문자 범위와 highlight 단어 범위를
    // 정확히 매핑해서, highlight가 여러 줄에 걸쳐도 줄마다 맞는 글자만 보라색으로 그린다.
    var titleY = badgeY + badgeH + 30;
    var titleText = shareTitle;
    var highlight = card.highlight || '';

    // 원본 title을 단어로 나누고, 각 단어의 원본 title 내 시작 문자 위치를 기록한다.
    var titleWords = [];
    var titleWordCharStart = [];   // words[i]가 원본 title에서 시작하는 문자 인덱스
    {
      var remaining = titleText;
      var pos = 0;
      var m;
      while (remaining.length > 0) {
        m = /^\s+/.exec(remaining);
        if (m) {
          pos += m[0].length;
          remaining = remaining.substring(m[0].length);
        }
        if (remaining.length === 0) break;
        var wordM = /^(\S+)/.exec(remaining);
        var word = wordM[1];
        titleWords.push(word);
        titleWordCharStart.push(pos);
        pos += word.length;
        remaining = remaining.substring(word.length);
      }
    }

    // highlight의 원본 title 내 문자 위치
    var hlCharStart = highlight ? titleText.indexOf(highlight) : -1;
    var hlCharEnd = highlight ? (hlCharStart >= 0 ? hlCharStart + highlight.length : 0) : 0;

    // highlight가 word 기준으로 어디에서 시작하고 끝나는지 계산
    var hlWStart = -1;   // highlight를 포함하는 첫 단어 인덱스 (또는 highlight 시작 문자가 속한 단어)
    var hlWEnd = 0;      // highlight가 끝나는 지점 다음 단어 인덱스
    if (hlCharStart >= 0) {
      // highlight 시작 문자가 속한 단어 찾기
      for (var wi = 0; wi < titleWords.length; wi++) {
        var ws = titleWordCharStart[wi];
        var we = (wi + 1 < titleWords.length) ? titleWordCharStart[wi + 1] : titleText.length;
        // we는 다음 단어 시작 위치. 실제 이 단어의 문자 범위는 [ws, we) (we는 다음 단어 시작)
        // 단어 사이 공백이 있을 수 있으므로, we는 titleWordCharStart[wi+1] (공백 제외)
        if (hlCharStart >= ws && hlCharStart < we) {
          hlWStart = wi;
          break;
        }
      }
      // highlight 끝 위치가 속한 단어 찾기
      for (var wj = 0; wj < titleWords.length; wj++) {
        var ws2 = titleWordCharStart[wj];
        var we2 = (wj + 1 < titleWords.length) ? titleWordCharStart[wj + 1] : titleText.length;
        if (hlCharEnd > ws2 && hlCharEnd <= we2) {
          hlWEnd = wj + 1;
          break;
        }
        if (wj === titleWords.length - 1 && hlCharEnd >= we2) {
          hlWEnd = wj + 1;
          break;
        }
      }
      if (hlWEnd === 0 && hlCharEnd >= titleText.length) {
        hlWEnd = titleWords.length;
      }
    }
    if (hlWStart < 0) hlWStart = titleWords.length;  // highlight 없음 → 전체 흰색

    // titleLines(크기 선택에서 measureLines로 이미 계산한 줄 텍스트)를 바탕으로
    // 각 줄의 원본 title 내 문자 범위(charStart·charEnd)를 구해 lineRanges를 만든다.
    // measureLines가 이미 올바른 폰트로 줄바꿈했으므로, canvas 재측정 없이 titleLines를 그대로 쓴다.
    var lineRanges = [];
    var wordIdx = 0;
    for (var ti = 0; ti < titleLines.length; ti++) {
      var lineText = titleLines[ti];
      var lineWords = lineText.split(' ');
      var firstWordIdx = wordIdx;
      for (var li = 0; li < lineWords.length; li++) {
        if (wordIdx < titleWords.length && titleWords[wordIdx] === lineWords[li]) {
          wordIdx++;
        } else {
          break;
        }
      }
      var charStart = titleWordCharStart[firstWordIdx];
      var charEnd = wordIdx < titleWords.length ? titleWordCharStart[wordIdx] : titleText.length;
      lineRanges.push({
        lineText: lineText,
        charStart: charStart,
        charEnd: charEnd,
        wordStart: 0,
        wordEnd: 0
      });
    }

    // 이제 titleLinesCount를 lineRanges.length로 설정하고, 각 줄을 그린다.
    titleLinesCount = lineRanges.length;
    for (var ti = 0; ti < titleLinesCount; ti++) {
      var lr = lineRanges[ti];
      var lx = CONTENT_L;

      // 이 줄의 단어 범위: lr.wordStart ~ lr.wordEnd-1
      // highlight 단어 범위: hlWStart ~ hlWEnd-1
      var wStart = lr.wordStart;
      var wEnd = lr.wordEnd;

      if (hlWStart >= titleWords.length) {
        // highlight 없음 → 전체 흰색
        ctx.fillStyle = C.white;
        ctx.font = fontStr(800, chosenSize.size);
        ctx.fillText(lr.lineText, CONTENT_L, titleY + ti * titleLH + titleLH / 2);
        continue;
      }

      // 이 줄에서 highlight가 시작되는 문자 위치 (원본 title 기준)
      var hlLineStart = Math.max(hlCharStart, lr.charStart);
      if (hlLineStart > lr.charEnd) hlLineStart = lr.charEnd;
      var hlLineEnd = Math.min(hlCharEnd, lr.charEnd);
      if (hlLineEnd < lr.charStart) hlLineEnd = lr.charStart;

      // 이 줄의 text에서 before / highlight / after 부분을 렌더링
      if (hlLineStart > lr.charStart) {
        // before 부분: lr.charStart ~ hlLineStart
        var beforeCharEnd = hlLineStart;
        // 해당 문자 범위에 해당하는 줄 text 추출
        var beforeText = titleText.substring(lr.charStart, beforeCharEnd);
        ctx.fillStyle = C.white;
        ctx.font = fontStr(800, chosenSize.size);
        ctx.fillText(beforeText, lx, titleY + ti * titleLH + titleLH / 2);
        lx += ctx.measureText(beforeText).width;
      }

      if (hlLineStart < lr.charEnd && hlLineEnd > hlLineStart) {
        // highlight 부분: hlLineStart ~ hlLineEnd (이 줄 범위 안에 있을 때만)
        var hlText2 = titleText.substring(hlLineStart, hlLineEnd);
        ctx.fillStyle = C.purpleOnBlack;
        ctx.font = fontStr(800, chosenSize.size);
        ctx.fillText(hlText2, lx, titleY + ti * titleLH + titleLH / 2);
        lx += ctx.measureText(hlText2).width;
      }

      if (hlLineEnd < lr.charEnd) {
        // after 부분: hlLineEnd ~ lr.charEnd
        var afterText = titleText.substring(hlLineEnd, lr.charEnd);
        ctx.fillStyle = C.white;
        ctx.font = fontStr(800, chosenSize.size);
        ctx.fillText(afterText, lx, titleY + ti * titleLH + titleLH / 2);
      }
    }

    // 제목 아래 24 → 설명 (흰색)
    var descY = titleY + titleLinesCount * titleLH + 24;
    ctx.fillStyle = C.white;
    ctx.font = fontStr(600, 42);
    ctx.textAlign = 'left';
    for (var di = 0; di < descLines.length; di++) {
      ctx.fillText(descLines[di], CONTENT_L, descY + di * descLineH + descLineH / 2);
    }

    if (diagramType === 'bars') {
      // bars: x=72, 폭=936, 모서리 32, blackBox 상자 하나. 안쪽 여백 위아래 36, 좌우 40
      var barsX = CONTENT_L;
      var barsW = CONTENT_W;
      var barsH2 = diagramH;
      var padL = 40, padR = 40, padT = 36, padB = 36;
      var innerL = barsX + padL;
      var innerR = barsX + barsW - padR;

      ctx.fillStyle = C.blackBox;
      roundRect(ctx, barsX, bottomStartY, barsW, barsH2, 32);
      ctx.fill();

      // 그래프 제목: 30px 700 blackText, 줄 높이 44, 폭 856
      var barItems = visual.items || [];
      var barTitleLines2 = measureLines(visual.title || '', fontStr(700, 30), 856);
      var barTitleY2 = bottomStartY + padT;
      ctx.fillStyle = C.blackText;
      ctx.font = fontStr(700, 30);
      ctx.textAlign = 'left';
      for (var bti = 0; bti < barTitleLines2.length; bti++) {
        ctx.fillText(barTitleLines2[bti], innerL, barTitleY2 + bti * 44 + 22);
      }

      // 항목: 제목 아래 12부터, 항목 높이 60
      var itemsStartY = barTitleY2 + barTitleLines2.length * 44 + 12;
      var itemH = 60 + extraPerItem;

      // 가장 긴 이름 폭과 값 폭 — 재기 전에 font 설정
      var longestNameW4 = 0;
      var longestValW4 = 0;
      var maxVal2 = 0;
      for (var bii = 0; bii < barItems.length; bii++) {
        ctx.font = fontStr(400, 32);
        var biNameW = ctx.measureText(barItems[bii].label || '').width;
        if (biNameW > longestNameW4) longestNameW4 = biNameW;
        var biValStr = Number(barItems[bii].value).toLocaleString('ko-KR') + (visual.unit || '');
        ctx.font = fontStr(800, 38);
        var biValW = ctx.measureText(biValStr).width;
        if (biValW > longestValW4) longestValW4 = biValW;
        var bv = Number(barItems[bii].value);
        if (bv > maxVal2) maxVal2 = bv;
      }

      // 트랙 범위: 시작 = innerL + longestNameW + 28, 끝 = innerR - longestValW - 28
      var trackL = innerL + longestNameW4 + 28;
      var trackR = innerR - longestValW4 - 28;
      var trackW = trackR - trackL;
      var fillMin = 24;
      var barH = 24;
      var barRad2 = 12;

      for (var bji = 0; bji < barItems.length; bji++) {
        var by = itemsStartY + bji * itemH;
        var item = barItems[bji];

        // 이름: 왼쪽, 32px 400 blackText
        ctx.fillStyle = C.blackText;
        ctx.font = fontStr(400, 32);
        ctx.textAlign = 'left';
        ctx.fillText(item.label || '', innerL, by + itemH / 2);

        // 값: 오른쪽 끝 맞춤, 38px 800 흰색
        var valStr = Number(item.value).toLocaleString('ko-KR') + (visual.unit || '');
        ctx.fillStyle = C.white;
        ctx.font = fontStr(800, 38);
        ctx.textAlign = 'right';
        ctx.fillText(valStr, innerR, by + itemH / 2);

        // 막대: trackL~trackR, 높이 24, 모서리 12, 최소 24, purpleOnBlack (바탕 막대 없음)
        var valNum = Number(item.value);
        var pct = maxVal2 > 0 ? valNum / maxVal2 : 0;
        var barW = Math.max(fillMin, trackW * pct);
        var barX2 = trackL;
        var barY2 = by + (itemH - barH) / 2;
        ctx.fillStyle = C.purpleOnBlack;
        roundRect(ctx, barX2, barY2, barW, barH, barRad2);
        ctx.fill();

        ctx.textAlign = 'left';
      }
    } else if (diagramType === 'boxes') {
      // boxes: 항목마다 x=72, 폭=936, 높이 88, 모서리 24, blackBox 상자. 상자 사이 12, 좌우 여백 36
      var boxItems = visual.items || [];
      var boxGap = 12;
      var boxPadX2 = 36;
      var boxW3 = CONTENT_W;
      var boxH3 = 88 + extraPerItem;
      var boxRad3 = 24;
      var boxL2 = CONTENT_L;

      for (var boxi = 0; boxi < boxItems.length; boxi++) {
        var by2 = bottomStartY + boxi * (boxH3 + boxGap);
        ctx.fillStyle = C.blackBox;
        roundRect(ctx, boxL2, by2, boxW3, boxH3, boxRad3);
        ctx.fill();

        // 이름: 왼쪽, 32px 400 blackText
        ctx.fillStyle = C.blackText;
        ctx.font = fontStr(400, 32);
        ctx.textAlign = 'left';
        ctx.fillText(boxItems[boxi].label || '', boxL2 + boxPadX2, by2 + boxH3 / 2);

        // 값: 오른쪽 끝, 40px 800 흰색
        ctx.fillStyle = C.white;
        ctx.font = fontStr(800, 40);
        ctx.textAlign = 'right';
        ctx.fillText(boxItems[boxi].value || '', boxL2 + boxW3 - boxPadX2, by2 + boxH3 / 2);
        ctx.textAlign = 'left';
      }
    }

    // 불릿: 바탕 상자 없이 x=100부터 36px 400 blackText. 첫 줄 앞에만 x=78에 반지름 5 purpleOnBlack 점
    if (bulletLinesTotal > 0) {
      var bulletStartY2 = bottomStartY + diagramH + bottomGap;
      var cursorY = bulletStartY2;

      for (var bli2 = 0; bli2 < bulletData.length; bli2++) {
        var bd = bulletData[bli2];
        var firstLineY = cursorY;

        // 첫 줄 앞에만 점 (x=78, 반지름 5, purpleOnBlack)
        ctx.fillStyle = C.purpleOnBlack;
        ctx.beginPath();
        ctx.arc(78, firstLineY + 27, 5, 0, Math.PI * 2);
        ctx.fill();

        // 항목 글: x=100부터, 36px 400 blackText
        ctx.fillStyle = C.blackText;
        ctx.font = fontStr(400, 36);
        ctx.textAlign = 'left';
        for (var bli3 = 0; bli3 < bd.lines.length; bli3++) {
          ctx.fillText(bd.lines[bli3], 100, cursorY + bli3 * 54 + 27);
        }
        cursorY += bd.lines.length * 54;
      }
    }

    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  // ── fonts.load (400·600·700·800, 실제 쓰는 크기) ──────────────────────────────
  function loadFonts() {
    var weights = [400, 600, 700, 800];
    var sizes = [28, 32, 34, 36, 38, 40, 42, 72, 84, 100];
    var promises = [];
    for (var wi = 0; wi < weights.length; wi++) {
      for (var si = 0; si < sizes.length; si++) {
        promises.push(document.fonts.load(fontStr(weights[wi], sizes[si])));
      }
    }
    return Promise.all(promises).catch(function () {});
  }

  // ── 배너 헬퍼 (openShare 밖, 전역에서 사용) ──────────────────────────────────
  function showBanner(msg) {
    closeBanner();
    var b = document.createElement('div');
    b.id = 'shareBanner';
    b.className = 'share-banner';
    b.innerHTML = '<div class="share-banner-icon">✓</div><div class="share-banner-text">' + msg + '</div>';
    document.body.appendChild(b);
    setTimeout(function () {
      if (b.parentNode) b.parentNode.removeChild(b);
    }, 2000);
  }

  function closeBanner() {
    var b = document.getElementById('shareBanner');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  // ── 공유 창 열기 ────────────────────────────────────────────────────────────
  window.openShare = function (card) {
    if (!card) return;
    closeBanner();
    var oldOverlay = document.getElementById('shareOverlay');
    if (oldOverlay && oldOverlay.parentNode) oldOverlay.parentNode.removeChild(oldOverlay);
    var oldWin = document.getElementById('shareWin');
    if (oldWin) oldWin.style.display = 'none';

    var lastFocus = document.activeElement;
    var closed = false;

    var winEl, previewWrap, canvasEl, saveBtn, copyBtn, closeBtn, escHandler;

    function close() {
      if (closed) return;
      closed = true;
      if (winEl) winEl.style.display = 'none';
      var ov = document.getElementById('shareOverlay');
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      document.removeEventListener('keydown', escHandler);
      if (lastFocus && typeof lastFocus.focus === 'function') {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    loadFonts().then(function () {
      var div = document.createElement('div');
      div.id = 'shareOverlay';
      div.innerHTML =
        '<div id="shareWin">' +
          '<div class="share-head">' +
            '<div class="share-title">카드 공유</div>' +
            '<button class="share-close" aria-label="닫기">×</button>' +
          '</div>' +
          '<div class="share-body" id="shareBody">' +
            '<div class="share-preview-wrap" id="sharePreviewWrap">' +
              '<canvas id="shareCanvas" width="1080" height="1350"></canvas>' +
            '</div>' +
            '<div class="share-foot">' +
              '<button class="share-action save-btn" id="shareSaveBtn" disabled>이미지 저장</button>' +
              '<button class="share-action copy-btn" id="shareCopyBtn" disabled>이미지 복사</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.body.appendChild(div);

      winEl = document.getElementById('shareWin');
      previewWrap = document.getElementById('sharePreviewWrap');
      canvasEl = document.getElementById('shareCanvas');
      saveBtn = document.getElementById('shareSaveBtn');
      copyBtn = document.getElementById('shareCopyBtn');
      closeBtn = winEl.querySelector('.share-close');

      closeBtn.addEventListener('click', close);

      div.addEventListener('click', function (e) {
        if (e.target === div) close();
      });

      escHandler = function (e) {
        if (e.key === 'Escape') { e.preventDefault(); close(); }
      };
      document.addEventListener('keydown', escHandler);

      var scrollBarW = window.innerWidth - document.documentElement.clientWidth;
      if (scrollBarW > 0) document.body.style.paddingRight = scrollBarW + 'px';
      document.body.style.overflow = 'hidden';

      if (window.innerWidth < 720) winEl.classList.add('mobile');
      else winEl.classList.remove('mobile');

      winEl.style.display = 'flex';

      // 캔버스 그리기 (크기는 CSS가 담당)
      canvasEl.width = W;
      canvasEl.height = H;
      var ctx = canvasEl.getContext('2d');
      drawCanvas(ctx, card);

      // PNG blob 생성 → 완료 시 버튼 활성화
      canvasEl.toBlob(function (blob) {
        if (!blob || closed) return;
        saveBtn.disabled = false;
        copyBtn.disabled = false;

        saveBtn.addEventListener('click', function () {
          var dateFile = formatDateFile(window.edition);
          var catClean = cleanCategory(card.category || '');
          var fileName = '숏경제_' + dateFile + '_' + catClean + '.png';
          if (navigator.msSaveOrOpenBlob) {
            navigator.msSaveOrOpenBlob(blob, fileName);
            close();
            showBanner('이미지를 저장했습니다');
            return;
          }
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          setTimeout(function () {
            document.body.removeChild(a);
            URL.revokeObjectURL(a.href);
          }, 100);
          close();
          showBanner('이미지를 저장했습니다');
        });

        copyBtn.addEventListener('click', function () {
          if (!navigator.clipboard || !navigator.clipboard.write) {
            showBanner('복사할 수 없습니다. 이미지 저장을 이용해 주세요');
            return;
          }
          var ci = new ClipboardItem({ 'image/png': blob });
          navigator.clipboard.write([ci]).then(function () {
            close();
            showBanner('이미지를 복사했습니다');
          }).catch(function () {
            showBanner('복사할 수 없습니다. 이미지 저장을 이용해 주세요');
          });
        });
      }, 'image/png');
    });

    // 창이 열리면 닫기 버튼에 포커스 (열린 범위에서 closed 확인)
    (function () {
      var check = function () {
        if (closed) return;
        var w = document.getElementById('shareWin');
        if (w && w.style.display === 'flex') {
          var cb = w.querySelector('.share-close');
          if (cb && typeof cb.focus === 'function') cb.focus({ preventScroll: true });
        } else {
          requestAnimationFrame(check);
        }
      };
      requestAnimationFrame(check);
    })();
  };

})();
