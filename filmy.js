/* Dzial Filmy: karty z filmy-dane.js (jak Wystawy), listwa przewijania z licznikiem, panel z odtwarzaczem.
   Odtwarzacz YouTube (youtube-nocookie) wczytuje sie dopiero po kliknieciu filmu. */
(function(){
  var W=window.FILMY,d=document,tor=d.getElementById('wys-tor');
  if(!W||!tor)return;
  function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function lam(t){return esc(t).replace(/ ([wziaouWZIAOU]) /g,' $1 ')}
  function src(w){var b='img/f/'+w.id+'/karta-';return {src:b+w.s[0]+'.webp',set:w.s.map(function(s){return b+s+'.webp '+s+'w'}).join(', ')}}

  // karty
  tor.innerHTML=W.map(function(w,i){var m=src(w);
    return '<button type="button" class="wk" data-i="'+i+'" aria-haspopup="dialog"><span class="wk-foto"><img src="'+m.src+'" srcset="'+m.set+'" sizes="(min-width:1180px) 23vw, (min-width:900px) 31vw, (min-width:640px) 46vw, 82vw" alt="'+esc(w.co)+'"'+(i>5?' loading="lazy"':'')+' draggable="false"><span class="wk-graj" aria-hidden="true"></span></span><span class="wk-co">'+lam(w.co)+'</span>'+(w.rok?'<span class="wk-gdzie">'+esc(w.rok)+'</span>':'')+'</button>'}).join('');

  var kar=tor.closest('.wys'),prev=kar.querySelector('[data-prev]'),next=kar.querySelector('[data-next]'),licz=kar.querySelector('[data-licz]'),listwa=kar.querySelector('.wys-listwa'),suwak=kar.querySelector('.wys-suwak'),ster=kar.querySelector('.wys-sterowanie');
  function karty(){return tor.children}
  function krok(){var e=karty();return e.length>1?e[1].offsetLeft-e[0].offsetLeft:tor.clientWidth}
  function widoczne(){return Math.max(1,Math.floor((tor.clientWidth+krok()*.25)/krok()))}
  function stan(){var n=karty().length,max=tor.scrollWidth-tor.clientWidth,p=max>0?Math.min(1,tor.scrollLeft/max):0,v=Math.min(n,widoczne());
    var pierwsza=Math.round(tor.scrollLeft/krok()),ost=Math.min(n,pierwsza+v);if(max>0&&tor.scrollLeft>=max-2)ost=n;
    licz.textContent=ost+' / '+n;prev.disabled=tor.scrollLeft<=2;next.disabled=tor.scrollLeft>=max-2;
    var L=listwa.clientWidth,sw=Math.max(28,L*Math.min(1,tor.clientWidth/tor.scrollWidth));suwak.style.width=sw+'px';suwak.style.transform='translateX('+((L-sw)*p)+'px)';
    ster.hidden=max<=2}
  prev.addEventListener('click',function(){tor.scrollBy({left:-krok()*widoczne(),behavior:'smooth'})});
  next.addEventListener('click',function(){tor.scrollBy({left:krok()*widoczne(),behavior:'smooth'})});
  tor.addEventListener('scroll',function(){requestAnimationFrame(stan)},{passive:true});
  tor.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();tor.scrollBy({left:krok(),behavior:'smooth'})}if(e.key==='ArrowLeft'){e.preventDefault();tor.scrollBy({left:-krok(),behavior:'smooth'})}});

  // przeciaganie mysza po kartach
  var dn=false,x0=0,s0=0,ruch=0;
  tor.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;dn=true;ruch=0;x0=e.clientX;s0=tor.scrollLeft});
  window.addEventListener('pointermove',function(e){if(!dn)return;var dx=e.clientX-x0;ruch=Math.max(ruch,Math.abs(dx));if(ruch>6)tor.classList.add('ciag');if(ruch>6)tor.scrollLeft=s0-dx});
  window.addEventListener('pointerup',function(){if(!dn)return;dn=false;if(tor.classList.contains('ciag')){tor.classList.remove('ciag');tor.scrollTo({left:Math.round(tor.scrollLeft/krok())*krok(),behavior:'smooth'})}});
  tor.addEventListener('click',function(e){if(ruch>6){e.preventDefault();e.stopPropagation();ruch=0;return}var k=e.target.closest('.wk');if(k)otworz(+k.dataset.i)});
  tor.addEventListener('dragstart',function(e){e.preventDefault()});

  // listwa przewijania: klik i przeciaganie
  var ld=false;
  function zListwy(x){var r=listwa.getBoundingClientRect(),sw=suwak.offsetWidth,p=Math.min(1,Math.max(0,(x-r.left-sw/2)/Math.max(1,r.width-sw)));tor.scrollLeft=p*(tor.scrollWidth-tor.clientWidth)}
  listwa.addEventListener('pointerdown',function(e){ld=true;try{listwa.setPointerCapture(e.pointerId)}catch(_){}tor.style.scrollSnapType='none';tor.style.scrollBehavior='auto';zListwy(e.clientX)});
  listwa.addEventListener('pointermove',function(e){if(ld)zListwy(e.clientX)});
  function lKoniec(){if(!ld)return;ld=false;tor.style.scrollSnapType='';tor.style.scrollBehavior='';tor.scrollTo({left:Math.round(tor.scrollLeft/krok())*krok(),behavior:'smooth'})}
  listwa.addEventListener('pointerup',lKoniec);listwa.addEventListener('pointercancel',lKoniec);
  window.addEventListener('resize',stan);stan();

  // panel filmu
  var dlg=d.getElementById('wys-panel');
  var eMeta=dlg.querySelector('.wp-meta'),eCo=dlg.querySelector('.wp-co .t'),eYt=dlg.querySelector('.fp-yt a'),lista=dlg.querySelector('.fp-lista'),
      ramka=dlg.querySelector('.fp-ramka'),inP=dlg.querySelector('[data-w="-1"]'),inN=dlg.querySelector('[data-w="1"]');
  var cur=-1;
  lista.innerHTML=W.map(function(w,i){return '<li><button type="button" data-i="'+i+'">'+lam(w.co)+(w.rok?' <span>'+esc(w.rok)+'</span>':'')+'</button></li>'}).join('');
  function otworz(i,bezHash){cur=(i+W.length)%W.length;var w=W[cur];
    eCo.textContent=w.co;eMeta.textContent=w.rok;eMeta.hidden=!w.rok;
    eYt.href='https://www.youtube.com/watch?v='+w.yt+(w.start?'&t='+w.start+'s':'');
    ramka.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+w.yt+'?autoplay=1&rel=0&playsinline=1'+(w.start?'&start='+w.start:'')+'" title="'+esc(w.co)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    Array.prototype.forEach.call(lista.querySelectorAll('button'),function(b,j){if(j===cur)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    inP.disabled=cur===0;inN.disabled=cur===W.length-1;
    if(!dlg.open){d.documentElement.classList.add('wp-otw');dlg.showModal()}
    if(!bezHash&&history.replaceState)history.replaceState(null,'','#'+w.id)}
  function zamknij(){if(dlg.open)dlg.close()}
  dlg.addEventListener('close',function(){ramka.innerHTML='';d.documentElement.classList.remove('wp-otw');
    if(history.replaceState)history.replaceState(null,'',location.pathname+location.search);
    var k=tor.children[cur];if(k){var l=k.offsetLeft-tor.children[0].offsetLeft;if(l<tor.scrollLeft-2||l+k.offsetWidth>tor.scrollLeft+tor.clientWidth+2)tor.scrollLeft=l;k.focus({preventScroll:true})}});
  dlg.querySelector('.wp-x').addEventListener('click',zamknij);
  dlg.addEventListener('click',function(e){if(e.target===dlg)zamknij()});
  lista.addEventListener('click',function(e){var b=e.target.closest('button');if(b)otworz(+b.dataset.i)});
  inP.addEventListener('click',function(){otworz(cur-1)});inN.addEventListener('click',function(){otworz(cur+1)});
  function zHasha(){var h=location.hash.slice(1);if(!h)return;for(var i=0;i<W.length;i++)if(W[i].id===h){tor.scrollLeft=tor.children[i].offsetLeft-tor.children[0].offsetLeft;otworz(i,true);return}}
  zHasha();window.addEventListener('hashchange',zHasha);
})();
