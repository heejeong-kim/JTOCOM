/* 주차별 교안 비밀번호 잠금
 * - 첫 화면만 공개하고 나머지 페이지는 AES-GCM(PBKDF2-SHA256 210,000회)으로 암호화함 (locked.js)
 * - 비밀번호 원문과 평문 본문은 소스에 없음
 * - 한 번 입력하면 같은 탭에서는 모든 페이지를 다시 묻지 않고 엶 (sessionStorage) */
(() => {
  const KEY = 'convergent-202701-pw', ITER = 210000;
  const { page, root } = document.currentScript.dataset, hash = location.hash;
  const form = document.getElementById('lockForm');
  const input = form.querySelector('input'), button = form.querySelector('button'), status = form.querySelector('.lock-status');
  const saved = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
  const save = pw => { try { sessionStorage.setItem(KEY, pw); } catch { /* 저장 불가 환경은 무시 */ } };
  const clear = () => { try { sessionStorage.removeItem(KEY); } catch { /* 무시 */ } };

  /* 암호문 구조: salt 16바이트 + iv 12바이트 + 본문 */
  const unlock = async pw => {
    if (!window.crypto || !crypto.subtle) throw new Error('unsupported');
    const b = Uint8Array.from(atob(window.LESSON_LOCKED), c => c.charCodeAt(0));
    const m = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b.slice(0, 16), iterations: ITER, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, k, b.slice(28))));
  };

  /* 원본 페이지로 교체: 암호화된 스크립트는 문서 안에 넣어 실행함 */
  const render = d => {
    const html = d.pages[page].replace('</body>', () => `<script src="${root}js/unlocked.js"><\/script></body>`)
      .replace(/<script src="(?:\.\.\/)?js\/([\w-]+\.js)"><\/script>/g, (tag, name) => name in d.files ? '<script>' + d.files[name] + '<\/script>' : tag);
    document.open(); document.write(html); document.close();
    if (!hash) return;
    const move = () => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    if (document.readyState === 'complete') move(); else addEventListener('load', move);
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const pw = input.value.trim();
    if (!pw) { status.textContent = '비밀번호를 입력해 주세요.'; input.focus(); return; }
    button.disabled = true; status.textContent = '';
    try { const d = await unlock(pw); save(pw); render(d); }
    catch (err) {
      button.disabled = false;
      status.textContent = err.message === 'unsupported' ? 'HTTPS 주소에서 열어 주세요.' : '비밀번호가 일치하지 않습니다.';
      input.select();
    }
  });

  if (saved()) {
    document.documentElement.classList.add('lock-opening');
    unlock(saved()).then(render, () => { clear(); document.documentElement.classList.remove('lock-opening'); });
  }
})();
