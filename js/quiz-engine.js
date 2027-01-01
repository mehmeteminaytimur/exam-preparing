export const difficultyLabels={easy:'Kolay',medium:'Orta',hard:'Zor'};
export function shuffle(values,random=Math.random){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function eligible(questions,{topic='',difficulty=''}={}){return questions.filter(q=>(!topic||q.topic===topic)&&(!difficulty||q.difficulty===difficulty))}
export function createSession(questions,{mode='learn',topic='',difficulty='',count=questions.length,ids=null}={},random=Math.random){
 if(!['learn','exam'].includes(mode)||!Number.isInteger(count)||count<1)throw Error('Geçersiz sınav ayarı.');
 const matches=eligible(questions,{topic,difficulty}).filter(q=>!ids||ids.includes(q.id));
 if(!matches.length||count>matches.length)throw Error('Seçilen filtrede yeterli soru yok.');
 const order=shuffle(matches.map(q=>q.id),random).slice(0,count),choices=Object.fromEntries(order.map(id=>[id,shuffle([0,1,2,3],random)]));
 return {mode,order,choices,answers:{},pos:0,done:false,startedAt:new Date().toISOString(),finishedAt:null};
}
export function getQuestion(bank,id){const q=bank.questions.find(q=>q.id===id);if(!q)throw Error('Soru bulunamadı.');return q}
export function choose(session,id,index){if(session.done||session.order[session.pos]!==id||!Number.isInteger(index)||index<0||index>3)return false;if(session.mode==='learn'&&Object.hasOwn(session.answers,id))return false;session.answers[id]=index;return true}
export function clearAnswer(session){if(session.done||session.mode!=='exam')return false;delete session.answers[session.order[session.pos]];return true}
export function stats(bank,session,ids=session.order){const byId=new Map(bank.questions.map(q=>[q.id,q]));let correct=0,wrong=0,blank=0;for(const id of ids){if(!Object.hasOwn(session.answers,id))blank++;else if(session.answers[id]===byId.get(id)?.correctIndex)correct++;else wrong++}return {total:ids.length,correct,wrong,blank,answered:correct+wrong,score:ids.length?Math.round(100*correct/ids.length):0}}
export function wrongIds(bank,session){return session.order.filter(id=>Object.hasOwn(session.answers,id)&&session.answers[id]!==getQuestion(bank,id).correctIndex)}
export function finishSession(bank,session){if(session.done)return null;session.done=true;session.finishedAt=new Date().toISOString();return {mode:session.mode,date:session.finishedAt,...stats(bank,session)}}
export function topicStats(bank,session){const topics=new Map();for(const id of session.order){const topic=getQuestion(bank,id).topic;if(!topics.has(topic))topics.set(topic,[]);topics.get(topic).push(id)}return [...topics].map(([topic,ids])=>({topic,...stats(bank,session,ids)}))}
