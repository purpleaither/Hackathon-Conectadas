import { seed } from './data.js'

let database
let metadata
let activeSync
let data
let connection = 'Conectando'
let conflict = null
const change = new EventTarget()
const notify = label => {connection=label;change.dispatchEvent(new Event('status'))}
const open = () => new Promise((resolve,reject)=>{
  const request=indexedDB.open('credela-demo',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('workspace')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
})
function record(mode,key,value) {
  return new Promise((resolve,reject)=>{
    const transaction=database.transaction('workspace',mode)
    const store=transaction.objectStore('workspace')
    const request=mode==='readonly' ? store.get(key) : store.put(value,key)
    transaction.oncomplete=()=>resolve(request.result)
    transaction.onerror=()=>reject(transaction.error)
    transaction.onabort=()=>reject(transaction.error)
  })
}
const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),byte=>byte.toString(16).padStart(2,'0')).join('')
export async function init() {
  database=await open()
  metadata=await record('readonly','local')
  if (!metadata) {
    metadata={key:secret(),revision:0,dirty:true,mutation:crypto.randomUUID(),state:seed()}
    await record('readwrite','local',metadata)
  }
  data=metadata.state
  window.addEventListener('online',()=>sync())
  window.addEventListener('offline',()=>notify('Sem conexão · dados neste aparelho'))
  return data
}
export const status=()=>connection
export const getConflict=()=>conflict
export const onStatus=callback=>change.addEventListener('status',callback)
export async function save() {
  metadata={...metadata,state:structuredClone(data),dirty:true,mutation:crypto.randomUUID()}
  await record('readwrite','local',metadata)
  notify('Salvo neste aparelho · sincronização pendente')
  void sync()
}
export function sync() {
  if (activeSync) return activeSync
  activeSync=performSync().finally(()=>{activeSync=null
    if (metadata.dirty && !conflict && connection==='Em dia') void sync()
  })
  return activeSync
}
async function performSync() {
  if (!navigator.onLine) return notify('Sem conexão · dados neste aparelho')
  if (!metadata.dirty) return notify('Em dia')
  const current=metadata
  try {
    const response=await fetch('/api/session',{method:'PUT',headers:{Authorization:'Bearer '+current.key,'Content-Type':'application/json'},body:JSON.stringify({state:current.state,revision:current.revision,mutation:current.mutation}),signal:AbortSignal.timeout(6000)})
    if (response.status===409) {conflict=await response.json(); return notify('Conflito de sincronização · revisar em Configurações')}
    if (!response.ok) throw new Error('sync')
    const result=await response.json()
    const changed=metadata.mutation!==current.mutation
    metadata={...metadata,revision:result.revision,dirty:changed}
    await record('readwrite','local',metadata)
    notify('Em dia')
  } catch { notify('Sincronização pendente · dados neste aparelho') }
}
export async function resolveConflict(choice) {
  if (!conflict || !['local','remote'].includes(choice)) return
  if (choice==='remote' && conflict.state) Object.assign(data,conflict.state)
  metadata={...metadata,revision:conflict.revision}
  conflict=null
  await save()
}
export async function reset() {
  if (activeSync) await activeSync
  if (metadata.revision || conflict) {
    const response=await fetch('/api/session',{method:'DELETE',headers:{Authorization:'Bearer '+metadata.key},signal:AbortSignal.timeout(6000)})
    if (!response.ok) throw new Error('Falha ao excluir a cópia sincronizada.')
  }
  Object.assign(data,seed())
  metadata={key:secret(),revision:0,dirty:false,mutation:crypto.randomUUID(),state:data}
  await record('readwrite','local',metadata)
  conflict=null
  notify('Dados de demonstração restaurados')
}
