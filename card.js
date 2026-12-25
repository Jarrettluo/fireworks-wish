/* 分享卡片：直接把「烟花写出祝福」的那一帧做成图，底部加一行小字和二维码，方便发朋友圈。 */
(function () {
  'use strict';
  var CW = 1080;
  function tx() { return window.WISH || {}; }
  function sans(px, w) { return (w || 600) + ' ' + px + 'px -apple-system,"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei",sans-serif'; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function qrTo(c, text, px, py, size) {
    if (!window.qrcode || !text) return;
    var q = window.qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), cell = size / n;
    c.fillStyle = '#fff'; roundRect(c, px - 20, py - 20, size + 40, size + 40, 26); c.fill();
    c.fillStyle = '#0a1020';
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(px + k * cell, py + r * cell, Math.ceil(cell), Math.ceil(cell));
  }
  // 兜底：没有截到帧时，画一层夜色（正常流程不会走到）
  function night(c, w, h) {
    var g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#070b18'); g.addColorStop(.55, '#0a1024'); g.addColorStop(1, '#04060e');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }

  // shot: 烟花写字峰值那一帧（场景 + 烟花，已经合成好的 canvas）
  // 输出固定 1080×1920（9:16）：按字的中心高度裁一刀，再补底部信息条
  function make(v, shot) {
    var T = tx();
    var CH = 1920;
    var c = document.createElement('canvas'); c.width = CW; c.height = CH;
    var x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';

    var cv = shot && shot.canvas ? shot.canvas : (shot && shot.width ? shot : null);
    if (cv) {
      var D = shot.D || 1;
      var sw = shot.w || Math.round(cv.width / D), sh = shot.h || Math.round(cv.height / D);   // 页面坐标
      var sc = CW / sw, cropH = CH / sc;
      var focusCss = (shot.focus || sw * 0.62) / D;             // 字在页面坐标里的 y
      var srcY = clamp(focusCss - (CH * 0.40) / sc, 0, Math.max(0, sh - cropH));
      var k = cv.width / sw;
      x.drawImage(cv, 0, srcY * k, cv.width, cropH * k, 0, 0, CW, CH);
    } else night(x, CW, CH);

    // 底部压暗，让文字和二维码浮上来
    var sc = x.createLinearGradient(0, CH * 0.58, 0, CH);
    sc.addColorStop(0, 'rgba(3,5,12,0)');
    sc.addColorStop(.55, 'rgba(3,5,12,.66)');
    sc.addColorStop(1, 'rgba(3,5,12,.95)');
    x.fillStyle = sc; x.fillRect(0, CH * 0.58, CW, CH * 0.42);
    // 顶部也轻轻压一点，防止截图里的杂边
    var tp = x.createLinearGradient(0, 0, 0, CH * 0.16);
    tp.addColorStop(0, 'rgba(3,5,12,.35)'); tp.addColorStop(1, 'rgba(3,5,12,0)');
    x.fillStyle = tp; x.fillRect(0, 0, CW, CH * 0.16);

    var PAD = 70, qs = 196, qx = CW - PAD - qs, qy = CH - PAD - qs;
    var d = new Date(), date = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());

    // 左下：署名 + 日期
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    var from = v.from ? (T.cardfrom || '').replace('{from}', v.from) : (T.cardfromSomeone || '');
    var maxW = qx - PAD - 46;
    var fs = 46;
    while (fs > 30 && x.measureText ? (x.font = sans(fs, 650), x.measureText(from).width > maxW) : false) fs -= 2;
    if ('letterSpacing' in x) x.letterSpacing = '1px';
    x.fillStyle = 'rgba(255,255,255,.94)'; x.font = sans(fs, 650);
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 18;
    x.fillText(from, PAD, CH - PAD - 74);
    x.shadowBlur = 0;
    if ('letterSpacing' in x) x.letterSpacing = '3px';
    x.fillStyle = 'rgba(233,238,247,.52)'; x.font = sans(28, 500);
    x.fillText(date, PAD, CH - PAD - 16);

    // 二维码 + 上面那行说明（避免和码框叠在一起）
    // 二维码指向这一场烟花的链接（带 to/by/msg）；没传就用当前页地址
    qrTo(x, (v.link || T.base || location.href.split(/[?#]/)[0]), qx, qy, qs);
    if ('letterSpacing' in x) x.letterSpacing = '1px';
    x.textAlign = 'right'; x.fillStyle = 'rgba(233,238,247,.58)'; x.font = sans(25, 500);
    x.fillText(T.cardq || '', qx + qs, qy - 34);
    // 右上角小标
    if ('letterSpacing' in x) x.letterSpacing = '6px';
    x.textAlign = 'right'; x.fillStyle = 'rgba(255,205,120,.55)'; x.font = sans(26, 600);
    x.fillText(T.brand || '', CW - PAD, PAD + 12);
    return c;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  window.WishCard = { make: make };
})();
