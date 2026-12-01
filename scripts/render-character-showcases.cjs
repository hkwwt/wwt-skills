const base = `
  *{box-sizing:border-box}
  body{margin:0;overflow:hidden;font-family:"Avenir Next",system-ui,sans-serif;color:#20293a}
  h1,h2,h3,p{margin:0}
  img{display:block;object-fit:contain}
  .scene{width:1280px;height:720px;position:relative;display:grid;place-items:center;overflow:hidden}
  .browser{width:1104px;background:#fff;border-radius:23px;overflow:hidden;box-shadow:0 24px 64px #1d273c42}
  .navigation{height:70px;padding:0 34px;display:flex;align-items:center;justify-content:space-between;font-weight:700}
  .navigation strong{font-size:26px;letter-spacing:-.075em}
  .navigation div{display:flex;gap:35px;font-size:17px}
  .action{display:inline-block;border-radius:99px;padding:14px 23px;font-weight:750;font-size:17px}
  .toy{position:absolute;filter:drop-shadow(0 16px 11px #2c1e252c)}
  .portrait{border-radius:50%;object-fit:cover}

  .shop-scene{background:radial-gradient(ellipse at 27% 23%,#eee8d3,#aebda4)}
  .shop{background:#fffcf2;color:#263929}
  .shop .navigation{border-bottom:1px solid #2639291c}
  .shop-hero{height:365px;position:relative;overflow:hidden;padding:35px 46px;background:radial-gradient(ellipse at 81% 23%,#ffedb9,#f5d66c)}
  .shop-hero h1{font-family:Georgia,serif;font-weight:400;font-size:77px;line-height:.91;letter-spacing:-.08em}
  .shop-hero p{font-size:18px;font-weight:600;margin:19px 0}
  .shop-hero .action{background:#263929;color:#fffcf2}
  .shop-hero .cloud{width:345px;right:15px;top:8px}
  .shop-hero .rabbit{width:285px;right:268px;top:53px}
  .shop-row{height:138px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:14px 27px}
  .shop-item{display:flex;align-items:center;min-height:0;gap:8px;padding:9px 12px;border-radius:11px;font-size:18px;font-weight:700}
  .shop-item img{width:110px;height:96px;flex:none}

  .wonder-scene{background:radial-gradient(ellipse at 20% 22%,#d6e1ff,#a0b5e5)}
  .wonder .navigation{color:#192348;background:#fff8e7}
  .wonder-hero{height:365px;position:relative;overflow:hidden;padding:34px 46px;color:#fff4d5;background:#222762}
  .wonder-hero h1{font-size:75px;line-height:.9;letter-spacing:-.077em}
  .wonder-hero p{font-size:18px;margin:15px 0 17px;max-width:360px}
  .wonder-hero .action{background:#ffda70;color:#26284d}
  .orbit{position:absolute;width:400px;height:400px;right:77px;top:-22px;border:1px dashed #e1a86c;border-radius:50%;transform:rotate(-18deg)}
  .orbit::before,.orbit::after{content:"";position:absolute;border-radius:50%;background:#ffda70}
  .orbit::before{width:23px;height:23px;left:16px;top:81px}
  .orbit::after{width:13px;height:13px;right:4px;bottom:95px}
  .wonder-hero img{position:absolute;right:121px;top:28px;width:310px;border:6px solid #ffebad}
  .wonder-row{height:140px;display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:13px;background:#fff8e7}
  .wonder-row article{border-radius:13px;padding:20px 23px;display:flex;gap:22px;align-items:center}
  .wonder-row h2{font-size:26px;letter-spacing:-.06em;line-height:1}
  .wonder-row p{margin-top:7px;font-size:16px;font-weight:500}
  .wonder-row img{width:79px}

  .print-scene{background:radial-gradient(ellipse at 15% 3%,#d2a98c,#775047);perspective:1500px}
  .print-scene.night{background:radial-gradient(ellipse at 79% 15%,#728ba9,#222847)}
  .paper{position:relative;width:542px;height:624px;padding:37px;overflow:hidden;transform:rotate(-6deg);box-shadow:17px 29px 15px #1a122950,4px 8px 4px #27203860}
  .toy-poster{background:linear-gradient(145deg,#fee9dc,#e3c5ee);color:#412040}
  .toy-poster h1{position:relative;z-index:1;font-family:Georgia,serif;font-weight:400;font-size:111px;line-height:.79;letter-spacing:-.094em;margin:22px 0}
  .poster-label{font-size:19px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
  .toy-poster .twinkle{width:324px;right:6px;bottom:77px}
  .toy-poster .fox{width:225px;left:6px;bottom:101px}
  .toy-poster .leaf{width:173px;left:134px;bottom:77px}
  .toy-poster footer,.night-poster footer{position:absolute;left:37px;right:37px;bottom:31px;padding-top:12px;border-top:1px solid currentColor;display:flex;justify-content:space-between;font-size:16px;font-weight:700}
  .night-poster{background:radial-gradient(circle at 76% 31%,#3f4b91,#181b3f 68%);color:#ffe9a9;text-align:center;transform:rotate(6deg)}
  .night-poster h1{font-family:Georgia,serif;font-weight:400;font-size:106px;line-height:.78;letter-spacing:-.085em;margin:27px 0 20px}
  .night-poster > p{font-size:19px;font-weight:600}
  .planet{position:absolute;width:205px;border:5px solid #ffdda0;box-shadow:0 12px 25px #181b3f66}
  .diver{left:47px;bottom:91px}
  .luna{right:53px;bottom:125px;width:190px;border-color:#d1c4ff}

  .box-scene{background:radial-gradient(ellipse at 69% 19%,#e8f4ff,#8eb2c8)}
  .box-scene::before,.box-scene::after{content:"";position:absolute;border-radius:50%;background:#213d56;filter:blur(20px);opacity:.24;height:55px}
  .box-scene::before{width:556px;left:154px;top:616px}
  .box-scene::after{width:343px;left:738px;top:605px}
  .box-front,.box-side,.box-top{position:absolute}
  .box-front{left:305px;top:172px;width:382px;height:449px;transform:skewY(-8deg);transform-origin:left top;background:#f7e7bf;overflow:hidden;color:#173c52;padding:25px 26px;box-shadow:inset -7px 0 18px #735b2324}
  .box-front strong,.box-side strong{font-size:18px;font-weight:800}
  .box-front h1{position:relative;z-index:1;font-size:77px;line-height:1;letter-spacing:-.09em}
  .box-front p{font-size:19px;font-weight:700}
  .box-front img{position:absolute;width:380px;left:4px;bottom:-17px}
  .box-side{left:188px;top:172px;width:117px;height:449px;transform:skewY(15deg);transform-origin:right top;background:#306887;color:white;text-align:center;padding:19px 4px;overflow:hidden}
  .box-side strong{writing-mode:vertical-rl;letter-spacing:.12em;margin-top:17px}
  .box-side img{width:130px;position:absolute;left:-7px;bottom:23px}
  .box-top{left:188px;top:86px;width:499px;height:87px;clip-path:polygon(0 55px,382px 0,100% 32px,117px 87px);background:#ffefca}
  .box-scene .bear{width:485px;left:662px;top:165px}

  .mobile-scene{background:radial-gradient(ellipse at 26% 22%,#d5baf1,#6f67a2)}
  .phone{position:absolute;top:52px;width:278px;height:609px;padding:12px;border-radius:38px;background:#222345;box-shadow:0 24px 34px #2a234d77}
  .phone:first-child{left:296px;transform:rotate(-8deg)}
  .phone:last-child{left:690px;top:61px;transform:rotate(7deg)}
  .screen{position:relative;border-radius:26px;overflow:hidden;height:100%;padding:22px 17px;background:#fff8e7;color:#252650}
  .screen-logo{font-size:15px;font-weight:850;margin-bottom:19px}
  .screen h1{font-size:38px;letter-spacing:-.078em;line-height:.96}
  .screen p{font-size:14px;font-weight:600;margin-top:9px}
  .guide-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:15px}
  .guide{height:98px;border-radius:13px;background:#f0e8e7;display:grid;place-content:center;justify-items:center;gap:3px;font-size:12px;font-weight:750;border:2px solid transparent}
  .guide img{width:61px}
  .guide.chosen{border-color:#4d54a4;background:#e6e8ff}
  .screen .action{background:#282c6c;color:white;font-size:15px;text-align:center;position:absolute;bottom:17px;left:17px;right:17px}
  .welcome{background:linear-gradient(#e3e5ff,#c4c7f7);text-align:center;padding-top:24px}
  .welcome .portrait{width:194px;margin:39px auto 23px;border:4px solid #fff}
  .welcome h1{font-size:33px}
  .welcome p{margin-top:13px}
`

