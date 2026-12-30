// 주차별 교안 페이지 동작: 상단 주차 메뉴, 프롬프트 복사, 플로팅 목차와 TOP 버튼
(() => {
  // 상단 주차 메뉴: 좁은 화면에서는 지금 주차가 가운데 오도록 옮김
  const bar = document.querySelector('#weeknav ul');
  const now = bar.querySelector('[aria-current]');
  if (now) bar.scrollLeft = now.offsetLeft + now.offsetWidth / 2 - bar.clientWidth / 2;

  // 프롬프트 복사. 클립보드 권한이 없는 환경(파일로 직접 연 경우)은 예전 방식으로 복사함
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const t = document.createElement('textarea');
      t.value = text; t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t); t.select();
      const ok = document.execCommand('copy'); t.remove(); return ok;
    }
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('.w-copy');
    if (!b) return;
    const ok = await copy(document.getElementById(b.dataset.for).textContent);
    // 아이콘을 체크로 바꾸고 옆에 결과를 잠깐 보여 줌
    const msg = b.previousElementSibling;
    b.classList.toggle('done', ok); msg.textContent = ok ? '복사됨' : '직접 선택해 복사해 주세요';
    clearTimeout(b.timer);
    b.timer = setTimeout(() => { b.classList.remove('done'); msg.textContent = ''; }, 1600);
  });

  // 플로팅 목차: 버튼을 누르면 열리고, 항목이나 바깥을 누르거나 Esc를 누르면 닫힘
  const toc = document.getElementById('toc');
  const tocbtn = document.getElementById('tocbtn');
  const totop = document.getElementById('totop');
  const links = [...toc.querySelectorAll('a')].map(a => ({a, el: document.querySelector(a.hash)}));
  const show = on => {
    toc.hidden = !on;
    tocbtn.setAttribute('aria-expanded', on);
    if (!on) return;
    // 지금 읽는 곳을 목차에 표시하고 보이는 자리로 옮김
    let cur = links[0];
    for (const l of links) if (l.el.getBoundingClientRect().top < 140) cur = l;
    links.forEach(l => l.a.classList.toggle('here', l === cur));
    toc.scrollTop = cur.a.offsetTop - 120;
  };
  tocbtn.addEventListener('click', () => show(toc.hidden));
  document.addEventListener('click', e => {
    if (!toc.hidden && (e.target.closest('.w-toc a') || !e.target.closest('.w-float'))) show(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !toc.hidden) { show(false); tocbtn.focus(); } });

  // TOP 버튼: 화면을 조금 내리면 나타남
  const sync = () => totop.classList.toggle('on', scrollY > 120);
  addEventListener('scroll', sync, {passive: true});
  totop.addEventListener('click', () => { show(false); scrollTo({top: 0}); });
  sync();

  // 그림 모션: 화면에 들어오면 차례로 나타나고, 보이는 동안만 은은하게 움직임. 모양은 week.css의 '그림 모션'에 있음
  // '동작 줄이기' 설정이거나 지원하지 않는 브라우저에서는 처음부터 완성된 그림을 보여 줌
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const seen = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), {rootMargin: '0px 0px -12% 0px'});
    // 전체가 약 1초 안에 나타나도록 순서대로 늦춤
    const enter = (el, i, n, how = 'in') => { el.classList.add('mo-' + how); el.style.setProperty('--t', Math.round(i * Math.min(160, 1000 / n)) + 'ms'); };
    const alive = (els, how) => els.forEach((el, i) => { el.classList.add('mo-' + how); el.style.setProperty('--w', (1.4 + i % 6 * .45).toFixed(2) + 's'); });

    document.querySelectorAll('.w-fig svg').forEach(svg => {
      if (svg.parentElement.closest('svg')) return;
      const fig = svg.closest('.w-fig');
      const kids = [...svg.children].filter(e => !/^(title|desc|defs|style)$/.test(e.tagName));
      const grow = fig.dataset.grow || (/막대|히스토그램/.test(svg.getAttribute('aria-label')) ? 'y' : '');
      const bars = [];
      kids.forEach((el, i) => {
        const fill = el.getAttribute('fill'), dash = el.getAttribute('stroke-dasharray'), free = !el.hasAttribute('transform');
        const bar = grow && free && (el.matches('.mk:not(circle)') || (fig.dataset.grow && el.matches('rect') && !/^#(fff|ffffff|f1f5f3)$/.test(fill)));
        if (bar) { bars.push(el); enter(el, i, kids.length, 'g' + grow); }
        else if (el.matches('path') && fill === 'none' && !dash) { el.setAttribute('pathLength', 1); enter(el, i, kids.length, 'draw'); }
        else enter(el, i, kids.length, el.matches('circle') && free ? 'pop' : 'in');
      });
      // 이어지는 움직임: 아이콘과 인물은 둥실, 화살표는 가는 방향으로, 점선은 흐르듯이
      const ob = [...svg.querySelectorAll('.ob')].filter(e => !e.parentElement.closest('.ob'));
      const ar = [...svg.querySelectorAll('.ar')], fl = [...svg.querySelectorAll('[stroke-dasharray]')];
      fl.forEach(e => e.style.setProperty('--d', -2 * e.getAttribute('stroke-dasharray').trim().split(/[ ,]+/).reduce((a, b) => a + +b, 0)));
      alive(ob, 'bob'); alive(ar, 'go'); alive(fl, 'flow');
      // 움직일 것이 없는 그림은 막대나 점, 색칠된 칸이 차례로 옅어졌다 돌아옴
      if (!ob.length && !ar.length) {
        const soft = bars.length ? bars : kids.filter(e => e.matches('circle,.mk'));
        alive(soft.length ? soft : kids.filter(e => e.matches('rect') && !/^#(fff|ffffff|f1f5f3)$/.test(e.getAttribute('fill'))), 'soft');
      }
      fig.classList.add('mo'); seen.observe(fig);
    });

    // 글상자로 만든 도식: 칸이 차례로 나타나고 안의 아이콘이 움직임
    document.querySelectorAll('.w-ic,.w-flow,.w-line,.w-tok,.w-nest,.w-g-sum,.w-g-3').forEach(box => {
      const items = box.matches('.w-nest') ? [...box.querySelectorAll('div')] : box.matches('.w-g-sum') ? [...box.querySelectorAll('li,.w-g-a')] : [...box.children];
      items.forEach((el, i) => enter(el, i, items.length));
      alive([...box.querySelectorAll('svg')], 'bob');
      if (box.matches('.w-tok,.w-flow,.w-nest')) alive(box.matches('.w-nest') ? items.slice(-1) : items, 'bob');
      if (box.matches('.w-g-sum')) alive([box.querySelector('.w-g-a b')], 'bob');
      box.classList.add('mo'); seen.observe(box);
    });
  }

  // 인쇄할 때는 접힌 내용도 모두 펼침
  addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => { d.open = true; }));
})();
