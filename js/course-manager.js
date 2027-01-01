import {validateBank} from './json-validator.js';
export function newCourse(bank,id=globalThis.crypto.randomUUID()){
 validateBank(bank);return {id,bank:structuredClone(bank),session:null,history:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
}
export function appendBank(record,incoming){
 validateBank(incoming);if(record.bank.course.language!==incoming.course.language)throw Error('Eklenen bankanın dil kodu mevcut dersle aynı olmalı.');
 // Imported IDs are unique within each bank. Remap only collisions to fresh IDs.
 const next=structuredClone(record);const existing=new Set(next.bank.questions.map(q=>q.id));
 let nextId=1;for(const q of incoming.questions){const copy=structuredClone(q);if(existing.has(copy.id)){while(existing.has(nextId))nextId++;copy.id=nextId++}existing.add(copy.id);next.bank.questions.push(copy)}
 validateBank(next.bank);next.updatedAt=new Date().toISOString();return next;
}
export function replaceBank(record,incoming){validateBank(incoming);return {...structuredClone(record),bank:structuredClone(incoming),session:null,updatedAt:new Date().toISOString()}}
export function renameCourse(record,name){const next=structuredClone(record);next.bank.course.name=name.trim();validateBank(next.bank);next.updatedAt=new Date().toISOString();return next}
