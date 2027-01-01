// The schema is deliberately strict. No coercion, auto-repair or partial imports.
export const MAX_BYTES=5*1024*1024;
export const MAX_QUESTIONS=2000;
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const integer=x=>Number.isSafeInteger(x);
export class BankError extends Error {constructor(errors){super(errors.join('\n'));this.name='BankError';this.errors=errors}}
export function validateBank(bank){
 const errors=[]; const err=(p,m)=>{if(errors.length<50)errors.push(p+': '+m)};
 function keys(v,expected,p){if(!isObj(v)){err(p,'Nesne olmalı.');return false}for(const k of expected)if(!own(v,k))err(p+'.'+k,'Zorunlu alan eksik.');for(const k of Object.keys(v))if(!expected.includes(k))err(p+'.'+k,'Bilinmeyen alan.');return true}
 function string(v,limit,p){if(!str(v,limit))err(p,'Boş olmayan, en fazla '+limit+' karakterlik metin olmalı.')}
 function page(v,p){if(integer(v)&&v>0)return;if(typeof v==='string'&&/^[1-9]\d{0,8}(?:[–-][1-9]\d{0,8})?$/.test(v)){const a=v.split(/[–-]/).map(Number);if(a.length===1||a[0]<=a[1])return}err(p,'Pozitif sayfa numarası veya artan sayfa aralığı olmalı.')}
 if(!keys(bank,['schemaVersion','course','questions'],'$'))throw new BankError(errors);
 if(bank.schemaVersion!==1)err('$.schemaVersion','Yalnızca 1 destekleniyor (number).');
 if(keys(bank.course,['name','language'],'$.course')){
  string(bank.course.name,120,'$.course.name');if(typeof bank.course.language!=='string'||!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(bank.course.language)||bank.course.language.length>35)err('$.course.language','Geçerli dil kodu olmalı (ör. tr, en, en-US).');
 }
 if(!Array.isArray(bank.questions)||bank.questions.length<1||bank.questions.length>MAX_QUESTIONS)err('$.questions','1–'+MAX_QUESTIONS+' soru içeren dizi olmalı.');
 else {
  const ids=new Set();
  bank.questions.forEach((q,i)=>{
   const p='$.questions['+i+']';if(!keys(q,['id','topic','difficulty','question','options','correctIndex','explanation','source'],p))return;
   if(!integer(q.id)||q.id<1)err(p+'.id','Pozitif tam sayı olmalı.');else if(ids.has(q.id))err(p+'.id','Tekrarlanan soru ID: '+q.id);else ids.add(q.id);
   string(q.topic,160,p+'.topic');string(q.question,4000,p+'.question');string(q.explanation,6000,p+'.explanation');
   if(!['easy','medium','hard'].includes(q.difficulty))err(p+'.difficulty','easy, medium veya hard olmalı.');
   if(!Array.isArray(q.options)||q.options.length!==4)err(p+'.options','Tam 4 şık olmalı.');else {
    q.options.forEach((o,j)=>string(o,2000,p+'.options['+j+']'));
    if(q.options.every(x=>typeof x==='string')&&new Set(q.options.map(x=>x.trim().normalize('NFC'))).size!==4)err(p+'.options','Şıklar birbirinden farklı olmalı.');
   }
   if(!integer(q.correctIndex)||q.correctIndex<0||q.correctIndex>3)err(p+'.correctIndex','0, 1, 2 veya 3 olmalı.');
   if(q.source!==null&&keys(q.source,['file','page'],p+'.source')){string(q.source.file,240,p+'.source.file');page(q.source.page,p+'.source.page')}
  });
 }
 if(errors.length)throw new BankError(errors);
 if(new TextEncoder().encode(JSON.stringify(bank,null,2)).byteLength>MAX_BYTES)throw new BankError(['Soru bankasının dışa aktarılmış boyutu 5 MiB sınırını aşıyor.']);
 return bank;
}
// JSON.parse checks grammar. This second pass rejects duplicate object keys,
// which JSON.parse would otherwise silently overwrite. Escaped equivalent keys count as duplicates.
function checkDuplicateKeys(text){
 let i=0;const ws=()=>{while(i<text.length&&/[\x20\n\r\t]/.test(text[i]))i++};
 function string(){const start=i++;while(i<text.length){const c=text[i++];if(c==='\\')i++;else if(c==='"')break}return JSON.parse(text.slice(start,i))}
 function value(depth){if(depth>50)throw new BankError(['$: JSON iç içe yerleşim sınırını aşıyor.']);ws();let c=text[i];
 if(c==='{'){i++;ws();const seen=new Set();if(text[i]==='}'){i++;return}while(true){ws();const pos=i,k=string();if(seen.has(k))throw new BankError(['Tekrarlanan JSON anahtarı: '+k+' (karakter '+(pos+1)+')']);seen.add(k);ws();i++;value(depth+1);ws();if(text[i++]==='}')return}}
 else if(c==='['){i++;ws();if(text[i]===']'){i++;return}while(true){value(depth+1);ws();if(text[i++]===']')return}}
 else if(c==='"')string();else {while(i<text.length&&!/[\x20\n\r\t,\]}]/.test(text[i]))i++}
 }
 value(0);
}
export function parseBank(text){
 if(typeof text!=='string')throw new BankError(['JSON metni gerekli.']);
 if(new TextEncoder().encode(text).byteLength>MAX_BYTES)throw new BankError(['Dosya 5 MiB sınırını aşıyor.']);
 let bank;try{bank=JSON.parse(text)}catch(e){throw new BankError(['JSON syntax hatası: '+e.message])}
 checkDuplicateKeys(text);return validateBank(bank);
}
export async function readBankFile(file){
 if(!file||!file.name.toLowerCase().endsWith('.json'))throw new BankError(['Yalnızca .json dosyası kabul edilir.']);
 if(file.size>MAX_BYTES)throw new BankError(['Dosya 5 MiB sınırını aşıyor.']);
 let text;try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer())}catch(e){throw new BankError(['Dosya okunamadı veya geçerli UTF-8 değil.'])}
 return {text,bank:parseBank(text)};
}
