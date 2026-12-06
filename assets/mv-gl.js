/* گوات — مجسمه‌ی سه‌بعدی بدون کتابخانه (WebGL، ری‌مارچ یک گوی مشبک ژیروئیدی)
   استفاده: MVGL(canvas,{scale:1,tint:[.78,.95,.49]}) */
(function(){
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform vec2 R;uniform float T;uniform vec2 M;uniform float S;uniform vec3 C;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float h1(vec3 p){return fract(sin(dot(p,vec3(17.1,113.3,57.7)))*43758.5453);}
/* لبه‌ی ورونوی: فاصله تا مرز سلول‌ها — پل‌های ارگانیک بین سوراخ‌های بیضی */
float holes(vec3 p){vec3 i=floor(p),f=fract(p);float d=8.;
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z);vec3 h=h3(i+g);vec3 o=.5+.4*sin(T*.25+6.2831*h);vec3 r=g+o-f;
  r.y*=1.25;float rr=.64+.16*h.x;d=min(d,length(r)-rr);}
 return d;}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float smax(float a,float b,float k){float h=clamp(.5-.5*(b-a)/k,0.,1.);return mix(b,a,h)+k*h*(1.-h);}
float core(vec3 p){return length(p)-.56+.008*sin(p.x*9.+T)*sin(p.y*8.)*sin(p.z*7.);}
float shell(vec3 p){
  vec3 q=p;q.xz*=rot(q.y*.5+T*.12);q.xy*=rot(q.z*.25);
  float r=length(q);
  float rd=.032;
  float th=.03+.035*vn(q*2.3+3.);
  float sh=abs(r-.98-.08*(vn(q*1.7)-.5))-th;
  if(sh>.12)return sh-.05;
  float web=-(holes(q*3.4)/3.4)+.008-.02*vn(q*3.+5.);
  vec2 w=vec2(sh,web*.85);
  float lat=length(max(w,0.))+min(max(w.x,w.y),0.)-rd;
  float gap=vn(q*1.5+vec3(1.,7.,T*.05))-.42;
  return smax(lat,-gap*.55,.08);
}
float map(vec3 p){
  p.xz*=rot(T*.16+M.x*.6);p.yz*=rot(.3+M.y*.45);
  if(length(p)>1.3)return length(p)-1.2;
  return min(core(p),shell(p));
}
vec3 nor(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);
  vec3 ro=vec3(0.,0.,4.4/S),rd=normalize(vec3(uv,-1.6));
  float b=dot(ro,rd),c=dot(ro,ro)-1.69,h=b*b-c;
  if(h<0.){gl_FragColor=vec4(0.);return;}
  float t=-b-sqrt(h),tmax=-b+sqrt(h),d;vec3 p;bool hit=false;
  for(int i=0;i<110;i++){p=ro+rd*t;d=map(p);if(d<.0015){hit=true;break;}t+=d*.6;if(t>tmax)break;}
  vec3 col=vec3(0.);float a=0.;
  if(hit){
    vec3 n=nor(p);vec3 l=normalize(vec3(-.55,.75,.6));
    float dif=clamp(dot(n,l),0.,1.);
    float sh=1.;
    float amb=.35+.65*clamp(.5+.5*n.y,0.,1.);
    float ao=clamp(.3+.35*map(p+n*.06)/.06+.35*map(p+n*.16)/.16,0.,1.);
    float inr=smoothstep(.55,.95,length(p));
    float bk=clamp(dot(n,normalize(vec3(.6,-.2,-.7))),0.,1.);
    float grain=1.;
    vec3 alb=vec3(.74,.74,.72)*grain;
    col=alb*(dif*sh*mix(.75,1.05,inr)+amb*.28*ao+bk*.12);
    col*=mix(.35,1.,ao);
    col+=C*0.;
    col=col/(1.+col*.25);
    a=1.;
  }
  col=pow(col,vec3(.95));
  gl_FragColor=vec4(col*a,a);
}`;
window.MVGL=function(cv,o){
  o=o||{};
  const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});
  if(!gl){cv.classList.add('nogl');return null}
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.classList.add('nogl');return null}
  gl.useProgram(pr);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(pr,n);const uR=U('R'),uT=U('T'),uM=U('M'),uS=U('S'),uC=U('C');
  const tint=o.tint||[.78,.95,.49];gl.uniform3f(uC,tint[0],tint[1],tint[2]);gl.uniform1f(uS,o.scale||1);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mx=0,my=0,tx=0,ty=0,vis=true,raf=0,t0=performance.now();
  const q=o.quality||(innerWidth<760?.85:.75);
  function size(){const r=cv.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,1.5)*q;cv.width=Math.max(2,r.width*dpr|0);cv.height=Math.max(2,r.height*dpr|0);gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(uR,cv.width,cv.height)}
  size();addEventListener('resize',size);
  addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5);ty=(e.clientY/innerHeight-.5)},{passive:true});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf)loop()}).observe(cv);
  function frame(now){mx+=(tx-mx)*.05;my+=(ty-my)*.05;gl.uniform1f(uT,reduce?2.:(now-t0)/1000);gl.uniform2f(uM,mx,my);gl.drawArrays(gl.TRIANGLES,0,3)}
  function loop(now){raf=0;if(!vis)return;frame(now||performance.now());if(!reduce)raf=requestAnimationFrame(loop)}
  loop();cv.classList.add('on');
  return {size};
};
})();
