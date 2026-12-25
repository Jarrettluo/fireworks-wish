/* 小红书 9:16 素材流水线：页面内逐帧步进烟花动画 → canvas.toDataURL 取帧 → ffmpeg 合成 mp4。
 * 用法: node make-reel.cjs [名字] [祝福语] [输出目录] [秒数]
 * 依赖: 本地 http.server 跑在 4199（仓库根目录）
 * 说明: 用页面内 toDataURL 而不是 page.screenshot —— headless SwiftShader 下截图一帧要 1.5s，toDataURL 只要几十毫秒。
 */
const puppeteer = require('/root/.openclaw/workspace/trainning-dev-verify/node_modules/puppeteer-core')
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const name = process.argv[2] || '王小明'
const msg = process.argv[3] || '新年快乐'
const outDir = process.argv[4] || '/tmp/fw-reel'
const seconds = Number(process.argv[5] || 15)
const FPS = 30
const W = 720, H = 1280       // 9:16，小红书安全分辨率
const BATCH = 20

;(async () => {
  fs.rmSync(outDir, { recursive: true, force: true })
  fs.mkdirSync(path.join(outDir, 'frames'), { recursive: true })
  const browser = await puppeteer.launch({
    executablePath: '/opt/chrome-full/chrome-linux64/chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  })
  const page = await browser.newPage()
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.log('ERR', e.message))
  await page.goto('http://127.0.0.1:4199/index.html?manual=1', { waitUntil: 'domcontentloaded', timeout: 30000 })
  await new Promise((r) => setTimeout(r, 1500))

  await page.evaluate((name, msg) => {
    const st = document.createElement('style')
    st.textContent = '.panel,.top,.answers,.envelope,.share-img{display:none!important}'
    document.head.appendChild(st)
    const F = window.Fireworks, C = F.colors
    F.clear(); F.loop(false); F.lively(0.8)
    for (let i = 0; i < 45; i++) F.step(0.033)
    F.play([
      { words: name, c: C.PINK, hold: 2.3 },
      { salvo: 7, wait: 1.1 },
      { words: msg, c: [C.GOLD, C.WHITE], hold: 2.5 },
      { salvo: 9, wait: 2.4 }
    ])
    // 合成画布：场景（底） + 烟花（叠加）
    const a = document.getElementById('scene'), b = document.getElementById('fx')
    const c = document.createElement('canvas')
    c.width = a.width; c.height = a.height
    window.__frame = function (dt) {
      F.step(dt)
      const x = c.getContext('2d')
      x.globalCompositeOperation = 'source-over'
      x.fillStyle = '#060914'; x.fillRect(0, 0, c.width, c.height)
      x.drawImage(a, 0, 0)
      x.globalCompositeOperation = 'lighter'
      x.drawImage(b, 0, 0)
      return c.toDataURL('image/jpeg', 0.9)
    }
  }, name, msg)

  const frames = Math.round(seconds * FPS)
  const t0 = Date.now()
  for (let start = 0; start < frames; start += BATCH) {
    const n = Math.min(BATCH, frames - start)
    const urls = await page.evaluate((n, dt) => {
      const out = []
      for (let i = 0; i < n; i++) out.push(window.__frame(dt))
      return out
    }, n, 1 / FPS)
    for (let i = 0; i < urls.length; i++) {
      fs.writeFileSync(path.join(outDir, 'frames', String(start + i).padStart(5, '0') + '.jpg'), Buffer.from(urls[i].split(',')[1], 'base64'))
    }
    if (start % (BATCH * 5) === 0) console.log('frames', start + n, '/', frames, 'elapsed', ((Date.now() - t0) / 1000).toFixed(0) + 's')
  }
  await browser.close()

  // 封面：两个时刻各留一张 —— 5s 是名字（粉色），8s 是祝福语（金色，最饱满）
  const picks = [['cover-name.jpg', 5], ['cover-msg.jpg', 8]]
  for (const [file, sec] of picks) {
    const f = path.join(outDir, 'frames', String(sec * FPS).padStart(5, '0') + '.jpg')
    if (fs.existsSync(f)) fs.copyFileSync(f, path.join(outDir, file))
  }

  const mp4 = path.join(outDir, 'reel-9x16.mp4')
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error',
    '-framerate', String(FPS), '-i', path.join(outDir, 'frames', '%05d.jpg'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', mp4])
  console.log('done', mp4, (fs.statSync(mp4).size / 1048576).toFixed(1) + 'MB', 'total', ((Date.now() - t0) / 1000).toFixed(0) + 's')
})()
