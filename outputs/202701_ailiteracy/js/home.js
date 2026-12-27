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

  // 기기에서 '동작 줄이기'를 켠 경우 움직이지 않는 그림을 사용함
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches ? '#still' : '';
  board.innerHTML = items.map((i, n) =>
    `<a href="#${i.key}" style="--n:${n}" aria-label="${esc(i.label)} ${esc(i.name)}"><img src="asset/${i.key}.svg?v=3${still}" alt=""><span>${esc(i.label)}</span></a>`).join('');

  // OT~15주차 전체 목록. 썸네일은 그림판의 그림을 움직임 없이(#still) 사용함. 교안이 공개된 주차에만 펼침 버튼을 둠
  weeks.innerHTML = items.map(i => `<li id="${i.key}">
    <div class="row">
      <div class="name"><img src="asset/${i.key}.svg?v=3#still" alt=""><div><p class="no">${esc(i.label)}</p><h3>${esc(i.name)}</h3>${i.isOpen
        ? '<button class="open" type="button" aria-expanded="false">교안 펼치기</button>' : '<p class="wait">교안 준비중</p>'}</div></div>
      <div class="info"><p class="sum">${esc(i.summary)}</p>
      <ul>${i.agenda.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>
    </div></li>`).join('');

  const rowOf = item => document.getElementById(item.key);

  // 교안은 한 번에 한 주차만 해당 줄 아래에 펼침. item이 없으면 모두 접음
  function unfold(item) {
    const row = item?.isOpen ? rowOf(item) : null;
    weeks.querySelectorAll('iframe').forEach(f => f.parentElement !== row && f.remove());
    // index.html을 더블클릭해서 열어도 교안이 보이도록 fetch 대신 iframe을 사용함
    if (row && !row.querySelector('iframe')) {
      const frame = document.createElement('iframe');
      frame.title = `${item.label} 강의교안`;
      frame.src = `${item.key}.html`;
      row.append(frame);
    }
    weeks.querySelectorAll('.open').forEach(b => {
      const on = b.closest('[id]') === row;
      b.setAttribute('aria-expanded', on);
      b.textContent = on ? '교안 접기' : '교안 펼치기';
    });
  }

  // 주소의 # 값으로 상태를 관리하므로 뒤로 가기와 주차별 링크 공유가 됨
  function route() {
    const item = items.find(i => `#${i.key}` === location.hash);
    if (!item && location.hash) return; // 주차와 관계없는 링크는 고른 주차를 그대로 둠
    items.forEach((i, n) => [board.children[n], rowOf(i)].forEach(el =>
      i === item ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current')));
    unfold(item);
    if (item) rowOf(item).scrollIntoView({block: 'start'});
  }
  window.addEventListener('hashchange', route);
  // 이미 고른 주차를 다시 누르면 그 줄로 이동함
  board.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a && a.hash === location.hash) { e.preventDefault(); route(); }
  });
  weeks.addEventListener('click', e => {
    const b = e.target.closest('.open');
    if (!b) return;
    const key = b.closest('[id]').id;
    if (b.getAttribute('aria-expanded') === 'true') unfold(null);
    else if (location.hash === `#${key}`) route();
    else location.hash = key;
  });

  // 교안(js/lesson.js)이 알려 준 높이에 맞춰 펼침
  window.addEventListener('message', e => {
    const frame = weeks.querySelector('iframe');
    const h = Number(e.data?.lessonHeight);
    if (frame && e.source === frame.contentWindow && h > 0) frame.style.height = `${h}px`;
  });

  // 플로팅 TOP 버튼: 화면을 조금 내리면 나타나고, 고른 주차는 그대로 둔 채 맨 위로 이동함
  const totop = document.getElementById('totop');
  const sync = () => totop.classList.toggle('on', window.scrollY > 120);
  window.addEventListener('scroll', sync, {passive: true});
  totop.addEventListener('click', () => window.scrollTo({top: 0}));
  sync();

  route();
})();
