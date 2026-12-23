import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import fs from 'node:fs'

function bacaProps(kunci) {
  try {
    const t = fs.readFileSync('android/version.properties', 'utf8')
    const m = t.match(new RegExp('^' + kunci + '=(.+)$', 'm'))
    return m ? m[1].trim() : null
  } catch {
    return null
  }
}

const versi =
  process.env.VITE_APP_VERSION ||
  bacaProps('VERSION_NAME') ||
  JSON.parse(fs.readFileSync('package.json', 'utf8')).version

const build = process.env.VITE_APP_BUILD || bacaProps('VERSION_CODE') || '1'

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(versi),
    __APP_BUILD__: JSON.stringify(build),
  },
})
