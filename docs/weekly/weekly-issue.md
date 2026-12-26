### 项目名称

烟花祝福（Fireworks Wish 中文 / 微信改版）

### 项目地址

- 在线体验：https://vibecoding.nav4agents.com/fireworks-wish/
- 源码（MIT）：https://github.com/Jarrettluo/fireworks-wish
- 原版（作者 Yorben Vander Sleyen，15 种语言）：https://github.com/Yvsleyen00941/fireworks-wish · https://yorben.me/new-year/

### 一句话介绍

输入一个名字和一句祝福，烟花会在雪村的夜空里把字一个一个写出来；把链接发给对方，对方点开，看到自己的名字在头顶炸开，还能回赠一场。

### 为什么做这个

跨年想发点不一样的。「新年快乐」四个字发出去太没劲了。

这个页面就干一件事：填「送给 / 来自 / 祝福」三栏 → 复制链接 → 发给对方。对方打开的是一屏黑，中间一个按钮「点燃引线」。按下去，烟花飞上去，火花在夜空里一笔一笔拼出他的名字，后面是雪村、小木屋、结冰的湖面，烟花倒映在水里。

给自己定了三条：不要登录、不要注册、不要服务器。名字和祝福全塞在链接里，谁写给谁的，服务器不知道 —— 因为根本没有服务器。

<img src="https://cdn.jsdelivr.net/gh/Jarrettluo/fireworks-wish@main/docs/weekly/01-form.jpg" width="260" alt="填名字和祝福">
<img src="https://cdn.jsdelivr.net/gh/Jarrettluo/fireworks-wish@main/docs/weekly/02-name.jpg" width="260" alt="烟花在夜空中写字">
<img src="https://cdn.jsdelivr.net/gh/Jarrettluo/fireworks-wish@main/docs/weekly/03-card.jpg" width="200" alt="分享卡片">

### 几个值得说的点

- **真的不用服务器**。祝福参数全在 URL 里（`?to=…&by=…&msg=…`），打开页面本地解码。断网都能放（页面本身除外）。
- **没有依赖、没有构建**，纯 JS + Canvas 2D。原版约 25 KB（gzip），这个 fork 多带了二维码生成和分享卡，约 50 KB。双击 `index.html` 就能跑。
- **15 种语言**，跟随浏览器，`?lang=zh` / `?lang=ja` 强制指定。
- **跨年倒计时**：右上角点「电视倒计时」，适合投到电视或投影上，以你设备的时钟为准，最后 10 秒是用烟花把数字写出来。
- **分享卡**：把烟花写字那一帧截成 9:16 的长图，带二维码（扫码能看祝福），长按保存发朋友圈。
- **微信里也能用**：点「发送」会先把链接复制到剪贴板，再弹一个箭头层指到右上角的 ⋯（微信内置浏览器给不了分享面板，只能这样引一下）。另外，微信转发链接会丢掉 `#` 后面的参数，所以祝福参数挪到了查询串；还单独放了一张 500×500 的方图当聊天卡片缩略图（微信只认页面里第一张 ≥300px 的图）。

### 初始来源 —— 先说清楚

这不是我从零写的。**原版是 Yorben Vander Sleyen 的 [Fireworks Wish](https://github.com/Yvsleyen00941/fireworks-wish)（MIT 协议）**，英文 README 里写得很清楚：纯 JS、无依赖、无服务器、15 种语言。

原版代码不长（`fireworks.js` 不到 500 行），但写得很漂亮：文字先画在隐藏 canvas 上，按六边形网格取样，每个点对应一颗火花 —— 从爆炸中心飞到自己该在的位置，闪一会儿，再落下。光晕是把画面逐级缩小五次再叠加回来的；湖面按条带倒映天空，每次爆炸还会把自己的颜色打在雪地、房顶和烟雾上。推荐读一读。

我在这个 fork 上做的主要是「中文 + 微信」这一层：

- 默认中文（原版按浏览器语言回退英文），页面 title / 描述也一并改成中文；
- 把祝福参数从 `#` 后搬到查询串 —— 微信转发/复制链接会把 `#` 之后整段丢掉，这是原版链接在微信里「只剩一个光秃秃网址」的原因；旧链接仍然兼容；
- 加了微信转发用的方图 `wx-pic.jpg` 和分享卡片（烟花写字那一帧 + 二维码）；
- 微信内置浏览器会按用户设置放大网页字体，加了一层字号锁定（`fontlock.js`）；
- 声音默认打开 + 右上角声音开关；点「发送」的指路浮层。

### 自己部署一个

1. Fork 这个仓库（或把文件复制到任何静态空间）；
2. Settings → Pages → Deploy from a branch → `main`；
3. 打开 `https://<你的用户名>.github.io/fireworks-wish/`，填个名字，把链接发出去。

文字都在 `texts.js` 里，可以随便改；想换聊天预览图就改 `index.html` 里的 `og:image`。

### 许可与致谢

MIT。原版作者 [Yorben Vander Sleyen](https://yorben.me)，雪村场景来自他写的 [Frostline](https://github.com/Yvsleyen00941/Frostline)。字体、图标都自托管，无外部请求。

我是作者，欢迎试一下、提意见。也欢迎给它点个 Star ⭐
