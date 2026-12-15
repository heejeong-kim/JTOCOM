/* 2장부터 비밀번호 잠금 — 표지(1장)만 공개, 나머지 슬라이드는 AES-GCM으로 암호화되어 있음 */
(() => {
  const KEY = 'kodma-slides-pw';
  const payloadEl = document.querySelector('#protected-slides');
  const anchor = document.querySelector('#timing');
  const loadMain = () => new Promise(r => { const s = document.createElement('script'); s.src = 'js/main.js'; s.onload = r; document.body.appendChild(s); });
  const decode = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // 비밀번호로 슬라이드 HTML 복호화
  async function decrypt(password) {
    const data = JSON.parse(payloadEl.textContent);
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: decode(data.salt), iterations: data.iter, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(data.iv) }, key, decode(data.data));
    return new TextDecoder().decode(plain);
  }

  // 비밀번호 입력 창
  function openModal() {
    if (document.querySelector('.pw-modal')) return;
    const m = document.createElement('div');
    m.className = 'pw-modal';
    m.innerHTML = `<form class="pw-box" autocomplete="off">
      <strong>강의교안 비밀번호</strong>
      <p>2장부터는 비밀번호를 입력해야 열람할 수 있습니다.</p>
      <input type="password" name="pw" placeholder="비밀번호" aria-label="비밀번호" autofocus>
      <div class="pw-status" role="status"></div>
      <div class="pw-actions"><button type="button" class="pw-cancel">취소</button><button type="submit">열기</button></div>
    </form>`;
    document.body.appendChild(m);
    const form = m.querySelector('form'), input = form.pw, st = m.querySelector('.pw-status');
    setTimeout(() => input.focus(), 30);
    m.querySelector('.pw-cancel').onclick = () => m.remove();
    m.onclick = e => { if (e.target === m) m.remove(); };
    form.onsubmit = async e => {
      e.preventDefault();
      if (!input.value) { st.textContent = '비밀번호를 입력해 주세요.'; return; }
      st.textContent = '확인 중…';
      try {
        if (!crypto.subtle) throw Error('unsupported');
        await decrypt(input.value);
        try { sessionStorage.setItem(KEY, input.value); } catch (_) {}
        history.replaceState(null, '', '#2');
        location.reload();
      } catch (err) {
        st.textContent = err.message === 'unsupported' ? 'HTTPS 주소에서 열어 주세요.' : '비밀번호가 일치하지 않습니다.';
        input.select();
      }
    };
  }

  // 잠금 상태: 표지에서 다음 장으로 넘어가는 모든 동작을 가로채 비밀번호 창을 띄움
  function lockNavigation(total) {
    const next = document.querySelector('#next');
    const out = document.querySelector('nav output');
    if (next) next.disabled = false;
    if (out) out.value = '01 / ' + String(total).padStart(2, '0');
    if (location.hash && location.hash !== '#1') history.replaceState(null, '', '#1');
    const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); openModal(); };
    window.addEventListener('click', e => {
      if (document.querySelector('.pw-modal')) return;
      const t = e.target;
      if (t.closest('#next') || t.closest('nav a[href="#2"]')) return stop(e);
      if (t.closest('main') && !t.closest('nav,a,button,li') && e.clientX >= innerWidth * .25) return stop(e);
    }, true);
    window.addEventListener('keydown', e => {
      if (document.querySelector('.pw-modal')) { if (e.key === 'Escape') document.querySelector('.pw-modal').remove(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (['ArrowRight', ' ', 'End', 'PageDown'].includes(e.key)) stop(e);
    }, true);
    window.addEventListener('hashchange', () => { if (location.hash !== '#1') { history.replaceState(null, '', '#1'); openModal(); } }, true);
  }

  (async () => {
    const total = JSON.parse(payloadEl.textContent).total;
    let saved = null;
    try { saved = sessionStorage.getItem(KEY); } catch (_) {}
    if (saved) {
      try {
        anchor.insertAdjacentHTML('beforebegin', await decrypt(saved));
        await loadMain();
        return;
      } catch (_) { try { sessionStorage.removeItem(KEY); } catch (__) {} }
    }
    await loadMain();
    lockNavigation(total);
  })();
})();
