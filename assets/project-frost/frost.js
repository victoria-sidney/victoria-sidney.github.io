(() => {
  'use strict';
  const root=document.documentElement, uk=root.lang==='uk';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=document.querySelector('[data-motion]');
  let paused=reduce.matches, visible=true, raf=0, last=0, frame=0, view=0, width=0,height=0,dpr=1;
  const canvas=document.querySelector('#city-render'),ctx=canvas?.getContext('2d',{alpha:true});
  const hero=document.querySelector('.hero');
  let mx=0,my=0, tx=0,ty=0;
  const random = (()=>{let s=2116;return()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}})();
  const towers=Array.from({length:69},(_,i)=>{
    const x=(random()-.5)*1160,z=160+random()*1000,w=13+random()*38,h=35+random()*240;
    return {x,z,w,h,depth:w*(.6+random()*.65),tint:i%7===0?'gold':i%11===0?'violet':'cyan',tier:random()};
  }).sort((a,b)=>b.z-a.z);
  const particles=Array.from({length:105},()=>({x:random(),y:random(),s:.35+random()*1.4,a:.15+random()*.5,rate:.03+random()*.12}));
  function resize(){
    if(!canvas||!ctx)return;
    const r=canvas.getBoundingClientRect();width=r.width;height=r.height;
    dpr=Math.min(devicePixelRatio||1,1.6);
    canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    render(frame);
  }
  function project(x,y,z){
    const theta=.13*Math.sin(view)+mx*.03,cs=Math.cos(theta),sn=Math.sin(theta);
    const xx=x*cs-z*sn,zz=x*sn+z*cs+450;
    const f=Math.min(width,height)*.82/Math.max(90,zz);
    return [width*.68+xx*f,height*.54+(y+zz*.10)*f+my*8,f];
  }
  function polygon(points,fill,stroke,lw=.75){
    ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
  }
  function path(points,color,lw=.7,dash=[]){
    if(!points.length)return;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.stroke();ctx.setLineDash([]);
  }
  function render(t){
    if(!ctx||!width||!height)return;
    ctx.clearRect(0,0,width,height);
    const horizon=ctx.createLinearGradient(0,0,0,height);horizon.addColorStop(0,'#07111c');horizon.addColorStop(.57,'#183045');horizon.addColorStop(1,'#040810');ctx.fillStyle=horizon;ctx.fillRect(0,0,width,height);
    let g=ctx.createRadialGradient(width*.72,height*.28,0,width*.72,height*.28,width*.49);
    g.addColorStop(0,'#a4d9e82a');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
    // Low-cost perspective grid and orbital transit network. The city is an original procedural scene.
    for(let z=60;z<1500;z+=85)path([project(-1200,155,z),project(1200,155,z)],'#68b4d028',.8);
    for(let x=-1300;x<=1300;x+=105)path([project(x,155,60),project(x,155,1500)],'#68b4d025',.7);
    for(let j=0;j<4;j++){
      const points=[];for(let k=0;k<=80;k++){const a=k/80*Math.PI*2;points.push(project(Math.cos(a)*(310+j*108),120-j*8,650+Math.sin(a)*(180+j*82)))}
      path(points,j===1?'#ffa83d74':'#70d7f65c',j===1?2:1.2,j===3?[5,7]:[]);
      const a=t*.00031*(j%2?1:-1)+j*2.1;const p=project(Math.cos(a)*(310+j*108),120-j*8,650+Math.sin(a)*(180+j*82));
      ctx.fillStyle=j===1?'#ffe7ad':'#b5f6ff';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(p[0],p[1],2.3,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    }
    for(const b of towers){
      const {x,z,w,h,depth,tint,tier}=b,y=118;
      const P=(dx,dy,dz)=>project(x+dx,y+dy,z+dz);
      const front=[P(-w/2,0,0),P(w/2,0,0),P(w/2,-h,0),P(-w/2,-h,0)];
      const side=[front[1],P(w/2,0,depth),P(w/2,-h,depth),front[2]];
      const top=[front[3],front[2],side[2],P(-w/2,-h,depth)];
      polygon(front,'#0b1522d9','#8db0c55c');polygon(side,'#162c3ccb','#80b8d54e');polygon(top,'#264358b0','#b2cce857');
      const c=tint==='gold'?'#ffcd6d75':tint==='violet'?'#c5a5ff9b':'#78d9ff73';
      for(let k=1;k<5;k++){
        const dx=-w/2+w*k/5;path([P(dx,-4,0),P(dx,-h+3,0)],c, .6);
      }
      for(let yy=15;yy<h-8;yy+=17){path([P(-w/2+2,-yy,0),P(w/2-2,-yy,0)],'#9dd3e727',.55)}
      if(tier>.45){const line=[P(-w*.45,-h*.77,0),P(0,-h*.77,h*.04),P(w*.45,-h*.77,0)];path(line,c,1.15)}
      if(tier>.82)path([P(0,-h,depth/2),P(0,-h-24,depth/2)],'#bcefffbd',.9);
      path([P(-w*.28,0,0),P(-w*.28,30,0)],'#87bec53b',1.2);path([P(w*.28,0,0),P(w*.28,30,0)],'#87bec53b',1.2)
    }
    for(const p of particles){
      const x=((p.x+(t*.000004*p.rate))%1)*width,y=p.y*height;
      ctx.fillStyle='rgba(180,237,255,'+p.a+')';ctx.fillRect(x,y,p.s,p.s*.7);
    }
    // Two remote moons, kept subdued so the actual cover characters stay prominent.
    const moon=(x,y,r,c)=>{const q=ctx.createRadialGradient(x-r*.2,y-r*.2,0,x,y,r*1.7);q.addColorStop(0,c);q.addColorStop(.52,c);q.addColorStop(.6,'#b7d5e81a');q.addColorStop(1,'#0000');ctx.fillStyle=q;ctx.beginPath();ctx.arc(x,y,r*1.7,0,Math.PI*2);ctx.fill()};
    moon(width*.85,height*.15,Math.min(width,height)*.048,'#ffe5a17a');moon(width*.79,height*.22,Math.min(width,height)*.02,'#e5b6f178');
  }
  function tick(t){raf=0;if(paused||!visible)return;
    if(t-last>32){frame+=Math.min(t-last,100);last=t;mx+=(tx-mx)*.065;my+=(ty-my)*.065;view+=.006;render(frame)}
    raf=requestAnimationFrame(tick)
  }
  function updateMotion(){
    root.classList.toggle('motion-off',paused);if(motion){motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?(uk?'▶ Рух':'▶ Motion'):(uk?'Ⅱ Рух':'Ⅱ Motion')}
    if(paused){cancelAnimationFrame(raf);raf=0;render(frame)}else if(visible&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}
  }
  motion?.addEventListener('click',()=>{paused=!paused;updateMotion()});
  reduce.addEventListener?.('change',e=>{paused=e.matches;updateMotion()});
  if(hero&&canvas){new ResizeObserver(resize).observe(hero);new IntersectionObserver(([e])=>{visible=e.isIntersecting;updateMotion()},{rootMargin:'100px'}).observe(hero);hero.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=hero.getBoundingClientRect();tx=(e.clientX-r.left-r.width/2)/r.width;ty=(e.clientY-r.top-r.height/2)/r.height;hero.style.setProperty('--px',tx*17+'px');hero.style.setProperty('--py',ty*11+'px')});hero.addEventListener('pointerleave',()=>{tx=ty=0;hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px')});resize();updateMotion()}
  // World explorer uses semantic buttons, keyboard navigation, and real book illustrations.
  const stage=document.querySelector('.world-stage'),tabs=[...document.querySelectorAll('.world-tabs button')],scenes=[...document.querySelectorAll('.world-stage .scene')],panels=[...document.querySelectorAll('.world-caption')];
  function select(i,focus=false){
    tabs.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1});
    scenes.forEach((s,j)=>{s.classList.toggle('is-active',i===j);if(i===j){s.loading='eager';s.classList.remove('waiting')}});
    panels.forEach((p,j)=>p.hidden=i!==j);
    if(focus)tabs[i].focus();
    stage?.setAttribute('data-scene',String(i));
  }
  tabs.forEach((b,i)=>{b.addEventListener('click',()=>select(i));b.addEventListener('keydown',e=>{let n=i;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();select(n,true)})});
  if(stage){stage.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=stage.getBoundingClientRect();stage.style.setProperty('--sx',((e.clientX-r.left)/r.width-.5)*15+'px');stage.style.setProperty('--sy',((e.clientY-r.top)/r.height-.5)*12+'px')});stage.addEventListener('pointerleave',()=>{stage.style.setProperty('--sx','0px');stage.style.setProperty('--sy','0px')});select(0)}
})();
