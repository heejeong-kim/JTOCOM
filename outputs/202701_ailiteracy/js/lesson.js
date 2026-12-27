// 교안 html에 넣는 스크립트: 교안의 실제 높이를 메인 화면에 알려 안쪽 스크롤 없이 펼쳐지게 함
(() => {
  if (window.parent === window) return; // 교안을 단독으로 열었을 때는 아무 일도 하지 않음
  const send = () => window.parent.postMessage(
    {lessonHeight: Math.ceil(document.body.getBoundingClientRect().bottom + window.scrollY + parseFloat(getComputedStyle(document.body).marginBottom))}, '*');
  new ResizeObserver(send).observe(document.body);
  window.addEventListener('load', send);
})();
