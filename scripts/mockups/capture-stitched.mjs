import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const width = 1440
const viewportHeight = 900
const scale = 1.5
const stripHeight = 450
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Some sites lose content in Chrome's fullPage screenshot: MPG's in-view reveals disappear and
 * the portfolio's work carousel collapses when the viewport is stretched to the page height.
 * Capture each part while it's on screen at a normal viewport and stitch the page together.
 * Sites opt in with `stitch` in shots.mjs  (`stitch.css` adds styles for the still, `stitch.settle` waits after the first scroll, on top
 * of the site's `hide` and `prepare`).
 */
export async function captureStitched(browser, outputDir, project, site) {
  const page = await browser.newPage()
  const compositor = await browser.newPage()

  try {
    await page.setViewport({ width, height: viewportHeight, deviceScaleFactor: scale })
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
    await page.goto(site.url + '/', { waitUntil: 'networkidle2', timeout: 60000 })
    const css = [site.hide && `${site.hide} { display: none !important; }`, site.stitch?.css]
    if (css.some(Boolean)) await page.addStyleTag({ content: css.filter(Boolean).join(' ') })
    if (site.prepare) await page.evaluate(site.prepare)
    await page.evaluate(() => document.fonts.ready)

    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y)
      await wait(200)
    }
    // Time for anything that loads once seen (a map, say) before the strips are taken.
    if (site.stitch?.settle) await wait(site.stitch.settle)

    await compositor.evaluate(
      ({ w, h }) => {
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        document.body.append(canvas)
      },
      { w: Math.round(width * scale), h: Math.round(height * scale) },
    )

    for (let targetY = 0; targetY < height; targetY += stripHeight) {
      const desiredScroll = Math.min(Math.max(targetY - 150, 0), height - viewportHeight)
      const actualScroll = await page.evaluate((top) => {
        scrollTo({ top, behavior: 'instant' })
        return scrollY
      }, desiredScroll)
      const finalStrip = viewportHeight - (targetY - actualScroll) >= height - targetY
      await wait(500)
      // Frames only render in the front tab (the compositor opened after it).
      await page.bringToFront()
      const shot = await page.screenshot({ type: 'png' })
      await compositor.evaluate(
        async ({ data, sourceY, destinationY, cropHeight, w }) => {
          const image = new Image()
          image.src = `data:image/png;base64,${data}`
          await image.decode()
          document
            .querySelector('canvas')
            .getContext('2d')
            .drawImage(image, 0, sourceY, w, cropHeight, 0, destinationY, w, cropHeight)
        },
        {
          data: Buffer.from(shot).toString('base64'),
          sourceY: Math.round((targetY - actualScroll) * scale),
          destinationY: Math.round(targetY * scale),
          cropHeight: Math.round((finalStrip ? height - targetY : stripHeight) * scale),
          w: Math.round(width * scale),
        },
      )
      if (finalStrip) break
    }

    for (const [outputWidth, suffix] of [
      [2160, ''],
      [1440, '-1440'],
      [1080, '-small'],
      [720, '-720'],
    ]) {
      const dataUrl = await compositor.evaluate((w) => {
        const master = document.querySelector('canvas')
        if (w === master.width) return master.toDataURL('image/webp', 0.9)
        const variant = document.createElement('canvas')
        variant.width = w
        variant.height = Math.round((master.height * w) / master.width)
        variant.getContext('2d').drawImage(master, 0, 0, variant.width, variant.height)
        return variant.toDataURL('image/webp', 0.9)
      }, outputWidth)
      const file = join(outputDir, `${project}-screen${suffix}.webp`)
      writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'))
      console.log('captured', file)
    }
    console.log(
      `  ${project}: ${height} CSS px tall → siteCapture height ${Math.round(height * scale)}`,
    )
  } finally {
    await page.close()
    await compositor.close()
  }
}
