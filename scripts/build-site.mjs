import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist/assets',{recursive:true});await copyFile('index.html','dist/index.html');
await build({entryPoints:{browser:'web/browser.mjs',llama:'web/llama.mjs'},outdir:'dist/assets',bundle:true,minify:true,format:'esm',external:['/assets/*']});
for(const f of ['pdf.min.mjs','pdf.worker.min.mjs'])await copyFile('node_modules/pdfjs-dist/build/'+f,'dist/assets/'+f);
await copyFile('node_modules/@wllama/wllama/esm/single-thread/wllama.wasm','dist/assets/wllama.wasm');
