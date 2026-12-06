/* گوات — رفتار صفحه‌ی اصلی: لودر، منو، داده‌ها از data/site.json، انیمیشن‌های اسکرول */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ARR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

/* signature mark */
function mark(el,id,stops){const S=window.SIG;if(!el||!S)return;el.setAttribute('viewBox',`0 0 ${S.w} ${S.h}`);
  el.innerHTML=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".6">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><g fill="url(#${id})">${S.fill.map(d=>`<path d="${d}"/>`).join('')}<circle cx="${S.dot[0]}" cy="${S.dot[1]}" r="3.2"/></g>`}
mark($('#sig'),'sgA',['#f4f4ef','#c6f27e','#ecece7']);mark($('#sig2'),'sgB',['#ecece7','#c6f27e']);

/* data */
const FALLBACK={web:[{id:'yasin',title:'یاسین دبی',img:{d:'assets/img/yasin-d.jpg'},chips:['پنل مدیریت','ربات تلگرام']},{id:'ravayatgah',title:'روایتگاه',img:{d:'assets/img/ravayatgah-d.jpg'},chips:['وبلاگ و مجله','سئو']}],graphic:[]};
function load(){return fetch('data/site.json?v='+Date.now()).then(r=>r.ok?r.json():null).catch(()=>null)}

function render(S){
  S=S||FALLBACK;const web=(S.web||[]).filter(w=>w&&w.title),gr=(S.graphic||[]).filter(g=>g&&g.img);
  const withImg=web.filter(w=>w.img&&w.img.d);
  const link=w=>w.url?w.url:`web.html#${encodeURIComponent(w.id||'')}`;
  /* trust faces */
  const f=$('#faces');if(f){f.innerHTML=withImg.slice(0,3).map(w=>`<span style="background-image:url('${esc(w.img.d)}')"></span>`).join('')+`<b>${fa(web.length)}</b>`}
  const tt=$('#trustT');if(tt)tt.textContent=`${fa(web.length)} پروژه‌ی سایت و اپ، از طرح تا اجرا`;
  /* cards */
  const cards=$('#cards');if(cards)cards.innerHTML=web.map((w,i)=>`<a class="lc rv" href="${esc(link(w))}">${w.img&&w.img.d?`<img src="${esc(w.img.d)}" alt="" loading="lazy">`:''}<span class="mk">${esc((w.title||'').trim().charAt(0))}</span><span class="dt" aria-hidden="true"><i></i><i></i><i></i></span><span><b>${esc(w.title)}</b><small>${esc((w.chips||[])[0]||w.tag||'')}</small></span></a>`).join('');
  /* project stack */
  const stk=$('#stk');if(stk){const list=withImg.slice(0,6);
    stk.innerHTML=list.map((w,i)=>`<article class="item"><div class="frame"><div class="bg" style="background-image:url('${esc(w.img.d)}')"></div><span class="n">${fa(String(i+1).padStart(2,'0'))} / ${fa(String(list.length).padStart(2,'0'))}</span><div class="card"><a class="shot" href="${esc(link(w))}"><img src="${esc(w.img.d)}" alt="${esc(w.title)}" loading="lazy"><h3>${esc(w.title)}</h3></a><div class="meta"><b>${esc(w.title)}</b><div>${(w.chips||[]).slice(0,3).map(c=>`<span>${esc(c)}</span>`).join('')}</div></div></div><a class="ul go" href="${esc(link(w))}">دیدن پروژه ${ARR}</a></div></article>`).join('')}
  /* service pictures */
  const pick=(fn,n)=>gr.filter(fn).slice(0,n).map(g=>`<img src="${esc(g.img)}" alt="${esc(g.title||'')}" loading="lazy">`).join('');
  const P={web:withImg.slice(1,4).map(w=>`<img src="${esc(w.img.d)}" alt="${esc(w.title)}" loading="lazy">`).join(''),
    brand:pick(g=>/برند|لوگو/.test(g.cat||''),3),poster:pick(g=>/پوستر|استوری|شبکه/.test(g.cat||''),3),
    panel:withImg.filter(w=>/پنل|PHP|ربات/.test((w.chips||[]).join(' '))).slice(0,3).map(w=>`<img src="${esc(w.img.d)}" alt="${esc(w.title)}" loading="lazy">`).join('')};
  $$('[data-pics]').forEach(el=>{el.innerHTML=P[el.dataset.pics]||'';if(!el.innerHTML)el.remove()});
  /* gallery marquee (duplicated for a seamless loop) */
  const mq=$('#mq');if(mq&&gr.length){const one=gr.slice(0,10).map(g=>`<figure><img src="${esc(g.img)}" alt="${esc(g.title||'')}" loading="lazy"><figcaption>${esc(g.title||'')}</figcaption></figure>`).join('');mq.innerHTML=one+one.replace(/<figure>/g,'<figure aria-hidden="true">')}
  /* numbers + contact */
  const nW=$('#nWeb');if(nW)nW.dataset.n=web.length;const nG=$('#nGr');if(nG)nG.dataset.n=gr.length||nG.dataset.n;
  const c=S.contact||{};
  if(c.telegram){const h=c.telegram.replace('@','');['#mTg','#fTg'].forEach(s=>{const a=$(s);if(a)a.href='https://t.me/'+h})}
  if(c.instagram){const h=c.instagram.replace('@','');['#mIg','#fIg'].forEach(s=>{const a=$(s);if(a)a.href='https://instagram.com/'+h})}
  if(c.build&&$('#aBuild'))$('#aBuild').textContent=`معمولاً ${c.build}، بسته به تعداد صفحه‌ها و امکانات.`;
  if(c.response&&$('#aResp'))$('#aResp').textContent=`چند خط درباره‌ی کسب‌وکارتون بنویسید؛ حداکثر ${c.response} بعد، برآورد زمان و هزینه رو می‌فرستم.`;
  if(S.home&&S.home.statement&&$('#stmt'))$('#stmt').textContent=S.home.statement.replace(/\*/g,'');
}

