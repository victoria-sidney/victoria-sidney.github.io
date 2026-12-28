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
