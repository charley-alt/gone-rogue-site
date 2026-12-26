/* Gone Rogue: new sticker style for inner pages (pills, rounded tilted cards, sparkles, starburst) */
(function () {
  var SPARK = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0c4 30 16 42 50 50-34 8-46 20-50 50-4-30-16-42-50-50 34-8 46-20 50-50z"/></svg>';
  var STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0l7 18 17-10-3 20 20-1-13 15 17 10-19 7 9 18-20-4-1 20-14-14-14 14-1-20-20 4 9-18-19-7 17-10L5 27l20 1-3-20 17 10z"/></svg>';
  var root = document.documentElement;
  root.classList.add('rg');

  function rgb(c) { var m = (c || '').match(/[\d.]+/g); return m ? m.map(Number) : null; }
  function solid(c) { var v = rgb(c); return v && (v.length < 4 || v[3] > 0.05); }
  function bgOf(el) { while (el && el !== document.body) { var b = getComputedStyle(el).backgroundColor; if (solid(b)) return b; el = el.parentElement; } return 'rgb(244, 243, 238)'; }
  function isLime(c) { var v = rgb(c); return v && v[0] > 190 && v[1] > 225 && v[2] < 90; }
  function isDark(c) { var v = rgb(c); return v && (v[0] + v[1] + v[2]) < 150; }
  function add(parent, html, cls, style) { var s = document.createElement('span'); s.className = cls; s.setAttribute('aria-hidden', 'true'); s.innerHTML = html; if (style) s.style.cssText = style; parent.appendChild(s); return s; }

  // 1. Page hero: grid, sparkles and a starburst
  var hero = document.querySelector('.gr-herohero');
  if (!hero) { var firsts = document.querySelectorAll('.gr-page > div > div, .gr-page > div > section, .gr-page section'); for (var q = 0; q < firsts.length; q++) { var f = firsts[q]; if (f.closest('nav,.gr-menu') || f.offsetWidth < window.innerWidth * 0.9 || f.offsetHeight < 200) continue; if (isDark(getComputedStyle(f).backgroundColor)) hero = f; break; } }
  if (hero) {
    hero.classList.add('rg-hero');
    if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
    var label = hero.getAttribute('data-sticker') || document.body.getAttribute('data-sticker') || 'Built<br>to be<br>seen';
    if (false && label !== 'none') add(hero, STAR + '<b>' + label + '</b>', 'rg-star', 'right:clamp(16px,7vw,120px);bottom:clamp(24px,5vw,60px)');
  }

  // 2. Lime and dark sections get a couple of sparkles
  var secs = Array.prototype.slice.call(document.querySelectorAll('.gr-page > div > div, .gr-page section, [data-reveal]'));
  var n = 0;
  secs.forEach(function (s) {
    if (s === hero || s.closest('footer,nav,.gr-menu') || s.offsetWidth < window.innerWidth * 0.9 || s.offsetHeight < 260) return;
    var b = getComputedStyle(s).backgroundColor;
    if (!solid(b)) return;
    n++;
    if (!(isLime(b) || n % 3 === 0)) return;
    if (getComputedStyle(s).position === 'static') s.style.position = 'relative';
    if (getComputedStyle(s).overflow === 'visible') s.style.overflow = 'hidden';
    var fill = isLime(b) ? '#121311' : (isDark(b) ? '#cdf23a' : '#ff3d9a');
    add(s, SPARK, 'rg-sp', 'width:40px;height:40px;right:6%;top:12%;fill:' + fill);
    add(s, SPARK, 'rg-sp', 'width:24px;height:24px;right:12%;top:26%;fill:' + fill + ';animation-delay:-1.6s');
  });

  // 3. Buttons become pills
  Array.prototype.slice.call(document.querySelectorAll('a,button,[data-action]')).forEach(function (a) {
    if (a.closest('.gr-dk,.gs,.nx-fold')) return;
    var cs = getComputedStyle(a);
    var pad = parseFloat(cs.paddingLeft) >= 12 && a.offsetHeight >= 34;
    var framed = solid(cs.backgroundColor) || parseFloat(cs.borderTopWidth) >= 1;
    if (pad && framed && cs.textTransform === 'uppercase' && a.offsetHeight < 90 && a.offsetWidth < 520) a.classList.add('rg-pill');
  });

  // 4. Boxes become rounded, slightly tilted cards
  var vw = window.innerWidth;
  var cands = Array.prototype.slice.call(document.querySelectorAll('.gr-page div, .gr-page article, .gr-page li, .gr-page a, .gr-page details, .gr-page blockquote, .gr-page figure'));
  var cards = [];
  cands.forEach(function (el) {
    if (el.closest('nav,footer,.gr-menu,.gr-marq,.gr-dk,.gs,.ga,form,[data-form],.gr-nm-win,.rg-star,.rg-me,.cs-wrap,.cs-hshot,.pf,.sv-fold,.sw,.sv-local,.sq,.pc,.nd-why,.wy,.hx-row,.gr-guide-card') || el.classList.contains('rg-pill')) return;
    var w = el.offsetWidth, h = el.offsetHeight;
    if (w < 150 || h < 70 || w > (vw < 760 ? vw - 24 : vw * 0.72)) return;
    var cs = getComputedStyle(el);
    if (parseFloat(cs.borderTopLeftRadius) > 10 || parseFloat(cs.paddingLeft) < 14 || parseFloat(cs.paddingTop) < 12) return;
    var border = parseFloat(cs.borderTopWidth) >= 1 && cs.borderTopStyle !== 'none' && parseFloat(cs.borderLeftWidth) >= 1;
    var fill = solid(cs.backgroundColor) && cs.backgroundColor !== bgOf(el.parentElement);
    if (!border && !fill) return;
    cards.push(el);
  });
  cards = cards.filter(function (el) { return !cards.some(function (o) { return o !== el && o.contains(el); }); });
  cards.forEach(function (el, i) {
    el.classList.add('rg-card');
    var idx = Array.prototype.indexOf.call(el.parentElement.children, el);
    if (!el.querySelector('img') || el.offsetWidth < vw * 0.5) el.style.setProperty('--rg-r', ((idx % 2 ? 1 : -1) * (idx % 3 === 2 ? 0.6 : 1.1)) + 'deg');
  });
})();

/* flip cards */
(function(){document.querySelectorAll('.hx-card').forEach(function(c){c.addEventListener('click',function(e){if(e.target.closest('a'))return;c.classList.toggle('on')});c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();c.classList.toggle('on')}})})})();
