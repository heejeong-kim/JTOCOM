// 차시별 촬영 교안 잠금 해제 — 본문은 AES-GCM(PBKDF2-SHA256)으로 암호화되어 있음
// - 비밀번호 원문·평문 본문은 소스에 없음
// - 한 번 맞게 입력하면 같은 탭에서는 모든 차시가 함께 열림 (sessionStorage)
(() => {
  const root = document.querySelector('.lesson-acc[data-lock-salt]');
  if (!root) return;
  const STORE = root.dataset.lockKey || 'lesson-pw';
  const salt = Uint8Array.from(root.dataset.lockSalt.match(/../g), h => parseInt(h, 16));
  const iter = +root.dataset.lockIter;
  const b64 = s => Uint8Array.from(atob(s.trim()), c => c.charCodeAt(0));
  let keyCache = null;

  const deriveKey = async pw => {
    const mat = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, mat, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  };
  const decryptOne = async (key, text) => {
    const raw = b64(text);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12));
    return new TextDecoder().decode(plain);
  };
  // 모든 차시 복호화해 본문 표시
  const unlockAll = async key => {
    for (const item of root.querySelectorAll('.acc-item')) {
      const scope = item.querySelector('.lesson-scope');
      const c = scope.querySelector('.lesson-cipher');
      if (!c) continue;
      scope.innerHTML = await decryptOne(key, c.textContent);
      scope.hidden = false;
      item.classList.add('is-unlocked');
    }
  };
  const tryPassword = async pw => {
    const key = await deriveKey(pw);
    await decryptOne(key, root.querySelector('.lesson-cipher').textContent); // 검증
    keyCache = key;
    try { sessionStorage.setItem(STORE, pw); } catch (_) {}
    await unlockAll(key);
  };

  root.querySelectorAll('form[data-lesson-password]').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const input = form.querySelector('input');
      const msg = form.querySelector('.lesson-password-message');
      if (!window.crypto || !crypto.subtle) { msg.textContent = 'HTTPS 주소에서 열어 주세요.'; return; }
      msg.textContent = '확인 중…';
      try { await tryPassword(input.value.trim()); msg.textContent = ''; }
      catch (_) { msg.textContent = '비밀번호가 일치하지 않습니다.'; input.select(); }
    });
  });

  // 같은 탭에서 이미 입력했으면 바로 열기
  (async () => {
    let saved = null;
    try { saved = sessionStorage.getItem(STORE); } catch (_) {}
    if (saved && window.crypto && crypto.subtle) {
      try { await tryPassword(saved); } catch (_) { try { sessionStorage.removeItem(STORE); } catch (__) {} }
    }
  })();
})();
