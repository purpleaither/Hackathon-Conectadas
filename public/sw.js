const cacheName = 'credela-v1'
const shell = ['/', '/icon.svg','/icon-192.png','/icon-512.png','/mascote-cachorrinho.png','/mascote-cachorrinho.webp','/licenca-mascote.txt','/manifest.webmanifest']
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const response=await fetch('/offline-assets.json',{cache:'no-store'})
  if (!response.ok) throw new Error('Lista de arquivos indisponível.')
  const assets=await response.json()
  const requests=[...shell,...assets].map(path=>new Request(path,{cache:'reload'}))
  await (await caches.open(cacheName)).addAll(requests)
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
    // Older tabs may still ask for the previous mascot.
    if (url.pathname==='/mascote-corujinha.png') {
      return await cache.match('/mascote-cachorrinho.png') || await fetch('/mascote-cachorrinho.png')
    }
    if (event.request.mode==='navigate') {
      try { return await fetch(event.request,{cache:'no-store'}) } catch { return await cache.match('/') }
    }
    return await cache.match(event.request) || await fetch(event.request)
  })())
})
