// Each course is stored atomically with its bank, current session and history.
// This interface can later be implemented by a cloud storage adapter.
const DB_NAME='exam-preparation-v1',STORE='courses',VERSION=1;
export function openDatabase(indexedDB=globalThis.indexedDB){return new Promise((resolve,reject)=>{
 if(!indexedDB){reject(Error('IndexedDB bu tarayıcıda kullanılamıyor.'));return}
 const req=indexedDB.open(DB_NAME,VERSION);
 req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'id'})};
 req.onerror=()=>reject(req.error||Error('Veritabanı açılamadı.'));
 req.onblocked=()=>reject(Error('Veritabanı başka bir sekmede açık. Diğer sekmeyi kapatıp yenileyin.'));
 req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();resolve(db)}
})}
function transaction(db,mode,action){return new Promise((resolve,reject)=>{
 let tx,result;try{tx=db.transaction(STORE,mode);const request=action(tx.objectStore(STORE));request.onsuccess=()=>{result=request.result};request.onerror=()=>{/* transaction abort reports error */};}catch(e){reject(e);return}
 tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error||Error('Veritabanına yazılamadı.'));tx.onabort=()=>reject(tx.error||Error('Veritabanı işlemi iptal edildi.'));
})}
export function createStorage(db){return {
 list:()=>transaction(db,'readonly',s=>s.getAll()),
 put:record=>transaction(db,'readwrite',s=>s.put(record)),
 remove:id=>transaction(db,'readwrite',s=>s.delete(id)),
 close:()=>db.close()
}}
