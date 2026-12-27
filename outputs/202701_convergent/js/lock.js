/* 주차별 교안 비밀번호 잠금
 * - 메인 화면(제목, 역할, 임무)만 공개하고 주차별 교안 본문은 AES-GCM(PBKDF2-SHA256 210,000회)으로 암호화함
 * - 비밀번호 원문과 평문 본문은 소스에 없음
 * - 한 번 입력하면 같은 탭에서는 다시 묻지 않음 (sessionStorage) */
const LOCK=(()=>{
const KEY='convergent-202701-pw',ITER=210000;
let opened=false;
const saved=()=>{try{return sessionStorage.getItem(KEY)}catch{return null}};
const save=pw=>{try{sessionStorage.setItem(KEY,pw)}catch{}};
const clear=()=>{try{sessionStorage.removeItem(KEY)}catch{}};
/* 암호문 구조: salt 16바이트 + iv 12바이트 + 본문 */
const unlock=async pw=>{
if(!window.crypto||!crypto.subtle)throw new Error('unsupported');
const b=Uint8Array.from(atob(LOCKED),c=>c.charCodeAt(0));
const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b.slice(0,16),iterations:ITER,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['decrypt']);
const d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(16,28)},k,b.slice(28))));
d.W.forEach((w,i)=>Object.assign(W[i],w));SW.push(...d.SW);opened=true};
/* 같은 탭에서 이미 입력했으면 화면을 그리기 전에 바로 엶 */
const ready=saved()?unlock(saved()).catch(clear):Promise.resolve();
const show=(n,done)=>{const w=W[n-1],el=document.getElementById('week');
el.innerHTML=`<section class="band yel top ${hall(n)[5]}"><div><p style="font-weight:700">융합 콘텐츠 ${n}주차, ${hall(n)[0]}</p><h1 tabindex="-1" id="wt">${w.t}</h1><div class="mis"><p><b>이번 주 역할</b><br>${w.ro}</p><p><b>임무</b><br>${w.mi}</p></div></div><div class="case">${pic(n)}</div></section>
<section class="band"><form class="lock-box" novalidate><h2>비밀번호가 필요한 교안입니다</h2><p>주차별 강의교안은 비밀번호를 입력해야 열람할 수 있습니다.</p><div class="lock-row"><input type="password" autocomplete="current-password" placeholder="비밀번호" aria-label="비밀번호"><button type="submit">열기</button></div><p class="lock-status" role="alert"></p></form></section>
<section class="band go" style="padding-block:28px"><a class="btn" href="#home">처음으로</a></section>`;
const f=el.querySelector('form'),i=f.querySelector('input'),b=f.querySelector('button'),s=f.querySelector('.lock-status');
f.onsubmit=async e=>{e.preventDefault();const pw=i.value.trim();
if(!pw){s.textContent='비밀번호를 입력해 주세요.';i.focus();return}
b.disabled=true;s.textContent='';
try{await unlock(pw);save(pw);done()}
catch(err){b.disabled=false;s.textContent=err.message==='unsupported'?'HTTPS 주소에서 열어 주세요.':'비밀번호가 일치하지 않습니다.';i.select()}}};
return{ready,show,get opened(){return opened}}})();
