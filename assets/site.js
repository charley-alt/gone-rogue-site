/* Gone Rogue Web Design: site behaviour (reveal on scroll, mobile menu, enquiry form) */
(function () {
  // Paste your Web3Forms access key here (free at web3forms.com, sent to charley@goneroguewebdesign.co.uk)
  var WEB3FORMS_KEY = 'ae938ace-a7e7-4800-8912-b565825245e5';

  // Reveal on scroll
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (els.length && !reduce && 'IntersectionObserver' in window) {
    document.body.classList.add('gr-armed');
    var showAll = function () { els.forEach(function (el) { el.classList.add('gr-show'); }); };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('gr-show'); io.unobserve(e.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(showAll, 4000);
  }

  function toggleMenu() {
    var m = document.querySelector('.gr-menu');
    if (m) m.classList.toggle('gr-menu-open');
  }

  function sendEnquiry(btn) {
    var wrap = btn.closest('[data-form]');
    if (!wrap) return;
    var flds = Array.prototype.slice.call(wrap.querySelectorAll('.gr-fld'));
    var status = wrap.querySelector('.gr-status');
    var setStatus = function (msg) { if (status) { status.textContent = msg; status.style.display = 'block'; } };
    var hp = wrap.querySelector('.gr-hp');
    if (hp && hp.value) return; // spam bot
    var data = { access_key: WEB3FORMS_KEY, subject: wrap.getAttribute('data-subject') || 'Website enquiry: Gone Rogue', from_name: 'Gone Rogue website' };
    var missing = [];
    flds.forEach(function (f) {
      var label = f.getAttribute('data-label');
      var val = (f.value || '').trim();
      data[label] = val;
      f.removeAttribute('aria-invalid');
      if (!val && (f.required || /^(Name|Email|Message)$/.test(label))) { missing.push(label.toLowerCase()); f.setAttribute('aria-invalid', 'true'); }
    });
    if (missing.length) { setStatus(missing.length > 2 || /\?/.test(missing.join('')) ? 'Please fill in the boxes marked * so I can get back to you.' : 'Please add your ' + missing.join(', ') + ' so I can get back to you.'); var first = wrap.querySelector('[aria-invalid="true"]'); if (first) first.focus(); return; }
    if (data.Email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.Email)) { setStatus('Please check your email address.'); return; }
    if (WEB3FORMS_KEY === 'YOUR_ACCESS_KEY_HERE') {
      setStatus('The form is not connected yet. Please email charley@goneroguewebdesign.co.uk.');
      return;
    }
    setStatus('Sending…');
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.success) {
          setStatus(wrap.getAttribute('data-form') === 'callback' ? 'Thank you. I will give you a call soon.' : 'Thank you, your message has been sent. I will be in touch soon.');
          flds.forEach(function (f) { f.value = ''; });
        } else { setStatus('Your message did not send. Please email charley@goneroguewebdesign.co.uk.'); }
      })
      .catch(function () { setStatus('Your message could not send right now. Please email charley@goneroguewebdesign.co.uk.'); });
  }

  function act(el) {
    var a = el.getAttribute('data-action');
    if (a === 'menu') toggleMenu();
    if (a === 'send') sendEnquiry(el);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (el) { e.preventDefault(); act(el); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target.closest && e.target.closest('[data-action]');
    if (el && el === e.target) { e.preventDefault(); act(el); }
  });
})();

/* Keep faces centred in cropped photos on every screen size.
   data-focus="x,y" = the face position as fractions of the photo.
   data-focus-at / data-focus-at-mobile = where the face should land in the frame (default centre). */
