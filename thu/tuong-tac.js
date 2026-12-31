(async()=>{const z=t=>new Promise(r=>setTimeout(r,t)),$=s=>document.querySelector(s),o={};
const cho=async(f,t=9000)=>{const m=performance.now();while(performance.now()-m<t){try{const v=f();if(v)return v}catch{}await z(120)}return false};
const a=$('#may audio');a.muted=true;
$('.bai [data-nghe]').click();o.phat=!!(await cho(()=>a.currentTime>.3));o.thanhHien=!$('#may').hidden;
a.currentTime=60;o.toSang=(await cho(()=>$('.doc-den')))?.textContent?.slice(0,50)??false;
const cu=location.pathname;$('.tiep-sau').click();o.sangBai=!!(await cho(()=>location.pathname!==cu&&$('.bai')));o.bai=location.pathname.slice(5,40);await z(900);o.tiengConChay=!a.paused;o.tieuDe=document.title.slice(0,40);
history.back();o.quayLai=!!(await cho(()=>location.pathname===cu));await z(900);
$('.may-tocdo').click();o.tocDo=a.playbackRate;$('[data-tatmay]').click();o.tatMay=$('#may').hidden&&a.paused;
const fb=$('[data-chia="fb"],a[href*="sharer"]');o.fb=(fb?.href||fb?.dataset.chia||'').slice(0,90);o.zalo=$('.zalo-share-button')?.dataset.href;
const mo=window.open;let u=null;window.open=x=>(u=x,null);fb?.click();await z(200);window.open=mo;o.fbMo=u;
const nut=[...document.querySelectorAll('header button,header a')].find(x=>/Mục lục/.test(x.textContent+x.getAttribute('aria-label')));nut.click();await z(700);o.mucLuc=!!$('dialog[open]');o.lienKetMucLuc=$('dialog[open]')?.querySelectorAll('a').length;$('dialog[open]')?.close();
const ph=$('[data-phong]');if(ph){ph.click();await z(700);o.phongAnh=!!$('dialog[open] img');$('dialog[open]')?.close()}
o.anhHong=[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.currentSrc).length;
return o})()
