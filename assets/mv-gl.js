/* گوات — مجسمه‌ی سه‌بعدی بدون کتابخانه (WebGL، ری‌مارچ یک گوی مشبک ژیروئیدی)
   استفاده: MVGL(canvas,{scale:1,tint:[.78,.95,.49]}) */
(function(){
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform vec2 R;uniform float T;uniform vec2 M;uniform float S;uniform vec3 C;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float gy(vec3 p,float k){p*=k;return abs(dot(sin(p),cos(p.zxy)))/k;}
float map(vec3 p){
  p.xz*=rot(T*.18+M.x*.6);p.yz*=rot(.35+M.y*.5);
  p+=.06*sin(p.yzx*3.+T*.7);
  float sh=abs(length(p)-.92)-.16;
  float g=gy(p,4.2)-.05;
  float lattice=max(sh,g*.62);
  float core=length(p)-.42+.03*sin(T+p.y*8.);
  float ring=length(vec2(length(p.xy)-1.18,p.z))-.035;
  return min(min(lattice,core),ring);
}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);
  vec3 ro=vec3(0.,0.,4.4/S),rd=normalize(vec3(uv,-1.6));
  float t=0.,d;vec3 p;bool hit=false;
  for(int i=0;i<84;i++){p=ro+rd*t;d=map(p);if(d<.0012){hit=true;break;}t+=d*.8;if(t>6.)break;}
  vec3 col=vec3(0.);float a=0.;
  if(hit){
    vec3 n=nor(p);vec3 l=normalize(vec3(-.6,.8,.7));
    float dif=clamp(dot(n,l),0.,1.);
    float amb=.5+.5*n.y;
    float ao=clamp(map(p+n*.08)/.08,0.,1.);
    float fr=pow(1.-clamp(dot(n,-rd),0.,1.),3.);
    float sp=pow(clamp(dot(reflect(-l,n),-rd),0.,1.),24.);
    col=vec3(.86,.86,.84)*(dif*.75+amb*.22)*mix(.45,1.,ao)+sp*.35;
    col+=C*fr*.55;
    a=1.;
  }
  col=pow(col,vec3(.9));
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
  const q=o.quality||(innerWidth<760?.55:.75);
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
