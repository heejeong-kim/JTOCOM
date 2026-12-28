/* 첫 화면(index.html) */
{
/* 예전 주소(#week-3)로 들어오면 새 페이지로 보냄 */
const old=/^#week-(\d+)$/.exec(location.hash);if(old&&W[old[1]-1])location.replace(page(+old[1]));
const list=()=>{$('halls').innerHTML=H.map(h=>`<section class="band hall ${h[5]}"><header><p>${h[0]}, ${h[3]===h[4]?h[3]:h[3]+'~'+h[4]}주차</p><h3>${h[1]}</h3><p>${h[2]}</p></header><ol style="--n:${h[4]-h[3]+1}">${W.slice(h[3]-1,h[4]).map(w=>`<li><a href="${page(w.n)}"><div class="case">${pic(w.n)}</div><div class="lab"><div class="ttl"><p class="wk">${w.n}주차, ${w.ro}</p><h4>${w.t}</h4><span class="go1" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div><p>${w.mi}</p><p class="do1">${LINE[w.n-1].replace(/\[(.+?)\]/,'<mark>$1</mark>')}</p><p class="sk1"><b>핵심 역량</b> ${SW[w.n-1][0]}</p></div></a></li>`).join('')}</ol></section>`).join('')};
$('stop').onclick=()=>{const b=$('stop'),t=b.parentNode.classList.toggle('still')?'움직임 켜기':'움직임 멈추기';b.title=t;b.setAttribute('aria-label',t)};
list();
}
