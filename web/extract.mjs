export function extract(text){
 const lines=text.split(/\r?\n|[•●]/).map(s=>s.trim().replace(/^[-*–]\s+/,'').replace(/\s+/g,' ')).filter(Boolean);
 const wanted=/^(?:(?:minimum|required|preferred|basic|additional|desired|essential|technical)\s+)?(?:qualifications?|requirements?|skills?|experience|what you.ll bring|what you bring|what we.re looking for|we.d love to hear from you if(?: you have)?|while it.s not required, it.s an added plus if you also have|you might thrive in this role if|you should have|your profile|nice to have|must.have|who you are|what you.ll need|dein profil|das bringst du mit|anforderungen|qualifikationen)\s*[:.!]?$/i;
 const other=/^(?:pay transparency|annual base salary|at [^,]{1,50},|about|benefits|perks|compensation|salary|what we offer|what you.ll do|responsibilities|your responsibilities|how to apply|equal opportunity|why join|what we value|at figma|our culture|das bieten wir|deine aufgaben)/i;
 const skill=/\b(experience|proficien\w*|knowledge|expertise|familiar\w*|ability to|years? of|skilled|fluency|required|erfahrung|kenntnisse|beherrsch\w*)\b/i;
 let active=false,seenHeading=false;const section=[],inferred=[];
 for(let line of lines){const colon=line.indexOf(':');if(colon>0&&wanted.test(line.slice(0,colon+1))){active=seenHeading=true;line=line.slice(colon+1).trim();if(!line)continue}
 if(wanted.test(line)){active=seenHeading=true;continue}if(other.test(line)||line.endsWith(':')){active=false;continue}
 if(line.length<3||line.length>500||/equal opportunity|reasonable accommodation|privacy policy|apply now|actual compensation|integrity of our hiring process/i.test(line))continue;
 if(active)section.push(line);else if(skill.test(line)&&line.length>12)inferred.push(line)
 }
 const candidates=[...new Set(section.length?section:inferred)];if(!candidates.length)throw Error('No clear requirements found. Paste the qualifications section or enter the requirements manually.');
 const rows=[];for(const c of candidates){if(rows.length>=12||rows.join('\n').length+c.length>3600)break;rows.push(c)}
 return {requirements:rows,total:candidates.length,method:seenHeading&&section.length?'Qualifications section':'Suggested from wording'}
}
