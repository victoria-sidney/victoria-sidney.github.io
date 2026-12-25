(()=>{'use strict';
const wrap=document.querySelector('.planet-wrap'),canvas=document.getElementById('planet'),button=document.getElementById('motion-toggle');
if(!wrap||!canvas||!button)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches, visible=true, gpu=false, raf=0, last=0, angle=0, gl, program, uni, size=0;
function active(){return !paused&&visible&&!document.hidden;}
function update(){wrap.classList.toggle('is-paused',!active());wrap.dataset.motion=paused?'off':'on';button.textContent=document.documentElement.lang.toLowerCase().startsWith('en')?(paused?'Resume rotation':'Pause rotation'):(paused?'Відновити обертання':'Призупинити обертання');button.hidden=false;if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(gpu){render();if(active())raf=requestAnimationFrame(tick);}}
button.addEventListener('click',()=>{paused=!paused;update()});
reduced.addEventListener('change',()=>{paused=reduced.matches;update()});
document.addEventListener('visibilitychange',update);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();}).observe(wrap);
update();canvas.dataset.ready='true';canvas.dataset.renderer='css';
function tick(now){raf=0;if(!active()||!gpu)return;if(last)angle=(angle+Math.min((now-last)/1000,.1)*Math.PI*2/112)%(Math.PI*2);last=now;render();raf=requestAnimationFrame(tick);}
function render(){if(!gpu)return;const next=Math.min(1800,Math.max(420,Math.round(wrap.clientWidth*Math.min(devicePixelRatio||1,2.5))));if(next!==size){size=next;canvas.width=next;canvas.height=next;gl.viewport(0,0,next,next);}gl.uniform1f(uni,angle);gl.drawArrays(gl.TRIANGLES,0,6);}
const vertex=`attribute vec2 pos;varying vec2 uv;void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}`;
const fragment=`precision highp float;varying vec2 uv;uniform sampler2D surface;uniform float rotation;const float PI=3.141592653589793;
void main(){vec2 p=uv/.84;float r=length(p);vec3 light=normalize(vec3(-.62,.72,.33));if(r>1.10){gl_FragColor=vec4(0.);return;}if(r>1.){float f=exp(-39.*(r-1.));float l=max(0.,dot(normalize(vec3(p,0.)),light));gl_FragColor=vec4(.18,.85,.83,f*(.16+.65*l));return;}float z=sqrt(max(0.,1.-dot(p,p)));vec3 n=vec3(p,z);float lon=atan(n.z,n.x)+rotation+2.2;float lat=asin(clamp(n.y,-1.,1.))/PI+.5;vec3 tex=texture2D(surface,vec2(fract(lon/(2.*PI)),lat)).rgb;
float lit=max(0.,dot(n,light));vec3 color=tex*(.14+1.23*lit);float rim=pow(1.-z,3.7);color+=vec3(.13,.78,.77)*rim*(.17+.83*lit);float edge=1.-smoothstep(.998,1.,r);gl_FragColor=vec4(color,edge);}
`;
function shader(kind,src){let s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function fallback(){gpu=false;wrap.classList.remove('is-gpu');canvas.dataset.renderer='css';update();}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
/* GPU on supported devices, otherwise the high-resolution CSS surface rotates on the compositor. */
try{gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!gl)return;
program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;gl.useProgram(program);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);uni=gl.getUniformLocation(program,'rotation');
const img=new Image();img.decoding='async';img.onload=()=>{try{if(gl.isContextLost())return;const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(gl.getError()!==gl.NO_ERROR)return;gl.uniform1i(gl.getUniformLocation(program,'surface'),0);gpu=true;canvas.dataset.renderer='webgl';wrap.classList.add('is-gpu');update();}catch(e){fallback();}};img.src='/assets/skywater/planet-surface.webp?v=1';new ResizeObserver(()=>{if(gpu)render();}).observe(wrap);
}catch(e){fallback();}
})();