{
/* ---------- 탑버튼: 모든 페이지 공통. 조금 내려가면 나타나고 누르면 맨 위로 이동함 ---------- */
const btn=document.createElement('button');
btn.type='button';
btn.className='to-top';
btn.setAttribute('aria-label','맨 위로');
btn.title='맨 위로';
btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
document.body.append(btn);
btn.addEventListener('click',()=>scrollTo({top:0}));
const show=()=>btn.classList.toggle('show',scrollY>400);
addEventListener('scroll',show,{passive:true});
show();
}
