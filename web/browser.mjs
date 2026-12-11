import {extract} from './extract.mjs';
import {readCV} from './cv.mjs';
import {sharesContentTerm} from '../evidence.mjs';
export {extract,readCV};
const stop=new Set('a an the to of in on for from our with and or my we i build building experience knowledge ability working work using create creating skills management manage managing professional years strong excellent demonstrated required role responsibilities you your must have are will this a be as sales team'.split(' ').filter(x=>x!=='sales'));
const aliases={analysis:'analy',analyze:'analy',analyse:'analy',analyzing:'analy',analytics:'analy',moderating:'moderate',facilitating:'facilitate'};
function tokens(x){return [...new Set((x.toLowerCase().match(/[\p{L}\p{N}+#]+/gu)||[]).filter(t=>t.length>=2&&!stop.has(t)).map(t=>aliases[t]||(t.length>4?t.replace(/s$/,''):t)))]}
export async function browserMatch(job,profile,engine){
 const requirements=job.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),statements=profile.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(!requirements.length||requirements.length>12||!statements.length||statements.length>20)throw Error('Use 1–12 requirements and 1–20 profile statements.');
 const start=performance.now();let model='On-device keyword check',rows;
 if(engine){const ids=await engine(requirements,statements);model='Llama 3.2 1B · on-device';rows=requirements.map((requirement,i)=>{const s=statements[ids[i]-1];return {requirement,evidence:s&&sharesContentTerm(requirement,s)?s:null}})}
 else rows=requirements.map(requirement=>{const words=tokens(requirement);let best=0,evidence=null;for(const s of statements){const st=tokens(s);const hits=words.filter(w=>st.includes(w)).length;const score=hits/Math.max(1,words.length);if(score>best&&hits>=Math.min(2,words.length)&&score>=.34){best=score;evidence=s}}return {requirement,evidence}});
 return {model,rows,score:Math.round(100*rows.filter(x=>x.evidence).length/rows.length),bullets:[...new Set(rows.map(x=>x.evidence).filter(Boolean))].slice(0,3),ms:Math.round(performance.now()-start)}
}

