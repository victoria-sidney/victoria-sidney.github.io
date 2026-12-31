(()=>{const buttons=[...document.querySelectorAll('.xmas-pause')], btn=buttons[0];const reduced=matchMedia('(prefers-reduced-motion: reduce)');if(!btn||reduced.matches)return;
let playing=true;const scenes=[...document.querySelectorAll('canvas.xmas-snow')].map(canvas=>{
 const host=canvas.parentElement,ctx=canvas.getContext('2d');if(!ctx)return null;let w=0,h=0,visible=false,frame=0,last=0,flakes=[],time=0;const cinematic=host.classList.contains('xmas-portal')||host.classList.contains('xmas-flight');
 function resize(){w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.8);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);
 const count=cinematic?Math.min(330,Math.max(125,Math.floor(w/4.5))):Math.min(180,Math.max(60,Math.floor(w/8)));
 flakes=Array.from({length:count},()=>{const depth=Math.random();return{x:Math.random()*w,y:Math.random()*h,r:depth<.12?2.2+Math.random()*2.4:.45+depth*1.4,s:25+depth*65,a:.24+depth*.68,depth,phase:Math.random()*Math.PI*2}});}
 function stop(){cancelAnimationFrame(frame);frame=0;last=0}
 function loop(now){frame=0;if(!playing||!visible||document.hidden)return;const dt=last?Math.min(.04,(now-last)/1000):.016;last=now;time+=dt;ctx.clearRect(0,0,w,h);
 const gust=cinematic?Math.sin(time*.42)*26+70:17;
 for(const f of flakes){let vx=-(gust*(.45+f.depth)+Math.sin(time*1.2+f.phase)*14),vy=f.s+Math.sin(f.phase+time*.9)*9;f.x+=vx*dt;f.y+=vy*dt;if(f.y>h+20){f.y=-15;f.x=Math.random()*w}if(f.x< -25){f.x=w+20;f.y=Math.random()*h}ctx.fillStyle='rgba(255,255,255,'+f.a+')';ctx.strokeStyle='rgba(250,253,255,'+(f.a*.7)+')';if(cinematic&&f.depth>.68){ctx.lineWidth=f.r*.75;ctx.beginPath();ctx.moveTo(f.x-vx*.055,f.y-vy*.055);ctx.lineTo(f.x,f.y);ctx.stroke();}if(cinematic&&f.r>3.6){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.phase+time*.5);ctx.strokeStyle='rgba(255,255,255,'+f.a+')';ctx.lineWidth=.65;for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-f.r*1.8);ctx.moveTo(0,-f.r);ctx.lineTo(-f.r*.6,-f.r*1.5);ctx.moveTo(0,-f.r);ctx.lineTo(f.r*.6,-f.r*1.5);ctx.stroke()}ctx.restore()}else{ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,2*Math.PI);ctx.fill();}}
 frame=requestAnimationFrame(loop)}
 function start(){if(playing&&visible&&!frame&&!document.hidden){last=0;frame=requestAnimationFrame(loop)}}
 new ResizeObserver(resize).observe(host);new IntersectionObserver(e=>{visible=e[0].isIntersecting;host.classList.toggle('scene-active',visible);visible?start():stop()},{threshold:0.01}).observe(host);resize();return{start,stop};
}).filter(Boolean);
buttons.forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{playing=!playing;buttons.forEach(q=>{q.setAttribute('aria-pressed',String(!playing));q.textContent=playing?q.dataset.pause:q.dataset.play});document.body.classList.toggle('motion-paused',!playing);scenes.forEach(s=>playing?s.start():s.stop())})});
document.addEventListener('visibilitychange',()=>scenes.forEach(s=>document.hidden?s.stop():s.start()));
const portal=document.querySelector('.xmas-portal');if(portal&&matchMedia('(pointer:fine)').matches){portal.addEventListener('pointermove',e=>{if(!playing)return;const b=portal.getBoundingClientRect();portal.style.setProperty('--px',((e.clientX-b.left)/b.width-.5)*30+'px');portal.style.setProperty('--py',((e.clientY-b.top)/b.height-.5)*24+'px')});portal.addEventListener('pointerleave',()=>{portal.style.setProperty('--px','0px');portal.style.setProperty('--py','0px')})}
})();
