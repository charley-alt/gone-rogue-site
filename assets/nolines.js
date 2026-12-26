/* Gone Rogue: no horizontal divider lines anywhere (keeps full outlines on pills, cards and form fields) */
(function () {
  function px(v) { return parseFloat(v) || 0; }
  function run() {
    var all = document.querySelectorAll('body *');
    for (var i = 0; i < all.length; i++) {
      var el = all[i], tag = el.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A' || tag === 'SVG' || tag === 'PATH') continue;
      if (tag === 'HR') { el.style.display = 'none'; continue; }
      var cs = getComputedStyle(el);
      var sides = px(cs.borderLeftWidth) > 0 || px(cs.borderRightWidth) > 0;
      if (!sides) {
        if (px(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') el.style.setProperty('border-top', '0', 'important');
        if (px(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none') el.style.setProperty('border-bottom', '0', 'important');
      }
      if (!el.children.length && !el.textContent.trim() && el.offsetHeight > 0 && el.offsetHeight <= 3 && el.offsetWidth > 40) el.style.display = 'none';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
