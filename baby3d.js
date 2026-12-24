(() => {
const FS = `precision highp float;
uniform vec2 R; uniform float T,W,Z; uniform mat3 M;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float ball(vec3 p,vec3 c,float r){return length(p-c)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r,s,h);}
float cord(vec3 p){if(W<6.)return 9.;float d=9.;vec3 a=vec3(.04,-.16,0.);
 for(int i=1;i<=9;i++){float t=float(i)/9.;vec3 b=vec3(.04+.55*t,-.16-.55*t*t+.1*sin(t*7.),.14*sin(t*9.));d=min(d,cap(p,a,b,.035,.035));a=b;}return d;}
float baby(vec3 p){
 if(W<4.){float d=9.;for(int i=0;i<12;i++){float f=float(i);vec3 c=vec3(sin(f*2.4),cos(f*1.7),sin(f*3.1+1.))*.2;d=sm(d,ball(p,c,.17),.04);}return d;}
 float L=smoothstep(5.,13.,W), tail=1.-smoothstep(7.,10.,W), fat=mix(.82,1.15,smoothstep(18.,38.,W));
 float hr=mix(.29,.23,smoothstep(10.,34.,W));
 float d=ball(p,vec3(.12,.36,0.),hr);
 d=sm(d,cap(p,vec3(.0,.16,0.),vec3(-.17,-.08,0.),.15*fat,.19*fat),.1);
 d=sm(d,cap(p,vec3(-.17,-.08,0.),vec3(-.05,-.33,0.),.19*fat,.15*fat),.08);
 if(tail>0.)d=sm(d,cap(p,vec3(-.05,-.33,0.),vec3(.22,-.34,0.),.12*tail,.02*tail),.08);
 d=sm(d,ball(p,vec3(.12+hr*.96,.32,0.),.045*L),.04);
 vec3 q=vec3(p.xy,abs(p.z));
 vec3 hip=vec3(-.06,-.3,.11), knee=mix(hip+vec3(.08,.02,.05),vec3(.27,-.17,.15),L), foot=mix(knee,vec3(.14,-.47,.1),L);
 d=sm(d,cap(q,hip,knee,.11*fat,.075*fat),.04);
 d=sm(d,cap(q,knee,foot,.072*fat,.045),.02);
 d=sm(d,cap(q,foot,foot+vec3(.1,-.015,0.)*L,.048,.035),.02);
 vec3 sh=vec3(.0,.1,.15), el=mix(sh+vec3(.08,-.02,.04),vec3(.13,-.08,.21),L), hd=mix(el,vec3(.3,.11,.1),L);
 d=sm(d,cap(q,sh,el,.075*fat,.056*fat),.035);
 d=sm(d,cap(q,el,hd,.054*fat,.038),.015);
 d=sm(d,ball(q,hd,.05),.02);
 d=sm(d,ball(q,vec3(.08,.34,hr*.95),.05*L),.015);
 return d;}
float S;
float map(vec3 p){p/=S;return min(baby(p),cord(p))*S;}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-R)/R.y; float rr=length(uv);
 vec3 col=mix(vec3(.55,.2,.3),vec3(.12,.04,.13),smoothstep(0.,1.3,rr));
 col+=vec3(1.,.55,.45)*.22*exp(-rr*rr*3.)*(1.+.25*pow(max(0.,sin(T*4.)),8.));
 S=(W<4.?.9:mix(.95,1.3,W/40.))*Z;
 vec3 ro=M*vec3(0.,0.,3.), rd=M*normalize(vec3(uv,-2.6)); float t=1.2,glow=0.;
 for(int i=0;i<80;i++){vec3 p=ro+rd*t;float d=map(p);glow+=.008*exp(-max(d,0.)*14.);
  if(d<.002){vec2 e=vec2(.004,0.);
   vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
   vec3 q=p/S; vec3 base=cord(q)<baby(q)?vec3(.72,.35,.5):vec3(.96,.62,.52);
   if(W>=4.){float eye=length(vec3(q.x-.29,(q.y-.39)*4.5,abs(q.z)-.13));base=mix(vec3(.4,.16,.2),base,smoothstep(.03,.055,eye));}
   vec3 l=M*normalize(vec3(-.5,.7,.6)); float dif=dot(n,l)*.5+.5, rim=pow(1.+dot(n,rd),2.5);
   col=base*(.25+.85*dif*dif)+vec3(1.,.5,.35)*rim*.7+pow(max(dot(reflect(rd,n),l),0.),24.)*.25; break;}
  t+=d*.8; if(t>5.)break;}
 col+=vec3(1.,.65,.55)*glow*.25;
 col+=vec3(.6,.75,1.)*(exp(-pow((rr-.93)*30.,2.))*.25+smoothstep(.55,.93,rr)*(1.-smoothstep(.93,.96,rr))*.12);
 for(int i=0;i<18;i++){float f=float(i);vec2 c=vec2(sin(f*12.9)*.95,fract(f*.37+T*(.015+.002*f))*2.2-1.1);
  col+=vec3(1.,.85,.7)*.000035/(dot(uv-c,uv-c)+.0002);}
 gl_FragColor=vec4(col,1.);}`;
const box = document.createElement('div'), cv = document.createElement('canvas');
cv.width = cv.height = 440;
cv.style.cssText = 'width:100%;aspect-ratio:1;border-radius:24px;touch-action:none;display:block';
cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Объёмная модель малыша, вращается пальцем');
box.append(cv);
box.insertAdjacentHTML('beforeend', '<p class="muted">Крутите пальцем, двумя пальцами меняйте масштаб. Художественный образ, не УЗИ и не медицинская модель.</p>');
const gl = cv.getContext('webgl');
let u, yaw = .35, pitch = .05, zoom = 1, running = false, touched = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function init() {
  const pr = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return false; }
    gl.attachShader(pr, s);
  }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  u = Object.fromEntries(['R', 'T', 'W', 'Z', 'M'].map(n => [n, gl.getUniformLocation(pr, n)]));
  return true;
}
const ok = gl && init();
function frame(ms) {
  if (!cv.isConnected) { running = false; return; }
  if (!still && Date.now() - touched > 3000) yaw += .004;
  const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch);
  gl.uniformMatrix3fv(u.M, false, [a, 0, -b, b * d, c, a * d, b * c, -d, a * c]);
  gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.T, still ? 0 : ms / 1000);
  gl.uniform1f(u.W, week); gl.uniform1f(u.Z, zoom);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  requestAnimationFrame(frame);
}
const pts = new Map();
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); };
cv.onpointerup = cv.onpointercancel = e => pts.delete(e.pointerId);
cv.onpointermove = e => {
  const old = pts.get(e.pointerId); if (!old) return;
  const other = [...pts].find(p => p[0] !== e.pointerId)?.[1];
  if (other) zoom = Math.min(1.5, Math.max(.6, zoom * Math.hypot(e.clientX - other[0], e.clientY - other[1]) / (Math.hypot(old[0] - other[0], old[1] - other[1]) || 1)));
  else { yaw -= (e.clientX - old[0]) * .012; pitch = Math.min(1.2, Math.max(-1.2, pitch - (e.clientY - old[1]) * .012)); }
  pts.set(e.pointerId, [e.clientX, e.clientY]); touched = Date.now();
};
if (!ok) return;
const prev = views.baby;
views.baby = () => S.paused ? prev() : prev().replace(/<svg[\s\S]*?<\/svg>/, '<div id="b3d"></div>');
new MutationObserver(() => {
  const slot = document.getElementById('b3d');
  if (slot && !slot.firstChild) { slot.append(box); if (!running) { running = true; requestAnimationFrame(frame); } }
}).observe(document.getElementById('app'), { childList: true });
})();
