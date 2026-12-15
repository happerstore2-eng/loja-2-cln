(function () {
  /* ===== produtos removidos da loja (menos de US$200) ===== */
  var LX_GONE = { '/w/sig-cross': '/bags', '/w/sh-20': '/w/sh-26-brn', '/co-tb-20': '/w/sh-26-brn' };
  var LX_GONE_NAMES = /Mini Signature Canvas Crossbody|Tabby Shoulder 20|Mini Rowan Crossbody|Bolsa cruzada mini de lona Signature|Tabby de hombro 20/i;
  function lxRemove() {
    var to = LX_GONE[location.pathname.replace(/\/$/, '')];
    if (to) { history.replaceState(null, '', to); window.dispatchEvent(new PopStateEvent('popstate', { state: null })); return; }
    [].forEach.call(document.querySelectorAll('a[href]'), function (a) {
      if (!LX_GONE[a.getAttribute('href')]) return;
      if (!a.querySelector('img') && !/[$£€]\s?\d/.test(a.textContent)) return;
      var c = a.closest('div.group, li, .nd-card, .p-card, .p-tile') || a;
      if (c.style.display !== 'none') c.style.display = 'none';
    });
    [].forEach.call(document.querySelectorAll('aside button[aria-label]'), function (b) {
      if (!LX_GONE_NAMES.test(b.getAttribute('aria-label') || '') || !/^Add /.test(b.getAttribute('aria-label'))) return;
      var sc = document.getElementById('luxury-upsell-scroll'), c = b;
      if (sc && sc.contains(b)) { while (c.parentElement && c.parentElement !== sc) c = c.parentElement; }
      else c = b.closest('div') || b;
      if (c.style.display !== 'none') c.style.display = 'none';
    });
  }
  /* ===== sem selos de desconto em % (ex.: "-50%", "SAVE 50%", "50% OFF"); preços e textos longos ficam ===== */
  var LX_PCT = /^(?:[-\u2212\u2013]\s*\d{1,3}\s*%|save\s+\d{1,3}\s*%|\d{1,3}\s*%\s*off)$/i;
  function lxNoPct() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.nodeValue.indexOf('%') >= 0 ? 1 : 3; } }), n;
    while ((n = w.nextNode())) {
      var el = n.parentElement;
      if (!el || el.getAttribute('data-lx-pct')) continue;
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length <= 14 && LX_PCT.test(t)) { el.style.setProperty('display', 'none', 'important'); el.setAttribute('data-lx-pct', '1'); }
    }
  }
  var q = false;
  function run() { q = false; try { lxRemove(); } catch (e) {} try { lxNoPct(); } catch (e) {} }
  function sch() { if (!q) { q = true; requestAnimationFrame(run); } }
  function start() { new MutationObserver(sch).observe(document.body, { childList: true, subtree: true }); sch(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.addEventListener('popstate', sch);
  var ps = history.pushState; history.pushState = function () { var r = ps.apply(this, arguments); sch(); return r; };
})();
