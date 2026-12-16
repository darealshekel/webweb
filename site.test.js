import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

test('MineWave site in English and Spanish', async (t) => {
  const server = await preview({configFile: false, preview: {host: '127.0.0.1', port: 0}})
  t.after(() => server.close())
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'msedge'})
  t.after(() => browser.close())
  const page = await browser.newPage({locale:'en-US', reducedMotion:'reduce'})
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  const visit = async route => {
    await page.goto(new URL(route,server.resolvedUrls.local[0]).href)
    await page.waitForSelector('h1')
  }
  const slideshow = await browser.newPage({locale:'en-US', reducedMotion:'no-preference'})
  await slideshow.addInitScript(() => {
    window.navAnimations = []
    document.addEventListener('animationstart', e => {
      if (e.target.closest('header')) window.navAnimations.push(e.animationName)
    })
  })
  await slideshow.clock.install()
  await slideshow.goto(server.resolvedUrls.local[0])
  const caption = slideshow.locator('.caption')
  await caption.waitFor()
  const navbarLogo = page => page.locator('header .brand img').evaluate(img => new URL(img.currentSrc).pathname)
  assert.equal(await navbarLogo(slideshow), '/mw-nav.gif')
  const title = slideshow.getByRole('heading', {name:'MineWave', exact:true})
  const shapes = await title.evaluate(el => {
    const tracks = el.getAnimations({subtree:true})
    tracks.forEach(a => a.pause())
    const sample = ms => {
      tracks.forEach(a => { a.currentTime = ms })
      return ['.letter-m','.letter-w'].map(selector => getComputedStyle(el.querySelector(selector)).d)
    }
    const frames = [0, 960, 1350].map(sample)
    tracks.forEach(a => a.finish())
    return frames
  })
  for (const i of [0,1]) {
    assert.equal(new Set(shapes.map(frame => frame[i])).size, 3, 'Each stroke passes through an intermediate shape')
  }
  assert.equal(await title.innerText(), 'MineWave')
  await slideshow.clock.fastForward(4500)
  assert.equal(await caption.innerText(), 'XP Farm')
  await slideshow.clock.fastForward(500)
  assert.equal(await caption.innerText(), 'Sunset Cathedral')
  await slideshow.clock.fastForward(5000)
  assert.equal(await caption.innerText(), 'XP Farm')
  await slideshow.locator('[aria-label="Pause slideshow"]').click()
  await slideshow.clock.fastForward(5000)
  assert.equal(await caption.innerText(), 'XP Farm')
  const cards = slideshow.locator('.highlights li')
  assert.equal(await cards.evaluateAll(items => items.every(el => getComputedStyle(el).opacity === '0')), true)
  await slideshow.locator('#overview').evaluate(el => el.scrollIntoView({behavior:'instant'}))
  await slideshow.waitForSelector('.highlights li:last-child.revealed', {state:'attached', timeout:3000})
  const delays = await cards.evaluateAll(items => items.map(el => parseFloat(getComputedStyle(el).animationDelay)))
  assert.ok(delays.every((delay, i) => i === 0 || delay > delays[i - 1]))
  assert.ok(await slideshow.evaluate(() => window.navAnimations.includes('nav-enter')))
  await slideshow.locator('nav a[href="/projects"]').click()
  await slideshow.waitForSelector('.project-strip')
  await slideshow.waitForFunction(() => window.navAnimations.filter(name => name === 'nav-loading').length === 2)
  const photo = slideshow.locator('.project img').first()
  await photo.hover()
  assert.ok(await photo.evaluate(el => el.getAnimations().some(a => a.transitionProperty === 'filter')))
  await slideshow.close()

  const mobile = await browser.newPage({viewport:{width:390,height:850}, reducedMotion:'no-preference'})
  await mobile.goto(server.resolvedUrls.local[0], {waitUntil:'networkidle'})
  assert.equal(await mobile.locator('.highlights .waiting').count(), 4)
  await mobile.evaluate(() => window.scrollBy({top:100, behavior:'instant'}))
  await mobile.waitForSelector('.highlights li:first-child.revealed', {state:'attached', timeout:3000})
  assert.equal(await mobile.locator('.highlights .waiting').count(), 3)
  await mobile.close()

  await visit('/')
  assert.equal(await navbarLogo(page), '/mw.png')
  assert.equal(await page.locator('header').evaluate(el => el.getAnimations({subtree:true}).length), 0)
  const timeOrigin = await page.evaluate(() => performance.timeOrigin)
  const checkNavbar = async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForSelector('header[data-scrolled]')
    assert.ok(await page.locator('header').evaluate(el =>
      el.getBoundingClientRect().top === 0 && getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)'
    ))
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForSelector('header:not([data-scrolled])')
  }
  await checkNavbar()
  assert.equal(await page.locator('.hero + .overview + .community').count(), 1)
  assert.equal(await page.locator('.highlights li').count(), 4)
  assert.equal(await page.locator('.highlights p[lang="la"]').count(), 4)
  assert.ok(await page.locator('.highlights li').evaluateAll(items =>
    items.every(el => getComputedStyle(el).opacity === '1' && el.getAnimations().length === 0)
  ))
  for (const [selector, property] of [['nav a[href="/projects"]','color'], ['.hero .primary','backgroundColor'], ['.hero .secondary','borderColor']]) {
    const link = page.locator(selector)
    const original = await link.evaluate((el, key) => getComputedStyle(el)[key], property)
    await link.hover()
    assert.equal(await link.evaluate((el, key) => getComputedStyle(el)[key], property), 'rgb(131, 190, 255)')
    await page.mouse.move(1, 1)
    assert.equal(await link.evaluate((el, key) => getComputedStyle(el)[key], property), original)
  }
  const staticTitle = page.getByRole('heading', {name:'MineWave', exact:true})
  assert.equal(await staticTitle.evaluate(el => el.getAnimations({subtree:true}).length), 0)
  assert.equal(await staticTitle.innerText(), 'MineWave')
  assert.ok(await page.locator('[aria-label="Play slideshow"]').isVisible())
  await page.locator('[aria-label="Next scene"]').click()
  assert.equal(await page.locator('.caption').innerText(), 'Sunset Cathedral')
  await page.locator('.caption').click()
  await page.waitForSelector('dialog[open]')
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog', {state:'detached'})
  await page.locator('.overview a').click()
  await page.waitForSelector('.server-info')
  await page.goBack()
  await page.waitForSelector('.overview')
  await page.goForward()
  await page.waitForSelector('.server-info')
  await page.locator('.language').click()
  await page.getByText('Español').click()
  await page.waitForSelector('html[lang="es"]')
  await page.setViewportSize({width:390,height:844})
  await page.locator('.mobile').click()
  await page.locator('nav a[href="/members"]').click()
  await page.waitForSelector('.members a')
  assert.equal(await page.locator('.members a').count(),56)
  await checkNavbar()
  assert.equal(await page.locator('nav.open').count(), 0)
  assert.equal(await page.evaluate(() => performance.timeOrigin), timeOrigin)
  await page.locator('input').fill('amisalt')
  assert.equal(await page.locator('.members a').getAttribute('href'), 'https://mine.w4ve.xyz/wrapped/?p=amisalt')
  await page.locator('input').fill('zzzzzzzzzz')
  assert.equal(await page.locator('.members a').count(),0)
  await page.locator('.servers a').last().click()
  await page.waitForSelector('.mining tbody')
  assert.equal(await page.evaluate(() => performance.timeOrigin), timeOrigin)
  assert.equal(await page.locator('.servers [aria-current]').innerText(), 'Amigos SMP')
  assert.equal(await page.locator('.mining tfoot td').innerText(), '1.385.321')
  assert.equal(await page.locator('.mining tbody tr').count(), 12)
  await page.locator('input').fill('daniela')
  assert.equal(await page.locator('.mining tbody th').innerText(), 'Daniela___')
  assert.equal(await page.locator('.mining tbody td').first().innerText(), '11')
  await page.goBack()
  await page.waitForSelector('.members a')
  assert.equal(await page.locator('.members a').count(), 56)
  await visit('/projects')
  assert.equal(await page.locator('.project').count(),2)
  assert.deepEqual(await page.locator('.project img').evaluateAll(images => images.map(i => i.getAttribute('src'))), ['/garden.png','/cathedral.png'])
  assert.equal(await page.locator('.project-title').first().innerText(), 'Granja de XP')
  assert.equal(await page.locator('.project .credit').innerText(), 'Decoración de yuno y darck')
  const filters = () => page.locator('.project img').evaluateAll(images => images.map(img => getComputedStyle(img).filter))
  await page.mouse.move(1, 1)
  assert.deepEqual(await filters(), ['grayscale(1)', 'grayscale(1)'])
  await page.locator('.project img').first().hover()
  assert.deepEqual(await filters(), ['none', 'grayscale(1)'])
  await page.mouse.move(1, 1)
  assert.deepEqual(await filters(), ['grayscale(1)', 'grayscale(1)'])
  assert.ok(await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement)
    const gallery = getComputedStyle(document.querySelector('.gallery'))
    return root.colorScheme === gallery.colorScheme && gallery.color === root.color
  }))
  await page.locator('.project').first().focus()
  await page.keyboard.press('Tab')
  assert.deepEqual(await filters(), ['grayscale(1)', 'none'])
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('dialog .credit').innerText(), 'Decoración de yuno y darck')
  assert.equal(await page.locator('dialog img').getAttribute('src'), '/garden.png')
  assert.equal(await page.locator('dialog img').evaluate(el => getComputedStyle(el).filter), 'none')
  await page.locator('dialog button').click()
  await page.getByRole('button', {name:'Proyecto siguiente'}).click()
  await page.waitForSelector('.gallery-controls button:last-child:disabled')
  await page.locator('.project').last().click()
  assert.equal(await page.locator('dialog img').getAttribute('src'), '/cathedral.png')
  await page.keyboard.press('Escape')
  await page.getByRole('button', {name:'Proyecto anterior'}).click()
  await page.waitForSelector('.gallery-controls button:first-child:disabled')
  for(const locale of ['es','en']) {
    if (locale === 'en') {
      await page.locator('.language').click()
      await page.getByText('English').click()
      await page.waitForSelector('html[lang="en"]')
    }
    await visit('/members/amigos-smp')
    await page.waitForSelector('.mining tbody')
    const scores = await page.locator('.mining tbody tr').evaluateAll(rows => rows.map(row =>
      [row.cells[1].textContent, Number(row.cells[2].textContent.replace(/[^0-9]/g,''))]))
    assert.deepEqual(scores, [
      ['F0SK1',333333], ['RealFr4n',315775], ['IlloVihtoo',314633], ['ElRatitaMC',305824],
      ['Ratonv123',80715], ['pwilzi',15245], ['Cirdan04',7691], ['KiwiNotZespr',6673],
      ['SrGamba_',2065], ['rabandola',1959], ['Daniela___',1312], ['Kisde',96]
    ])
    assert.equal(await page.locator('.mining tfoot td').innerText(), locale === 'en' ? '1,385,321' : '1.385.321')
    for (const width of [320,390,960,1024,1440]) {
      await page.setViewportSize({width,height:860})
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    for(const route of ['/','/projects','/members','/about','/wave-map']) {
      await visit(route)
      assert.equal(await page.locator('html').getAttribute('lang'),locale)
      assert.equal(await page.locator('header .primary').getAttribute('href'),'https://apply.mine.w4ve.xyz/')
      assert.ok(await page.locator('button, .btn, input').evaluateAll(controls =>
        controls.every(control => getComputedStyle(control).borderRadius === '0px')
      ), 'Square controls on ' + route)
      assert.ok(await page.locator('h1').first().evaluate(async element => {
        const style = getComputedStyle(element)
        const faces = await document.fonts.load('700 32px "Outfit Variable"')
        return faces.length > 0 && style.fontFamily === getComputedStyle(document.body).fontFamily && style.fontFamily.includes('Outfit Variable') && style.fontWeight === '700'
      }))
      if (route === '/about') {
        assert.equal(await page.locator('.server-facts code').innerText(), '200047')
        assert.equal(await page.locator('.server-details a').getAttribute('href'), 'https://apply.mine.w4ve.xyz/')
        assert.equal(await page.locator('.rule-list dt').count(), 19)
        await page.evaluate(() => {
          Object.defineProperty(navigator, 'clipboard', {value: {writeText: text => { window.copiedRules = text }}})
        })
        await page.getByRole('button', {name: locale === 'en' ? 'Copy rules' : 'Copiar reglas'}).click()
        const rules = await page.evaluate(() => window.copiedRules.split('\n'))
        assert.equal(rules.length, 19)
        assert.ok(rules.includes('fakePlayerNamePrefix = bot_'))
        assert.ok(rules.includes('maxEntityCollisions = 0'))
        assert.ok(rules.includes('simulationDistance = 17'))
        assert.ok(rules.includes('viewDistance = 17'))
        assert.equal(rules.filter(rule => rule.endsWith(' = true')).length, 15)
      }
      if (route === '/about' && locale === 'en') {
        assert.equal(await page.locator('.about p').innerText(), 'MineWave is both a technical and aesthetic server where we primarily focus on learning, making progress, and having a good time with friends.')
      }
      for (const width of [320,390,768,960,1440]) {
        await page.setViewportSize({width,height:860})
        if (route === '/projects') {
          assert.ok(await page.evaluate(async () => {
            await document.fonts.ready
            const rect = selector => document.querySelector(selector).getBoundingClientRect()
            const heading = rect('h1')
            const photo = rect('.project img')
            const strip = document.querySelector('.project-strip')
            return heading.top >= rect('header').bottom && rect('.project-title').top >= photo.bottom &&
              (innerWidth > 960 ? heading.right < photo.left && Math.abs(heading.bottom - photo.bottom) < 2
                : heading.bottom < photo.top) &&
              (innerWidth <= 640 ? strip.scrollWidth > strip.clientWidth : strip.scrollWidth === strip.clientWidth)
          }), 'Gallery layout at ' + width + ' in ' + locale)
        } else if (route === '/') {
          assert.ok(await page.evaluate(async () => {
            await document.fonts.ready
            const header = document.querySelector('header')
            const hero = document.querySelector('.hero').getBoundingClientRect()
            const photo = document.querySelector('.scenery[aria-hidden="false"]')
            const bounds = photo.getBoundingClientRect()
            const intro = document.querySelector('.hero .intro').getBoundingClientRect()
            return getComputedStyle(header).backgroundColor === 'rgba(0, 0, 0, 0)' &&
              bounds.top === 0 && bounds.width === innerWidth && bounds.bottom >= header.getBoundingClientRect().bottom &&
              getComputedStyle(photo).filter === 'none' && getComputedStyle(photo).opacity === '1' &&
              Math.abs(intro.top + intro.height / 2 - hero.height / 2) < 1 &&
              ['h1','p','.hero-links'].every(selector => {
                const el = document.querySelector('.hero ' + selector)
                const box = el.getBoundingClientRect()
                return getComputedStyle(el).textAlign === 'center' && Math.abs(box.x + box.width / 2 - innerWidth / 2) < 1
              })
          }), 'Full-color homepage with centered content at ' + width + ' in ' + locale)
        } else {
          assert.ok(await page.evaluate(async () => {
            await document.fonts.ready
            const header = document.querySelector('header')
            const heading = document.querySelector('h1').getBoundingClientRect()
            const content = document.querySelector('.directory .members, .spread .project').getBoundingClientRect()
            return getComputedStyle(header).backgroundColor === 'rgba(0, 0, 0, 0)' &&
              Math.min(heading.top, content.top) >= header.getBoundingClientRect().bottom &&
              (innerWidth > 960 ? heading.right < content.left : heading.bottom < content.top)
          }), 'Shared layout on ' + route + ' at ' + width + ' in ' + locale)
        }
        if (route === '/members') {
          assert.ok(await page.locator('.members span').evaluateAll(async labels => {
            await document.fonts.ready
            return labels.every(label => label.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(label).lineHeight)))
          }), 'Player names fit at ' + width)
        }
        assert.ok(await page.evaluate(async () => {
          await document.fonts.ready
          return document.documentElement.scrollWidth <= innerWidth
        }), route+' '+locale+' '+width)
      }
    }
  }
  assert.deepEqual(errors,[])
})
