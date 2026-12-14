(function(){
  var cfg = window.EFC || {};
  var $ = function(s,c){return (c||document).querySelector(s)}, $$ = function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // year
  $$('[data-year]').forEach(function(e){e.textContent = new Date().getFullYear()});

  // mobile menu
  var tg = $('.menu-toggle'), nav = $('#nav');
  if(tg && nav){
    tg.addEventListener('click', function(){var o = nav.classList.toggle('open'); tg.setAttribute('aria-expanded', o)});
    $$('a', nav).forEach(function(a){a.addEventListener('click', function(){nav.classList.remove('open'); tg.setAttribute('aria-expanded', false)})});
  }

  // header state + scroll progress
  var hdr = $('.site-header'), bar = $('.progress');
  function onScroll(){
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if(hdr) hdr.classList.toggle('scrolled', y > 8);
    if(bar) bar.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // reveal on scroll
  var rv = $$('.reveal');
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in'); io.unobserve(e.target)}})},{threshold:.12, rootMargin:'0px 0px -40px 0px'});
    rv.forEach(function(el,i){el.style.transitionDelay = ((i % 4) * 70) + 'ms'; io.observe(el)});
  } else rv.forEach(function(el){el.classList.add('in')});

  // count-up stats
  $$('[data-count]').forEach(function(el){
    var end = +el.dataset.count, suf = el.dataset.suffix || '';
    if(reduce || !('IntersectionObserver' in window)) return;
    var o = new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting) return; o.disconnect();
      var t0 = performance.now();
      (function step(t){var p = Math.min((t - t0) / 1100, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if(p < 1) requestAnimationFrame(step)})(t0);
    })},{threshold:.6});
    o.observe(el);
  });

  // hero tilt
  var tilt = $('#tilt');
  if(tilt && !reduce && matchMedia('(hover:hover)').matches){
    tilt.parentElement.addEventListener('mousemove', function(e){
      var r = tilt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.transform = 'perspective(900px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg)';
    });
    tilt.parentElement.addEventListener('mouseleave', function(){tilt.style.transform = ''});
  }

  // program finder
  var fin = $('#finder');
  if(fin){
    var names = {'launch-pad':'Launch Pad','two-incomes':'Two Incomes, One Plan','nest-egg':'Nest Egg'};
    $$('button', fin).forEach(function(b){b.addEventListener('click', function(){
      var id = b.dataset.target;
      $$('button', fin).forEach(function(x){x.classList.toggle('on', x === b)});
      $$('.programs .card').forEach(function(c){c.classList.toggle('hit', c.id === id)});
      $('#finder-result').textContent = 'Looks like ' + names[id] + ' is a great fit. See it below.';
      var t = document.getElementById(id); if(t) t.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'center'});
    })});
  }

  // booking (Calendly)
  var bk = $('#booking');
  if(bk){
    var u = cfg.calendlyUrl || '';
    if(u && u.indexOf('your-account') === -1){
      var f = document.createElement('iframe'); f.src = u; f.title = 'Schedule a discovery call'; f.loading = 'lazy'; bk.appendChild(f);
    } else {
      bk.innerHTML = '<div class="ph"><h3>Online booking is almost ready.</h3><p>In the meantime, send a note and we&rsquo;ll find a time that works.</p><a class="btn" href="/contact">Contact Stephen</a></div>';
    }
  }

  // free guide
  var gs = $('#guide-slot');
  if(gs){
    gs.innerHTML = cfg.guideUrl
      ? '<a class="btn" href="' + cfg.guideUrl + '" target="_blank" rel="noopener">Download the Free Guide</a>'
      : '<p class="notice">The free guide is on its way. Check back soon, or <a href="/contact">send a note</a> and we&rsquo;ll let you know when it&rsquo;s ready.</p>';
  }

  // contact form
  var form = $('#contact-form');
  if(form){
    var st = $('#form-status');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var d = new FormData(form);
      if(d.get('website_check')) return;
      var name = (d.get('name') || '').trim(), email = (d.get('email') || '').trim(), msg = (d.get('message') || '').trim();
      if(!name || !/^\S+@\S+\.\S+$/.test(email) || !msg){st.className = 'form-status err'; st.textContent = 'Please complete each field with a valid email address.'; return}
      if(cfg.formEndpoint){
        fetch(cfg.formEndpoint, {method:'POST', headers:{'Accept':'application/json'}, body:d}).then(function(r){
          if(!r.ok) throw 0; form.reset(); st.className = 'form-status ok'; st.textContent = 'Thanks for reaching out. Your message has been sent.';
        }).catch(function(){st.className = 'form-status err'; st.textContent = 'Something went wrong. Please email ' + cfg.contactEmail + ' directly.'});
      } else {
        location.href = 'mailto:' + cfg.contactEmail + '?subject=' + encodeURIComponent('Website inquiry from ' + name) + '&body=' + encodeURIComponent(msg + '\n\n' + name + ' <' + email + '>');
        st.className = 'form-status ok'; st.textContent = 'Opening your email app to send this message to ' + cfg.contactEmail + '.';
      }
    });
  }
})();
