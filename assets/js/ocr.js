export async function readReceipt(file) {
  const {createWorker}=await import('tesseract.js')
  const worker=await createWorker('por',1,{
    workerPath:'/ocr/worker.min.js',
    corePath:'/ocr/tesseract-core-lstm.wasm.js',
    langPath:'/ocr',
    cacheMethod:'none'
  })
  try {
    const {data:{text}}=await worker.recognize(file)
    const matches=[...text.matchAll(/(?:R\$\s*)?\b(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})\b/g)]
    const amounts=[...new Set(matches.map(match=>Number(match[1].replaceAll('.','')+'.'+match[2])))]
    const datePattern=text.match(/\b(\d{2})[\/.\-](\d{2})[\/.\-](\d{4})\b/)
    const date=datePattern ? `${datePattern[3]}-${datePattern[2]}-${datePattern[1]}` : ''
    return {amount:amounts.length===1?amounts[0]:null,date,count:amounts.length}
  } finally {
    await worker.terminate()
  }
}
