/* 모든 페이지가 함께 쓰는 기능: 저장, 복사, 주차 메뉴, TOP 버튼 */
W.forEach((w,i)=>w.n=i+1);
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('obj2050-'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('obj2050-'+k,JSON.stringify(v))}catch{}};
const li=a=>a.map(x=>`<li>${x}</li>`).join('');
/* 클립보드 복사: 아이콘이 체크로 바뀌고 옆에 결과를 글로 알려 줌 */
const clip=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');let ok=false;a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();return ok}};
const copy=async(b,t)=>{const ok=await clip(t),m=b.nextElementSibling;b.classList.toggle('ok',ok);m.textContent=ok?'복사됨':'직접 선택해 복사';clearTimeout(b.t);b.t=setTimeout(()=>{b.classList.remove('ok');m.textContent=''},1600)};
/* 현재 위치: 주차 페이지는 body의 data-week로, 수업 소개는 data-page="ot"로 알림 */
const N=+document.body.dataset.week||0,AT=document.body.dataset.page==='ot',ROOT=N||AT?'../':'';
const page=n=>`${ROOT}pages/week-${String(n).padStart(2,'0')}.html`,HOME=ROOT+'index.html',OTP=ROOT+'pages/ot.html';
$('nav').innerHTML=`<a href="${HOME}"${N||AT?'':' class="on" aria-current="page"'} aria-label="강의 첫 페이지" title="강의 첫 페이지"><svg class="cover" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.4C9.8 4.8 6.6 4.3 3 4.6v13.8c3.6-.3 6.8.2 9 1.8 2.2-1.6 5.4-2.1 9-1.8V4.6c-3.6-.3-6.8.2-9 1.8Zm0 0v13.8M6.2 8.6c1.1 0 2.1.2 3 .5M6.2 12c1.1 0 2.1.2 3 .5M17.8 8.6c-1.1 0-2.1.2-3 .5M17.8 12c-1.1 0-2.1.2-3 .5"/></svg></a><a href="${OTP}"${AT?' class="on" aria-current="page"':''} aria-label="OT 수업 소개" title="OT 수업 소개"><span class="ic"><svg class="cover" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4Z"/></svg>OT</span></a>`+W.map(w=>`<a href="${page(w.n)}"${w.n===N?' class="on" aria-current="page"':''} aria-label="${w.n}주차 ${w.t}">${w.n}주</a>`).join('');
$('nav').scrollLeft=$('nav').querySelector('.on').offsetLeft-$('nav').clientWidth/2+30;
/* 맨 위로 가는 플로팅 버튼: 300px 넘게 내려가면 나타남 */
addEventListener('scroll',()=>{$('top').hidden=scrollY<300;$('top').style.bottom=Math.max(20,innerHeight-(document.querySelector('.go')||document.querySelector('footer')).getBoundingClientRect().top+12)+'px'},{passive:true});
/* 표를 한 줄로 맞춤: 두 줄이 되는 칸이 있는 표만 글 길이에 맞춰 칸 너비를 다시 나눔 (접힌 예시는 펼칠 때 맞춤) */
const lines=c=>{const g=document.createRange(),y=[];g.selectNodeContents(c);for(const q of g.getClientRects())if(q.width>1&&!y.some(v=>Math.abs(v-q.bottom)<12))y.push(q.bottom);return y.length-c.querySelectorAll('br').length};
const fit=(root=document)=>root.querySelectorAll('table:not(.made)').forEach(t=>{t.classList.remove('fit');const c=[...t.querySelectorAll('th,td')];c.forEach(x=>x.classList.toggle('nb',x.textContent.length<13));if(c.length&&t.offsetWidth&&getComputedStyle(c[c.length-1]).display==='table-cell'&&c.some(x=>lines(x)>1))t.classList.add('fit')});
document.fonts.ready.then(()=>fit());addEventListener('load',()=>fit());
let fitT;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(()=>fit(),120)});
document.addEventListener('toggle',e=>e.target.open&&fit(e.target),true);
$('top').onclick=()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('nav').querySelector('.on').focus({preventScroll:true})};
/* 오른쪽 플로팅 버튼: 아젠다를 누르면 목차가 열리고, 지금 보는 장이 표시됨. 넓은 화면에서는 1600 바깥에 놓임 */
const dock=agenda=>{
const side=document.createElement('div');side.id='side';
side.innerHTML=`<nav id="agl" aria-label="아젠다" hidden><ol>${agenda.map(a=>`<li><a href="#${a[0]}"><span>${a[1]}</span>${a[2]}</a></li>`).join('')}</ol></nav><button id="ag" type="button" aria-expanded="false" aria-controls="agl" aria-label="아젠다" title="아젠다"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h12M9 12h12M9 18h12"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg></button>`;
document.body.append(side);side.append($('top'));
const open=v=>{$('agl').hidden=!v;$('ag').setAttribute('aria-expanded',v)};
$('ag').onclick=()=>open($('agl').hidden);
$('agl').onclick=e=>e.target.closest('a')&&open(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('agl').hidden){open(false);$('ag').focus()}});
addEventListener('click',e=>side.contains(e.target)||open(false));
const spot=()=>{side.style.bottom=Math.max(20,innerHeight-document.querySelector('.go').getBoundingClientRect().top+12)+'px';
let on='';agenda.forEach(a=>{if($(a[0]).getBoundingClientRect().top<innerHeight*.4)on=a[0]});
side.querySelectorAll('a').forEach(a=>a.hash==='#'+on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
addEventListener('scroll',spot,{passive:true});addEventListener('resize',spot);spot();
};