const image = (source, attrs = '') => `<img src="${source}" ${attrs}>`
const portrait = (source, style = '') => image(source, `class="portrait ${style}"`)

function toyScenes({ fronts: [cloud, rabbit, fox, leaf, bear, twinkle], bearProfile, bearTurn }) {
  const products = [
    [fox, 'Clementine', '#fae1d2'],
    [leaf, 'Clover', '#e2eccd'],
    [bear, 'Tempo', '#dfeaf3'],
    [twinkle, 'Twinkle', '#f5e0e8'],
  ]
  return {
    'shop-website': `<main class="scene shop-scene"><section class="browser shop">
      <header class="navigation"><strong>Pocket Pals</strong><div>Collection <span>About</span></div><span>Bag (0)</span></header>
      <section class="shop-hero">
        <h1>Find your<br>little pal.</h1><p>Meet six soft toys with big personalities.</p>
        <span class="action">Meet the collection</span>
        ${image(rabbit, 'class="toy rabbit"')}${image(cloud, 'class="toy cloud"')}
      </section>
      <div class="shop-row">${products.map(([source, name, tint]) => `
        <article class="shop-item" style="background:${tint}">${image(source)}${name}</article>`).join('')}</div>
    </section></main>`,
    'popup-poster': `<main class="scene print-scene"><article class="paper toy-poster">
      <p class="poster-label">Pocket Pals · Collector pop-up</p><h1>Small<br>Wonders</h1>
      ${image(twinkle, 'class="toy twinkle"')}${image(fox, 'class="toy fox"')}${image(leaf, 'class="toy leaf"')}
      <footer><span>Meet the plush collection</span><span>Sat–Sun · 11–6</span></footer>
    </article></main>`,
    'toy-packaging': `<main class="scene box-scene">
      <article class="box-side"><strong>POCKET PALS</strong>${image(bearProfile)}</article>
      <div class="box-top"></div>
      <article class="box-front"><strong>POCKET PALS</strong><h1>Tempo</h1><p>Headphone bear</p>${image(bear)}</article>
      ${image(bearTurn, 'class="toy bear"')}
    </main>`,
  }
}

