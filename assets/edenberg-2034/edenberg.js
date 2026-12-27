(()=>{
 'use strict';
 const root=document.documentElement,uk=root.lang==='uk',mq=matchMedia('(prefers-reduced-motion: reduce)');
 const button=document.querySelector('[data-eden-motion]');let paused=mq.matches,visible=false,raf=0,last=0,t=0;
 const canvas=document.querySelector('#eden-signal-canvas'),ctx=canvas?.getContext('2d'),atlas=document.querySelector('.eden-scene');
 let w=1,h=1,ratio=1,mode=0,mx=0,my=0;
 let seed=2034;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const dust=Array.from({length:90},()=>({x:rnd(),y:rnd(),r:rnd()*1.5+.24,v:rnd()*.11+.016,a:rnd()*.54+.15}));
 function resize(){if(!ctx||!canvas)return;const r=canvas.getBoundingClientRect();w=r.width;h=r.height;ratio=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.max(1,Math.ceil(w*ratio));canvas.height=Math.max(1,Math.ceil(h*ratio));ctx.setTransform(ratio,0,0,ratio,0,0);draw(t)}
 function draw(ms){
  if(!ctx||!w||!h)return;ctx.clearRect(0,0,w,h);
  const glow=ctx.createLinearGradient(0,0,w,0);glow.addColorStop(0,'#ff485000');glow.addColorStop(.58,'#ff777e20');glow.addColorStop(1,'#ff485000');
  const a=(ms*.000058)%1,x=a*w;ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  // Decorative scanline and atmospheric dust; no sensor/targeting or weapon control functions.
  ctx.strokeStyle=mode===2?'#c4adff35':'#ff515542';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
  for(const p of dust){
   const xx=((p.x+ms*.000008*p.v)%1)*w+mx*8,yy=((p.y-ms*.000013*p.v)%1+1)%1*h+my*6;
   ctx.fillStyle='rgba(225,242,255,'+p.a+')';ctx.fillRect(xx,yy,p.r,p.r*.7);
  }
  if(mode===0){
   // Abstract moving lights tracing the imagined city transit lanes.
   const routes=[[[.45,.79],[.58,.73],[.66,.68],[.75,.69],[.92,.81]],[[.52,.5],[.64,.44],[.76,.42],[.89,.45]],[[.60,.68],[.73,.61],[.83,.54],[1.04,.57]]];
   routes.forEach((points,i)=>{
    ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));ctx.strokeStyle=i%2?'#ecf9ff35':'#ff48503d';ctx.lineWidth=1.1;ctx.stroke();
    const f=((ms*.00012+i*.31)%1)*(points.length-1),k=Math.min(points.length-2,Math.floor(f)),q=f-k,p=points[k],z=points[k+1];
    ctx.shadowBlur=10;ctx.shadowColor='#ff4b54';ctx.fillStyle=i%2?'#d9fbff':'#ffb0ac';ctx.beginPath();ctx.arc((p[0]+(z[0]-p[0])*q)*w,(p[1]+(z[1]-p[1])*q)*h,2.2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
   })
  }
  // A pair of decorative corner marks reinforces the cinematic interface.
  const s=Math.min(w,h)*.061,margin=16;ctx.strokeStyle='#d9e8f26b';ctx.beginPath();ctx.moveTo(margin,h-margin-s);ctx.lineTo(margin,h-margin);ctx.lineTo(margin+s,h-margin);ctx.moveTo(w-margin-s,h-margin);ctx.lineTo(w-margin,h-margin);ctx.lineTo(w-margin,h-margin-s);ctx.stroke();
 }
 function loop(now){raf=0;if(paused||!visible)return;if(now-last>35){t+=Math.min(now-last,100);last=now;draw(t)}raf=requestAnimationFrame(loop)}
 function update(){root.classList.toggle('eden-paused',paused);button?.setAttribute('aria-pressed',String(paused));if(button)button.textContent=paused?(uk?'▶ Анімація':'▶ Motion'):(uk?'Ⅱ Анімація':'Ⅱ Motion');if(paused){cancelAnimationFrame(raf);raf=0;draw(t)}else if(visible&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
 button?.addEventListener('click',()=>{paused=!paused;update()});mq.addEventListener?.('change',e=>{paused=e.matches;update()});
 if(atlas&&canvas){new ResizeObserver(resize).observe(atlas);new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()},{rootMargin:'70px'}).observe(atlas);resize();}
 function tabs(groupSelector,itemSelector,panelSelector,changed){
  const group=document.querySelector(groupSelector);if(!group)return;
  const buttons=[...group.querySelectorAll('button')],items=[...document.querySelectorAll(itemSelector)],panels=[...document.querySelectorAll(panelSelector)];
  function select(i,focus){buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1});items.forEach((im,j)=>{im.classList.toggle('show',i===j);if(j===i)im.loading='eager'});panels.forEach((p,j)=>p.hidden=i!==j);if(focus)buttons[i].focus();if(changed)changed(i);}
  buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i,false));b.addEventListener('keydown',ev=>{let n=i;if(ev.key==='ArrowRight')n=(i+1)%buttons.length;else if(ev.key==='ArrowLeft')n=(i+buttons.length-1)%buttons.length;else if(ev.key==='Home')n=0;else if(ev.key==='End')n=buttons.length-1;else return;ev.preventDefault();select(n,true)})});select(0,false);
 }
 tabs('.eden-city-tabs','.eden-scene .eden-bg','.eden-scene-copy',i=>{mode=i;draw(t)});
 tabs('.eden-hangar-tabs','.eden-display .eden-prop','.eden-hangar-info');
 for(const el of document.querySelectorAll('.eden-scene,.eden-character')){
  el.addEventListener('pointermove',ev=>{if(paused||ev.pointerType==='touch')return;const r=el.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;el.style.setProperty('--ex',(x*22)+'px');el.style.setProperty('--ey',(y*12)+'px');if(el===atlas){mx=x;my=y}});
  el.addEventListener('pointerleave',()=>{el.style.setProperty('--ex','0px');el.style.setProperty('--ey','0px');if(el===atlas){mx=my=0}});
 }
 update();
})();
