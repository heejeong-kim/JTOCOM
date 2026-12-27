/* 주차별 교안 비밀번호 잠금
 * - 교안 전체가 AES-GCM(PBKDF2-SHA256 210,000회)으로 암호화되어 있고, 비밀번호 원문은 소스에 없음
 * - 한 번 입력하면 같은 탭에서는 다시 묻지 않음 (sessionStorage) */
(() => {
  const KEY = 'ailiteracy-202701-pw';
  const root = document.documentElement;
  const form = document.getElementById('lockForm');
  const [input, button, status] = ['input', 'button', '.lock-status'].map(s => form.querySelector(s));
  const store = (fn) => { try { return fn(sessionStorage); } catch { return null; } };

  // 암호문 구조: salt 16바이트 + iv 12바이트 + 본문
  async function decrypt(pw) {
    if (!window.crypto?.subtle) throw new Error('unsupported');
    const b = Uint8Array.from(atob(document.getElementById('lock-payload').textContent), c => c.charCodeAt(0));
    const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({name: 'PBKDF2', salt: b.slice(0, 16), iterations: 210000, hash: 'SHA-256'},
      raw, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
    return new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(16, 28)}, key, b.slice(28)));
  }
  function render(html) {
    document.open();
    document.write(html);
    document.close();
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const pw = input.value.trim();
    if (!pw) { status.textContent = '비밀번호를 입력해 주세요.'; input.focus(); return; }
    button.disabled = true;
    status.textContent = '';
    try {
      const html = await decrypt(pw);
      store(s => s.setItem(KEY, pw));
      render(html);
    } catch (err) {
      button.disabled = false;
      status.textContent = err.message === 'unsupported' ? 'HTTPS 주소에서 열어 주세요.' : '비밀번호가 일치하지 않습니다.';
      input.select();
    }
  });

  const saved = store(s => s.getItem(KEY));
  if (saved) {
    root.classList.add('lock-opening');
    decrypt(saved).then(render, () => { store(s => s.removeItem(KEY)); root.classList.remove('lock-opening'); });
  }
})();
