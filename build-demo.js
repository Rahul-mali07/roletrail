import {build} from 'esbuild'
import {mkdir,copyFile} from 'node:fs/promises'
await mkdir('vercel-demo',{recursive:true})
for(const file of ['index.html','style.css'])
  await copyFile('public/'+file,'vercel-demo/'+file)
await build({entryPoints:['client.jsx'],bundle:true,minify:true,
  define:{BROWSER_DEMO:'true'},outfile:'vercel-demo/app.js'})
