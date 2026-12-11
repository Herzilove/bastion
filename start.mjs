import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const cwd=path.dirname(fileURLToPath(import.meta.url));
const port=process.env.PORT||'8787', modelPort=process.env.LLAMA_PORT||'8788', children=[];
function launch(bin,args){const child=spawn(bin,args,{cwd,stdio:'inherit',windowsHide:true});children.push(child);child.on('error',e=>{console.error(e.message);stop(1)});child.on('exit',code=>stop(code||0));return child}
let stopping=false;function stop(code=0){if(stopping)return;stopping=true;for(const c of children)c.kill();process.exit(code)}
process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop());
if(!process.env.LLM_URL){
 const model=process.env.MODEL_PATH||path.join(cwd,'.runtime','Llama-3.2-1B-Instruct-Q4_K_M.gguf');
 if(!existsSync(model))throw Error('Model file missing. See README.md for setup instructions.');
 const bin=process.env.LLAMA_SERVER||(process.platform==='win32'?path.join(cwd,'.runtime','bin','llama-server.exe'):'llama-server');
 launch(bin,['-m',model,'--host','127.0.0.1','--port',modelPort,'--alias',path.basename(model,'.gguf')+' (CPU)','-ngl','0','-c','4096','-np','1','--no-webui','--log-disable']);
 let ready=false;for(let i=0;i<120&&!ready;i++){try{ready=(await fetch('http://127.0.0.1:'+modelPort+'/health')).ok}catch{}if(!ready)await new Promise(r=>setTimeout(r,500))}
 process.env.LLM_URL='http://127.0.0.1:'+modelPort+'/v1/';
 if(!ready){console.error('The local model did not start within 60 seconds.');stop(1)}
}
launch(process.execPath,['server.mjs']);console.log('Open in your browser: http://127.0.0.1:'+port);


