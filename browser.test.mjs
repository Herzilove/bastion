import {test} from 'node:test';
import assert from 'node:assert/strict';
import {browserMatch} from './web/browser.mjs';
test('instant check runs without network and returns original profile lines', async()=>{
 const original=globalThis.fetch;globalThis.fetch=()=>{throw Error('Network access during a private match')};
 try{const r=await browserMatch('SQL analysis\nManaging Kubernetes clusters','I analyze sales data with SQL.\nI build Power BI dashboards.',null);
 assert.equal(r.rows[0].evidence,'I analyze sales data with SQL.');assert.equal(r.rows[1].evidence,null);assert(r.rows.every(x=>x.evidence===null||x.evidence.startsWith('I ')))}finally{globalThis.fetch=original}
});
test('a pasted CV is never accepted by the public URL reader',async()=>{
 const {default:handler}=await import('./api/import.mjs');let status,body;
 await handler({method:'POST',headers:{'content-type':'application/json'},body:{url:'https://example.com/job',profile:'private'}},{setHeader(){},status(s){status=s;return this},json(b){body=b}});
 assert.equal(status,400);assert(!JSON.stringify(body).includes('private'))
});

