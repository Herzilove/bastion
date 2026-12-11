import {test} from 'node:test';
import assert from 'node:assert/strict';
import {extract,fromHTML,publicIP,importJob} from './import-job.mjs';
test('extracts requirements, removes duplicates and excludes benefits',()=>{
 assert.deepEqual(extract('Our company\nQualifications:\n- Build SQL reports\n- Build SQL reports\n- Manage Kubernetes\nBenefits\nFree lunch').requirements,['Build SQL reports','Manage Kubernetes']);
 assert.throws(()=>extract('Apply now\nFree lunch'));assert.equal(extract('Requirements\n'+Array.from({length:15},(_,i)=>'Example skill '+i).join('\n')).requirements.length,12)
});
test('prefers structured job postings and preserves inline phrases',()=>{
 const job={'@type':'JobPosting',title:'Analyst',description:'<h2>Requirements</h2><ul><li>Analyze <strong>sales</strong> with SQL</li></ul>'};
 const meta=fromHTML('<script type="application/ld+json">'+JSON.stringify({'@graph':[job]})+'</script>');assert.equal(meta.title,'Analyst');assert.deepEqual(extract(meta.text).requirements,['Analyze sales with SQL'])
});
test('recognized text and URL validation',async()=>{
 assert.deepEqual((await importJob({text:'Dein Profil\nErfahrung mit SQL\nDeine Aufgaben\nMeet clients'})).requirements,['Erfahrung mit SQL']);
 for(const url of ['http://example.com','https://127.0.0.1','file:///example'])await assert.rejects(importJob({url}));
 assert.equal(publicIP('127.0.0.1'),false);assert.equal(publicIP('10.1.1.1'),false);assert.equal(publicIP('93.184.216.34'),true)
});
