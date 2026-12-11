import {unzipSync,strFromU8} from 'fflate';
export async function readCV(file){
 if(!file||file.size>8*1024*1024)throw Error('Choose a file up to 8 MB.');
 const ext=file.name.split('.').pop().toLowerCase();let text='';
 if(ext==='txt'||ext==='md')text=await file.text();
 else if(ext==='docx'){const files=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>f.name==='word/document.xml'&&f.originalSize<=8*1024*1024});if(!files['word/document.xml'])throw Error('This Word document could not be read. Try a text file.');
 const xml=new DOMParser().parseFromString(strFromU8(files['word/document.xml']),'application/xml');text=Array.from(xml.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','t'),t=>t.textContent).join('')).join('\n')}
 else if(ext==='pdf'){const pdfjs=await import('/assets/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/assets/pdf.worker.min.mjs';const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true});const doc=await task.promise;
 try{if(doc.numPages>30)throw Error('Choose a CV with 30 pages or fewer.');for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i),items=(await page.getTextContent()).items;text+=items.map(t=>(t.str||'')+(t.hasEOL?'\n':' ')).join('')+'\n';page.cleanup()}}finally{await task.destroy()}}
 else throw Error('Choose a PDF, DOCX, TXT or Markdown file.');
 const rows=text.split(/\r?\n|[•●]/).map(s=>s.trim()).filter(Boolean);
 if(!rows.length)throw Error('No readable text found. For a scanned CV, paste the text manually.');
 let selected=[];for(const line of rows){if(selected.length>=20||selected.join('\n').length+line.length>5000)break;selected.push(line)}
 if(!selected.length)selected=[rows[0].slice(0,5000)];
 return {text:selected.join('\n'),partial:selected.join('\n')!==rows.join('\n')}
}

