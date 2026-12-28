(()=>{'use strict';
  const btn=document.querySelector('.sky-pause');
  if(btn)btn.addEventListener('click',()=>{
    const paused=document.documentElement.classList.toggle('sky-paused');
    btn.setAttribute('aria-pressed',String(paused));
    btn.textContent=paused?btn.dataset.resume:btn.dataset.pause;
  });
  const open=document.querySelector('#sky-open-villa'),close=document.querySelector('#sky-close-villa'),panel=document.querySelector('#sky-viewer');
  if(open&&close&&panel){
    open.addEventListener('click',()=>{
      if(panel.hidden){
        panel.hidden=false;
        const frame=document.createElement('iframe');
        frame.title=open.dataset.frameTitle;
        frame.setAttribute('sandbox','allow-scripts');
        frame.setAttribute('allow','fullscreen');
        frame.setAttribute('allowfullscreen','');
        if(window.SKY_PREVIEW_REALITY)frame.srcdoc=window.SKY_PREVIEW_REALITY;
        else frame.src=open.dataset.url;
        panel.append(frame);open.setAttribute('aria-expanded','true');
      }
      panel.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
    close.addEventListener('click',()=>{
      panel.querySelector('iframe')?.remove();panel.hidden=true;open.setAttribute('aria-expanded','false');open.focus({preventScroll:true});
    });
  }
})();
(()=>{'use strict';
const stage=document.querySelector('.sky-live-viewport'),toggle=document.querySelector('#sky-villa-toggle');
if(!stage||!toggle)return;
const status=stage.querySelector('.sky-live-status');let frame=null,timer=null,manual=false;
function stop(){clearTimeout(timer);frame?.remove();frame=null;stage.classList.remove('is-ready');status.textContent=stage.dataset.loading;toggle.textContent=toggle.dataset.start;}
function start(){if(frame)return;status.textContent=stage.dataset.loading;frame=document.createElement('iframe');frame.title=stage.dataset.frameTitle;frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('allow','fullscreen');frame.setAttribute('allowfullscreen','');if(window.SKY_PREVIEW_REALITY)frame.srcdoc=window.SKY_PREVIEW_REALITY;else frame.src=stage.dataset.url;stage.append(frame);toggle.textContent=toggle.dataset.pause;timer=setTimeout(()=>{if(!stage.classList.contains('is-ready')){stop();status.textContent=stage.dataset.error;}},25000);}
window.addEventListener('message',e=>{if(!frame||e.source!==frame.contentWindow)return;if(e.data==='sky-villa-ready'){clearTimeout(timer);stage.classList.add('is-ready');}else if(e.data==='sky-villa-unavailable'){stop();status.textContent=stage.dataset.error;}});
toggle.addEventListener('click',()=>{manual=true;if(frame)stop();else start();});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){observer.disconnect();if(!manual)start();}},{rootMargin:'200px'});observer.observe(stage);}else start();}
else status.textContent=toggle.dataset.start;
})();
