import assert from 'node:assert/strict';
const url='http://127.0.0.1:'+(process.env.PORT||'8787');
const model=(await (await fetch(url+'/status')).json()).model;
assert.match(model,/Llama-3\.2-1B-Instruct/i);
const cases=[
 {name:'English reporting role',profile:'I analyze sales data with SQL.\nI build Power BI dashboards.',job:'SQL analysis\nBuilding Power BI dashboards',expected:[1,2]},
 {name:'English platform role',profile:'I analyze sales data with SQL.\nI build Power BI dashboards.',job:'Managing Kubernetes clusters',expected:[0]},
 {name:'English demo',profile:'I analyze sales data with SQL.\nI build Power BI dashboards for our sales team.\nI facilitate monthly workshops.',job:'SQL analysis\nBuilding Power BI dashboards\nManaging Kubernetes clusters',expected:[1,2,0]}
];
for(const {name,profile,job,expected} of cases){const response=await fetch(url+'/match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({profile,job})});const report=await response.json();assert.equal(response.status,200,JSON.stringify(report));assert.equal(report.model,model);const lines=profile.split('\n');assert.deepEqual(report.rows.map(row=>row.evidence),expected.map(i=>i?lines[i-1]:null),name);console.log(name, report.score+'%', report.ms+' ms',model)}
