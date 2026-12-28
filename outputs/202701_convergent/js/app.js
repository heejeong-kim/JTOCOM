/* 모든 페이지가 함께 쓰는 기능: 저장, 복사, 주차 메뉴, TOP 버튼 */
W.forEach((w,i)=>w.n=i+1);
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('obj2050-'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('obj2050-'+k,JSON.stringify(v))}catch{}};
const li=a=>a.map(x=>`<li>${x}</li>`).join('');
/* 클립보드 복사: 버튼 글자로 결과를 알려 줌 */
const clip=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');let ok=false;a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();return ok}};
const copy=async(b,t)=>{const o=b.dataset.o??=b.textContent;b.textContent=await clip(t)?'복사됨':'직접 선택해 복사';setTimeout(()=>b.textContent=o,1600)};
/* 현재 주차: 주차 페이지는 body의 data-week로 알리고, 첫 화면은 0임 */
const N=+document.body.dataset.week||0,ROOT=N?'../':'';
const page=n=>`${ROOT}pages/week-${String(n).padStart(2,'0')}.html`,HOME=ROOT+'index.html';
$('nav').innerHTML=`<a href="${HOME}"${N?'':' class="on" aria-current="page"'}>전체</a>`+W.map(w=>`<a href="${page(w.n)}"${w.n===N?' class="on" aria-current="page"':''} aria-label="${w.n}주차 ${w.t}">${w.n}주</a>`).join('');
$('nav').scrollLeft=$('nav').querySelector('.on').offsetLeft-$('nav').clientWidth/2+30;
/* 맨 위로 가는 플로팅 버튼: 300px 넘게 내려가면 나타남 */
addEventListener('scroll',()=>{$('top').hidden=scrollY<300;$('top').style.bottom=Math.max(20,innerHeight-(document.querySelector('.go')||document.querySelector('footer')).getBoundingClientRect().top+12)+'px'},{passive:true});
$('top').onclick=()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('nav').querySelector('.on').focus({preventScroll:true})};