function mascotScenes({ fronts: [sun, spark, flutter, cap, diver, luna] }) {
  const guides = [
    [sun, 'Sunburst'],
    [spark, 'Spark'],
    [flutter, 'Flutter'],
    [cap, 'Cap'],
    [diver, 'Diver'],
    [luna, 'Luna'],
  ]
  return {
    'club-website': `<main class="scene wonder-scene"><section class="browser wonder">
      <header class="navigation"><strong>Wonder Club</strong><div><span>Explore</span><span>Listen</span><span>Make</span></div><span>Meet the guides</span></header>
      <section class="wonder-hero">
        <h1>Big ideas.<br>Small guides.</h1><p>Follow a character into your next science adventure.</p>
        <span class="action">Start exploring</span>
        <div class="orbit"></div>${portrait(sun)}
      </section>
      <div class="wonder-row">
        <article style="background:#e4e9fa">${portrait(spark)}<div><h2>Listen with Spark</h2><p>Find out how sound travels.</p></div></article>
        <article style="background:#fbddd1">${portrait(flutter)}<div><h2>Make with Flutter</h2><p>Build a paper glider.</p></div></article>
      </div>
    </section></main>`,
    'event-poster': `<main class="scene print-scene night"><article class="paper night-poster">
      <p class="poster-label">Wonder Club Open House</p><h1>Night at<br>the Lab</h1><p>Oceans below. Stars above.</p>
      ${portrait(diver, 'planet diver')}${portrait(luna, 'planet luna')}
      <footer><span>Two hands-on workshops</span><span>Saturday · 5–8 pm</span></footer>
    </article></main>`,
    'guide-onboarding': `<main class="scene mobile-scene">
      <section class="phone"><div class="screen"><div class="screen-logo">Wonder Club</div><h1>Pick your<br>guide.</h1><p>Who are you exploring with?</p>
        <div class="guide-grid">${guides.map(([source, name]) => `
          <div class="guide${name === 'Spark' ? ' chosen' : ''}">${portrait(source)}${name}</div>`).join('')}</div>
        <span class="action">Continue</span></div></section>
      <section class="phone"><div class="screen welcome"><div class="screen-logo">Wonder Club</div>
        ${portrait(spark)}<h1>You’re with<br>Spark!</h1><p>First up: follow a sound wave.</p>
        <span class="action">Start the activity</span></div></section>
    </main>`,
  }
}

async function renderCharacterShowcases(studio, kind, artwork) {
  const page = await studio.context().newPage()
  try {
    const scenes = kind === 'plush' ? toyScenes(artwork) : mascotScenes(artwork)
    const frames = new Map()
    for (const [name, html] of Object.entries(scenes)) {
      await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>${base}</style>${html}</html>`)
      await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
      const png = (await page.screenshot()).toString('base64')
      const webp = await page.evaluate(async (source) => {
        const image = new Image()
        image.src = `data:image/png;base64,${source}`
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        canvas.getContext('2d').drawImage(image, 0, 0)
        return canvas.toDataURL('image/webp', 0.94)
      }, png)
      frames.set(name, Buffer.from(webp.split(',')[1], 'base64'))
    }
    return frames
  } finally {
    await page.close()
  }
}

module.exports = { renderCharacterShowcases }
