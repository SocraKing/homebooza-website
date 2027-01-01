'use strict';
const $=id=>document.getElementById(id);
const siteURL='https://homebooza-justin-seo-card.lyricalbongo6.chatgpt.site/';
const query=new URLSearchParams(location.search);
let lang=['ko','en'].includes(query.get('lang'))?query.get('lang'):'en';
const txt=(en,ko)=>lang==='ko'?ko:en;
const customerURL=()=>siteURL+'?lang='+lang;
let toastTime;function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').classList.remove('show'),3200)}
function applyLang(){document.documentElement.lang=lang;document.querySelectorAll('[data-en][data-ko]').forEach(el=>el.textContent=el.dataset[lang]);$('lang').textContent=lang==='ko'?'EN':'한'}
$('lang').onclick=()=>{lang=lang==='ko'?'en':'ko';applyLang()};
$('save').onclick=()=>{const a=document.createElement('a');a.href=lang==='ko'?'justin-seo-ko.vcf':'justin-seo.vcf';a.download='Justin-Seo.vcf';document.body.append(a);a.click();a.remove()};
function shareMessage(){return txt('Here is the digital business card of Justin Seo, real estate sales representative with Home Standards Brickstone Realty, Brokerage.\nPlease click the link below:','Home Standards Brickstone Realty, Brokerage 소속 부동산 중개인 서강우(Justin Seo)의 디지털 명함입니다.\n아래 링크를 클릭해 주세요.')+'\n\n'+customerURL()}
function showShare(){$('sharePreview').textContent=shareMessage();$('shareDialog').showModal()}
$('shareTop').onclick=$('shareCustomer').onclick=showShare;
async function copyMessage(){try{await navigator.clipboard.writeText(shareMessage());toast(txt('Message and link copied.','인사말과 명함 링크가 복사되었습니다.'))}catch{window.prompt(txt('Copy the message','인사말과 링크를 복사하세요'),shareMessage())}}
$('copyMessage').onclick=copyMessage;
$('shareConfirm').onclick=async()=>{if(navigator.share){try{await navigator.share({title:txt('Justin Seo | Digital Business Card','서강우(Justin Seo) | 디지털 명함'),text:shareMessage()});$('shareDialog').close();return}catch(e){if(e.name==='AbortError')return}}await copyMessage()};
$('exchange').onclick=()=>$('exchangeDialog').showModal();
const CONTACT_ENDPOINT='https://script.google.com/macros/s/AKfycbwF1gAI20AfcVk8asbBbAR1cVzFj-tK6_6Ecpq5MhYWGx0gsBH8F3M0axX2GZhJm3-V/exec';const formStartedAt=Date.now();
$('exchangeForm').addEventListener('submit',async e=>{e.preventDefault();const btn=e.target.querySelector('button[type=submit],button.btn');const payload={name:$('visitor').value.trim(),email:$('visitorEmail').value.trim(),phone:$('visitorPhone').value.trim(),message:$('visitorNote').value.trim(),address:$('visitorAddress').value.trim(),role:$('visitorRole').value,consent:$('visitorConsent').checked,consentText:$('consentWording').textContent.trim(),website:$('visitorWebsite').value,startedAt:formStartedAt};
if(payload.consent&&!payload.email){$('visitorEmail').focus();toast(txt('Please provide an email address for email updates.','이메일 수신 동의를 하려면 이메일 주소를 입력하세요.'));return}
if(!CONTACT_ENDPOINT.startsWith('https://')){toast(txt('Sending is being set up. Please try again shortly.','전송 설정을 준비 중입니다. 잠시 후 다시 시도해 주세요.'));return}
btn.disabled=true;const old=btn.textContent;btn.textContent=txt('Sending…','보내는 중…');
try{await fetch(CONTACT_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});toast(txt('Thank you. Your details were sent to Justin.','감사합니다. 연락처가 Justin에게 전송되었습니다.'));e.target.reset();$('exchangeDialog').close()}catch{toast(txt('Could not send. Please check your connection and try again.','전송하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.'))}finally{btn.disabled=false;btn.textContent=old}});
document.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>el.closest('dialog').close());
document.querySelectorAll('dialog').forEach(el=>el.addEventListener('click',e=>{if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}}));
applyLang();
