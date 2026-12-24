{
/* ---------- 강의교안 공통 동작 ---------- */

/* 상단 내비게이션: 교안이 있는 주차만 눌러서 이동할 수 있음 */
const now=Number(document.body.dataset.week);
document.getElementById('gnb').innerHTML=parts.flatMap(p=>p.weeks).map(w=>{
  const label=`${w.n}주차`;
  if(w.n===now) return `<li><a href="../${w.page}" aria-current="page" title="${w.t}">${label}</a></li>`;
  return `<li>${w.page?`<a href="../${w.page}" title="${w.t}">${label}</a>`:`<span title="${w.t} (준비 중)">${label}</span>`}</li>`;
}).join('');
/* 좁은 화면에서는 가로로 밀어 보므로 지금 주차가 보이도록 맞춤 */
const gnbNow=document.querySelector('#gnb [aria-current]'), gnbNav=document.querySelector('.gnb nav');
if(gnbNow) gnbNav.scrollLeft=gnbNow.offsetLeft-gnbNav.clientWidth/2;

/* 커리큘럼 표: 아젠다 데이터(agenda-data.js)를 그대로 사용해 두 화면의 내용이 항상 같음 */
const cur=document.getElementById('cur');
if(cur) cur.innerHTML=parts.flatMap(p=>p.weeks).map(w=>`<tr class="${w.kind==='exam'?'rest':''}">
  <td>${w.n}주차</td><th scope="row">${w.t}</th><td>${w.goal}</td>
  <td>${(w.n===1||w.kind?[]:w.svc).map(([i,t])=>`<span class="ico"><img data-name="../images/icons/${i}" alt="">${t}</span>`).join('')}</td><td>${w.kind==='show'?`<span class="ico"><img data-name="../images/icons/${w.svc[0][0]}" alt="">${w.out}</span>`:w.out||''}</td></tr>`).join('');

/* 아이콘: 실제 앱 아이콘(png)을 먼저 찾고 없으면 svg를 보여줌 */
document.querySelectorAll('img[data-name]').forEach(img=>{
  img.addEventListener('error',()=>{ img.src=`${img.dataset.name}.svg`; },{once:true});
  img.src=`${img.dataset.name}.png`;
});

/* 작은 제목(1.1, 1.2)과 그 내용을 한 묶음으로 감싸 한 칸 안으로 들여 씀 */
document.querySelectorAll('.doc h3').forEach(h=>{
  const box=document.createElement('div');
  box.className='lv2';
  h.before(box);
  let el=h;
  do{ const next=el.nextElementSibling; box.append(el); el=next; }while(el&&el.tagName!=='H3');
});

/* 작은 제목이 네 개 이상인 구간은 아젠다 레이어에 6.1, 6.2처럼 하위 항목을 넣음 */
document.querySelectorAll('.doc section').forEach((sec,i)=>{
  const subs=[...sec.querySelectorAll('h3')];
  if(subs.length<4) return;
  const item=document.querySelector(`#toc a[href="#${sec.id}"]`).parentElement;
  item.insertAdjacentHTML('beforeend',`<ol class="sub">${subs.map((h,j)=>{
    h.id=`${sec.id}-${j+1}`;
    return `<li><a href="#${h.id}">${i+1}.${j+1} ${h.textContent}</a></li>`;
  }).join('')}</ol>`);
});

/* 목차: 지금 읽는 구간을 표시함 */
const links=[...document.querySelectorAll('#toc a')];
const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
const mark=()=>{
  let now=0;
  secs.forEach((s,i)=>{ if(s.getBoundingClientRect().top<innerHeight*.3) now=i; });
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4) now=secs.length-1;
  links.forEach((a,i)=>{ a.classList.toggle('on',i===now); i===now?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'); });
};
addEventListener('scroll',mark,{passive:true});
addEventListener('resize',mark);
mark();

/* 아젠다 레이어: 아이콘을 누르면 열리고, 항목 선택, 바깥 누르기, Esc로 닫힘 */
const tocBox=document.getElementById('tocBox'), tocBtn=document.getElementById('tocBtn'), layer=document.getElementById('tocLayer');
const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const setToc=open=>{
  layer.hidden=!open;
  tocBtn.setAttribute('aria-expanded',String(open));
  tocBtn.title=open?'아젠다 닫기':'아젠다 열기';
  tocBtn.setAttribute('aria-label',tocBtn.title);
  tocBtn.innerHTML=icon(open?'M6 6l12 12M18 6L6 18':'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01');
};
setToc(false);
tocBtn.addEventListener('click',()=>setToc(layer.hidden));
layer.addEventListener('click',e=>{ if(e.target.closest('a')) setToc(false); });
document.addEventListener('click',e=>{ if(!layer.hidden&&!e.composedPath().includes(tocBox)) setToc(false); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!layer.hidden){ setToc(false); tocBtn.focus(); } });
}
