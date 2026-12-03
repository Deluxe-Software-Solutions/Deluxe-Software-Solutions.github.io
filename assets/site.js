/* Small progressive enhancements. The site works fully without this file. */
(function () {
  'use strict';

  // 1. Header tightens a little once the page is scrolled.
  var header = document.querySelector('header.top');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. "Copy email" buttons.
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
    var icon = btn.innerHTML;
    var label = btn.getAttribute('aria-label') || 'Copy';
    var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var timer;
    function reset() {
      btn.innerHTML = icon;
      btn.classList.remove('ok', 'fail');
      btn.setAttribute('aria-label', label);
      btn.removeAttribute('title');
    }
    function done(ok) {
      btn.innerHTML = ok ? CHECK : icon;
      btn.classList.toggle('ok', ok);
      btn.classList.toggle('fail', !ok);
      btn.setAttribute('aria-label', ok ? 'Copied' : 'Copying was blocked: select the address and copy it');
      btn.title = ok ? 'Copied' : 'Select the address and copy it';
      if (!ok) {
        // Copying was blocked: select the visible address so Ctrl+C or the share menu works.
        var mail = btn.parentNode && btn.parentNode.querySelector('.mail');
        if (mail && window.getSelection) {
          var range = document.createRange();
          range.selectNodeContents(mail);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
      clearTimeout(timer);
      timer = setTimeout(reset, 1800);
    }
    function fallback(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    }
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(text); });
      } else {
        fallback(text);
      }
    });
  });

  // 3. Gentle tilt on game tiles (mouse users only, never with reduced motion).
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && !calm) {
    Array.prototype.forEach.call(document.querySelectorAll('.tile:not(.soon)'), function (tile) {
      tile.addEventListener('pointermove', function (e) {
        var r = tile.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        tile.style.transform = 'translateY(-6px) perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg)';
      });
      tile.addEventListener('pointerleave', function () { tile.style.transform = ''; });
    });
  }
})();
