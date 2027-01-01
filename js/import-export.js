import {validateBank} from './json-validator.js';
export function downloadBank(bank){validateBank(bank);downloadText(JSON.stringify(bank,null,2),bank.course.name.replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'')+'.json','application/json')}
export function downloadText(text,name,type='text/plain'){const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
