import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { createHash } from 'node:crypto'
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** Il catalogo offline nasce dall'output effettivo, incluse le immagini caricate solo più avanti. */
function timbraServiceWorker(): Plugin {
  return {
    name: 'timbra-service-worker',
    apply: 'build',
    writeBundle({ dir }) {
      if (!dir) return
      // Anche l'APK usa questa stessa selezione. Mappe di studio, vecchia
      // copertina e atlanti non più usati rimangono nel repository.
      const pubblico = fileURLToPath(new URL('./public', import.meta.url))
      const ritirati = /^(?:intro|giochi|personaggi|icona-|apple-touch-icon|favicon|paese|isole\/nuvola|citta\/marca)/
      cpSync(pubblico, dir, {
        recursive: true,
        filter: nome => !ritirati.test(nome.slice(pubblico.length + 1).replaceAll('\\', '/')),
      })
      const file = join(dir, 'sw.js')
      const worker = readFileSync(file, 'utf8')
      const firme: Record<string, string> = {}
      for (const nome of readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort()) {
        const percorso = nome.replaceAll('\\', '/')
        // Fuori la prova delle animazioni, le mappe di debug e i caratteri non latini.
        if (percorso === 'sw.js' || /^assets\/prova-.*\.js$/.test(percorso)) continue
        if (percorso !== 'index.html' && !/\.(?:webmanifest|js|css|woff2?|png|webp|svg|jpe?g|avif|ico|json|mp3|wav|ogg)$/.test(percorso)) continue
        if (/-(?:cyrillic|vietnamese)-.*\.woff2?$/.test(percorso)) continue
        const url = percorso === 'index.html' ? '/' : '/' + percorso.split('/').map(encodeURIComponent).join('/')
        firme[url] = 'sha256-' + createHash('sha256').update(readFileSync(join(dir, nome))).digest('base64')
      }
      if (!firme['/'] || !worker.includes('/* catalogo */ {}')) throw new Error('Catalogo offline incompleto')
      const catalogo = JSON.stringify(firme)
      const versione = createHash('sha256').update(worker).update(catalogo).digest('hex').slice(0, 24)
      writeFileSync(file, worker
        .replace('matemagica-sviluppo', 'matemagica-offline-' + versione)
        .replace('/* catalogo */ {}', () => catalogo))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), timbraServiceWorker()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // /prova.html è disponibile con npm run dev.
    copyPublicDir: false,
  },
})
