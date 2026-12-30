/* 잠금이 풀린 페이지에서만 쓰는 기능
 * - 새 창으로 여는 교안 페이지에 비밀번호 입력 상태를 이어 줌
 * - 암호화된 PDF(files/*.enc)를 풀어 새 창에 보여 줌 */
(() => {
  const KEY = 'convergent-202701-pw';
  const decrypt = async b => {
    const m = await crypto.subtle.importKey('raw', new TextEncoder().encode(sessionStorage.getItem(KEY) || ''), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b.slice(0, 16), iterations: 210000, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, k, b.slice(28));
  };
  document.addEventListener('click', async e => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.origin !== location.origin) return;
    if (!/\/files\/[\w-]+\.pdf$/.test(a.pathname)) { if (a.target === '_blank') a.rel = 'opener'; return; }
    e.preventDefault();
    const w = window.open('', '_blank');   // 팝업 차단을 피하려고 누른 순간에 먼저 엶
    try {
      const r = await fetch(a.href.replace(/\.pdf$/, '.enc'));
      if (!r.ok) throw new Error('fetch');
      const url = URL.createObjectURL(new Blob([await decrypt(new Uint8Array(await r.arrayBuffer()))], { type: 'application/pdf' }));
      if (w) w.location.href = url; else location.href = url;
    } catch {
      w?.close();
      alert('파일을 열지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.');
    }
  }, true);
})();
