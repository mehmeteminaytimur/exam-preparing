import {openDatabase,createStorage} from './storage.js';
import {parseBank,BankError,MAX_BYTES} from './json-validator.js';
import {newCourse,appendBank,replaceBank,renameCourse} from './course-manager.js';
import {eligible,createSession,choose,clearAnswer,stats,finishSession,wrongIds} from './quiz-engine.js';
import {downloadBank,downloadText} from './import-export.js';
import {esc,dashboard,courseList,importView,courseView,quizView,resultsView} from './ui.js';

const app=document.getElementById('app'),themeBtn=document.getElementById('theme');
let storage=null,records=[],activeId=null,screen='home',search='',filter='all',busy=false,toast='';
let settings={topic:'',difficulty:'',count:50},draft={operation:'new',target:'',text:'',errors:[],valid:null};
let theme;try{theme=localStorage.getItem('exam-preparation-theme')}catch{}theme=theme==='dark'||theme==='light'?theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
function applyTheme(){document.documentElement.dataset.theme=theme;themeBtn.textContent=theme==='dark'?'☀ Açık tema':'☾ Koyu tema';try{localStorage.setItem('exam-preparation-theme',theme)}catch{}}
applyTheme();
const byId=id=>records.find(r=>r.id===id),active=()=>byId(activeId);
const freshDraft=(operation='new',target='')=>({operation,target,text:'',errors:[],valid:null});
function render(scroll=true){
 const r=active();if(['course','quiz','results'].includes(screen)&&!r)screen='home';
 let body=screen==='home'?dashboard(records,search):screen==='import'?importView(records,draft):screen==='course'?courseView(r,settings):screen==='quiz'?quizView(r):resultsView(r,filter);
 app.innerHTML=(toast?'<div class="toast" role="status">'+esc(toast)+'</div>':'')+body+'<footer>Exam Preparation · Hesap gerekmez · Dersler ve ilerleme yalnızca bu tarayıcıda saklanır.</footer>';
 if(screen==='import')document.getElementById('json-text').value=draft.text;
 if(scroll)window.scrollTo({top:0,behavior:'instant'});
 if(screen==='quiz'){const current=app.querySelector('.num.current'),nav=app.querySelector('.nav');if(current&&nav){const top=current.offsetTop;if(top<nav.scrollTop||top+current.offsetHeight>nav.scrollTop+nav.clientHeight)nav.scrollTop=Math.max(0,top-nav.clientHeight/2)}}
}
function message(text){toast=text}
function errorsOf(e){return e instanceof BankError?e.errors:[e?.message||String(e)]}
function showErrors(e){draft.valid=null;draft.errors=errorsOf(e);const target=document.getElementById('validation-result');if(target)target.innerHTML='<div class="error-list" role="alert"><b>JSON reddedildi</b>\n'+esc(draft.errors.join('\n'))+'</div>'}
function showValidated(bank){draft.valid=bank;draft.errors=[];const target=document.getElementById('validation-result');if(target)target.innerHTML='<div class="success-box"><b>Format geçerli.</b> '+esc(bank.course.name)+' · '+bank.questions.length+' soru</div>'}
function syncDraft(){if(screen!=='import')return;draft.text=document.getElementById('json-text').value;draft.operation=document.getElementById('operation').value;draft.target=document.getElementById('target')?.value||''}
async function persist(record){record.updatedAt=new Date().toISOString();await storage.put(record);const i=records.findIndex(r=>r.id===record.id);if(i>=0)records[i]=record;else records.push(record)}
function openCourse(id){const r=byId(id);if(!r)throw Error('Ders bulunamadı.');activeId=id;settings={topic:'',difficulty:'',count:r.bank.questions.length};screen='course';filter='all';render()}
async function guarded(fn){if(busy||!storage)return;busy=true;try{await fn()}catch(e){console.error(e);if(screen==='import')showErrors(e);else{message('İşlem tamamlanamadı: '+errorsOf(e).join(' '));render(false)}}finally{busy=false}}
async function submitImport(){syncDraft();const incoming=parseBank(draft.text);showValidated(incoming);
 let record;
 if(draft.operation==='new')record=newCourse(incoming);
 else {const target=byId(draft.target);if(!target)throw Error('Geçerli bir hedef ders seç.');
 if(draft.operation==='append')record=appendBank(target,incoming);
 else if(draft.operation==='replace'){if(!confirm('Mevcut soru bankası ve devam eden oturum değiştirilecek. Geçmiş puanlar korunur. Devam edilsin mi?'))return;record=replaceBank(target,incoming)}
 else throw Error('Geçersiz işlem.')}
 await persist(record);message('JSON başarıyla içe aktarıldı. '+record.bank.questions.length+' soru hazır.');draft=freshDraft();openCourse(record.id);
}
const EXAMPLES={os:'./examples/operating-systems.json',mezhepler:'./examples/islam-mezhepleri.json'};
async function example(key){const path=EXAMPLES[key];if(!path)throw Error('Örnek bulunamadı.');const response=await fetch(path);if(!response.ok)throw Error('Örnek dosya yüklenemedi.');const bank=parseBank(await response.text());const record=newCourse(bank);await persist(record);message('Örnek ders eklendi.');openCourse(record.id)}
async function downloadPrompt(){
 const response=await fetch('./prompts/generate-question-bank.md');if(!response.ok)throw Error('Prompt yüklenemedi.');
 const text=await response.text();downloadText(text,'generate-question-bank.md');
}
function changeSetting(el){
 if(el.id==='topic')settings.topic=el.value;if(el.id==='difficulty')settings.difficulty=el.value;
 const n=eligible(active().bank.questions,settings).length;
 if(el.id==='count')settings.count=Math.min(n,Math.max(1,Math.trunc(Number(el.value)||1)));else settings.count=n;
 render(false);
}
document.addEventListener('input',e=>{
 const el=e.target;if(el.id==='search'&&screen==='home'){search=el.value;document.getElementById('course-list').innerHTML=courseList(records.filter(r=>r.bank.course.name.toLocaleLowerCase('tr').includes(search.toLocaleLowerCase('tr'))),records.length)}
 if(el.id==='json-text'&&screen==='import'){draft.text=el.value;draft.valid=null;draft.errors=[];document.getElementById('validation-result').textContent=''}
});
document.addEventListener('change',e=>{
 const el=e.target;if(el.id==='operation'&&screen==='import'){syncDraft();draft.valid=null;draft.errors=[];if(draft.operation!=='new'&&!draft.target)draft.target=records[0]?.id||'';render(false)}
 if(el.id==='target')draft.target=el.value;
 if(el.id==='json-file'&&screen==='import'&&el.files[0]){
  const file=el.files[0];guarded(async()=>{draft.text='';draft.valid=null;draft.errors=[];document.getElementById('json-text').value='';
   if(!file.name.toLowerCase().endsWith('.json'))throw Error('Yalnızca .json dosyası kabul edilir.');
   if(file.size>MAX_BYTES)throw Error('Dosya 5 MiB sınırını aşıyor.');
   let text;try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer())}catch{throw Error('Dosya geçerli UTF-8 değil veya okunamadı.')}
   draft.text=text;document.getElementById('json-text').value=text;showValidated(parseBank(text));});
 }
 if(screen==='course'&&['topic','difficulty','count'].includes(el.id))changeSetting(el);
 if(screen==='results'&&el.id==='review-filter'){filter=el.value;render(false)}
});
document.addEventListener('submit',e=>{if(e.target.id==='import-form'){e.preventDefault();guarded(submitImport)}});
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-action]');if(!btn||btn.disabled)return;
 const a=btn.dataset.action;
 if(a==='theme'){theme=theme==='dark'?'light':'dark';applyTheme();return}
 if(!storage||busy)return;
 guarded(async()=>{
  let record=active();toast='';
  switch(a){
   case 'home':screen='home';search='';render();return;
   case 'open':openCourse(btn.dataset.id);return;
   case 'course':screen='course';render();return;
   case 'import':draft=freshDraft();screen='import';render();return;
   case 'append':case 'replace':draft=freshDraft(a,activeId);screen='import';render();return;
   case 'validate':syncDraft();showValidated(parseBank(draft.text));return;
   case 'prompt':await downloadPrompt();return;
   case 'template':{const resp=await fetch('./examples/template.json');if(!resp.ok)throw Error('Örnek dosya yüklenemedi.');downloadBank(parseBank(await resp.text()));return}
   case 'example':await example(btn.dataset.example);return;
   case 'export':{const r=byId(btn.dataset.id);if(!r)throw Error('Ders bulunamadı.');downloadBank(r.bank);return}
   case 'rename':{const name=prompt('Yeni ders adı',record.bank.course.name);if(name===null)return;await persist(renameCourse(record,name));message('Ders adı güncellendi.');render(false);return}
   case 'delete':{const r=byId(btn.dataset.id);if(!r)return;if(!confirm('“'+r.bank.course.name+'” dersi, soruları ve sınav geçmişi silinsin mi?'))return;await storage.remove(r.id);records=records.filter(x=>x.id!==r.id);activeId=null;screen='home';message('Ders silindi.');render();return}
   case 'resume':if(!record?.session)return;screen=record.session.done?'results':'quiz';filter='all';render();return;
   case 'start':{
    if(record.session&&!record.session.done&&!confirm('Yeni oturum mevcut ilerlemenin yerine geçecek. Devam edilsin mi?'))return;
    const qty=document.getElementById('count');const count=Number(qty.value);
    record=structuredClone(record);record.session=createSession(record.bank.questions,{...settings,count,mode:btn.dataset.mode});await persist(record);screen='quiz';render();return}
   case 'retry':{const ids=wrongIds(record.bank,record.session);if(!ids.length)return;record=structuredClone(record);record.session=createSession(record.bank.questions,{mode:'learn',ids,count:ids.length});await persist(record);screen='quiz';render();return}
   case 'choose':case 'clear':case 'goto':case 'finish':{
    if(screen!=='quiz'||!record?.session||record.session.done)return;
    record=structuredClone(record);const s=record.session;
    if(a==='choose'){if(!choose(s,s.order[s.pos],Number(btn.dataset.value)))return}
    if(a==='clear'&&!clearAnswer(s))return;
    if(a==='goto'){const pos=Number(btn.dataset.pos);if(!Number.isInteger(pos)||pos<0||pos>=s.order.length)return;s.pos=pos}
    if(a==='finish'){const c=stats(record.bank,s);if(c.blank&&!confirm(c.blank+' soru boş. Oturumu bitirmek istiyor musun?'))return;const result=finishSession(record.bank,s);if(result)record.history.push(result)}
    await persist(record);if(a==='finish'){screen='results';filter='all'}render(a!=='choose'&&a!=='clear');return}
  }
 });
});
async function init(){
 try{const db=await openDatabase();storage=createStorage(db);records=await storage.list();render()}
 catch(e){storage=null;app.innerHTML='<section class="panel"><h2>Yerel veritabanı açılamadı</h2><p>'+esc(e.message)+'</p><p class="muted">Tarayıcı depolama iznini kontrol et. Özel gezinti veya dosya önizlemesi kullanıyorsan uygulamayı gerçek GitHub Pages adresinden aç.</p><button class="btn" id="reload">Yenile</button></section>';document.getElementById('reload').onclick=()=>location.reload()}
}
init();
