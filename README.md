# Fireworks Wish

English · [简体中文](README.zh-CN.md)

Type a name, and fireworks write it in the sky. Then send the link: the other person lights the fuse, sees their name go off above a snowy village, and can send one back.

**[Try it → yorben.me/new-year](https://yorben.me/new-year/)**

For a birthday they get a cake first, with candles to blow out: [yorben.me/birthday](https://yorben.me/birthday/)

![A name and "Happy New Year" written in golden sparks above a snowy village at night, with fireworks and their reflection in a frozen lake](media/fireworks.webp)

- **No dependencies, no build step.** Plain JavaScript and Canvas 2D, about 25 KB compressed. Open `index.html` and it works.
- **No server.** The names and the message live in the link, after the `#`, so they are never sent to or stored on a server.
- **A countdown to midnight** for a TV or projector, on your own clock. The last ten seconds are written in fireworks.
- **15 languages.** The page follows the language of the browser. `?lang=ja` forces one.
- **Not only for New Year.** Write anything, like `Happy birthday`.

## Put it on your own page

1. Fork this repository (or copy the files to any web host).
2. In your fork: Settings → Pages → Deploy from a branch → `main`.
3. Open `https://<your name>.github.io/fireworks-wish/`, type a name and send the link.

Change the words in [`texts.js`](texts.js). For a picture in chat previews, fill in the `og:image` address in [`index.html`](index.html).

## Use only the fireworks

`fireworks.js` draws on two canvases that lie on top of each other and fill their parent.

```html
<main style="position: relative; height: 100vh">
  <canvas id="scene" style="position: absolute; inset: 0; width: 100%; height: 100%"></canvas>
  <canvas id="fx" style="position: absolute; inset: 0; width: 100%; height: 100%"></canvas>
</main>
<script src="fireworks.js"></script>
<script>
  const C = Fireworks.colors;
  Fireworks.play([
    { words: 'Hello', c: C.GOLD, hold: 3 },             // seconds that the words stay in the sky
    { words: 'Two lines', c: [C.WHITE, C.RED], hold: 3 },
    { salvo: 7, wait: 2 }
  ]);
</script>
```

| Call | What it does |
|---|---|
| `Fireworks.play(list, whenDone)` | Plays a show and repeats it. `Fireworks.loop(false)` plays it once. |
| `Fireworks.write(text, colour, hold)` | Writes one text right now. |
| `Fireworks.launch(x, y, kind, colour)` | One shell. Kinds: `peony`, `twin`, `willow`, `crackle`, `ring`, `snowflake`, `heart`. |
| `Fireworks.salvo(n)` | A row of shells. |
| `Fireworks.lively(v)` | How many loose shells go up in between. `0` is none, `1` is normal. |
| `Fireworks.sound.set(true)` | Sound, made in the browser. Call it from a click. |

A click in the sky launches one too.

## How it works

The text is drawn on a hidden canvas and sampled on a hexagonal grid. Each point becomes the target of one spark, which flies there from the burst, glitters for a while and falls. The glow is the sky scaled down five times and added up again. The lake mirrors the sky in strips, and every burst throws its own colour on the snow, the houses and the smoke. A device that cannot keep up gets a coarser picture instead of a slower show. With "reduce motion" switched on, the show is calmer.

## The snow

The village comes from [Frostline](https://github.com/Yvsleyen00941/Frostline), a free app that lets it snow on your real Windows or Mac desktop. There is also [snow for websites](https://github.com/Yvsleyen00941/frostline-snow) and [one snowfield for the whole world](https://yorben.me/snowfield/).

## License

[MIT](LICENSE). Made by [Yorben Vander Sleyen](https://yorben.me).
