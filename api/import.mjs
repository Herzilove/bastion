import {importJob} from '../import-job.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'POST required.'});
 if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).json({error:'JSON required.'});
 const data=req.body;if(!data||typeof data.url!=='string'||Object.keys(data).length!==1||data.url.length>3000)return res.status(400).json({error:'Send only a public job URL.'});
 try{return res.status(200).json(await importJob({url:data.url}))}catch{return res.status(422).json({error:'This job page could not be read. Choose Full job posting and paste its text instead.'})}
}
