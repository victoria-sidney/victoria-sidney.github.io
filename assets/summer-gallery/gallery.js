(()=>{
const root=document.querySelector('.sg');if(!root)return;
const room=root.querySelector('.sg-room'),video=root.querySelector('.sg-film video'),canvas=root.querySelector('.sg-water canvas'),ctx=canvas.getContext('2d',{alpha:true});
const pause=root.querySelector('[data-sg-pause]'),tide=root.querySelector('[data-sg-tide]'),dialog=root.querySelector('dialog'),picture=dialog.querySelector('img'),caption=dialog.querySelector('figcaption');
const sound=root.querySelector("[data-sg-sound]");let audible=false;
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches,hasVideo=false,visible=true,filmVisible=true,clock=0,last=0,W=0,H=0;
const poster=new Image();poster.src=video.poster;const reflections=[...room.querySelectorAll('.sg-framed')];const rootMotion=()=>{root.dataset.paused=String(paused);document.querySelectorAll('.sg').forEach(s=>s.dataset.paused=String(paused));pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?pause.dataset.play:pause.dataset.pause;if(paused)video.pause();else if(filmVisible||visible)video.play().catch(()=>{})};
pause.addEventListener('click',()=>{paused=!paused;rootMotion();if(paused)draw(clock)});
tide.addEventListener('click',()=>{let high=room.dataset.flood!=='high';room.dataset.flood=high?'high':'low';tide.setAttribute('aria-pressed',String(high));tide.textContent=high?tide.dataset.low:tide.dataset.high});
document.querySelectorAll('[data-sg-art]').forEach(el=>el.addEventListener('click',()=>{let i=el.querySelector('img:not(.sg-frame)');picture.src=i.currentSrc||i.src;picture.alt=i.alt;caption.textContent=el.dataset.caption||i.alt;dialog.showModal()}));
dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
video.muted=true;video.playsInline=true;
function syncSound(){video.muted=!audible; sound.setAttribute("aria-pressed", String(audible));sound.querySelector("span:first-child").textContent=audible?"◖))":"◖×";sound.querySelector("span:last-child").textContent=audible?sound.dataset.soundOn:sound.dataset.soundOff}
sound.addEventListener("click",()=>{audible=!audible;syncSound();if(!paused&&audible)video.play().catch(()=>{})});syncSound();video.addEventListener('loadeddata',()=>{hasVideo=true;draw(clock);if(!paused)video.play().catch(()=>{})});video.addEventListener('error',()=>{hasVideo=false;draw(clock)});
new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting;if(!paused&&(visible||filmVisible))video.play().catch(()=>{});else if(!visible&&!filmVisible)video.pause()}),{rootMargin:'100px'}).observe(room);
new IntersectionObserver(es=>es.forEach(e=>{filmVisible=e.isIntersecting;if(!filmVisible&&audible){audible=false;syncSound()}if(!paused&&(visible||filmVisible))video.play().catch(()=>{});else if(!visible&&!filmVisible)video.pause()}),{rootMargin:'100px'}).observe(video);
new ResizeObserver(()=>{let b=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.6);W=Math.max(1,Math.round(b.width*d));H=Math.max(1,Math.round(b.height*d));canvas.width=W;canvas.height=H;draw(clock)}).observe(canvas);
function draw(t){if(!ctx||!W||!H)return;ctx.clearRect(0,0,W,H);const source=hasVideo&&video.readyState>=2?video:poster.complete&&poster.naturalWidth?poster:null;
let fill=ctx.createLinearGradient(0,0,0,H);fill.addColorStop(0,'#134b50');fill.addColorStop(.5,'#07636a');fill.addColorStop(1,'#042c34');ctx.fillStyle=fill;ctx.fillRect(0,0,W,H);
if(source){let sw=source.videoWidth||source.naturalWidth,sh=source.videoHeight||source.naturalHeight;if(sw&&sh){let step=Math.max(2,Math.round(H/60));for(let y=0;y<H;y+=step){let p=y/H,sy=Math.min(sh*.37-2,(p*.31+.014*Math.sin(p*9+t*.45))*sh),wave=Math.sin(p*21+t*.6)*(4+12*p),srcW=sw*(.32+.14*p);try{ctx.drawImage(source,Math.max(0,sw*.018+wave),Math.max(0,sy),srcW,Math.min(sh*.033,sh-sy),0,y,W,step+1)}catch(e){}}}}
ctx.save();for(let i=0;i<reflections.length;i++){let img=reflections[i];if(!img.complete||!img.naturalWidth)continue;const x=W*[.2515,.498,.745][i],rw=W*.11,hh=Math.min(H*.72,rw*1.33);ctx.globalAlpha=.18;ctx.translate(x,0);ctx.scale(1,-1);try{ctx.drawImage(img,-rw/2,-hh,rw,hh)}catch(e){}ctx.setTransform(1,0,0,1,0,0)}ctx.restore();
for(let n=0;n<8;n++){let y=(n+.3)*H/8+Math.sin(t*.6+n*1.9)*H*.018;ctx.beginPath();for(let x=0;x<=W;x+=Math.max(12,W/65)){let yy=y+Math.sin(x/W*12+t*.55+n*.4)*H*.025+Math.sin(x/W*31-t*.33+n)*H*.012;x===0?ctx.moveTo(x,yy):ctx.lineTo(x,yy)}ctx.strokeStyle='rgba(207,255,255,.13)';ctx.lineWidth=1.2;ctx.stroke()}
}
function loop(t){requestAnimationFrame(loop);let dt=Math.min(50,t-(last||t));last=t;if(paused||document.hidden||!visible)return;clock+=dt/1000;draw(clock)}requestAnimationFrame(loop);rootMotion();
})();
