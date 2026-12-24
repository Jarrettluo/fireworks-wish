# 烟花祝福 Fireworks Wish

[English](README.md) · 简体中文

输入一个名字，烟花就会在夜空中把它写出来。把链接发给对方：对方点燃引线，看到自己的名字在雪村上空绽放，还可以回赠一场。

**[在线体验 → yorben.me/new-year/zh](https://yorben.me/new-year/zh/)**

生日版：先收到一个蛋糕，吹灭蜡烛后名字在夜空中绽放：[yorben.me/birthday/zh](https://yorben.me/birthday/zh/)

![吹灭蛋糕上的蜡烛，然后烟花写出“小雨”和“生日快乐”](media/birthday-zh.webp)

![金色火花在雪村夜空中写出名字和“Happy New Year”，烟花倒映在冰湖上](media/fireworks.webp)

- **没有依赖，不用构建。** 纯 JavaScript + Canvas 2D，压缩后约 25 KB，双击 `index.html` 就能运行。
- **不需要服务器。** 名字和祝福都在链接 `#` 后面，不会发送到服务器，也不会被保存。
- **跨年倒计时。** 适合电视或投影，以自己设备的时间为准，最后十秒用烟花写出来。
- **15 种语言**，自动跟随浏览器语言，也可以用 `?lang=zh` 指定。
- **不只是新年。** 想写什么都行，比如“生日快乐”。

## 放到自己的网页上

1. Fork 这个仓库（或把文件复制到任意网页空间）。
2. 在你的 Fork 里：Settings → Pages → Deploy from a branch → `main`。
3. 打开 `https://<你的用户名>.github.io/fireworks-wish/`，输入名字，把链接发出去。

文字都在 [`texts.js`](texts.js) 里，可以随意修改。

## 只用烟花效果

`fireworks.js` 会在两个重叠的 canvas 上绘制：

```html
<main style="position: relative; height: 100vh">
  <canvas id="scene" style="position: absolute; inset: 0; width: 100%; height: 100%"></canvas>
  <canvas id="fx" style="position: absolute; inset: 0; width: 100%; height: 100%"></canvas>
</main>
<script src="fireworks.js"></script>
<script>
  const C = Fireworks.colors;
  Fireworks.play([
    { words: '新年快乐', c: C.GOLD, hold: 3 },   // 文字停留的秒数
    { salvo: 7, wait: 2 }
  ]);
</script>
```

点击夜空也会放出一枚烟花。

## 原理

文字先画在一个隐藏的 canvas 上，再按六边形网格取样，每个点对应一颗火花：它从爆炸中心飞到自己的位置，闪烁一会儿再落下。光晕是把画面逐级缩小五次再叠加回来的结果；湖面按条带倒映天空，每次爆炸都会把自己的颜色照在雪地、房子和烟雾上。

## 雪

这个雪村来自 [Frostline](https://github.com/Yvsleyen00941/Frostline)：一款免费的开源应用，让 Windows 和 Mac 的真实桌面下起雪来。

## 许可证

[MIT](LICENSE)，作者 [Yorben Vander Sleyen](https://yorben.me)。
