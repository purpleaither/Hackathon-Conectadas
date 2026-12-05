import { createServer } from 'node:http'
import { readFile, writeFile, mkdir, rename, unlink } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { createHash, randomUUID } from 'node:crypto'

const dev = process.argv.includes('--dev')
const vite = dev ? await (await import('vite')).createServer({server:{middlewareMode:true},appType:'spa'}) : null
const root = resolve('dist')
const storage = resolve(process.env.CREDELA_DATA_DIR ?? '.data')
const revisions = new Map()
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2'}
const env = process.env
const maxBody = 750_000
const ocrAssets = {
  '/ocr/worker.min.js':'tesseract.js/dist/worker.min.js',
  '/ocr/tesseract-core-lstm.wasm.js':'tesseract.js-core/tesseract-core-lstm.wasm.js',
  '/ocr/tesseract-core-lstm.wasm':'tesseract.js-core/tesseract-core-lstm.wasm',
  '/ocr/por.traineddata.gz':'@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz'
}

function json(response,status,body) {
  response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  response.end(JSON.stringify(body))
}
async function readJSON(request) {
  const chunks=[]
  let size=0
  for await (const chunk of request) {
    size += chunk.length
    if (size > maxBody) throw Object.assign(new Error('Limite de dados excedido.'),{status:413})
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString()) }
  catch { throw Object.assign(new Error('Dados inválidos.'),{status:400}) }
}
async function upstream(url, init = {}) {
  const response = await fetch(url,{...init,signal:AbortSignal.timeout(6500)})
  if (!response.ok) throw new Error('Serviço indisponível.')
  return response.json()
}
const synthetic = () => ({mode:'synthetic',transactions:[
  {id:'pluggy-fic-104',description:'Costura · extrato fictício',amount:220,type:'income',date:new Date().toISOString().slice(0,10)},
  {id:'pluggy-fic-105',description:'Material · extrato fictício',amount:78.9,type:'expense',date:new Date().toISOString().slice(0,10)}
]})
async function pluggy() {
  if (env.PLUGGY_SANDBOX_CONFIRMED !== 'true' || !env.PLUGGY_CLIENT_ID || !env.PLUGGY_CLIENT_SECRET || !env.PLUGGY_SANDBOX_ACCOUNT_ID) return synthetic()
  const base='https://api.pluggy.ai'
  const auth=await upstream(base+'/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({clientId:env.PLUGGY_CLIENT_ID,clientSecret:env.PLUGGY_CLIENT_SECRET})})
  const headers={'X-API-KEY':auth.apiKey}
  const account=await upstream(base+'/accounts/'+encodeURIComponent(env.PLUGGY_SANDBOX_ACCOUNT_ID),{headers})
  const item=await upstream(base+'/items/'+encodeURIComponent(account.itemId),{headers})
  if (item.connector?.isSandbox !== true) throw new Error('Conector fora do sandbox.')
  const result=await upstream(base+'/transactions?accountId='+encodeURIComponent(account.id)+'&pageSize=100',{headers})
  return {mode:'sandbox',transactions:result.results.map(row => ({id:'pluggy-'+row.id,description:row.description,amount:Math.abs(row.amount),type:row.amount >= 0 ? 'income' : 'expense',date:row.date.slice(0,10)}))}
}
async function asaas(amount, method) {
  if (!env.ASAAS_SANDBOX_KEY || !env.ASAAS_SANDBOX_CUSTOMER_ID) return {mode:'synthetic',id:'asaas-fic-'+randomUUID(),status:'RECEIVED'}
  const base='https://api-sandbox.asaas.com/v3'
  const headers={'Content-Type':'application/json',access_token:env.ASAAS_SANDBOX_KEY}
  const payment=await upstream(base+'/payments',{method:'POST',headers,body:JSON.stringify({customer:env.ASAAS_SANDBOX_CUSTOMER_ID,billingType:method==='Boleto'?'BOLETO':'PIX',value:amount,dueDate:new Date().toISOString().slice(0,10),description:'CredEla · cobrança fictícia'})})
  return {mode:'sandbox',id:payment.id,status:payment.status}
}
async function session(request,response) {
  const key = request.headers.authorization?.match(/^Bearer ([a-f\d]{64})$/i)?.[1]
  if (!key) return json(response,401,{error:'Sessão demonstrativa inválida.'})
  const identity = createHash('sha256').update(key).digest('hex')
  const file=resolve(storage,identity+'.json')
  const incoming=request.method === 'PUT' ? await readJSON(request) : null
  const previous=revisions.get(identity) ?? Promise.resolve()
  const operation=previous.catch(()=>{}).then(async()=>{
    const value=await readFile(file,'utf8').then(JSON.parse,error=>{if(error.code!=='ENOENT') throw error;return {revision:0,state:null,mutation:null}})
    if (request.method === 'GET') return json(response,200,value)
    if (request.method === 'DELETE') {
      await unlink(file).catch(error=>{if(error.code!=='ENOENT') throw error})
      return json(response,200,{deleted:true})
    }
    if (request.method !== 'PUT') return json(response,405,{error:'Método indisponível.'})
    if (!incoming || !Number.isInteger(incoming.revision) || typeof incoming.mutation!=='string' || !Array.isArray(incoming.state?.transactions)) return json(response,400,{error:'Registros inválidos.'})
    if (incoming.mutation === value.mutation) return json(response,200,{revision:value.revision})
    if (incoming.revision !== value.revision) return json(response,409,value)
    await mkdir(storage,{recursive:true,mode:0o700})
    const next={revision:value.revision+1,state:incoming.state,mutation:incoming.mutation}
    const temp=file+'.'+randomUUID()
    await writeFile(temp,JSON.stringify(next),{mode:0o600})
    await rename(temp,file)
    return json(response,200,{revision:next.revision})
  })
  revisions.set(identity,operation)
  try { await operation } finally { if(revisions.get(identity)===operation) revisions.delete(identity) }
}
async function handler(request,response) {
  const {pathname}=new URL(request.url,'http://localhost')
  if (pathname.startsWith('/api/')) {
    try {
      if (pathname==='/api/session') return await session(request,response)
      if (pathname==='/api/pluggy' && request.method==='GET') return json(response,200,await pluggy().catch(()=>({...synthetic(),fallback:true})))
      if (pathname==='/api/asaas' && request.method==='POST') {
        const {amount,method}=await readJSON(request)
        if (!Number.isFinite(amount) || amount < 5 || amount > 100000 || !['Pix','Boleto'].includes(method)) return json(response,400,{error:'Informe um valor de R$ 5 a R$ 100.000 e selecione Pix ou boleto.'})
        return json(response,200,await asaas(amount,method))
      }
      if (pathname==='/api/asaas/confirm' && request.method==='POST') {
        const {id}=await readJSON(request)
        if (!env.ASAAS_SANDBOX_KEY || typeof id!=='string' || !/^pay_[a-zA-Z0-9]+$/.test(id)) return json(response,400,{error:'Cobrança sandbox inválida.'})
        const confirmed=await upstream('https://api-sandbox.asaas.com/v3/sandbox/payment/'+encodeURIComponent(id)+'/confirm',{
          method:'POST',headers:{access_token:env.ASAAS_SANDBOX_KEY}
        })
        return json(response,200,{id:confirmed.id,status:confirmed.status})
      }
      if (pathname==='/api/rates' && request.method==='GET') {
        const sources=[['20723','Capital de giro PJ acima de 365 dias'],['20724','Capital de giro rotativo PJ']]
        const items=await Promise.all(sources.map(async ([code,name])=>{
          const data=await upstream(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${code}/dados/ultimos/1?formato=json`)
          return {name,code,date:data[0].data,value:data[0].valor,unit:'% a.a.'}
        }))
        return json(response,200,{items})
      }
      return json(response,404,{error:'Recurso indisponível.'})
    } catch(error) { return json(response,error.status || 502,{error:error.status ? error.message : 'Integração indisponível no momento.'}) }
  }
  const ocrAsset=Object.hasOwn(ocrAssets,pathname) && ocrAssets[pathname]
  if (ocrAsset) {
    const content=await readFile(resolve('node_modules',ocrAsset))
    const contentType=pathname.endsWith('.wasm') ? 'application/wasm' : mime[extname(pathname)] || 'application/octet-stream'
    response.writeHead(200,{'Content-Type':contentType,'Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'})
    return response.end(content)
  }
  if (pathname==='/mascote-corujinha.png') {
    return response.writeHead(307,{'Location':'/mascote-cachorrinho.png','Cache-Control':'no-store'}).end()
  }
  if (vite) return vite.middlewares(request,response)
  const file=resolve(root,'.'+decodeURIComponent(pathname))
  if (file!==root && !file.startsWith(root+sep)) return response.writeHead(403).end()
  if (pathname==='/offline-assets.json') {
    const manifest=JSON.parse(await readFile(resolve(root,'.vite/manifest.json'),'utf8'))
    const assets=Object.values(manifest).flatMap(item=>[item.file,...(item.css || []),...(item.assets || [])])
    return json(response,200,[...new Set(assets.map(item=>'/'+item))])
  }
  const page = pathname==='/' || pathname==='/aprender'
  const target = page ? resolve(root,'index.html') : file
  try {
    const content=await readFile(target)
    const extension=extname(target)
    const cacheControl=page || pathname==='/sw.js' ? 'no-store' :
      target.includes(sep+'assets'+sep) ? 'public, max-age=31536000, immutable' : 'no-cache'
    response.writeHead(200,{'Content-Type':mime[extension] || 'application/octet-stream','Cache-Control':cacheControl,'X-Content-Type-Options':'nosniff'})
    response.end(content)
  } catch { response.writeHead(404).end('Página não encontrada') }
}
const port=Number(env.PORT || 3000)
createServer((request,response)=>handler(request,response).catch(()=>{if(!response.headersSent) json(response,500,{error:'Serviço indisponível.'});else response.end()}))
  .listen(port,'0.0.0.0',()=>console.log(`CredEla em http://localhost:${port}`))
