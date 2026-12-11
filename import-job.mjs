import {extract} from './web/extract.mjs';
export {extract};
import {parse} from 'parse5';
import {lookup} from 'node:dns/promises';
import https from 'node:https';
import ipaddr from 'ipaddr.js';

const fallback='Open the listing in your browser and paste its text instead.';
function publicUrl(input){
 let u;try{u=new URL(input)}catch{throw Error('Enter a complete https:// job link.')}
 if(u.protocol!=='https:'||u.port||u.username||u.password||!u.hostname.includes('.')||ipaddr.isValid(u.hostname)||u.href.length>3000)throw Error('Use a public HTTPS job page, without credentials or a custom port.');
 return u
}
export function publicIP(ip){return ipaddr.isValid(ip)&&ipaddr.parse(ip).kind()==='ipv4'&&ipaddr.parse(ip).range()==='unicast'}
async function readPage(url,signal,redirects=0){
 const u=publicUrl(url);const ips=await lookup(u.hostname,{family:4,all:true});if(!ips.length||!ips.every(x=>publicIP(x.address)))throw Error('Only public job sites can be imported.');
 const reply=await new Promise((resolve,reject)=>{
  const req=https.get(u,{signal,agent:false,family:4,autoSelectFamily:false,lookup:(_host,_opts,cb)=>cb(null,ips[0].address,4),headers:{'User-Agent':'Bastion job reader/1.0',Accept:'text/html,application/json','Accept-Encoding':'identity'}},r=>{
   if([301,302,303,307,308].includes(r.statusCode)&&r.headers.location){try{resolve({next:new URL(r.headers.location,u).href})}catch{reject(Error('Invalid redirect. '+fallback))}r.destroy();return}
   if(r.statusCode!==200||!/(text\/html|application\/(?:json|xhtml\+xml))/.test(r.headers['content-type']||'')){reject(Error('The listing is unavailable in a readable format. '+fallback));r.destroy();return}
   let bytes=0;const chunks=[];r.on('error',reject);r.on('data',c=>{bytes+=c.length;if(bytes>3_000_000){reject(Error('The page is too large. '+fallback));r.destroy()}else chunks.push(c)});r.on('end',()=>resolve({body:Buffer.concat(chunks).toString('utf8'),url:u.href}))
  });req.on('error',reject)
 });
 if(reply.next){if(redirects>=4)throw Error('Too many page redirects. '+fallback);return readPage(reply.next,signal,redirects+1)}return reply
}
const blocks=new Set('article section li ul ol div p br h1 h2 h3 h4 h5 h6 dt dd tr'.split(' '));
function plain(n){if(['script','style','nav','footer','header','form','noscript','aside','template','svg'].includes(n.tagName))return '';if(n.nodeName==='#text')return n.value;const t=(n.childNodes||[]).map(plain).join('');return blocks.has(n.tagName)?'\n'+t+'\n':t}
function nodes(n,fn,out=[]){if(fn(n))out.push(n);for(const c of n.childNodes||[])nodes(c,fn,out);return out}
function htmlText(s){return plain(parse(s))}
export function fromHTML(html){
 const doc=parse(html);let job;
 function find(v){if(!v||typeof v!=='object'||job)return;if([v['@type']].flat().includes('JobPosting')){job=v;return}for(const sub of Object.values(v))find(sub)}
 for(const s of nodes(doc,n=>n.tagName==='script'&&n.attrs?.some(a=>a.name==='type'&&a.value==='application/ld+json'))){try{find(JSON.parse(s.childNodes.map(n=>n.value).join('')))}catch{}}
 if(job?.description)return {title:String(job.title||'Imported role'),text:(job.qualifications?'Qualifications\n'+htmlText(String(job.qualifications))+'\n\n':'')+htmlText(String(job.description))};
 const root=nodes(doc,n=>n.tagName==='main'||n.tagName==='article')[0]||doc;
 return {title:plain(nodes(doc,n=>n.tagName==='h1')[0]||nodes(doc,n=>n.tagName==='title')[0]||{}).trim(),text:plain(root)}
}
export async function importJob(data){
 let title='',text,source='';
 if(data.url){const u=publicUrl(data.url);source=u.href;let path=u.pathname.match(/^\/([\w-]+)\/jobs\/(\d+)\/?$/);
 if(['boards.greenhouse.io','job-boards.greenhouse.io'].includes(u.hostname)&&path){const {body}=await readPage('https://boards-api.greenhouse.io/v1/boards/'+path[1]+'/jobs/'+path[2],AbortSignal.timeout(15000));const j=JSON.parse(body);title=j.title;let content=j.content||'';if(/&lt;(?:p|div|ul|h\d|strong|span|br)\b/i.test(content))content=htmlText(content);text=htmlText(content)}
 else{const page=await readPage(source,AbortSignal.timeout(15000));({title,text}=fromHTML(page.body));source=page.url}
 }else{text=data.text;if(typeof text!=='string'||text.length>30000)throw Error('Paste up to 30,000 characters of job text.')}
 return {...extract(text||''),title:String(title||'').slice(0,150),source}
}


