import {Wllama} from '@wllama/wllama/esm/index.js';
const source='https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/067b946cf014b7c697f3654f621d577a3e3afd1c/Llama-3.2-1B-Instruct-Q4_K_M.gguf';
export async function loadEngine(note){
 const llm=new Wllama({'single-thread/wllama.wasm':new URL('/assets/wllama.wasm',location.href).href});
 note('Loading Llama locally…');await llm.loadModelFromUrl(source,{n_ctx:4096,n_threads:1,progressCallback:({loaded,total})=>note('Downloading model: '+Math.round(loaded/(total||807694464)*100)+'%')});
 return async(req,statements)=>{const grammar='root ::= "[" '+req.map(()=> 'id').join(' "," ')+' "]"\nid ::= '+Array.from({length:statements.length+1},(_,i)=>JSON.stringify(String(i))).join(' | ');
 const answer=await llm.createChatCompletion([{role:'system',content:'For each requirement return the ID (starting at 1) of one statement that explicitly supports it, or 0 if there is no evidence. Return only the ordered JSON array.'},{role:'user',content:JSON.stringify({requirements:req,statements:Object.fromEntries(statements.map((s,i)=>[i+1,s]))})}],{nPredict:96,sampling:{temp:0,grammar}});const ids=JSON.parse(answer.trim());if(!Array.isArray(ids)||ids.length!==req.length)throw Error('Local model could not finish this comparison. Try fewer requirements.');return ids}
}
