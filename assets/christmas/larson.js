(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
document.querySelectorAll('.larson-wind').forEach(canvas=>{
const host=canvas.closest('.xmas-larson'),ctx=canvas.getContext('2d');if(!host||!ctx)return;
let w=0,h=0,flakes=[],frame=0,visible=false,last=0,t=0;
function resize(){w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);flakes=Array.from({length:Math.min(220,Math.max(90,w/6))},()=>({x:Math.random()*w,y:Math.random()*h,p:Math.random()*6.28,d:Math.random(),r:Math.random()*2.1+.45}));}
function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
function loop(now){frame=0;if(!visible||document.hidden)return;const paused=document.body.classList.contains('motion-paused');if(paused){last=0;frame=requestAnimationFrame(loop);return}const dt=last?Math.min(.034,(now-last)/1000):.016;last=now;t+=dt;ctx.clearRect(0,0,w,h);
const gust=90+Math.sin(t*.6)*42+Math.sin(t*1.8)*14;
for(const f of flakes){const vx=-(gust*(.5+f.d)+Math.sin(t*1.2+f.p)*36),vy=32+f.d*85+Math.cos(t*.8+f.p)*18;f.x+=vx*dt;f.y+=vy*dt;if(f.x<-24){f.x=w+14;f.y=Math.random()*h}if(f.y>h+24){f.y=-14;f.x=Math.random()*w}const a=.24+f.d*.59;ctx.strokeStyle='rgba(247,253,255,'+a+')';ctx.fillStyle='rgba(255,255,255,'+a+')';ctx.lineWidth=f.r*(.4+f.d*.6);ctx.beginPath();if(f.d>.48){ctx.moveTo(f.x-vx*.055,f.y-vy*.055);ctx.lineTo(f.x,f.y);ctx.stroke()}else{ctx.arc(f.x,f.y,f.r*.7,0,Math.PI*2);ctx.fill()}}
frame=requestAnimationFrame(loop);}
function start(){if(visible&&!frame&&!document.hidden){last=0;frame=requestAnimationFrame(loop)}}
new ResizeObserver(resize).observe(host);new IntersectionObserver(e=>{visible=e[0].isIntersecting;visible?start():stop()},{threshold:.01}).observe(host);document.addEventListener('visibilitychange',()=>document.hidden?stop():start());resize();
});
})();
