/* The buttons, the link and the countdown around the fireworks. */
(function () {
  'use strict';
  var T = window.WISH, F = window.Fireworks, doc = document, root = doc.documentElement, C = F.colors;
  var $ = function (id) { return doc.getElementById(id); };
  var now = new Date(), Y = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear(), year = String(Y);
  var form = $('form'), panel = $('panel'), out = $('out'), say = $('say');
  var hello = T.hello, touch = matchMedia('(hover: none)').matches;
  var inWeChat = /MicroMessenger/i.test(navigator.userAgent);
  // 微信内置浏览器不给外链开系统分享面板（点了也到不了微信好友），这里只走页内复制 / 图片
  var canShare = !inWeChat && !!navigator.share && touch;

  function hash() {
    var r = window.WISH_RAW || {}, h = new URLSearchParams(location.hash.replace(/^#/, ''));
    return { to: F.clean(r.to || h.get('to'), 24), from: F.clean(r.from || h.get('from'), 24), m: F.clean(r.m || h.get('m'), 60) };
  }
  function values() {
    var f = form.elements;
    return { to: F.clean(f.to.value, 24), from: F.clean(f.from.value, 24), m: F.clean(f.m.value, 60) };
  }
  function show(v, end) {
    var list = [], last = function () { if (end) { var f = end; end = null; f(); } };
    if (v.to) list.push({ words: v.to, c: C.GOLD, hold: 1.8 });
    list.push({ words: v.m || hello, c: [C.WHITE, C.GOLD], hold: 2.6 });
    if (!v.m || v.m === hello) list.push({ words: year, c: C.RED, hold: 1.7 });
    list.push({ call: last });
    if (v.from) { list.push({ words: v.from, c: C.PINK, hold: 2 }); }
    list.push({ salvo: 7, wait: 2.6 });
    F.play(list.filter(function (s) { return s.words !== ''; }), last);
    say.textContent = [v.to, v.m || hello, v.from].filter(Boolean).join(', ');
  }

  // ---------- the link ----------
  // 祝福写在查询串里（?lang=&to=&by=&msg=），不放在 # 后面：微信转发 / 复制链接时会把 # 之后整段丢掉，
  // iOS 的分享扩展也解析不出带 # 的地址。参数避开 from（微信会自己追加 from=singlemessage 之类）。
  function link(v) {
    var h = new URLSearchParams();
    h.set('lang', T.lang || 'zh');
    // msg 一律写进链接（哪怕等于默认的「新年快乐」）——分享卡里的二维码要能还原这一场祝福
    if (v.to) h.set('to', v.to); if (v.from) h.set('by', v.from); if (v.m) h.set('msg', v.m);
    return location.origin + location.pathname + '?' + h.toString().replace(/\+/g, '%20');
  }
  // Puts a name in a sentence; in Japanese a name that already has an honorific does not get a second one.
  function name(line, key, n) {
    if (T.lang === 'ja' && /(さん|さま|様|ちゃん|くん|君)$/.test(n)) line = line.replace(key + 'さん', key);
    return line.replace(key, function () { return n; });
  }
  function words(v) { return (v.from ? name(T.shareFrom, '{from}', v.from) : T.shareSomeone) + ' 🎆'; }
  function chat(v) {
    var u = encodeURIComponent(link(v)), t = encodeURIComponent(words(v));
    if (T.chat === 'line') return 'https://line.me/R/share?text=' + t + '%20' + u;
    if (T.chat === 'telegram') return 'https://t.me/share/url?url=' + u + '&text=' + t;
    return 'https://wa.me/?text=' + t + '%20' + u;
  }
  function tell(t) { out.textContent = t; }
  // 微信 webview 里 navigator.clipboard 常被禁；而且它被拒后是异步回调，到那时用户手势已经过期，
  // execCommand 也会失败。所以微信里直接用同步的 execCommand 路径。
  function copyText(t, done, quiet) {
    var fallback = function () {
      var ta = doc.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      doc.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length);
      var ok = false; try { ok = doc.execCommand('copy'); } catch (e) {}
      doc.body.removeChild(ta);
      if (ok) done(); else if (!quiet) tell(t);
    };
    if (!inWeChat && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback);
    else fallback();
  }
  function copy(v) {
    var u = link(v);
    copyText(u, function () { tell(T.copied); });
  }

  // ---------- share card (poster) ----------
  // 微信里外链不能直接转成好友卡片：iOS 点「发送」没反应（系统分享面板被微信摘掉，
  // navigator.share 也到不了微信好友），安卓只能把链接拷出去。所以统一改走「存图 / 复制文案」。
  // 播放完的分享卡：只显示图片 + 一行提示词（点空白处关闭）
  var sheet = $('sheet'), sheetImg = $('sheet-img'), sheetTip = $('sheet-tip'), sheetLink = '';
  if (sheet) {
    sheetTip.textContent = T.cardhint || '';
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.hidden = true; });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') sheet.hidden = true; });
  }
  // 还没截到峰值帧时，用当前画面兜底（保证按钮任何时候都有反应）
  function liveShot() {
    var a = $('scene'), b = $('fx'), c = doc.createElement('canvas');
    c.width = b.width; c.height = b.height;
    var x = c.getContext('2d');
    x.fillStyle = '#060914'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(a, 0, 0); x.globalCompositeOperation = 'lighter'; x.drawImage(b, 0, 0);
    var d = F.dims || { w: 390, h: 844, D: 1 };
    return { canvas: c, w: d.w, h: d.h, D: d.D, focus: F.focus || 0, text: '' };
  }
  // 挑一张：优先「祝福语」那一句（m），没有就用最近的一张
  function pickShot(v) {
    var list = F.shots || [], best = null;
    for (var i = 0; i < list.length; i++) {
      if (!list[i].canvas) continue;
      if (list[i].text === (v.m || hello)) best = list[i];
      if (!best) best = list[i];
    }
    return best;
  }
  function openPoster(v) {
    if (!sheet) return;
    sheetLink = link(v);
    var card = window.WishCard && window.WishCard.make({ to: v.to, from: v.from, m: v.m, link: sheetLink }, pickShot(v) || liveShot());
    if (!card) return;
    var url = card.toDataURL('image/jpeg', 0.95);
    sheetImg.src = url;
    sheet.hidden = false;
  }
  // ---------- 微信里发送：先复制链接，再弹「点右上角 ⋯」的指路层 ----------
  // 微信内置浏览器没有可用的分享面板（navigator.share 到不了微信好友），能走的只有两条：
  // ① 右上角「⋯ → 发送给朋友」（卡片式，最佳） ② 复制链接粘给对方。
  var wxg = $('wxguide'), wxgT = $('wxguide-t'), wxgSub = $('wxguide-sub'), wxgClose = $('wxguide-close');
  function showWxGuide() {
    if (!wxg) return;
    wxgT.textContent = T.wxguide || '';
    wxgSub.textContent = T.wxguideSub || '';
    wxgClose.textContent = T.leave || 'Close';
    wxg.hidden = false;
  }
  function hideWxGuide() { if (wxg) wxg.hidden = true; }
  if (wxg) {
    wxg.addEventListener('click', function (e) { if (e.target === wxg) hideWxGuide(); });
    wxgClose.addEventListener('click', hideWxGuide);
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideWxGuide(); });
  }

  // 把地址栏换成这一场烟花的地址，但不刷新页面（烟花和声音继续放）
  function setShareUrl(v) {
    var u = link(v);
    try { history.replaceState(null, '', u); } catch (err) { return; }
    // 微信 iOS 对 history API 的 URL 变更不敏感：再写一次同样的地址，让它把分享地址刷新过来
    try { if (inWeChat) history.replaceState(history.state, '', u); } catch (err) {}
    // 标题同步成「🎆某某送你的烟花」，右上角分享的卡片标题才对
    var nm = (v.from || '').trim().slice(0, 3);
    var t = nm ? ('🎆' + nm + '送你的烟花') : document.title;
    document.title = t;
    try {
      var mt = document.querySelector('meta[property="og:title"]');
      if (mt) mt.setAttribute('content', t);
      var md = document.querySelector('meta[name="description"]');
      if (md && v.from) md.setAttribute('content', T.shareFrom.replace('{from}', nm) + '，点开看看');
    } catch (err) {}
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault(); var v = values();
    if (inWeChat) {
      // 微信里分享走「当前页面地址」：把地址换成带 to/by/msg 的祝福链接，再弹指路层。
      // 用 history.replaceState 而不是 location.replace —— 后者会整页重载，
      // 烟花要重新开始、声音还得再点一下才能响（佳瑞反馈过「语音和烟花不要停」）。
      copyText(link(v), function () {}, true);   // 静默复制，不显示「链接已复制」那行
      setShareUrl(v);
      showWxGuide();
      return;
    }
    if (canShare) navigator.share({ text: words(v), url: link(v) }).then(function () { tell(T.sent); }, function (err) { if (!err || err.name !== 'AbortError') copy(v); });
    else copy(v);
  });
  var chatBtn = $('chat');
  if (chatBtn) chatBtn.addEventListener('click', function () { chatBtn.href = chat(values()); });
  $('peek').addEventListener('click', function () { this.href = link(values()); });
  // 微信里这个按钮不再是「复制链接」，而是「发送」→ 复制 + 弹出右上角指路层
  if (canShare || inWeChat) $('send').textContent = T.send;
  var typing;
  form.addEventListener('input', function (e) {
    tell(''); clearTimeout(typing);
    typing = setTimeout(function () {
      var v = values(), name = e.target.name; F.clear();
      var order = name === 'from' ? [v.from] : name === 'm' ? [v.m || hello] : [v.to];
      if (!order[0]) return show(v);
      F.play([{ words: order[0], c: name === 'from' ? C.PINK : name === 'm' ? [C.WHITE, C.GOLD] : C.GOLD, hold: 2.6 }], function () { show(v); });
    }, 650);
  });

  // ---------- sound ----------
  // 默认就是打开的；右上角是一个会切换的喇叭图标（有声音=带波纹，静音=打叉）
  var snd = $('sound');
  function setSound(v) {
    F.sound.set(v);
    snd.setAttribute('aria-pressed', String(v));
    snd.setAttribute('aria-label', v ? T.soundOff : T.soundOn);
    snd.setAttribute('title', v ? T.soundOff : T.soundOn);
  }
  snd.addEventListener('click', function () { setSound(!F.sound.on); });
  setSound(true);
  // 浏览器只在用户点过页面后才让放声音：第一次触摸/点击时把 AudioContext 唤醒
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
    doc.addEventListener(ev, function () { if (F.sound.on) F.sound.set(true); }, { once: true, passive: true });
  });

  // ---------- countdown ----------
  var midnight = new Date(Y, 0, 1, 0, 0, 0).getTime(), clock = $('clock'), big = $('big'), lastSec = null, lock = null, done = false;
  if (Date.now() - new Date(now.getFullYear(), 0, 1).getTime() < 864e5 * 40 && now.getMonth() < 2) { midnight = 0; }
  function two(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    if (!midnight) { clock.hidden = true; return; }
    var left = Math.ceil((midnight - Date.now()) / 1000);
    if (left === lastSec) return; lastSec = left;
    if (left <= 0) { if (!done) { done = true; if (left > -20) midnightNow(); } clock.hidden = true; return; }
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60, t = two(h) + ':' + two(m) + ':' + two(s);
    clock.textContent = (d ? T.countDays.replace('{d}', d).replace('{t}', t) : T.count.replace('{t}', t));
    big.innerHTML = ''; var b = doc.createElement('b'); b.textContent = d ? d + 'd ' + t : t; var i = doc.createElement('i'); i.textContent = T.until.replace('{y}', year); big.appendChild(b); big.appendChild(i);
    if (left <= 10) {
      if (!root.classList.contains('last')) { root.classList.add('last', 'tv'); F.play([]); F.lively(0); F.clear(); }
      F.clear(); F.write(String(left), left <= 3 ? C.RED : left % 2 ? C.GOLD : C.WHITE, 0.42, 0, true);
    }
  }
  function midnightNow() {
    root.classList.remove('last'); big.innerHTML = ''; F.clear(); F.lively(3.2); F.salvo(9);
    var v = T.open ? hash() : values(), list = [{ salvo: 9, wait: 0.7 }, { words: year, c: [C.GOLD], hold: 4.2 }, { salvo: 9, wait: 1.6 }, { words: v.m || hello, c: [C.WHITE, C.GOLD], hold: 4 }, { salvo: 9, wait: 1.4 }];
    if (v.to) list.push({ words: v.to, c: C.PINK, hold: 3 }); list.push({ salvo: 9, wait: 2 }); F.play(list);
    setTimeout(function () { F.lively(1.3); }, 90000);
  }
  function tv(v) {
    root.classList.toggle('tv', v);
    if (v) {
      scrollTo(0, 0); var el = root, fs = el.requestFullscreen || el.webkitRequestFullscreen; if (fs) try { var pr = fs.call(el); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {});
      F.play([]); F.lively(0.5); setTimeout(F.resize, 300);
    } else {
      root.classList.remove('last'); if (doc.fullscreenElement) doc.exitFullscreen(); if (lock) { lock.release(); lock = null; } F.lively(1); setTimeout(function () { F.resize(); show(values()); }, 300);
    }
  }
  var tvBtn = $('tv'); if (tvBtn) tvBtn.addEventListener('click', function () { tv(true); });
  $('leave').addEventListener('click', function () { tv(false); });
  doc.addEventListener('fullscreenchange', function () { if (!doc.fullscreenElement && root.classList.contains('tv') && !root.classList.contains('last')) tv(false); });
  function rehearse() { scrollTo(0, 0); done = false; lastSec = null; midnight = Date.now() + 12000; clock.hidden = false; tv(true); setTimeout(function () { midnight = new Date(Y, 0, 1).getTime(); done = false; lastSec = null; clock.hidden = false; }, 60000); }
  doc.querySelectorAll('[data-rehearse]').forEach(function (b) { b.addEventListener('click', function () { setSound(true); rehearse(); }); });
  doc.querySelectorAll('[data-tv]').forEach(function (b) { b.addEventListener('click', function () { tv(true); }); });
  setInterval(tick, 200); tick();

  // ---------- opening a wish ----------
  function fill(to, from) { var f = form.elements; f.to.value = to; f.from.value = from; f.m.value = ''; }
  if (T.open) {
    var got = hash(), env = $('envelope'), lit = false;
    $('who').textContent = got.from ? name(T.openFrom, '{from}', got.from) : T.openSomeone;
    $('whom').textContent = got.to ? name(T.openFor, '{to}', got.to) : '';
    F.lively(0.35);
    var light = function (withSound) {
      if (lit) return; lit = true; if (withSound) setSound(true); env.classList.add('gone'); F.lively(1); F.loop(true);
      show(got, function () { root.classList.add('answer'); });
    };
    $('light').addEventListener('click', function () { light(true); });
    setTimeout(function () { light(false); }, 9000);
    var back = $('back'), other = $('other');
    if (got.from) back.textContent = name(T.back, '{from}', got.from); else back.hidden = true;
    var openForm = function (to) { fill(to, got.to); root.classList.add('answer', 'writing'); F.clear(); F.resize(); show(values()); setTimeout(function () { (to ? form.elements.m : form.elements.to).focus({ preventScroll: true }); }, 60); };
    back.addEventListener('click', function () { openForm(got.from); });
    other.addEventListener('click', function () { openForm(''); });
    // 再看一遍 = 回到最开始（信封 + 点燃引线按钮），重新点一次可以重头放
    $('again').addEventListener('click', function () {
      root.classList.remove('writing', 'answer');
      F.clear(); F.play([]); F.resize(); F.lively(0.35); F.loop(true);
      lit = false;
      env.classList.remove('gone');
    });

    // 注意：必须包一层函数传 got。直接把 openPoster 当 listener 会把 click 事件当 v 传进去，
    // link(v) 读不到 to/by/msg → 卡片二维码就成了裸地址（实测踩过）。
    $('card').addEventListener('click', function () { openPoster(got); });
  } else {
    var pre = hash(); if (pre.to || pre.from || pre.m) { form.elements.to.value = pre.to; form.elements.from.value = pre.from; form.elements.m.value = pre.m; }
    F.loop(true);
    var first = function () { show(values()); };
    if (doc.fonts && doc.fonts.load) Promise.race([doc.fonts.load('600 80px Geist', hello), new Promise(function (ok) { setTimeout(ok, 1200); })]).then(first, first); else first();
  }
  // Someone whose browser speaks another language gets a way there, next to the clock.
  if (!T.open) {
    var mine = (navigator.languages || [navigator.language || '']).map(function (l) { return l.slice(0, 2); })[0];
    var way = mine && mine !== T.lang && doc.querySelector('.langs a[hreflang="' + mine + '"]');
    if (way) { var chip = doc.createElement('a'); chip.className = 'chip lang'; chip.href = way.getAttribute('href') + location.hash; chip.lang = mine; chip.textContent = way.textContent; snd.parentNode.insertBefore(chip, snd); }
  }
  addEventListener('hashchange', function () { location.reload(); });
})();
