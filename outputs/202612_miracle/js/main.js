// 미라클평생교육원 2027 온라인 직무 콘텐츠 — 커리큘럼 페이지 스크립트
(() => {
  const DATA = window.CURRICULUM || [];
  const ROBOT = ['M11', 'M12'];               // 로봇 실무 묶음
  const THUMB = (code) => `asset/thumb/${code.toLowerCase()}.svg`;

  // 비밀번호 원문 대신 SHA-256 해시만 저장 (교안 공개 전 잠금 확인용)
  const PASSWORD_HASH = '5f0a801e286c637301e376a321547349ada396c73ca0d666b0b8703a73dc1600';
  const STORAGE_KEY = 'miracle-lesson-unlocked';

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icoLock = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  const icoChev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  /* ---------------- 히어로 패널: 과정 순서대로 '설계 중 → 설계 완료' 반복 ---------------- */
  const steps = document.getElementById('panelSteps');
  if (steps && DATA.length) {
    steps.innerHTML = DATA.map((c) => `
      <li><span class="num">${c.code}</span>
        <span class="t"><b>${esc(c.title)}</b><small>${esc(c.level)} · 20차시</small></span>
        <span class="st">대기</span></li>`).join('');
    const items = Array.from(steps.children);
    const bar = document.getElementById('panelBar');
    const pct = document.getElementById('panelPct');
    let i = 0;
    const tick = () => {
      items.forEach((li, idx) => {
        li.classList.toggle('is-done', idx < i);
        li.classList.toggle('is-active', idx === i);
        li.querySelector('.st').textContent = idx < i ? '설계 완료' : idx === i ? '설계 중' : '대기';
      });
      const p = Math.round((Math.min(i, items.length) / items.length) * 100);
      bar.style.width = p + '%';
      pct.textContent = p + '%';
      i = i > items.length ? 0 : i + 1;   // 전체 완료 후 한 박자 쉬고 처음부터
    };
    tick();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(tick, 1600);
    else { i = items.length; tick(); }
  }

  /* ---------------- 과정 카드 렌더링 ---------------- */
  const list = document.getElementById('courseList');
  list.innerHTML = DATA.map((c, ci) => {
    const group = ROBOT.includes(c.code) ? 'robot' : 'common';
    const mods = c.modules.map((m) => `
      <div class="mod">
        <div class="mod-head"><span class="mod-code">${m.code}</span><span class="mod-title">${esc(m.title)}</span><span class="mod-goal">${esc(m.goal)}</span></div>
        <div class="lessons" role="table" aria-label="${esc(m.code + ' ' + m.title)} 차시 목록">
          <div class="lesson head" role="row"><span role="columnheader">차시</span><span role="columnheader">차시명</span><span role="columnheader">학습내용 1 · 강사 강의</span><span role="columnheader">학습내용 2 · 나레이터 적용</span><span role="columnheader" style="text-align:right">교안</span></div>
          ${m.lessons.map((l) => `
          <div class="lesson" role="row">
            <span class="l-no" role="cell">${l.no}</span>
            <span class="l-title" role="cell">${esc(l.title)}</span>
            <span class="l-txt" role="cell"><small>강의</small>${esc(l.lecture)}</span>
            <span class="l-txt" role="cell"><small>적용</small>${esc(l.apply)}</span>
            <button type="button" class="l-open" data-course="${c.code}" data-no="${l.no}" data-title="${esc(l.title)}">${icoLock}교안</button>
          </div>`).join('')}
        </div>
      </div>`).join('');
    return `
    <article class="course reveal" data-group="${group}" id="${c.code.toLowerCase()}">
      <button type="button" class="course-head" aria-expanded="false" aria-controls="body-${ci}">
        <span class="course-thumb"><img src="${THUMB(c.code)}" alt="" loading="lazy"></span>
        <span class="course-main">
          <span class="course-title">
            <span class="c-badge">${c.code}</span>
            <span class="c-level ${group}">${esc(c.level)}</span>
            <h3>${esc(c.title)}</h3>
          </span>
          <span class="c-sub">${esc(c.sub)}</span>
          <ul class="c-mods">${c.modules.map((m, mi) => `<li><span>${mi + 1}</span>${esc(m.title)}</li>`).join('')}</ul>
        </span>
        <span class="c-time">20차시</span>
        <span class="c-chev">${icoChev}</span>
      </button>
      <div class="course-body" id="body-${ci}">
        <div class="inner"><div class="body-pad">
          <p class="c-target"><b>학습 대상</b><span>${esc(c.target)}</span></p>
          ${mods}
          <div class="eval-row"><span class="mod-code">평가</span><b>과정 종합평가</b><span>${esc(c.eval)}</span></div>
        </div></div>
      </div>
    </article>`;
  }).join('');

  // 펼치기 / 접기
  list.addEventListener('click', (e) => {
    const head = e.target.closest('.course-head');
    if (!head) return;
    const card = head.closest('.course');
    const open = card.classList.toggle('is-open');
    head.setAttribute('aria-expanded', String(open));
  });

  // 묶음 필터
  document.querySelectorAll('.filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach((b) => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
      const f = btn.dataset.filter;
      list.querySelectorAll('.course').forEach((c) => { c.hidden = f !== 'all' && c.dataset.group !== f; });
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

  /* ---------------- 강의교안 비밀번호 모달 ---------------- */
  const gate = document.getElementById('gate');
  const form = document.getElementById('gateForm');
  const pw = document.getElementById('gatePw');
  const status = document.getElementById('gateStatus');
  const target = document.getElementById('gateTarget');
  const body = document.getElementById('gateBody');
  const submit = document.getElementById('gateSubmit');
  const bodyHTML = body.innerHTML;
  let lastFocus = null;

  const isUnlocked = () => { try { return sessionStorage.getItem(STORAGE_KEY) === PASSWORD_HASH; } catch (e) { return false; } };
  const saveUnlock = () => { try { sessionStorage.setItem(STORAGE_KEY, PASSWORD_HASH); } catch (e) { /* 무시 */ } };
  const sha256 = async (t) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  // 인증 후 안내: 교안은 촬영 일정에 맞춰 순차 공개
  const showReady = () => {
    body.innerHTML = `<div class="gate-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>인증되었습니다. 이 차시의 강의교안은 촬영 일정에 맞춰 순차적으로 공개됩니다.</span></div>`;
    submit.hidden = true;
    document.getElementById('gateCancel').textContent = '확인';
  };

  const openGate = (btn) => {
    lastFocus = btn;
    target.textContent = `${btn.dataset.course} · ${btn.dataset.no}차시 ${btn.dataset.title}`;
    body.innerHTML = bodyHTML;
    submit.hidden = false; submit.disabled = false;
    document.getElementById('gateCancel').textContent = '닫기';
    gate.hidden = false;
    if (isUnlocked()) { showReady(); document.getElementById('gateCancel').focus(); return; }
    setTimeout(() => document.getElementById('gatePw').focus(), 30);
  };
  const closeGate = () => { gate.hidden = true; if (lastFocus) lastFocus.focus(); };

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.l-open');
    if (btn) openGate(btn);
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

  document.getElementById('gateCancel').addEventListener('click', closeGate);
  gate.addEventListener('click', (e) => { if (e.target === gate) closeGate(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gate.hidden) closeGate(); });
})();
