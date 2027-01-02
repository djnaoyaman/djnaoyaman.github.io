'use strict';
(() => {
 const modal=document.querySelector('#privacy-dialog'), status=document.querySelector('#release-status');
 const say=s=>{if(status){status.classList.remove('sr-only');status.classList.add('release-toast');status.textContent=s;clearTimeout(say.timer);say.timer=setTimeout(()=>{status.classList.remove('release-toast');status.classList.add('sr-only')},3000)}};
 document.querySelectorAll('[data-privacy]').forEach(b=>b.onclick=()=>{const yes=modal?.querySelector('[data-consent="granted"]');if(yes)yes.disabled=window.minaConsentState?.()==='blocked';modal?.showModal()});
 document.querySelector('[data-privacy-close]')?.addEventListener('click',()=>modal?.close());
 document.querySelectorAll('[data-consent]').forEach(b=>b.onclick=()=>{window.minaConsent?.(b.dataset.consent);modal?.close();say('設定を保存しました')});
 document.querySelectorAll('[data-share]').forEach(b=>b.onclick=async()=>{
  const url=document.querySelector('link[rel=canonical]')?.href||location.href.split('#')[0].split('?')[0];
  if(navigator.share){try{await navigator.share({title:document.title,url});return}catch(e){if(e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);say('ページのURLをコピーしました')}catch{window.prompt('ページのURLをコピー',url)}
 });
})();
