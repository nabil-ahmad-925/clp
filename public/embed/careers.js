/*
 * CLP careers embed: <script src="https://competelikepros.com/embed/careers.js" data-partner="your-slug" [data-lang="es"] async></script>
 * Puts the partner's careers page (/careers/?p=<slug>&embed=1) where the script tag is, in an iframe that grows to its
 * height. Template and colors come from the partner's saved settings. No cookies, nothing else on the host page.
 */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var slug = script.getAttribute('data-partner') || '';
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return;
  var origin = new URL(script.src).origin;
  var lang = script.getAttribute('data-lang') === 'es' ? '&lang=es' : '';
  var frame = document.createElement('iframe');
  frame.src = origin + '/careers/?p=' + encodeURIComponent(slug) + '&embed=1' + lang;
  frame.title = 'Careers';
  frame.loading = 'lazy';
  frame.style.cssText = 'display:block;width:100%;min-height:420px;border:0;overflow:hidden';
  frame.setAttribute('scrolling', 'no');
  script.parentNode.insertBefore(frame, script.nextSibling);
  window.addEventListener('message', function (e) {
    if (e.origin !== origin || e.source !== frame.contentWindow || !e.data || e.data.type !== 'clp-careers-height') return;
    var h = Number(e.data.height);
    if (h > 0 && h < 20000) frame.style.height = Math.ceil(h) + 'px';
  });
})();
