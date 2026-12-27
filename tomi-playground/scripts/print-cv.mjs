// Prints cv/cv.html to public/tomi-babjak-cv.pdf with headless Chrome.
// Set CHROME_PATH if Chrome is not in one of the usual places.
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const output = path.join(root, 'public/tomi-babjak-cv.pdf')

const browsers = process.env.CHROME_PATH
  ? [process.env.CHROME_PATH]
  : [
      'google-chrome',
      'chromium',
      'chromium-browser',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ]

const args = [
  '--headless=new',
  '--no-pdf-header-footer',
  `--print-to-pdf=${output}`,
  pathToFileURL(path.join(root, 'cv/cv.html')).href,
]

for (const browser of browsers) {
  const result = spawnSync(browser, args, { stdio: 'inherit' })
  if (result.error?.code === 'ENOENT') continue
  if (result.error) throw result.error
  process.exit(result.status ?? 1)
}

console.error('Chrome not found. Install it or set CHROME_PATH.')
process.exit(1)
