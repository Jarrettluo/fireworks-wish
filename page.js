// Puts the page together in the right language. With a name after the # it is a wish that somebody opens.
(function () {
  var all = window.WISHES, asked = new URLSearchParams(location.search).get('lang'), root = document.documentElement;
  // Fork 定制：不带 ?lang 时默认中文（原版按浏览器语言、兜底 en）；?lang=en 等仍可切换。
  var lang = asked && all[asked] ? asked : 'zh';
  // 祝福内容优先从 ?to=&by=&msg= 读：微信转发 / 复制链接时会把 # 之后整段丢掉，
  // iOS 的分享扩展也解不出带 # 的地址。参数名避开微信自己会追加的 from / isappinstalled。
  // 旧的 #to=...&from=...&m=... 链接继续兼容，老链接不会失效。
  var sp = new URLSearchParams(location.search), hp = new URLSearchParams(location.hash.slice(1));
  function param(k, k2) { var v = sp.get(k); return v === null || v === '' ? hp.get(k2 || k) : v; }
  var raw = { to: param('to') || '', from: param('by', 'from') || '', m: param('msg', 'm') || '' };
  window.WISH_RAW = raw;
  var T = all[lang];
  T.lang = lang; T.open = !!(raw.to || raw.from || raw.m);
  // 语言也进查询串：本站默认中文，en 不带参数会被当成 zh。
  T.base = location.origin + location.pathname + '?lang=' + lang;
  root.lang = lang; if (T.open) root.classList.add('is-open');
  // 分享卡片标题：🎆某某某送你的烟花（名字至多 3 个字）
  var fromName = raw.from.trim().slice(0, 3);
  document.title = T.open ? '🎆' + (fromName ? fromName + '送你的烟花' : '送你的烟花') : T.og;
  // 页面里能改的 meta 一并同步（部分环境按 document.title / description 取分享信息）
  if (T.open) {
    var mt = document.querySelector('meta[property="og:title"]');
    if (mt) mt.setAttribute('content', document.title);
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', (fromName ? T.shareFrom.replace('{from}', fromName) : T.shareSomeone) + '，点开看看');
  }
  function e(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  document.getElementById('stage').innerHTML =
    '<canvas id="scene" aria-hidden="true"></canvas><canvas id="fx" aria-hidden="true"></canvas>' +
    '<div class="big" id="big" aria-hidden="true"></div><p class="sr" id="say" aria-live="polite"></p>' +
    '<div class="top"><span class="gap"></span><span id="clock"></span>' +
      '<button class="chip icon" id="sound" type="button" aria-pressed="true" aria-label="' + e(T.soundOff) + '" title="' + e(T.soundOff) + '">' +
        '<svg class="i-mute" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.4h3l4.2-3.3v11.8L7 14.6H4z"/><path d="m15.6 9.3 4.9 5.4M20.5 9.3l-4.9 5.4"/></svg>' +
        '<svg class="i-wave" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.4h3l4.2-3.3v11.8L7 14.6H4z"/><path d="M15.4 9.1a4.2 4.2 0 0 1 0 5.8"/><path d="M18.1 6.4a7.9 7.9 0 0 1 0 11.2"/></svg>' +
      '</button>' +
      (T.open ? '' : '<button class="chip" id="tv" type="button">' + e(T.tv) + '</button>') +
      '<button class="chip" id="leave" type="button">' + e(T.leave) + '</button></div>' +
    (T.open ? '<div class="envelope" id="envelope"><p id="who">' + e(T.openSomeone) + '</p><p class="whom" id="whom"></p><button class="btnx" id="light" type="button">' + e(T.light) + '</button></div>' +
      '<div class="answers"><div class="answ-main"><button class="btnx" id="card" type="button">' + e(T.card) + '</button><button class="btnx soft" id="back" type="button"></button></div>' +
      '<div class="answ-links"><button class="lnk" id="other" type="button">' + e(T.other) + '</button><button class="lnk" id="again" type="button">' + e(T.again) + '</button><a class="lnk" id="author" href="' + '/about/?from=fireworks-wish' + '">' + e(T.author) + '</a></div></div>' : '') +
    '<div class="panel" id="panel"><h1 class="ttl">' + e(T.h1) + '</h1><p class="lead">' + e(T.lead) + '</p><form id="form" autocomplete="off"><div class="row">' +
      '<label>' + e(T.l_to) + '<input name="to" maxlength="24" placeholder="' + e(T.ph_to) + '"></label>' +
      '<label class="wide">' + e(T.l_m) + '<input name="m" maxlength="60" placeholder="' + e(T.hello) + '"></label>' +
      '<label>' + e(T.l_from) + '<input name="from" maxlength="24" placeholder="' + e(T.ph_from) + '"></label>' +
      '<div class="go"><button class="btnx" type="submit" id="send">' + e(T.copy) + '</button><button class="btnx soft" id="poster" type="button">' + e(T.poster || T.card) + '</button>' + (T.chat ? '<a class="btnx soft" id="chat" href="#" target="_blank" rel="noopener">' + e(T.chatname) + '</a>' : '') + '</div></div>' +
      '<p class="under"><span id="out" aria-live="polite"></span><span class="under-r"><a id="peek" href="#" target="_blank" rel="noopener">' + e(T.peek) + '</a><a class="about" href="' + '/about/?from=fireworks-wish' + '">' + e(T.author) + '</a></span></p></form></div>';
  window.WISH = T;
})();
