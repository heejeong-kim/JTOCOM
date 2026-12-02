// 미라클평생교육원 2027 온라인 직무 콘텐츠 — 커리큘럼 페이지 스크립트
(() => {
  const DATA = window.CURRICULUM || [];
  const ROBOT = ['M11', 'M12'];               // 로봇 실무 묶음
  const MINE = ['M14', 'M15'];                // 김희정 담당 과정 (나머지는 다른 강사 담당)
  const THUMB = (code) => `asset/thumb/${code.toLowerCase()}.svg`;

  // 비밀번호 원문 대신 SHA-256 해시만 저장
  const PASSWORD_HASH = '5f0a801e286c637301e376a321547349ada396c73ca0d666b0b8703a73dc1600';
  const STORAGE_KEY = 'miracle-lesson-unlocked';

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icoLock = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';

  /* ---------------- 히어로 관제 보드: 과정 순서대로 '설계 중 → 완료' 반복 ---------------- */
  const board = document.getElementById('boardList');
  if (board && DATA.length) {
    board.innerHTML = DATA.map((c) => `<li class="${MINE.includes(c.code) ? 'mine' : ''}"><span class="code">${c.code}</span><span class="t">${esc(c.title)}${MINE.includes(c.code) ? '<em>담당</em>' : ''}</span><span class="st">WAIT</span></li>`).join('');
    const items = Array.from(board.children);
    const pct = document.getElementById('boardPct');
    let i = 0;
    const tick = () => {
      items.forEach((li, idx) => {
        li.classList.toggle('is-done', idx < i);
        li.classList.toggle('is-active', idx === i);
        li.querySelector('.st').textContent = idx < i ? 'DONE' : idx === i ? 'RUN' : 'WAIT';
      });
      pct.textContent = Math.round((Math.min(i, items.length) / items.length) * 100) + '%';
      i = i > items.length ? 0 : i + 1;   // 전체 완료 후 한 박자 쉬고 다시 시작
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { i = items.length; tick(); }
    else { tick(); setInterval(tick, 1500); }
  }

  /* ---------------- 과정 카드 (차시 상세는 노출하지 않음) ---------------- */
  const list = document.getElementById('courseList');
  list.innerHTML = DATA.map((c) => {
    const group = ROBOT.includes(c.code) ? 'robot' : 'common';
    const mine = MINE.includes(c.code);
    const inner = `
      <span class="c-thumb"><img src="${THUMB(c.code)}" alt="" loading="lazy">${mine ? '<span class="c-ribbon">담당 과정</span>' : ''}</span>
      <span class="c-body">
        <span class="c-meta"><span class="c-code">${c.code}</span><span class="c-level ${group}">${esc(c.level)}</span></span>
        <span class="c-title">${esc(c.title)}</span>
        <span class="c-sub">${esc(c.sub)}</span>
        <span class="c-mods">${c.modules.map((m, mi) => `<span class="m"><span>0${mi + 1}</span>${esc(m.title)}</span>`).join('')}</span>
      </span>`;
    // 담당 과정만 비밀번호 창을 여는 버튼, 나머지는 커리큘럼만 보여주는 카드
    return mine
      ? `<button type="button" class="course is-mine reveal" data-group="${group}" data-mine="1" data-code="${c.code}" data-title="${esc(c.title)}" aria-haspopup="dialog">${inner}
      <span class="c-foot"><span class="n">20차시 · 6모듈</span><span class="c-lock">${icoLock}강의교안 보기</span></span></button>`
      : `<article class="course is-other reveal" data-group="${group}">${inner}
      <span class="c-foot"><span class="n">20차시 · 6모듈</span><span class="c-other">다른 강사 담당</span></span></article>`;
  }).join('');

  // 묶음 필터
  document.querySelectorAll('.filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach((b) => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
      const f = btn.dataset.filter;
      list.querySelectorAll('.course').forEach((c) => { c.hidden = f === 'mine' ? !c.dataset.mine : (f !== 'all' && c.dataset.group !== f); });
    });
  });

  /* ---------------- 스크롤 등장 ---------------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ---------------- 비밀번호 모달: 과정 카드를 누르면 바로 열림 ---------------- */
  const gate = document.getElementById('gate');
  const form = document.getElementById('gateForm');
  const target = document.getElementById('gateTarget');
  const body = document.getElementById('gateBody');
  const submit = document.getElementById('gateSubmit');
  const cancel = document.getElementById('gateCancel');
  const bodyHTML = body.innerHTML;
  let lastFocus = null;

  const isUnlocked = () => { try { return sessionStorage.getItem(STORAGE_KEY) === PASSWORD_HASH; } catch (e) { return false; } };
  const saveUnlock = () => { try { sessionStorage.setItem(STORAGE_KEY, PASSWORD_HASH); } catch (e) { /* 무시 */ } };
  const sha256 = async (t) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  // 인증 후 안내 (커리큘럼·교안은 촬영 일정에 맞춰 순차 공개)
  const showReady = () => {
    body.innerHTML = '<div class="gate-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>인증되었습니다. 이 과정의 강의교안은 촬영 일정에 맞춰 순차적으로 공개됩니다.</span></div>';
    submit.hidden = true;
    cancel.textContent = '확인';
  };

  const openGate = (card) => {
    lastFocus = card;
    target.textContent = `${card.dataset.code} · ${card.dataset.title}`;
    body.innerHTML = bodyHTML;
    submit.hidden = false; submit.disabled = false;
    cancel.textContent = '닫기';
    gate.hidden = false;
    if (isUnlocked()) { showReady(); cancel.focus(); return; }
    setTimeout(() => document.getElementById('gatePw').focus(), 30);
  };
  const closeGate = () => { gate.hidden = true; if (lastFocus) lastFocus.focus(); };

  list.addEventListener('click', (e) => {
    const card = e.target.closest('.course.is-mine');
    if (card) openGate(card);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('gatePw');
    const st = document.getElementById('gateStatus');
    if (!input || submit.hidden) return;
    if (!input.value.trim()) { st.textContent = '비밀번호를 입력해 주세요.'; return; }
    submit.disabled = true;
    try {
      if (!window.crypto || !crypto.subtle) throw new Error('unsupported');
      if ((await sha256(input.value.trim())) === PASSWORD_HASH) { saveUnlock(); showReady(); return; }
      st.textContent = '비밀번호가 일치하지 않습니다.';
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      input.select();
    } catch (err) {
      st.textContent = err.message === 'unsupported' ? 'HTTPS 주소에서 열어 주세요.' : '확인 중 오류가 발생했습니다.';
    }
    submit.disabled = false;
  });

  cancel.addEventListener('click', closeGate);
  gate.addEventListener('click', (e) => { if (e.target === gate) closeGate(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gate.hidden) closeGate(); });
})();
