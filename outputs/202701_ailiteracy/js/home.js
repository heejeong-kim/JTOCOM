(() => {
  const board = document.getElementById('board');
  const weeks = document.getElementById('weeks');
  const open = new Set((window.OPEN_WEEKS || []).map(String));
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  // 파일 이름과 공개 여부를 주차마다 미리 계산함
  const items = window.COURSE_DATA.map(d => ({
    ...d,
    key: d.id || `week-${String(d.week).padStart(2, '0')}`,
    label: d.label || `${d.week}주차`,
    name: d.title === d.label ? '강의 안내' : d.title,
    isOpen: open.has(d.id || String(d.week))
  }));

  // 상단 주차 이동 메뉴. 맨 앞은 전체 커리큘럼으로 가는 책장 아이콘. 교안이 없는 주차는 누를 수 없는 글자로 보여 줌
  document.getElementById('weeknav').innerHTML = `<ul><li class="home"><a href="index.html" title="전체 커리큘럼" aria-label="전체 커리큘럼" aria-current="page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 2h2v20H2zM20 2h2v20h-2zM4 10.5h16v2H4zM4 20h16v2H4zM5.5 4h3v6.5h-3zM9.5 2.5h2.5v8H9.5zM14 4.200l2.5-.9 2.300 6.5-2.5.9zM5.5 14.5H8V20H5.5zM10.5 13.800h3V20h-3zM15 15h3.5v5H15z"/></svg></a></li>${items.map(i => i.isOpen
    ? `<li><a href="pages/${i.key}.html" title="${esc(i.name)}">${esc(i.label)}</a></li>`
    : `<li><span title="${esc(i.name)}">${esc(i.label)}<span class="sr"> ${esc(i.name)}, 교안 없음</span></span></li>`).join('')}</ul>`;

  // 기기에서 '동작 줄이기'를 켠 경우 움직이지 않는 그림을 사용함
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches ? '#still' : '';
  board.innerHTML = items.map((i, n) =>
    `<div style="--n:${n}"><img src="asset/${i.key}.svg?v=4${still}" alt=""></div>`).join('');

  // OT~15주차 카드 16장. 썸네일은 그림판의 그림을 움직임 없이(#still) 사용함. 공개된 주차는 카드 어디를 눌러도 교안으로 이동하고, 아직 없는 주차는 준비중임을 알려 줌
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  weeks.innerHTML = items.map(i => `<li id="${i.key}"${i.exam ? ' class="exam"' : ''}>
    <div class="top"><img src="asset/${i.key}.svg?v=4#still" alt=""><p class="no">${esc(i.label)}</p>${i.isOpen
      ? `<a class="arrow" href="pages/${i.key}.html" aria-label="${esc(i.label)} 강의교안 보기">${ARROW}</a>`
      : `<button class="arrow soon" type="button" aria-label="${esc(i.label)} 강의교안 준비중">${ARROW}</button>`}</div>
    <h3>${esc(i.name)}</h3>
    <p class="sum">${esc(i.goal)}</p>
    <ul>${i.agenda.map(a => `<li>${esc(a)}</li>`).join('')}</ul></li>`).join('');

  weeks.addEventListener('click', e => {
    // 교안이 없는 주차는 빈 페이지로 보내지 않고 화살표 자리에서 잠시 알려 줌
    const soon = e.target.closest('.soon');
    if (soon) {
      soon.textContent = '준비중';
      setTimeout(() => { soon.innerHTML = ARROW; }, 1800);
    }
  });

  // 플로팅 TOP 버튼: 화면을 조금 내리면 나타나고, 누르면 맨 위로 이동함
  const totop = document.getElementById('totop');
  const sync = () => totop.classList.toggle('on', window.scrollY > 120);
  window.addEventListener('scroll', sync, {passive: true});
  totop.addEventListener('click', () => window.scrollTo({top: 0}));
  sync();

  // 목록은 스크립트로 만들므로 index.html#week-05 같은 주소로 열면 그 줄로 직접 이동함
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