(function () {
  var imgs = Array.prototype.slice.call(document.querySelectorAll('img[data-focus]'));
  function place(img) {
    if (!img.naturalWidth) return;
    var box = img.parentElement;
    // where in the frame the face should land (default: dead centre)
    var at = (window.innerWidth <= 768 && img.getAttribute('data-focus-at-mobile')) || img.getAttribute('data-focus-at') || '0.5,0.5';
    var t = at.split(',').map(parseFloat);
    var f = img.getAttribute('data-focus').split(',').map(parseFloat);
    var w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    var nw = img.naturalWidth, nh = img.naturalHeight;
    var s0 = Math.max(w / nw, h / nh);
    // zoom in just enough that the face can sit in the middle of the frame (capped)
    var zx = Math.max(t[0] / f[0], (1 - t[0]) / (1 - f[0])) * w / (nw * s0);
    var zy = Math.max(t[1] / f[1], (1 - t[1]) / (1 - f[1])) * h / (nh * s0);
    var z = Math.min(Math.max(1, zx, zy), 2);
    var rw = nw * s0 * z, rh = nh * s0 * z;
    var left = Math.min(0, Math.max(w - rw, t[0] * w - f[0] * rw));
    var top = Math.min(0, Math.max(h - rh, t[1] * h - f[1] * rh));
    img.style.maxWidth = 'none';
    img.style.right = img.style.bottom = 'auto';
    img.style.width = rw + 'px'; img.style.height = rh + 'px';
    img.style.left = left + 'px'; img.style.top = top + 'px';
  }
  function all() { imgs.forEach(place); }
  imgs.forEach(function (img) {
    img.loading = 'eager';
    if (img.complete) place(img); else img.addEventListener('load', function () { place(img); });
  });
  window.addEventListener('resize', all);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(all); imgs.forEach(function (i) { ro.observe(i.parentElement); }); }

  // About page hero photo fades in (it starts hidden)
  var hf = document.querySelector('.gr-herofade');
  if (hf) {
    var show = function () { hf.style.opacity = '1'; };
    if (hf.complete) requestAnimationFrame(show); else hf.addEventListener('load', show);
    setTimeout(show, 1500);
  }
})();

/* Footer year */
(function () { var y = document.getElementById('gr-year'); if (y) y.textContent = new Date().getFullYear(); })();

/* Free website check pop-up for North Devon businesses */
(function () {
  var path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  var skip = /(free-website-check|demo-|404)/;
  if (skip.test(path)) return;
  var KEY = 'gr-fwc-popup';
  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  };
  var seen = store.get();
  if (seen && (seen.clicked || Date.now() - seen.t < 14 * 864e5)) return;

  var local = /north-devon/.test(path);
  var css = '' +
    '.gr-pop-bg{position:fixed;inset:0;background:rgba(18,19,17,.55);z-index:10000;opacity:0;transition:opacity .25s}' +
    '.gr-pop{position:fixed;z-index:10001;right:24px;bottom:24px;width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 48px);overflow-y:auto;box-sizing:border-box;background:#121311;color:#f4f3ee;border-top:4px solid #cdf23a;padding:30px 28px 24px;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:Archivo,system-ui,sans-serif;opacity:0;transform:translateY(16px);transition:opacity .3s,transform .3s}' +
    '.gr-pop.on,.gr-pop-bg.on{opacity:1;transform:none}' +
    '.gr-pop h2{margin:0 0 12px;font-weight:900;font-size:26px;line-height:1;letter-spacing:-.01em;text-transform:uppercase;color:#f4f3ee}' +
    '.gr-pop h2 span{display:block;margin-top:.12em;font-family:Valentino,serif;font-style:italic;font-weight:400;text-transform:none;letter-spacing:0;color:#cdf23a;font-size:1.25em}' +
    '.gr-pop p{margin:0 0 20px;font-size:15px;line-height:1.6;color:#cfcfc8}' +
    '.gr-pop .gr-pop-go{display:inline-flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;padding:15px 20px;background:#cdf23a;color:#121311;font-weight:800;font-size:13px;letter-spacing:.1em;text-transform:uppercase;text-decoration:none;border:0}' +
    '.gr-pop .gr-pop-go:hover{background:#f4f3ee}' +
    '.gr-pop .gr-pop-no{display:block;margin:14px auto 0;background:none;border:0;color:#9a9a91;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}' +
    '.gr-pop .gr-pop-x{position:absolute;top:10px;right:12px;width:36px;height:36px;background:none;border:0;color:#9a9a91;font-size:26px;line-height:1;cursor:pointer}' +
    '.gr-pop .gr-pop-x:hover,.gr-pop .gr-pop-no:hover{color:#f4f3ee}' +
    '.gr-pop :focus-visible{outline:2px solid #cdf23a;outline-offset:3px}' +
    '@media (max-width:600px){.gr-pop{right:16px;left:16px;bottom:16px;width:auto;padding:26px 22px 20px}.gr-pop h2{font-size:23px}}' +
    '@media (prefers-reduced-motion:reduce){.gr-pop,.gr-pop-bg{transition:none}}';

  var shown = false;
  function show() {
    if (shown || document.querySelector('.gr-menu-open, body.menu-open')) return;
    shown = true;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var bg = document.createElement('div'); bg.className = 'gr-pop-bg';
    var d = document.createElement('div');
    d.className = 'gr-pop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'gr-pop-h');
    d.innerHTML =
      '<button type="button" class="gr-pop-x" aria-label="Close">&times;</button>' +
      '<h2 id="gr-pop-h">North Devon business?<span>Get a free website check.</span></h2>' +
      '<p>I’ve just moved to the area and I’d love to help the businesses on my doorstep. Send me your website and I’ll tell you honestly what’s working, what isn’t and what I’d fix first. No cost, no catch.</p>' +
      '<a class="gr-pop-go" href="free-website-check.html">Get my free check</a>' +
      '<button type="button" class="gr-pop-no">No thanks</button>';
    document.body.appendChild(bg); document.body.appendChild(d);
    var ck = document.getElementById('gr-cookie');
    if (ck) {
      var cr = ck.getBoundingClientRect(), pr = d.getBoundingClientRect();
      if (cr.right > pr.left && cr.left < pr.right) d.style.bottom = (innerHeight - cr.top + 12) + 'px';
      if (d.getBoundingClientRect().top < 12) d.style.bottom = '24px';
    }
    var last = document.activeElement;
    requestAnimationFrame(function () { bg.classList.add('on'); d.classList.add('on'); d.querySelector('.gr-pop-go').focus({ preventScroll: true }); });
    function close() {
      store.set({ t: Date.now() });
      bg.classList.remove('on'); d.classList.remove('on');
      document.removeEventListener('keydown', key);
      setTimeout(function () { bg.remove(); d.remove(); }, 300);
      if (last && last.focus) last.focus({ preventScroll: true });
    }
    function key(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = d.querySelectorAll('a,button'), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    }
    document.addEventListener('keydown', key);
    bg.addEventListener('click', close);
    d.querySelector('.gr-pop-x').addEventListener('click', close);
    d.querySelector('.gr-pop-no').addEventListener('click', close);
    d.querySelector('.gr-pop-go').addEventListener('click', function () { store.set({ t: Date.now(), clicked: true }); });
  }

  var delay = 2000;
  setTimeout(show, delay);
  window.addEventListener('scroll', function onS() {
    var h = document.documentElement;
    if ((h.scrollTop + innerHeight) / h.scrollHeight > (local ? 0.35 : 0.5)) { window.removeEventListener('scroll', onS); setTimeout(show, 1500); }
  }, { passive: true });
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY < 5 && innerWidth > 900) show(); });
})();

