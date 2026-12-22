/* 강의교안 비밀번호 잠금
 * - 본문과 실습 자료는 AES-GCM(PBKDF2-SHA256 210,000회)으로 암호화되어 있음
 * - 비밀번호 원문과 평문 본문은 소스에 없음
 * - 한 번 입력하면 같은 탭에서는 다시 묻지 않음 (sessionStorage) */
(function () {
  'use strict';

  var KEY = 'familyai-lesson-pw';
  var ITER = 210000;
  var payloadEl = document.getElementById('lock-payload');

  function savedPw() { try { return sessionStorage.getItem(KEY); } catch (e) { return null; } }
  function savePw(pw) { try { sessionStorage.setItem(KEY, pw); } catch (e) { /* 저장 불가 환경은 무시 */ } }
  function clearPw() { try { sessionStorage.removeItem(KEY); } catch (e) { /* 무시 */ } }

  // 암호문 구조: salt 16바이트 + iv 12바이트 + 본문
  async function decrypt(bytes, pw) {
    if (!window.crypto || !crypto.subtle) throw new Error('unsupported');
    var material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    var key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: bytes.slice(0, 16), iterations: ITER, hash: 'SHA-256' },
      material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(16, 28) }, key, bytes.slice(28));
  }

  /* ---------- 1) 잠금이 풀린 화면: 실습 자료를 복호화해 내려받기 ---------- */
  if (!payloadEl) {
    document.addEventListener('click', async function (e) {
      var link = e.target.closest('a[data-locked-file]');
      if (!link) return;
      e.preventDefault();
      if (link.dataset.busy) return;
      link.dataset.busy = '1';
      try {
        var res = await fetch(link.href);
        if (!res.ok) throw new Error('fetch');
        var plain = await decrypt(new Uint8Array(await res.arrayBuffer()), savedPw() || '');
        var url = URL.createObjectURL(new Blob([plain], { type: 'application/octet-stream' }));
        var a = document.createElement('a');
        a.href = url;
        a.download = link.dataset.lockedFile;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
      } catch (err) {
        alert('파일을 내려받지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.');
      }
      delete link.dataset.busy;
    });
    return;
  }

  /* ---------- 2) 잠긴 화면: 비밀번호 확인 후 원본 문서로 교체 ---------- */
  var form = document.getElementById('lockForm');
  var input = form.querySelector('input');
  var button = form.querySelector('button');
  var status = form.querySelector('.lock-status');
  var target = location.hash;

  async function open(pw) {
    var bytes = Uint8Array.from(atob(payloadEl.textContent.trim()), function (c) { return c.charCodeAt(0); });
    return new TextDecoder().decode(await decrypt(bytes, pw));
  }

  function render(html, hash) {
    document.open();
    document.write(html);
    document.close();
    if (!hash || hash === '#top') return;
    // 문서를 교체하면 주소의 #위치로 자동 이동하지 않으므로 직접 이동함
    var move = function () {
      var el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView();
    };
    if (document.readyState === 'complete') move(); else window.addEventListener('load', move);
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var pw = input.value.trim();
    if (!pw) { status.textContent = '비밀번호를 입력해 주세요.'; input.focus(); return; }
    button.disabled = true;
    status.textContent = '';
    try {
      var html = await open(pw);
      savePw(pw);
      render(html, target || form.dataset.next);
    } catch (err) {
      button.disabled = false;
      status.textContent = err.message === 'unsupported' ? 'HTTPS 주소에서 열어 주세요.' : '비밀번호가 일치하지 않습니다.';
      input.select();
    }
  });

  // 표지에서 잠긴 섹션 메뉴를 누르면 비밀번호 창으로 이동
  document.querySelectorAll('.subnav a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      target = a.getAttribute('href');
      form.scrollIntoView({ block: 'center' });
      input.focus({ preventScroll: true });
    });
  });

  // 같은 탭에서 이미 입력했으면 바로 열기
  var saved = savedPw();
  if (saved) {
    document.documentElement.classList.add('lock-opening');
    open(saved).then(function (html) { render(html, target); }, function () {
      clearPw();
      document.documentElement.classList.remove('lock-opening');
    });
  }
})();
