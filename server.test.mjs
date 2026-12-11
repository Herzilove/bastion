import {test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
test('Bastion HTTP contract',async t=>{
 let fail=false;
 const mock=http.createServer(async(req,res)=>{
 res.setHeader('content-type','application/json');if(req.url==='/v1/models')return res.end(JSON.stringify({data:[{id:'test model'}]}));
 const chunks=[];for await(const c of req)chunks.push(c);const body=JSON.parse(Buffer.concat(chunks).toString());assert.equal(body.response_format.type,'json_schema');res.end(JSON.stringify({choices:[{message:{content:JSON.stringify({R1:fail?99:1,R2:0})}}]}))});
 mock.listen(0,'127.0.0.1');await once(mock,'listening');t.after(()=>mock.close());
 const app=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'18787',LLM_URL:'http://127.0.0.1:'+mock.address().port+'/v1/'},stdio:['ignore','pipe','inherit']});
 t.after(()=>app.kill());await once(app.stdout,'data');
 const base='http://127.0.0.1:18787', input={job:'SQL\nKubernetes',profile:'Ich nutze SQL.'};
 const post=(data,headers={})=>fetch(base+'/match',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(data)});
 assert.equal((await fetch(base)).status,200);
 assert.equal((await (await fetch(base+'/status')).json()).model,'test model');
 const report=await (await post(input)).json();assert.equal(report.score,50);assert.equal(report.rows[0].evidence,input.profile);assert.equal(report.rows[1].evidence,null);assert.deepEqual(report.bullets,[input.profile]);
 assert.equal((await post({job:'',profile:'ok'})).status,400);
 assert.equal((await post({...input,job:'x\n'.repeat(13)})).status,400);
 assert.equal((await post(input,{Origin:'https://example.com'})).status,403);
 fail=true;assert.equal((await post(input)).status,503);
});
