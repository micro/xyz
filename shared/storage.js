// Mu seeds localStorage with this viewer's app data before the app starts.
// Use the acknowledged SDK for writes so server failures are visible.
const xyzMemory=new Map();let xyzWrites=Promise.resolve();
function xyzRead(key,fallback,valid){try{const raw=xyzMemory.has(key)?xyzMemory.get(key):localStorage.getItem('xyz:'+key);if(raw===null)return fallback;const value=JSON.parse(raw);return valid(value)?value:fallback}catch(_){return fallback}}
function xyzStatus(message){const status=document.getElementById('save-status');if(status)status.textContent=message}
function xyzSave(key,value){try{const raw=JSON.stringify(value);if(encodeURIComponent(raw).replace(/%[A-F\d]{2}|./g,'x').length>62000)throw Error('Storage limit');xyzMemory.set(key,raw);if(window.mu?.store){xyzStatus('Saving…');xyzWrites=xyzWrites.then(()=>window.mu.store.set('xyz:'+key,raw)).then(()=>xyzStatus('')).catch(()=>xyzStatus('Changes could not be saved. Keep this page open and try again.'));return xyzWrites}localStorage.setItem('xyz:'+key,raw);xyzStatus('');return true}catch(_){xyzStatus('Changes could not be saved. Storage may be full. Keep this page open and try again.');return false}}
