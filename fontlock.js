/* 字号锁定 —— 防止微信 / 系统「字体大小」把页面撑破。
 *
 * 三层防护：
 *   1. style.css 里 html 写 text-size-adjust + font-size: 16px 的 !important
 *   2. 这里用行内 !important 再压一次，并用 MutationObserver 守住 html/body
 *   3. index.html 里调 WeixinJSBridge setFontSizeCallback(fontSize:0) 把微信档位重置为默认
 */
(function () {
  'use strict';
  var H = document.documentElement;
  var PROPS = ['-webkit-text-size-adjust', '-moz-text-size-adjust', '-ms-text-size-adjust', 'text-size-adjust'];
  var applying = false;

  function apply() {
    if (applying) return;
    applying = true;
    try {
      // body 可能在脚本执行时还没解析出来，所以每次现取
      var B = document.body;
      for (var i = 0; i < PROPS.length; i++) {
        if (H.style.getPropertyValue(PROPS[i]) !== '100%') H.style.setProperty(PROPS[i], '100%', 'important');
      }
      if (H.style.getPropertyValue('font-size') !== '16px') H.style.setProperty('font-size', '16px', 'important');
      if (B && B.style.getPropertyValue('font-size') !== '16px') B.style.setProperty('font-size', '16px', 'important');
    } finally {
      setTimeout(function () { applying = false; }, 0);
    }
  }

  apply();
  var mo = new MutationObserver(function () { if (!applying) apply(); });
  mo.observe(H, { attributes: true, attributeFilter: ['style', 'class'] });
  function watchBody() {
    var B = document.body;
    if (B) mo.observe(B, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchBody, false); else watchBody();
  setInterval(apply, 800);
})();
