/* 화면 그리기와 동작 */
{
W.forEach((w,i)=>w.n=i+1);
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('obj2050-'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('obj2050-'+k,JSON.stringify(v))}catch{}};
const li=a=>a.map(x=>`<li>${x}</li>`).join('');
/* 클립보드 복사: 버튼 글자로 결과를 알려 줌 */
const copy=async(b,t)=>{const o=b.dataset.o??=b.textContent;let ok=true;try{await navigator.clipboard.writeText(t)}catch{ok=false;const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}b.textContent=ok?'복사됨':'직접 선택해 복사';setTimeout(()=>b.textContent=o,1600)};
const wk=n=>String(n).padStart(2,'0')+'주차';
/* 주차별 기록 양식: 노션과 깃허브에서 모두 쓰는 마크다운 */
const form=w=>`# ${wk(w.n)} ${w.t}\n\n## 산출물\n${w.o}\n\n## 올릴 것\n${w.sh.map(x=>'- '+x+': ').join('\n')}\n\n## 사용한 도구와 프롬프트\n- 도구: \n- 프롬프트: \n\n## 고른 이유와 고친 부분\n- 고른 이유: \n- 고친 부분: \n\n## 스스로 묻기\n${w.z.map(x=>'- '+x+(/[까가]$/.test(x)?'?':'')+' ').join('\n')}\n`;
const open=n=>{const w=W[n-1],d=get('done',[]);
$('week').innerHTML=`<section class="band yel top ${hall(n)[5]}"><div><p style="font-weight:700">융합 콘텐츠 ${n}주차, ${hall(n)[0]} (${S[w.s]})</p><h1 tabindex="-1" id="wt">${w.t}</h1><p class="ds">${w.d}</p><div class="mis"><p><b>이번 주 역할</b><br>${w.ro}</p><p><b>임무</b><br>${w.mi}</p><p class="sk"><b>실제로 배우는 것</b><br><strong>${SW[n-1][0]}</strong>, ${SW[n-1][1]}</p></div></div><div class="case">${pic(n)}</div></section>
<section class="band agenda"><div><h2>학습목표</h2><ul>${li(w.g)}</ul></div><div><h2>아젠다</h2><ul class="ag">${['문 열기',...w.x.map(x=>x[0]),'공유와 정리'].map(x=>`<li>${x}</li>`).join('')}</ul></div></section>
<section class="band sky"><p class="big">${w.q}</p><div class="open"><h3>문 열기</h3><p>${w.in}</p></div><p class="kw">핵심어: ${w.k}</p></section>
<section class="band"><h2>이론과 실습</h2><div class="xs">${w.x.map(x=>`<article><h3>${x[0]}</h3><div class="th"><b>이론</b><p>${x[1]}</p></div><div class="pc"><b>바로 실습</b><ul>${li(x[2])}</ul><p class="lv">남는 것: <mark>${x[3]}</mark></p></div></article>`).join('')}</div></section>
${w.rub?`<section class="band sky"><h2>평가 기준 30점</h2><table class="stack"><thead><tr><th>항목</th><th>배점</th><th>보는 점</th></tr></thead><tbody>${w.rub.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}점</td><td>${r[2]}</td></tr>`).join('')}</tbody></table><div class="open" style="margin-top:30px"><h3>막힐 때</h3><p>${w.h}</p></div></section>`:`<section class="band sky"><div class="do has"><div><div class="pr"><header><b>실습 프롬프트</b><button id="pc">프롬프트 복사</button></header><pre id="pt">${esc(w.r)}</pre></div><p class="note" style="margin-top:10px">대괄호 안을 자신의 내용으로 바꿔 쓰며, 도구는 자유롭게 선택함</p></div><div class="side"><h3>예시 작품: 향기 사진기</h3><p>${w.e}</p><h3>막힐 때</h3><p>${w.h}</p></div></div></section>`}
<section class="band share"><h2>개인과제 공유</h2><div class="two mt"><div><h3>${w.exam?'제출물':'이번 주 산출물'}</h3><p><mark>${w.o}</mark></p><h3>공유 페이지에 올릴 것</h3><ul>${li(w.sh)}</ul></div><div><h3>올리는 곳</h3><ul><li>노션은 “2050 작업실” 아래에 <b>${wk(n)}</b> 하위 페이지를 만들어 올림</li><li>깃허브는 <b>week-${String(n).padStart(2,'0')}</b> 폴더를 만들고 README.md에 기록을 적음</li></ul><button id="tc" class="mt">${n}주차 기록 양식 복사</button><p class="note" style="margin-top:10px">복사한 양식은 노션과 깃허브 어디에 붙여 넣어도 제목과 블릿으로 보임</p></div></div>
<div class="ask"><h3>스스로 묻기</h3><ul>${li(w.z.map(x=>x+(/[까가]$/.test(x)?'?':'')))}</ul></div>
<label class="keep mt" style="margin-top:22px!important"><input type="checkbox" id="done"${d.includes(n)?' checked':''}> 산출물을 공유하고 이번 주 수업을 마쳤음</label></section>
<section class="band go" style="padding-block:28px">${n>1?`<a class="btn" href="#week-${n-1}">${n-1}주차</a>`:'<a class="btn" href="#home">처음으로</a>'}${n<15?`<a class="btn" href="#week-${n+1}">${n+1}주차: ${W[n].t}</a>`:'<a class="btn" href="#home">처음으로</a>'}</section>`;
if($('pc'))$('pc').onclick=e=>copy(e.target,w.r);
$('tc').onclick=e=>copy(e.target,form(w));
$('done').onchange=e=>{const s=new Set(get('done',[]));e.target.checked?s.add(n):s.delete(n);put('done',[...s]);list()}};
const list=()=>{const d=get('done',[]);$('halls').innerHTML=H.map(h=>`<section class="band hall ${h[5]}"><header><p>${h[0]}, ${h[3]===h[4]?h[3]:h[3]+'~'+h[4]}주차</p><h2>${h[1]}</h2><p>${h[2]}</p></header><ol style="--n:${h[4]-h[3]+1}">${W.slice(h[3]-1,h[4]).map(w=>`<li><a href="#week-${w.n}"><div class="case">${pic(w.n)}${d.includes(w.n)?'<b class="stamp">수업 마침</b>':''}</div><div class="lab"><p class="wk">${w.n}주차, ${w.ro}</p><h3>${w.t}</h3><p>${w.mi}</p><p class="do1">${LINE[w.n-1].replace(/\[(.+?)\]/,'<mark>$1</mark>')}</p></div></a></li>`).join('')}</ol></section>`).join('')};
const route=first=>{const m=/^#week-(\d+)$/.exec(location.hash),n=m&&+m[1]>=1&&+m[1]<=15?+m[1]:0;$('home').hidden=!!n;$('week').hidden=!n;
$('nav').innerHTML=`<a href="#home"${n?'':' class="on" aria-current="page"'}>전체</a>`+W.map(w=>`<a href="#week-${w.n}"${w.n===n?' class="on" aria-current="page"':''} aria-label="${w.n}주차 ${w.t}">${w.n}주</a>`).join('');
const on=$('nav').querySelector('.on');$('nav').scrollLeft=on.offsetLeft-$('nav').clientWidth/2+30;
if(n){LOCK.opened?open(n):LOCK.show(n,()=>route());scrollTo(0,0);if(first!==true)$('wt').focus({preventScroll:true})}else{const t=['#plan','#draw'].includes(location.hash)&&$(location.hash.slice(1));t?t.scrollIntoView():first!==true&&scrollTo(0,0)}};
/* 아이디어 뽑기 */
const R=[['field','분야','음식',['음식','패션','의료','여행','집','놀이','반려동물','장례','학교','음악','운동','연애','교통','육아','잠','농사']],
['change','2050년의 변화','도시의 냄새가 모두 사라짐',['여름이 여섯 달로 길어짐','도시의 냄새가 모두 사라짐','하루 네 시간만 일함','종이가 귀한 물건이 됨','화성에 사는 친척이 있음','꿈을 기록할 수 있음','동물과 간단히 대화함','현금과 카드가 사라짐','모두가 100세를 넘겨 삶','비 오는 날이 한 해 열흘뿐임','언어가 실시간으로 번역됨','침묵이 비싼 상품이 됨']],
['who','쓰는 사람','추억을 모으는 72세',['추억을 모으는 72세','처음 혼자 사는 스무 살','밤에만 일하는 간호사','이사를 자주 다니는 가족','말수가 적은 열두 살','은퇴한 게임 선수','섬에 사는 의사','헤어진 지 하루 된 사람','고양이 다섯 마리의 집사','길을 잘 잃는 배달원','처음 부모가 된 사람','100번째 생일을 맞은 사람']],
['form','형태','손에 드는 물건',['손에 드는 물건','몸에 입는 물건','식탁 위에 두는 물건','벽에 거는 물건','한 번 쓰면 사라지는 물건','함께 써야 켜지는 물건','씨앗처럼 자라는 물건','종이처럼 접는 물건','소리로만 존재하는 물건','오래 쓸수록 변하는 물건','빌려 쓰는 물건','주머니 속 작은 물건']]];
const sv=get('reel',{});
$('reel').innerHTML=R.map(r=>`<div><label for="${r[0]}">${r[1]}</label><input type="text" id="${r[0]}" maxlength="40" autocomplete="off"><label class="keep"><input type="checkbox" id="k-${r[0]}"> 이 칸 고정</label></div>`).join('');
const line=()=>{const v=R.map(r=>$(r[0]).value.trim()||'?');return `2050년의 변화는 “${v[1]}”, “${v[2]}”에게 필요한 “${v[0]}” 분야의 물건을, “${v[3]}”로 상상해 봄`};
const say=()=>{$('say').textContent=line();put('reel',Object.fromEntries(R.map(r=>[r[0],$(r[0]).value])))};
R.forEach(r=>{$(r[0]).value=typeof sv[r[0]]==='string'?sv[r[0]]:r[2];$(r[0]).oninput=say});say();
$('mix').onclick=()=>{R.forEach(r=>{if($('k-'+r[0]).checked)return;const o=r[3].filter(x=>x!==$(r[0]).value);$(r[0]).value=o[Math.random()*o.length|0]});say()};
$('cp').onclick=e=>copy(e.target,line());
$('flow').innerHTML=FLOW.map(f=>`<li><div class="stp"><h3>${f[0]}</h3></div><p>${f[1]}</p><ul>${f[2].map(x=>`<li><a href="#week-${x[3]}"><span class="ic">${pic(x[0])}</span><span><strong>${x[1]}</strong><br>${x[2]}<br><em class="tag">${x[4]}</em></span></a></li>`).join('')}</ul></li>`).join('');
$('grade').innerHTML=[['중간시험',30],['기말시험',30],['과제',20],['출석',20]].map(g=>`<div><b>${g[0]}</b><i style="width:${g[1]/30*100}%">${g[1]}%</i></div>`).join('');
$('stop').onclick=e=>{const h=e.target.parentNode.classList.toggle('still');e.target.textContent=h?'움직임 켜기':'움직임 멈추기';e.target.setAttribute('aria-pressed',h)};
/* 맨 위로 가는 플로팅 버튼: 300px 넘게 내려가면 나타남 */
addEventListener('scroll',()=>{$('top').hidden=scrollY<300;$('top').style.bottom=Math.max(20,innerHeight-($('week').hidden?document.querySelector('footer'):document.querySelector('.go')).getBoundingClientRect().top+12)+'px'},{passive:true});
$('top').onclick=()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('nav').querySelector('.on').focus({preventScroll:true})};
list();addEventListener('hashchange',route);LOCK.ready.then(()=>route(true));
}
