/* Navigation, accessible carousel, menu viewer and independent motion layers. */
(() => {
  'use strict';
  const $ = (s,b=document) => b.querySelector(s), $$ = (s,b=document) => [...b.querySelectorAll(s)];
  const root=document.documentElement; root.classList.add('js');
  const year=$('#current-year'); if(year) year.textContent=new Date().getFullYear();
  const nav=$('#navbarNav'), toggle=$('.navbar-toggler'), header=$('.navbar');
  function setNav(open){if(!nav||!toggle)return;nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Cerrar navegación':'Abrir navegación');}
  toggle?.addEventListener('click',()=>setNav(toggle.getAttribute('aria-expanded')!=='true'));
  nav?.addEventListener('click',e=>{if(e.target.closest('a'))setNav(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle?.getAttribute('aria-expanded')==='true'){setNav(false);toggle.focus();}});
  document.addEventListener('pointerdown',e=>{if(header&&!header.contains(e.target))setNav(false);});
  matchMedia('(min-width:781px)').addEventListener('change',()=>setNav(false));
  const scrollState=()=>header?.classList.toggle('scrolled',scrollY>50);addEventListener('scroll',scrollState,{passive:true});scrollState();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let preference=true;
  try{preference=localStorage.getItem('mamonas-motion')!=='off';}catch(_){}
  let enabled=preference&&!reduced.matches, observer;
  const motionButton=$('.motion-toggle'), reveals=$$('.reveal');
  function updateMotion(){
    enabled=preference&&!reduced.matches;root.classList.toggle('motion-ready',enabled);root.classList.toggle('motion-off',!enabled);
    if(motionButton){motionButton.setAttribute('aria-pressed',String(enabled));motionButton.disabled=reduced.matches;$('span',motionButton).textContent=reduced.matches?'Movimiento reducido':`Ambiente: ${enabled?'activo':'desactivado'}`;}
    if(!enabled){observer?.disconnect();reveals.forEach(el=>el.classList.remove('pending'));}
    else if('IntersectionObserver' in window&&!observer){observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('pending');observer.unobserve(entry.target);}}),{threshold:.08});reveals.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight+20){el.classList.add('pending');observer.observe(el);}});}
    syncEffects();scheduleCarousel();
  }
  motionButton?.addEventListener('click',()=>{preference=!preference;try{localStorage.setItem('mamonas-motion',preference?'on':'off');}catch(_){}updateMotion();});reduced.addEventListener('change',updateMotion);
  // Original four testimonials: manual controls, autoplay, pause, keyboard and swipe.
  const carousel=$('#testimoniosCarousel'), slides=carousel?$$('.carousel-item',carousel):[], indicators=carousel?$$('.carousel-indicators button',carousel):[], pause=carousel&&$('.carousel-pause',carousel);
  let active=0,timer=0,paused=false,hovered=false,focused=false,visible=false;
  function showSlide(index,manual=false){if(!slides.length)return;active=(index+slides.length)%slides.length;$('.carousel-inner',carousel).setAttribute('aria-live',manual?'polite':'off');slides.forEach((s,i)=>{s.hidden=i!==active;s.classList.toggle('active',i===active);});indicators.forEach((b,i)=>{if(i===active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});scheduleCarousel();}
  function scheduleCarousel(){clearTimeout(timer);if(slides.length&&visible&&enabled&&!paused&&!hovered&&!focused&&!document.hidden)timer=setTimeout(()=>showSlide(active+1),6500);}
  if(carousel){
    $('.carousel-control-prev',carousel).addEventListener('click',()=>showSlide(active-1,true));$('.carousel-control-next',carousel).addEventListener('click',()=>showSlide(active+1,true));indicators.forEach((b,i)=>b.addEventListener('click',()=>showSlide(i,true)));
    pause?.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'Reanudar':'Pausar';pause.setAttribute('aria-label',paused?'Reanudar testimonios':'Pausar testimonios');scheduleCarousel();});
    carousel.addEventListener('mouseenter',()=>{hovered=true;scheduleCarousel();});carousel.addEventListener('mouseleave',()=>{hovered=false;scheduleCarousel();});carousel.addEventListener('focusin',()=>{focused=true;scheduleCarousel();});carousel.addEventListener('focusout',e=>{if(!carousel.contains(e.relatedTarget)){focused=false;scheduleCarousel();}});
    carousel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showSlide(active+(e.key==='ArrowRight'?1:-1),true);}});
    let x=0,y=0;carousel.addEventListener('touchstart',e=>{x=e.changedTouches[0].clientX;y=e.changedTouches[0].clientY;},{passive:true});carousel.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)showSlide(active+(dx<0?1:-1),true);},{passive:true});
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;scheduleCarousel();},{threshold:.25}).observe(carousel);else visible=true;
  }
  // Native dialog retains focus, original image link remains usable without JS.
  const dialog=$('#menu-dialog');if(dialog&&typeof dialog.showModal==='function'){
    let opener;$$('[data-menu-image]').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=a;const image=$('#dialog-image');image.src=a.href;image.alt=$('img',a).alt;$('#dialog-caption').textContent=image.alt;dialog.showModal();dialog.scrollTop=0;document.body.style.overflow='hidden';$('#close-dialog').focus();}));
    $('#close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{document.body.style.overflow='';opener?.focus();});
  }
  // Ambient embers above the photo, celebrations above interactive elements.
  const ambient=$('#ambient-fx'), celebration=$('#celebration-fx'),ctx=ambient?.getContext('2d'),burst=celebration?.getContext('2d');
  let w=0,h=0,dpr=1,embers=[],sparks=[],frame=0,previous=0;
  const rand=(a,b)=>a+Math.random()*(b-a);
  function ember(initial=false){return{x:rand(0,w),y:initial?rand(0,h):h+rand(5,90),r:rand(.9,2.9),speed:rand(13,47),drift:rand(-8,8),phase:rand(0,6.28),alpha:rand(.5,.95)};}
  function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);[[ambient,ctx],[celebration,burst]].forEach(([c,g])=>{if(!c||!g)return;c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);});embers=Array.from({length:w<781?28:57},()=>ember(true));}
  function draw(now){frame=0;if(!enabled||document.hidden||!ctx||!burst)return;const dt=Math.min((now-(previous||now))/1000,.05);previous=now;ctx.clearRect(0,0,w,h);burst.clearRect(0,0,w,h);
    for(let i=0;i<embers.length;i++){const p=embers[i];p.y-=p.speed*dt;p.x+=(p.drift+Math.sin(now*.001+p.phase)*10)*dt;if(p.y<-15||p.x<-30||p.x>w+30){embers[i]=ember();continue;}const a=p.alpha*(.68+.32*Math.sin(now*.002+p.phase));ctx.fillStyle=`rgba(245,128,48,${a*.22})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r*3,0,Math.PI*2);ctx.fill();ctx.fillStyle=`rgba(255,190,91,${a})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();if(p.r>2){ctx.strokeStyle=`rgba(255,225,154,${a*.65})`;ctx.beginPath();ctx.moveTo(p.x,p.y+2);ctx.lineTo(p.x-p.drift*.07,p.y+9);ctx.stroke();}}
    sparks=sparks.filter(p=>p.life>0);for(const p of sparks){p.life-=dt;p.vy+=230*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.spin+=p.vr*dt;burst.save();burst.translate(p.x,p.y);burst.rotate(p.spin);burst.globalAlpha=Math.max(0,Math.min(1,p.life*2));burst.fillStyle=p.color;burst.fillRect(-p.size/2,-p.size/2,p.size,p.size*.55);burst.restore();}frame=requestAnimationFrame(draw);
  }
  function syncEffects(){if(!ctx||!burst)return;if(!enabled||document.hidden){cancelAnimationFrame(frame);frame=0;previous=0;sparks=[];ctx.clearRect(0,0,w,h);burst.clearRect(0,0,w,h);}else if(!frame){previous=0;frame=requestAnimationFrame(draw);}}
  if(ctx&&burst){resize();let rf=0;addEventListener('resize',()=>{cancelAnimationFrame(rf);rf=requestAnimationFrame(resize);},{passive:true});document.addEventListener('click',e=>{const a=e.target.closest('a[href^="https://wa.me/573133416863?text="]');if(!a||!enabled||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const r=a.getBoundingClientRect(),x=e.detail?e.clientX:r.left+r.width/2,y=e.detail?e.clientY:r.top+r.height/2;const colors=['#f2b16d','#fff2cb','#e17c39','#b9d98b'];sparks=[];for(let i=0;i<(w<781?32:52);i++){const angle=rand(0,Math.PI*2),speed=rand(70,290);sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-75,life:rand(.55,1.2),size:rand(3,8),spin:rand(0,6),vr:rand(-8,8),color:colors[i%colors.length]});}/* Do not intercept or delay the original link. */});}
  document.addEventListener('visibilitychange',()=>{syncEffects();scheduleCarousel();});updateMotion();
})();
