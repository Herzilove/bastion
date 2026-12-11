import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {mkdir,rename,rm,stat,open} from 'node:fs/promises';

const filename='Llama-3.2-1B-Instruct-Q4_K_M.gguf';
const root=new URL('../.runtime/',import.meta.url), target=new URL(filename,root);
const source='https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/067b946cf014b7c697f3654f621d577a3e3afd1c/'+filename;
const hash='6f85a640a97cf2bf5b8e764087b1e83da0fdb51d7c9fab7d0fece9385611df83',size=807694464,step=8*1024*1024;
async function digest(file){const h=createHash('sha256');for await(const chunk of createReadStream(file))h.update(chunk);return h.digest('hex')}
await mkdir(root,{recursive:true});
if(await stat(target).catch(()=>null)){if(await digest(target)!==hash)throw Error('Existing model has unexpected checksum. Move it aside before retrying.');console.log('Verified local Llama model.');}
else{
 const part=new URL(filename+'.partial',root);
 let bytes=(await stat(part).catch(()=>({size:0}))).size;
 if(bytes>size)throw Error('Unexpected size of partial download.');
 console.log('Downloading the 808 MB model from Hugging Face. Downloads can be resumed.');
 while(bytes<size){
  const begin=bytes,end=Math.min(size-1,begin+step-1);
  let ok=false;
  for(let attempt=0;attempt<3&&!ok;attempt++){
   try{const response=await fetch(source+'?range='+begin+'-'+end,{headers:{Range:'bytes='+begin+'-'+end},signal:AbortSignal.timeout(180000)});
    if(response.status!==206||response.headers.get('content-range')!=='bytes '+begin+'-'+end+'/'+size)throw Error('Server did not return the requested byte range.');
    const data=Buffer.from(await response.arrayBuffer());if(data.length!==end-begin+1)throw Error('Incomplete chunk.');
    const fd=await open(part,'a');try{await fd.writeFile(data)}finally{await fd.close()}ok=true;bytes+=data.length;console.log(Math.floor(100*bytes/size)+'%');
   }catch(e){if(attempt===2)throw e;await new Promise(r=>setTimeout(r,1500))}
  }
 }
 if(await digest(part)!==hash){await rm(part);throw Error('Checksum mismatch. Rerun to retry.')}
 await rename(part,target);console.log('Llama model downloaded and verified.');
}

