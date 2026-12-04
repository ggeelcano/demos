// Hostal Blavet — interfaz (base Eguzki, G&G Elcano)
(function(){
  var header=document.getElementById('header');
  var progress=document.getElementById('progress');
  var toTop=document.getElementById('toTop');
  function onScroll(){
    var y=window.scrollY;
    header.classList.toggle('scrolled',y>40);
    var h=document.documentElement.scrollHeight-window.innerHeight;
    if(progress)progress.style.width=(h>0?(y/h*100):0)+'%';
    if(toTop)toTop.classList.toggle('show',y>700);
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  if(toTop)toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});

  // Menú móvil
  var burger=document.getElementById('burger'),menu=document.getElementById('menu');
  burger.addEventListener('click',function(){var o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o?'true':'false');});
  menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('open');burger.setAttribute('aria-expanded','false');});});
  document.addEventListener('click',function(e){if(menu.classList.contains('open')&&!menu.contains(e.target)&&!burger.contains(e.target)){menu.classList.remove('open');burger.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){menu.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.focus();}});

  // Aparición al hacer scroll
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});

  // Contadores
  function animateNum(el){
    var target=parseFloat(el.dataset.target),dec=parseInt(el.dataset.decimals||'0',10),suffix=el.dataset.suffix||'',start=null;
    function fmt(v){return (dec?v.toFixed(dec).replace('.',','):Math.round(v).toString())+suffix;}
    function step(t){if(!start)start=t;var p=Math.min((t-start)/1500,1),e=1-Math.pow(1-p,3);el.textContent=fmt(target*e);if(p<1)requestAnimationFrame(step);else el.textContent=fmt(target);}
    requestAnimationFrame(step);
  }
  var numIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){animateNum(e.target);numIO.unobserve(e.target);}});},{threshold:.5});
  document.querySelectorAll('.num[data-target]').forEach(function(el){numIO.observe(el);});

  // Portada: pase de fotos
  var slides=[].slice.call(document.querySelectorAll('#heroSlides .slide')),dots=document.getElementById('heroDots'),cur=0,timer=null;
  function show(i){slides[cur].classList.remove('on');dots.children[cur].classList.remove('on');cur=(i+slides.length)%slides.length;slides[cur].classList.add('on');dots.children[cur].classList.add('on');}
  function auto(){clearInterval(timer);timer=setInterval(function(){show(cur+1);},6500);}
  if(slides.length&&dots){
    slides.forEach(function(_,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Foto '+(i+1));if(i===0)b.className='on';b.addEventListener('click',function(){show(i);auto();});dots.appendChild(b);});
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)auto();
  }

  // Visor de fotos (galería y habitaciones)
  var lb=document.getElementById('lightbox'),lbImg=document.getElementById('lbImg'),lbCount=document.getElementById('lbCount'),list=[],idx=0,lastFocus=null;
  function paint(){lbImg.src=list[idx].src;lbImg.alt=list[idx].alt||'';lbCount.textContent=(idx+1)+' / '+list.length;}
  function openLB(items,i){list=items;idx=i||0;paint();lb.classList.add('open');lastFocus=document.activeElement;document.getElementById('lbClose').focus();}
  function closeLB(){lb.classList.remove('open');if(lastFocus)lastFocus.focus();}
  function go(d){idx=(idx+d+list.length)%list.length;paint();}
  window.blavetOpenLB=openLB;
  var gal=[].slice.call(document.querySelectorAll('.gallery-grid img'));
  var galItems=gal.map(function(im){return {src:im.src,alt:im.alt};});
  gal.forEach(function(im,i){im.tabIndex=0;im.setAttribute('role','button');im.addEventListener('click',function(){openLB(galItems,i);});im.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openLB(galItems,i);}});});
  document.querySelectorAll('.room-img').forEach(function(b){
    b.addEventListener('click',function(){var ids=b.dataset.set.split(','),alt=b.querySelector('img').alt;openLB(ids.map(function(id){return {src:'img/'+id+'.webp',alt:alt};}),0);});
  });
  document.getElementById('lbClose').addEventListener('click',closeLB);
  document.getElementById('lbPrev').addEventListener('click',function(){go(-1);});
  document.getElementById('lbNext').addEventListener('click',function(){go(1);});
  lb.addEventListener('click',function(e){if(e.target===lb)closeLB();});
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLB();if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1);});

  // Carrusel de opiniones
  var track=document.getElementById('reviewsTrack'),rp=document.getElementById('revPrev'),rn=document.getElementById('revNext');
  if(track&&rp&&rn){
    var upd=function(){var ov=(track.scrollWidth-track.clientWidth>8)&&window.innerWidth>700;rp.style.display=rn.style.display=ov?'grid':'none';};
    rp.addEventListener('click',function(){track.scrollBy({left:-380,behavior:'smooth'});});
    rn.addEventListener('click',function(){track.scrollBy({left:380,behavior:'smooth'});});
    window.addEventListener('resize',upd);upd();
  }

  // Mapa: solo se carga si el visitante lo pide (Google pone cookies)
  var frame=document.getElementById('locMapFrame'),ph=document.getElementById('mapConsent'),mb=document.getElementById('mapAccept');
  if(mb)mb.addEventListener('click',function(){if(frame&&!frame.src){frame.src=frame.dataset.src;frame.classList.add('on');}if(ph)ph.classList.add('hide');});

  // Pantalla de carga
  var l=document.getElementById('loader');
  if(l){var hide=function(){l.classList.add('done');setTimeout(function(){l.style.display='none';},800);};
    if(document.readyState==='complete')hide();else window.addEventListener('load',hide);setTimeout(hide,3000);}
})();
