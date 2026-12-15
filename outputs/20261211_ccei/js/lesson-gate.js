// 강의교안 비밀번호 잠금
// - index.html의 강의교안 링크(.agenda-link)를 누르면 비밀번호 입력창을 띄움
// - 교안 본문은 AES-GCM으로 암호화되어 있고, 비밀번호 원문·해시는 코드에 없음
// - 아래 CHECK는 내용이 없는 확인용 암호문으로, 복호화가 되면 맞는 비밀번호로 판단함
// - 한 번 통과하면 브라우저 탭을 닫기 전까지(sessionStorage) 다시 묻지 않음
(() => {
  const CHECK = {"salt":"ZObZOIJxKNiEv2Md5XZ+YQ==","iv":"OKigjXtZvuVBWw7z","iter":210000,"data":"aIoGynkZyjjRrO3eLSzw3RcP"};
  const STORAGE_KEY = 'ccei-lesson-pw';

  const links = document.querySelectorAll('.agenda-link');
  if (!links.length) return;

  const isUnlocked = () => {
    try { return !!sessionStorage.getItem(STORAGE_KEY); } catch (e) { return false; }
  };
  const saveUnlock = (pw) => {
    try { sessionStorage.setItem(STORAGE_KEY, pw); } catch (e) { /* 저장 불가 환경은 무시 */ }
  };

  // 비밀번호로 확인용 암호문 복호화 → 성공하면 true
  const decode = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
  const verify = async (pw) => {
    try {
      const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: decode(CHECK.salt), iterations: CHECK.iter, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(CHECK.iv) }, key, decode(CHECK.data));
      return true;
    } catch (e) { return false; }
  };

  // 스타일 주입 (기존 CSS 변수 사용)
  const style = document.createElement('style');
  style.textContent = `
    .gate-backdrop{position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(40,39,37,.45);backdrop-filter:blur(4px)}
    .gate-backdrop.is-open{display:flex}
    .gate-dialog{width:100%;max-width:400px;background:var(--paper,#fff);border:1px solid var(--line,#e8e4df);border-radius:16px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,.18);animation:gateIn .2s ease-out}
    @keyframes gateIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    .gate-kicker{font-size:12px;font-weight:600;letter-spacing:.08em;color:var(--accent-dark,#a9654e)}
    .gate-dialog h3{margin:6px 0 6px;font-size:20px;color:var(--ink,#282725)}
    .gate-desc{margin:0 0 18px;font-size:14px;line-height:1.6;color:var(--muted,#77736e)}
    .gate-target{display:block;margin-bottom:14px;padding:10px 12px;border-radius:10px;background:var(--warm,#f7f6f3);font-size:14px;font-weight:600;color:var(--ink,#282725)}
    .gate-dialog input{width:100%;padding:12px 14px;font:inherit;font-size:15px;border:1px solid var(--line,#e8e4df);border-radius:10px;outline:none}
    .gate-dialog input:focus{border-color:var(--accent,#c98269);box-shadow:0 0 0 3px rgba(201,130,105,.18)}
    .gate-status{min-height:20px;margin:8px 0 0;font-size:13px;color:#c0392b}
    .gate-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
    .gate-actions button{padding:10px 18px;font:inherit;font-size:14px;font-weight:600;border-radius:10px;cursor:pointer;border:1px solid var(--line,#e8e4df);background:var(--paper,#fff);color:var(--ink,#282725)}
    .gate-actions .gate-submit{background:var(--ink,#282725);border-color:var(--ink,#282725);color:#fff}
    .gate-actions .gate-submit:disabled{opacity:.6;cursor:wait}
    .gate-shake{animation:gateShake .3s}
    @keyframes gateShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
  `;
  document.head.appendChild(style);

  // 모달 마크업
  const backdrop = document.createElement('div');
  backdrop.className = 'gate-backdrop';
  backdrop.innerHTML = `
    <form class="gate-dialog" role="dialog" aria-modal="true" aria-labelledby="gate-title" novalidate>
      <span class="gate-kicker">LOCKED</span>
      <h3 id="gate-title">강의교안 비밀번호</h3>
      <p class="gate-desc">이 교안은 비밀번호를 입력해야 열람할 수 있습니다.</p>
      <span class="gate-target"></span>
      <input type="password" name="password" autocomplete="current-password" placeholder="비밀번호" aria-label="비밀번호" required>
      <p class="gate-status" aria-live="polite"></p>
      <div class="gate-actions">
        <button type="button" class="gate-cancel">취소</button>
        <button type="submit" class="gate-submit">열기</button>
      </div>
    </form>`;
  document.body.appendChild(backdrop);

  const form = backdrop.querySelector('form');
  const input = form.elements.password;
  const status = form.querySelector('.gate-status');
  const target = form.querySelector('.gate-target');
  const submit = form.querySelector('.gate-submit');
  let pendingHref = null;
  let lastFocus = null;

  const openGate = (href, title) => {
    pendingHref = href;
    lastFocus = document.activeElement;
    target.textContent = title || '강의교안';
    status.textContent = '';
    input.value = '';
    backdrop.classList.add('is-open');
    setTimeout(() => input.focus(), 30);
  };
  const closeGate = () => {
    backdrop.classList.remove('is-open');
    pendingHref = null;
    if (lastFocus) lastFocus.focus();
  };

  // 강의교안 링크 클릭 가로채기
  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      if (isUnlocked()) return; // 이미 통과했으면 그대로 이동
      e.preventDefault();
      openGate(link.getAttribute('href'), link.textContent.trim());
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!input.value) { status.textContent = '비밀번호를 입력해 주세요.'; return; }
    submit.disabled = true;
    try {
      if (!window.crypto || !crypto.subtle) throw new Error('unsupported');
      if (await verify(input.value.trim())) {
        saveUnlock(input.value.trim());
        window.location.href = pendingHref;
        return;
      }
      status.textContent = '비밀번호가 일치하지 않습니다.';
      form.classList.remove('gate-shake'); void form.offsetWidth; form.classList.add('gate-shake');
      input.select();
    } catch (err) {
      status.textContent = err.message === 'unsupported' ? 'HTTPS 주소에서 열어 주세요.' : '확인 중 오류가 발생했습니다.';
    }
    submit.disabled = false;
  });

  form.querySelector('.gate-cancel').addEventListener('click', closeGate);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeGate(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && backdrop.classList.contains('is-open')) closeGate(); });

  // 교안 페이지에서 잠금으로 돌려보낸 경우 자동으로 입력창 열기
  const params = new URLSearchParams(location.search);
  const requested = params.get('lesson');
  if (requested && /^lesson-\d{2}\.html$/.test(requested) && !isUnlocked()) {
    const match = Array.from(links).find((l) => l.getAttribute('href') === `pages/${requested}`);
    openGate(`pages/${requested}`, match ? match.textContent.trim() : '강의교안');
  }
})();
