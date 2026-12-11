import {Wllama} from '@wllama/wllama/esm/index.js';
import {sharesContentTerm} from '../evidence.mjs';
const source='https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/067b946cf014b7c697f3654f621d577a3e3afd1c/Llama-3.2-1B-Instruct-Q4_K_M.gguf';
export async function loadEngine(note){
 const llm=new Wllama({'single-thread/wllama.wasm':new URL('/assets/wllama.wasm',location.href).href});
 note('Loading Llama locally…');await llm.loadModelFromUrl(source,{n_ctx:2048,n_threads:1,progressCallback:({loaded,total})=>note('Downloading model: '+Math.round(loaded/(total||807694464)*100)+'%')});
 return async(req,statements)=>{const results=[];
 for(const [i,r] of req.entries()){
 const candidates=statements.map((s,k)=>({s,id:k+1})).filter(c=>sharesContentTerm(r,c.s)).slice(0,8);
 if(!candidates.length){results.push(0);continue}
 note('Local Llama is checking requirement '+(i+1)+' of '+req.length+'…');
 const choices=Object.fromEntries(candidates.map((c,k)=>[k+1,c.s]));
 const prompt=await llm.formatChat([{role:'system',content:'Choose one numbered statement that explicitly supports the job requirement. Choose 0 if no statement supports it. Reply with one digit.'},{role:'user',content:JSON.stringify({requirement:r,statements:choices})}],true);
 const tokens=await llm.tokenize(prompt,true);if(llm.mustAddBosToken()&&tokens[0]!==llm.getBOS())tokens.unshift(llm.getBOS());if(tokens.length>1930)throw Error('Shorten the profile examples to fit this local model.');
 await llm.kvClear();await llm.decode(tokens,{});const ranked=await llm.getLogits(1024);
 const allowed=new Map();for(let n=0;n<=candidates.length;n++)allowed.set(await llm.lookupToken(String(n)),n);
 const pick=ranked.filter(x=>allowed.has(x.token)&&Number.isFinite(x.p)).sort((a,b)=>b.p-a.p)[0];const id=pick?allowed.get(pick.token):0;results.push(id?candidates[id-1].id:0);
 }
 note('Llama completed the check on this device.');return results}
}
