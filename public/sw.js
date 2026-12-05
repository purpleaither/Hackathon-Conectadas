const cacheName = 'credela-v1'
const shell = ['/', '/icon.svg','/icon-192.png','/icon-512.png','/mascote-cachorrinho.png','/mascote-cachorrinho.webp','/licenca-mascote.txt','/manifest.webmanifest']
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const response=await fetch('/offline-assets.json',{cache:'no-store'})
  if (!response.ok) throw new Error('Lista de arquivos indisponível.')
  const assets=await response.json()
  await (await caches.open(cacheName)).addAll([...shell,...assets])
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const name of await caches.keys()) if(name.startsWith('credela-') && name!==cacheName) await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if (url.origin!==self.location.origin || event.request.method!=='GET' || url.pathname.startsWith('/api/')) return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    if (event.request.mode==='navigate') {
      try { return await fetch(event.request) } catch { return await cache.match('/') }
    }
    return await cache.match(event.request) || await fetch(event.request)
  })())
})
