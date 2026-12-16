// 공통 동작: 헤더 스크롤 상태, 등장 모션, TOP 버튼, 과정 탭, 차시 링크 열기
(() => {
  const header = document.getElementById('header');
  const toTop = document.getElementById('toTop');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', scrollY > 40);
    toTop.classList.toggle('is-show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // 등장 모션
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // 과정 탭 전환
  const tabs = [...document.querySelectorAll('.ctab')];
  const showCourse = n => {
    tabs.forEach(t => { const on = t.dataset.course === String(n); t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
    document.querySelectorAll('.cpanel').forEach(p => { p.hidden = p.id !== 'course-' + n; });
  };
  tabs.forEach(t => t.addEventListener('click', () => showCourse(t.dataset.course)));
  // 커리큘럼 카드 → 해당 과정 탭으로 이동
  document.querySelectorAll('.pipe[data-course]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); showCourse(a.dataset.course);
    document.getElementById('lesson-docs').scrollIntoView({ behavior: 'smooth' });
  }));
  // #c2-05 같은 주소로 들어오면 해당 차시를 펼침
  const m = location.hash.match(/^#c(\d)-(\d\d)$/);
  if (m) { showCourse(m[1]); const d = document.querySelector(location.hash); if (d) { d.open = true; setTimeout(() => d.scrollIntoView(), 50); } }
})();
