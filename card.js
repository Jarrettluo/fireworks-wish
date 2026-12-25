/* 分享卡片：把这一场烟花做成一张 9:16 的图（含二维码），长按即可保存。 */
(function () {
  'use strict';
  var CW = 1080, CH = 1920;
  function tx() { return window.WISH || {}; }

  function sans(px, w) { return (w || 600) + ' ' + px + 'px -apple-system,"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei",sans-serif'; }
  function serif(px, w) { return (w || 700) + ' ' + px + 'px "Songti SC","Noto Serif CJK SC","Source Han Serif SC","STSong",serif'; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function tokens(text) {
    var out = [], re = /[A-Za-z0-9\u00c0-\u024f][A-Za-z0-9\u00c0-\u024f'’.,!?:\-]*|\s+|[^\s]/g, m;
    while ((m = re.exec(text))) out.push(m[0]);
    return out;
  }
  function wrap(c, text, maxW) {
    var lines = [], cur = '', tk = tokens(text || '');
    for (var i = 0; i < tk.length; i++) {
      var t = tk[i], next = cur + t;
      if (cur && c.measureText(next.replace(/\s+$/, '')).width > maxW) { lines.push(cur.replace(/\s+$/, '')); cur = /^\s+$/.test(t) ? '' : t; }
      else cur = next;
    }
    if (cur.replace(/\s+$/, '')) lines.push(cur.replace(/\s+$/, ''));
    return lines.length ? lines : [''];
  }
  // 没有现场画面时，自己画几朵烟花（放射状细线 + 亮点）
  function fallbackArt(c) {
    var cols = [[255, 205, 120], [255, 255, 255], [255, 150, 170], [150, 195, 255], [160, 255, 215]];
    var spots = [[300, 380, 250, 0], [790, 300, 300, 3], [560, 700, 200, 1], [930, 760, 180, 2], [190, 800, 190, 4], [700, 1180, 150, 0], [420, 1240, 130, 3]];
    for (var k = 0; k < spots.length; k++) {
      var cx = spots[k][0], cy = spots[k][1], R = spots[k][2], col = cols[spots[k][3]];
      var core = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.05);
      core.addColorStop(0, 'rgba(' + col.join(',') + ',.30)');
      core.addColorStop(.35, 'rgba(' + col.join(',') + ',.07)');
      core.addColorStop(1, 'rgba(' + col.join(',') + ',0)');
      c.fillStyle = core; c.beginPath(); c.arc(cx, cy, R * 1.05, 0, 6.2832); c.fill();
      var n = 96, spin = k * 0.7;
      c.globalCompositeOperation = 'lighter';
      for (var i = 0; i < n; i++) {
        var a = spin + i / n * 6.2832 + Math.sin(i * 7.3) * .012;
        var r0 = R * (0.18 + 0.1 * ((i * 37) % 11) / 11), len = R * (0.62 + 0.38 * ((i * 53) % 17) / 17);
        var x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0 * .96;
        var x1 = cx + Math.cos(a) * len, y1 = cy + Math.sin(a) * len * .96;
        var lg = c.createLinearGradient(x0, y0, x1, y1);
        lg.addColorStop(0, 'rgba(255,255,255,.0)');
        lg.addColorStop(.25, 'rgba(255,255,255,.55)');
        lg.addColorStop(.7, 'rgba(' + col.join(',') + ',.55)');
        lg.addColorStop(1, 'rgba(' + col.join(',') + ',0)');
        c.strokeStyle = lg; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        // 末端亮点
        var px = cx + Math.cos(a) * len, py = cy + Math.sin(a) * len * .96, s = 2.6;
        c.fillStyle = 'rgba(' + col.join(',') + ',.85)'; c.beginPath(); c.arc(px, py, s, 0, 6.2832); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
    }
  }
  function qrTo(c, text, px, py, size) {
    if (!window.qrcode || !text) return;
    var q = window.qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), cell = size / n;
    c.fillStyle = '#fff'; roundRect(c, px - 18, py - 18, size + 36, size + 36, 24); c.fill();
    c.fillStyle = '#0a1020';
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(px + k * cell, py + r * cell, Math.ceil(cell), Math.ceil(cell));
  }

  function make(v, scene) {
    var T = tx();
    var c = document.createElement('canvas'); c.width = CW; c.height = CH;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, '#070b18'); g.addColorStop(.5, '#0a1024'); g.addColorStop(1, '#04060e');
    x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    // 统一用干净的线稿烟花做底（现场截图里的字会和卡片上的字叠在一起）
    fallbackArt(x);

    // 上下压暗，保证字能看清
    var top = x.createLinearGradient(0, 0, 0, 700);
    top.addColorStop(0, 'rgba(4,6,14,.9)'); top.addColorStop(1, 'rgba(4,6,14,0)');
    x.fillStyle = top; x.fillRect(0, 0, CW, 700);
    var bot = x.createLinearGradient(0, 780, 0, CH);
    bot.addColorStop(0, 'rgba(4,6,14,0)'); bot.addColorStop(.45, 'rgba(4,6,14,.86)'); bot.addColorStop(1, 'rgba(4,6,14,.96)');
    x.fillStyle = bot; x.fillRect(0, 780, CW, CH - 780);

    var d = new Date(), date = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
    if ('letterSpacing' in x) x.letterSpacing = '10px';
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#ffcd78'; x.font = sans(32, 700);
    x.fillText(T.brand || '烟花祝福', CW / 2, 168);
    if ('letterSpacing' in x) x.letterSpacing = '4px';
    x.fillStyle = 'rgba(233,238,247,.46)'; x.font = sans(27, 500);
    x.fillText(date, CW / 2, 222);

    // 祝福语
    var msg = v.m || T.hello || '', size = 104, lines, lh, i;
    for (; size >= 56; size -= 8) {
      x.font = serif(size, 700);
      lines = wrap(x, msg, 860); lh = Math.round(size * 1.22);
      if (lines.length * lh <= 4.4 * 104) break;
    }
    if ('letterSpacing' in x) x.letterSpacing = '2px';
    x.fillStyle = '#fff';
    x.shadowColor = 'rgba(255,205,120,.35)'; x.shadowBlur = 34;
    var y0 = 880 - (lines.length - 1) * lh / 2;
    for (i = 0; i < lines.length; i++) x.fillText(lines[i], CW / 2, y0 + i * lh);
    x.shadowBlur = 0;

    // 署名
    if ('letterSpacing' in x) x.letterSpacing = '1px';
    x.fillStyle = 'rgba(233,238,247,.82)'; x.font = sans(40, 500);
    x.fillText((v.from ? (T.shareFrom || '').replace('{from}', v.from) : (T.shareSomeone || '')), CW / 2, y0 + (lines.length - 1) * lh + 92);
    if (v.to) {
      x.fillStyle = 'rgba(233,238,247,.45)'; x.font = sans(32, 500);
      x.fillText((T.openFor || '').replace('{to}', v.to), CW / 2, y0 + (lines.length - 1) * lh + 150);
    }

    // 二维码
    var qs = 272, qx = 90, qy = 1480;
    qrTo(x, (T.base || location.href.split(/[?#]/)[0]), qx, qy, qs);
    x.textAlign = 'left';
    if ('letterSpacing' in x) x.letterSpacing = '1px';
    x.fillStyle = '#fff'; x.font = sans(38, 600);
    var cap = wrap(x, T.cardq || '', 480);
    for (i = 0; i < Math.min(cap.length, 2); i++) x.fillText(cap[i], qx + qs + 62, qy + 62 + i * 52);
    if ('letterSpacing' in x) x.letterSpacing = '2px';
    x.fillStyle = 'rgba(233,238,247,.42)'; x.font = sans(24, 500);
    var host = (T.base || '').replace(/^https?:\/\//, '').replace(/\?.*$/, '').replace(/\/$/, '');
    var hl = wrap(x, host, 470);
    for (i = 0; i < Math.min(hl.length, 3); i++) x.fillText(hl[i], qx + qs + 62, qy + 152 + i * 36);
    return c;
  }

  window.WishCard = { make: make };
})();