/* scroll-lit statement: split into words */
function splitWords(){const p=$('#stmt');if(!p)return;p.innerHTML=p.textContent.trim().split(/\s+/).map(w=>`<span class="w">${esc(w)}</span> `).join('')}

/* reveals */
function reveals(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(el=>io.observe(el))}

/* counters */
function counters(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,to=+el.dataset.n||0,pre=el.dataset.pre||'';
  if(reduce){el.textContent=pre+fa(to);return}const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1400),v=Math.round(to*(1-Math.pow(1-k,3)));el.textContent=pre+fa(v);if(k<1)requestAnimationFrame(f)})(t0)}),{threshold:.5});$$('[data-n]').forEach(el=>io.observe(el))}

/* accordions */
function accordions(){
  $$('.sv h3').forEach(h=>{const sv=h.closest('.sv');const t=()=>{const o=!sv.classList.contains('open');$$('.sv').forEach(x=>{x.classList.remove('open');x.querySelector('h3').setAttribute('aria-expanded','false')});if(o){sv.classList.add('open');h.setAttribute('aria-expanded','true')}};
    h.addEventListener('click',t);h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}})});
  $$('.qa button').forEach(b=>b.addEventListener('click',()=>{const q=b.closest('.qa'),o=!q.classList.contains('open');q.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}));
}

/* rotating sayings */
function sayings(){const ps=$$('#say p');if(ps.length<2||reduce)return;let i=0;setInterval(()=>{ps[i].classList.remove('on');i=(i+1)%ps.length;ps[i].classList.add('on')},4200)}

/* menu */
function menu(){const m=$('#menu'),o=$('#mOpen'),x=$('#mClose');if(!m)return;
  const set=v=>{m.classList.toggle('open',v);o.setAttribute('aria-expanded',v);document.body.style.overflow=v?'hidden':'';if(v)setTimeout(()=>x.focus(),400);else o.focus()};
  o.addEventListener('click',()=>set(true));x.addEventListener('click',()=>set(false));
  m.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});$$('#menu nav a').forEach(a=>a.addEventListener('click',()=>set(false)))}

/* cursor */
function cursor(){const c=$('#cur');if(!c||matchMedia('(hover:none)').matches||reduce){if(c)c.remove();return}
  let x=innerWidth/2,y=innerHeight/2,cx=x,cy=y;addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;c.classList.add('on')},{passive:true});
  (function f(){cx+=(x-cx)*.2;cy+=(y-cy)*.2;c.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(f)})();
  document.addEventListener('pointerover',e=>{c.classList.toggle('big',!!e.target.closest('.stk .shot,.lc,.mq figure,.ring'))})}

/* scroll-driven bits: statement words, nav size, stack depth */
function onScroll(){
  const vh=innerHeight;
  $('#nv')&&$('#nv').classList.toggle('mini',scrollY>120);
  const ws=$$('#stmt .w');if(ws.length){const r=$('#stmt').getBoundingClientRect();const k=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));const n=Math.round(k*ws.length);ws.forEach((w,i)=>w.classList.toggle('lit',i<n))}
  $$('.stk .item').forEach((it,i,all)=>{const nx=all[i+1];const fr=it.querySelector('.frame');if(!nx||reduce){fr.style.transform='';return}
    const r=nx.getBoundingClientRect();const k=Math.min(1,Math.max(0,1-r.top/vh));fr.style.transform=`scale(${1-k*.08})`;fr.style.filter=`brightness(${1-k*.5})`});
}

/* loader */
function loader(done){const ld=$('#ld');if(!ld){done();return}
  if(reduce||sessionStorage.getItem('gwLd')){ld.remove();done();return}
  const n=$('#ldN'),b=$('#ldB');let v=0;const t=setInterval(()=>{v=Math.min(100,v+4+Math.ceil(Math.random()*8));n.textContent=fa(v);b.style.width=v+'%';
    if(v>=100){clearInterval(t);setTimeout(()=>{ld.classList.add('out');try{sessionStorage.setItem('gwLd','1')}catch(e){}done();setTimeout(()=>ld.remove(),1100)},250)}},45)}

/* boot */
load().then(S=>{
  render(S);splitWords();reveals();counters();accordions();sayings();menu();cursor();
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
  if(window.MVGL){MVGL($('#gl'),{scale:innerWidth<760?.84:1});const c2=$('#gl2');if(c2)MVGL(c2,{scale:.8,quality:.5})}
  loader(()=>document.documentElement.classList.add('ready'));
});
})();
