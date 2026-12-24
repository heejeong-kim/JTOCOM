{
/* ---------- 아젠다: 구간마다 한 줄, 주차는 가로로 나란히 배열 ---------- */
const week = w => `<section class="week ${w.kind||''}" id="w${w.n}">
  <div class="thumb"><img data-name="images/thumbs/w${String(w.n).padStart(2,'0')}" alt=""></div>
  <p class="no">${w.n}주차<span class="go" ${w.page?'aria-hidden="true"':'role="img" aria-label="교안 준비 중" title="교안 준비 중"'}><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></p>
  <h3>${w.page?`<a href="${w.page}">${w.t}</a>`:w.t}</h3>
  <p class="goal">${w.goal}</p>
  ${!w.th ? '' : `<ul>${w.th.map(x=>`<li>${x}</li>`).join('')}</ul>
  <p class="svc">${w.svc.map(([i,t])=>`<span><img data-name="images/icons/${i}" alt="">${t}</span>`).join('')}</p>`}</section>`;
document.getElementById('agenda').innerHTML = parts.map((p,i)=>
  `<section class="part"><header><span class="part-no">Part ${i+1}</span><h2>${p.title}</h2><p>${p.desc}</p></header>
   <div class="weeks">${p.weeks.map(week).join('')}</div></section>`).join('');

/* 썸네일과 아이콘: 같은 이름의 png, jpg, webp, gif를 먼저 찾고 없으면 기본 그림(svg)을 보여줌 */
document.querySelectorAll('img[data-name]').forEach(img=>{
  const types=['png','jpg','webp','gif','svg'];
  const next=()=>{ const t=types.shift(); if(t) img.src=`${img.dataset.name}.${t}`; };
  img.addEventListener('error',next);
  next();
});

/* ---------- 히어로 그림: 화면 한 장을 다섯 층으로 분해 ---------- */
const K='#2b3150', W='#ffffff', H='#5b6cf0', G='#f4f5f8', B='#a3aef5', Y='#e4e8fd';
const r=(x,y,w,h,f,q=6,s='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${s}/>`;
const st=`stroke="${K}" stroke-width="3"`;
const layers=[
  ['Planning','기획',Y, [78,54,30].map(d=>`<circle class="ring" cx="95" cy="143" r="${d}" fill="none" stroke="${B}" stroke-width="3"/>`).join('')+`<circle cx="95" cy="143" r="13" fill="${K}"/>`],
  ['Structure','구조',W, `<path d="M95 66V110M40 176V143H150V176M95 110V176M40 200V232M150 200V232" fill="none" ${st}/>`+r(62,40,66,30,K)+r(18,172,44,30,H,6,st)+r(73,172,44,30,W,6,st)+r(128,172,44,30,W,6,st)+r(18,228,44,24,W,6,st)+r(128,228,44,24,W,6,st)],
  ['Component','컴포넌트',G, r(18,28,154,34,W,17,st)+r(18,78,154,84,W,10,st)+`<path d="M18 152L70 108L104 138L130 118L172 152" fill="none" ${st}/>`+r(18,178,70,46,W,10,st)+r(102,178,70,46,H,10,st)+r(18,240,154,28,B,14)],
  ['Conversation','대화',W, r(64,30,108,38,B,16)+r(18,82,130,70,G,16)+[0,1,2].map(i=>`<rect class="dot d${i}" x="32" y="${97+i*16}" width="${[100,86,56][i]}" height="7" rx="3" fill="${K}"/>`).join('')+r(84,166,88,34,B,16)+r(18,234,154,34,W,17,st)+`<circle cx="153" cy="251" r="11" fill="${H}"/>`],
  ['Delegation','위임',Y, `<path d="M34 50V152" stroke="${B}" stroke-width="3"/>`+[50,101,152].map((y,i)=>`<circle class="${i<2?'':'dot'}" cx="34" cy="${y}" r="11" fill="${i<2?W:B}"/>`+(i<2?`<path d="M29 ${y}l4 4 7-8" fill="none" ${st}/>`:'')+r(58,y-5,[100,78,92][i],10,B,5)).join('')+r(18,190,154,78,W,14)+r(32,204,92,8,K,4)+r(32,226,58,28,G,14)+r(98,226,60,28,B,14)]
];
/* 넓은 화면에서는 화면 크기는 그대로 두고 간격만 넓혀 가운데 여백을 채움 */
const step=matchMedia('(min-width:1361px)').matches?258:172, artW=212+step*4;
const art=document.getElementById('art');
art.setAttribute('viewBox',`0 0 ${artW} 400`);
art.style.setProperty('--run',`${artW-40}px`);
document.getElementById('axis').setAttribute('d',`M20 214H${artW-20}`);
document.getElementById('layers').innerHTML=layers.map(([en,ko,f,d],i)=>{
  const x=30+i*step;
  return `<g class="layer" style="--gather:${(2-i)*(step-26)}px"><g transform="translate(${x} 66) matrix(.74 -.2 0 .92 0 0)">
    <rect x="13" y="9" width="190" height="286" rx="22" fill="#c3c9dd"/>
    <rect width="190" height="286" rx="22" fill="${f}" stroke="${K}" stroke-width="3"/><g clip-path="url(#c)">${d}</g></g></g>
    ${[['en',en],['ko',ko]].map(([c,t])=>`<text class="label ${c}" x="${x+70}" y="374" text-anchor="middle" font-size="22" font-weight="600" fill="#1f2436">${t}</text>`).join('')}`;
}).join('');

/* 히어로 제목 모션: 끝 글자부터 거꾸로 조립되고, "거꾸로" 세 글자는 주기적으로 뒤집혔다가 돌아옴 */
const title=document.getElementById('title');
const total=title.textContent.replace(/\s/g,'').length;
let order=0;
title.innerHTML=title.innerHTML.split('<br>').map(line=>line.split(' ').map(word=>
  `<span class="word" aria-hidden="true">${[...word].map((ch,i)=>
    `<span class="ch${word==='거꾸로'?' flip':''}" style="--in:${(total-1-order++)*.07}s;--turn:${2.5+i*.18}s">${ch}</span>`).join('')}</span>`).join(' ')).join('<br>');

/* 히어로와 썸네일 모션 멈춤과 재생 */
const btn=document.getElementById('motion');
btn.addEventListener('click',()=>{
  const still=document.body.classList.toggle('still');
  btn.classList.toggle('off',still);
  btn.title=still?'다시 움직이기':'움직임 모두 멈추기';
  btn.setAttribute('aria-label',btn.title);
});
}
