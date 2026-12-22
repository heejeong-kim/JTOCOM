/* =========================================================
   AI 활용 기초 교육 · 강의교안 공통 스크립트
   1) 글자 크기 조절 (보통 / 크게 / 아주 크게) — 저장됨
   2) 수업 타이머 — 시작하면 지금 진행 중인 시간표 줄을 강조
   3) 준비물 체크리스트 — 눌러서 체크, 저장됨
   4) 서브 메뉴 현재 위치 표시 + 맨 위로 버튼
   5) 프롬프트 복사 버튼
   6) 체크포인트 저장
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장 불가 환경은 무시 */ } }
  };

  /* ---------- 1) 글자 크기 조절 ---------- */
  var fsButtons = document.querySelectorAll('[data-fs]');
  function applyFontScale(scale) {
    root.style.setProperty('--fs', scale);
    fsButtons.forEach(function (b) { b.classList.toggle('on', b.dataset.fs === scale); });
    store.set('familyai.fs', scale);
  }
  fsButtons.forEach(function (b) {
    b.addEventListener('click', function () { applyFontScale(b.dataset.fs); });
  });
  applyFontScale(store.get('familyai.fs') || '1');

  /* ---------- 2) 수업 타이머 ---------- */
  var timerBtn = document.getElementById('timerBtn');
  var clock = document.getElementById('clock');
  var rows = document.querySelectorAll('.row[data-start]');
  var startAt = Number(store.get('familyai.startAt')) || 0;
  var tick = null;

  // 분 → "0:00:00" 형식
  function fmt(sec) {
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  // 경과 시간에 맞춰 시간표 줄 상태 갱신
  function render() {
    if (!startAt) {
      clock.textContent = '0:00:00';
      rows.forEach(function (r) { r.classList.remove('now', 'done'); });
      return;
    }
    var elapsedSec = Math.max(0, Math.floor((Date.now() - startAt) / 1000));
    var elapsedMin = elapsedSec / 60;
    clock.textContent = fmt(elapsedSec);
    rows.forEach(function (r) {
      var s = Number(r.dataset.start), e = Number(r.dataset.end);
      r.classList.toggle('now', elapsedMin >= s && elapsedMin < e);
      r.classList.toggle('done', elapsedMin >= e);
    });
  }

  function start() {
    if (!startAt) { startAt = Date.now(); store.set('familyai.startAt', String(startAt)); }
    timerBtn.textContent = '수업 종료';
    timerBtn.classList.add('running');
    render();
    tick = setInterval(render, 1000);
    var now = document.querySelector('.row.now');
    if (now) now.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function stop() {
    clearInterval(tick);
    startAt = 0;
    store.set('familyai.startAt', '');
    timerBtn.textContent = '수업 시작';
    timerBtn.classList.remove('running');
    render();
  }

  if (timerBtn && clock) {
    timerBtn.addEventListener('click', function () { startAt ? stop() : start(); });
    // 새로고침해도 진행 중이던 수업은 이어서 표시
    if (startAt) start(); else render();
  }

  /* ---------- 3) 준비물 체크리스트 ---------- */
  var checks = document.querySelectorAll('.check:not(.warn) li');
  var saved = (store.get('familyai.checks') || '').split(',');
  checks.forEach(function (li, i) {
    if (saved.indexOf(String(i)) > -1) li.classList.add('checked');
    li.addEventListener('click', function () {
      li.classList.toggle('checked');
      var on = [];
      checks.forEach(function (x, j) { if (x.classList.contains('checked')) on.push(j); });
      store.set('familyai.checks', on.join(','));
    });
  });

  /* ---------- 4) 서브 메뉴 현재 위치 표시 + 맨 위로 버튼 ---------- */
  var menuItems = document.querySelectorAll('.subnav li');
  var sections = Array.prototype.map.call(menuItems, function (li) {
    return document.querySelector(li.querySelector('a').getAttribute('href'));
  });
  var toTop = document.getElementById('toTop');
  var offset = 124; // 헤더(72) + 서브 메뉴(52)

  function onScroll() {
    var y = window.scrollY;
    if (toTop) toTop.classList.toggle('show', y > 600);
    var current = -1;
    sections.forEach(function (sec, i) {
      if (sec && sec.getBoundingClientRect().top - offset - 120 <= 0) current = i;
    });
    // 페이지 끝에 닿으면 마지막 메뉴 강조
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    menuItems.forEach(function (li, i) { li.classList.toggle('on', i === current); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 5) 프롬프트 복사 버튼 ---------- */
  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  }
  // 로컬 파일(file://)에서도 복사되도록 textarea 방식 대체
  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* 무시 */ }
    document.body.removeChild(ta);
  }
  document.querySelectorAll('.prompt').forEach(function (box) {
    var btn = box.querySelector('.copy');
    var pre = box.querySelector('pre');
    if (!btn || !pre) return;
    btn.addEventListener('click', function () {
      copyText(pre.innerText.trim(), function () {
        btn.textContent = '복사됨';
        btn.classList.add('done');
        setTimeout(function () { btn.textContent = '복사'; btn.classList.remove('done'); }, 1600);
      });
    });
  });

  /* ---------- 6) 체크포인트 (페이지별 저장) ---------- */
  var cpKey = 'familyai.cp.' + (location.pathname.split('/').pop() || 'index');
  var cps = document.querySelectorAll('.cp li');
  var cpSaved = (store.get(cpKey) || '').split(',');
  cps.forEach(function (li, i) {
    if (cpSaved.indexOf(String(i)) > -1) li.classList.add('checked');
    li.addEventListener('click', function () {
      li.classList.toggle('checked');
      var on = [];
      cps.forEach(function (x, j) { if (x.classList.contains('checked')) on.push(j); });
      store.set(cpKey, on.join(','));
    });
  });
})();

/* ===== 히어로 타이핑 모션: 네 분야 업무 예시를 차례로 입력하고 지움 ===== */
(function () {
  var el = document.getElementById('heroType');
  if (!el) return;
  var lines = [
    '견적 요청 메일로 제안서 2안 만들어줘',
    '회의 녹취를 담당자별 할 일로 정리해줘',
    '이 임대차 계약서에서 불리한 조항 찾아줘',
    '매출 엑셀 분석하고 차트로 보여줘',
    '내 영작문 첨삭하고 오류 패턴 알려줘'
  ];
  // 움직임 줄이기 설정이면 첫 문장만 고정 표시
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = lines[0]; return; }
  var li = 0, ci = 0, del = false;
  function tick() {
    var s = lines[li];
    if (!del) { ci++; el.textContent = s.slice(0, ci); if (ci === s.length) { del = true; return setTimeout(tick, 1800); } return setTimeout(tick, 70); }
    ci--; el.textContent = s.slice(0, ci);
    if (ci === 0) { del = false; li = (li + 1) % lines.length; return setTimeout(tick, 400); }
    setTimeout(tick, 28);
  }
  setTimeout(tick, 1200); // 제목 등장 후 시작
})();
