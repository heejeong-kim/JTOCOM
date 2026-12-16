/* 강의교안 하위 페이지 잠금 — 본문은 AES-GCM(PBKDF2-SHA256)으로 암호화되어 있음
 * - 비밀번호 원문·평문 본문은 소스에 없음
 * - 한 번 입력하면 같은 탭에서는 다시 묻지 않음 (sessionStorage) */
(() => {
  const KEY = 'miracle-robot-pw';
  const payloadEl = document.getElementById('protected-page');
  if (!payloadEl) return;
  const decode = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // 비밀번호로 원본 페이지 HTML 복호화
  async function decrypt(password) {
    const d = JSON.parse(payloadEl.textContent);
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: decode(d.salt), iterations: d.iter, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(d.iv) }, key, decode(d.data));
    return new TextDecoder().decode(plain);
  }

  // 복호화한 원본 문서로 화면 교체 (원본의 스크립트·스타일이 그대로 동작함)
  function render(html) {
    document.open();
    document.write(html);
    document.close();
  }

  const form = document.querySelector('.pw-box');
  const input = form.querySelector('input');
  const st = form.querySelector('.pw-status');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!input.value) { st.textContent = '비밀번호를 입력해 주세요.'; return; }
    st.textContent = '확인 중…';
    try {
      if (!window.crypto || !crypto.subtle) throw Error('unsupported');
      const html = await decrypt(input.value.trim());
      try { sessionStorage.setItem(KEY, input.value.trim()); } catch (_) {}
      render(html);
    } catch (err) {
      st.textContent = err.message === 'unsupported' ? 'HTTPS 주소에서 열어 주세요.' : '비밀번호가 일치하지 않습니다.';
      input.select();
    }
  });

  // 같은 탭에서 이미 입력했으면 바로 열기
  (async () => {
    let saved = null;
    try { saved = sessionStorage.getItem(KEY); } catch (_) {}
    if (saved) {
      try { render(await decrypt(saved)); return; }
      catch (_) { try { sessionStorage.removeItem(KEY); } catch (__) {} }
    }
    document.documentElement.classList.add('pw-ready');
    input.focus();
  })();
})();