/* Marquees: rebuild each one as a seamless loop that always fills the screen, at one steady speed */
(function () {
  var SPEED = 55; // pixels per second, same on every page
  var marqs = document.querySelectorAll('.gr-marq');
  if (!marqs.length) return;
  function build(m) {
    var track = m.firstElementChild;
    if (!track) return;
    if (!m._items) {
      m._items = track.textContent.split('✦').map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      m._style = (track.querySelector('span') || track).getAttribute('style') || '';
    }
    var unit = '';
    m._items.forEach(function (t) {
      var safe = t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      unit += '<span style="' + m._style + '">' + safe + '</span><span style="' + m._style + '" aria-hidden="true">✦</span>';
    });
    track.className = 'gr-mq-track';
    track.removeAttribute('style');
    track.innerHTML = '<div style="display:flex">' + unit + '</div>';
    var unitW = track.firstElementChild.getBoundingClientRect().width || 1;
    var copies = Math.max(1, Math.ceil(m.clientWidth / unitW));
    var half = '';
    for (var i = 0; i < copies; i++) half += unit;
    track.innerHTML = '<div style="display:flex">' + half + '</div><div style="display:flex" aria-hidden="true">' + half + '</div>';
    track.style.setProperty('--mq-dur', (unitW * copies / SPEED).toFixed(2) + 's');
  }
  function all() { for (var i = 0; i < marqs.length; i++) build(marqs[i]); }
  all();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  var w = window.innerWidth, t;
  window.addEventListener('resize', function () {
    if (window.innerWidth === w) return;
    w = window.innerWidth; clearTimeout(t); t = setTimeout(all, 200);
  });
})();
