import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

export default defineConfig({
  build:{manifest:true},
  plugins:[{
    name:'version-credela-cache',
    async generateBundle(_,bundle) {
      const hash=createHash('sha256')
      for (const name of Object.keys(bundle).sort()) hash.update(name)
      const worker=await readFile('public/sw.js','utf8')
      hash.update(worker)
      this.emitFile({type:'asset',fileName:'sw.js',source:worker.replace('credela-v1','credela-'+hash.digest('hex').slice(0,16))})
    }
  }]
})
