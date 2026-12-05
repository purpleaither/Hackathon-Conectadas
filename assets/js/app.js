import * as store from './store.js'
import { categories, today, originNames } from './data.js'
import { icon } from './icons.js'
import { alternatives, duplicateTransaction, evidenceMatches, loanSchedule, monthDate, passport, project, suggest, VERSION } from './finance.js'
import { action, dateText, details, esc, field, form, link, money, note, numeric, stats, table } from './ui.js'
import { home } from '../../pages/home.js'
import { finances, transactionFields } from '../../pages/finances.js'
import { planning } from '../../pages/planning.js'
import { creditPage } from '../../pages/credit.js'
import { missions } from './learning.js'
import { learningPage } from '../../pages/learning.js'
import { accessFields, glossaryContent, rightsPage, settings } from '../../pages/more.js'

const nav = [
  ['inicio','Início','home'],['aprendizado','Missões','book'],['financas','Finanças','wallet'],['planejamento','Planejamento','target'],
  ['credito','Meu crédito','credit'],['direitos','Meus direitos','shield'],['configuracoes','Configurações','settings']
]
const journey = [
  ['Conferir o caixa','financas'],
  ['Separar os gastos da casa','financas/casa'],
  ['Definir um objetivo','planejamento/objetivo'],
  ['Testar um imprevisto','planejamento/cenarios'],
  ['Comparar como financiar o objetivo','credito/comparar'],
  ['Simular parcelas','credito/linhas'],
  ['Revisar documentos','credito/preparacao'],
  ['Conferir vencimentos','planejamento/calendario']
]
const journeyRoute=step=>`${journey[step][1]}?etapa=${step+1}`
const routes = new Set(nav.map(([id])=>id).concat(
  ['financas/movimentacoes','financas/casa','financas/conciliacao','planejamento/objetivo','planejamento/cenarios','planejamento/precos','planejamento/calendario','planejamento/contingencia','credito/comparar','credito/linhas','credito/preparacao','credito/passaporte','credito/dividas','credito/acompanhamento','direitos/atendimento','direitos/orientacoes','direitos/beneficio',...missions.map(mission=>`aprendizado/${mission.id}`)]
))
const main=document.querySelector('main')
const sidebar=document.querySelector('#sidebar')
const topbar=document.querySelector('#topbar')
const navigation=document.querySelector('#navigation')
const modal=document.querySelector('#modal')
const live=document.querySelector('#announcement')
const scheme=matchMedia('(prefers-color-scheme: dark)')
const voiceRecognition=window.SpeechRecognition || window.webkitSpeechRecognition
const preferenceDefaults={theme:'system',size:'normal',contrast:false,reduced:false,simple:false,collapsed:false}
let prefs={...preferenceDefaults}
try { prefs={...prefs,...JSON.parse(localStorage.getItem('credela-interface') || '{}')} } catch { /* defaults */ }
let state
let route
let chart
let restoreFocus
let menuTrigger
let lastAccessAction=''

const announce=message=>{live.textContent='';requestAnimationFrame(()=>{live.textContent=message})}
function routeFromHash() {
  const [id]=location.hash.slice(1).split('?')
  const fallback=location.pathname==='/aprender' ? 'aprendizado' : 'inicio'
  return routes.has(id) ? id : fallback
}
function inJourney() {
  const [,query]=location.hash.split('?')
  const {step,done}=state.journey
  return !done && route===journey[step][1] && new URLSearchParams(query).get('etapa')===String(step+1)
}
const go=id=>{location.hash=id}
function preferenceTheme() {
  const root=document.documentElement
  root.dataset.theme=prefs.theme==='system'?(scheme.matches?'dark':'light'):prefs.theme
  for (const key of ['size','contrast','reduced','collapsed']) root.dataset[key]=prefs[key]
}
function savePrefs() {
  try { localStorage.setItem('credela-interface',JSON.stringify(prefs)) } catch { /* use for this visit */ }
  preferenceTheme()
}
preferenceTheme()
scheme.addEventListener('change',()=>{preferenceTheme();drawChart()})

function logo() {
  return '<a href="#inicio" class="brand" aria-label="CredEla, início"><span class="brand-word">CredEla</span><span class="brand-mini" aria-hidden="true">C</span></a>'
}
function navLinks() {
  return `<nav class="side-links" aria-label="Navegação principal">${nav.map(([id,label,symbol])=>`<a href="#${id}" aria-label="${label}" title="${label}" ${route===id?'aria-current="page"':route.startsWith(id+'/')?'aria-current="location"':''}>${icon(symbol)}<span class="nav-text">${label}</span></a>`).join('')}</nav>`
}
function iconButton(symbol,label,id,extra='') {
  return `<button class="icon-button" type="button" aria-label="${label}" title="${label}" data-action="${id}" ${extra}>${icon(symbol,22)}</button>`
}
function chrome() {
  sidebar.innerHTML=`<div class="brand-row">${logo()}${iconButton('collapse',prefs.collapsed?'Expandir menu lateral':'Recolher menu lateral','collapse')}</div>${navLinks()}
    <div class="side-bottom"><div><button type="button" data-action="glossary" aria-label="Glossário e ajuda">${icon('book')}<span class="nav-text">Glossário e ajuda</span></button>
    <div class="profile"><span class="avatar" aria-hidden="true">AA</span><span class="profile-text"><strong>${esc(state.workspaceName)}</strong><small>Perfil de demonstração</small></span></div></div></div>`
  topbar.innerHTML=`<div class="topbar-left">${iconButton('menu','Abrir menu principal','menu','aria-haspopup="dialog" aria-controls="navigation"').replace('icon-button','icon-button mobile-toggle')}</div>
    <div class="topbar-right"><span class="demo-label">${icon('info',15)} Dados fictícios</span>${iconButton('access','Menu de acessibilidade','access','aria-haspopup="dialog"')}</div>`
  navigation.innerHTML=`<div class="modal-heading">${logo()}${iconButton('close','Fechar menu','close-menu')}</div>${navLinks()}<div class="side-bottom"><button type="button" data-action="glossary">${icon('book')}<span>Glossário e ajuda</span></button></div>`
}
function render({focus=false,keep=false}={}) {
  const current=route.split('/')[0]
  const open=keep ? [...main.querySelectorAll('details')].map(el=>el.open) : []
  const focused=keep && document.activeElement
  const activeForm=focused && main.contains(focused) ? focused.closest('form[data-form]') : null
  const controlIndex=activeForm ? [...activeForm.elements].indexOf(focused) : -1
  const pages={inicio:()=>home(state,prefs,nav.slice(1)),financas:()=>finances(state,route),planejamento:()=>planning(state,route),credito:()=>creditPage(state,route),direitos:()=>rightsPage(state,route),aprendizado:()=>learningPage(state,route,prefs),configuracoes:()=>settings(prefs,store.status(),store.getConflict())}
  const activeJourney=inJourney()
  main.innerHTML=pages[current]()+(activeJourney?journeyActions():'')
  const heading=main.querySelector('h1')
  if(current!=='inicio' && !activeJourney) {
    heading.closest('.page-heading').insertAdjacentHTML('afterend',journeyEntry())
  }
  document.title=`${heading.textContent} · CredEla`
  if (keep) main.querySelectorAll('details').forEach((el,index)=>{if(open[index]!==undefined) el.open=open[index]})
  if(controlIndex>=0) {
    const replacement=main.querySelector(`[data-form="${activeForm.dataset.form}"]`)
    replacement?.elements[controlIndex]?.focus({preventScroll:true})
  }
  if(focus) {
    heading.tabIndex=-1
    heading.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
  void drawChart()
}
async function drawChart() {
  chart?.destroy()
  chart=null
  const canvas=document.querySelector('#cash-chart')
  if (!canvas || !state) return
  const {Chart,registerables}=await import('chart.js')
  if (!canvas.isConnected || chart) return
  Chart.register(...registerables)
  const base=project(state)
  const adverse=project(state,{events:state.events})
  const colors=getComputedStyle(document.documentElement)
  chart=new Chart(canvas,{type:'line',data:{labels:base.rows.map((_,i)=>`Mês ${i+1}`),datasets:[
    {label:'Sem imprevistos',data:base.rows.map(x=>x.business),borderColor:colors.getPropertyValue('--positive'),pointRadius:2,borderWidth:2},
    {label:'Com imprevistos',data:adverse.rows.map(x=>x.business),borderColor:colors.getPropertyValue('--primary'),borderDash:[6,4],pointRadius:2,borderWidth:2}
  ]},options:{responsive:true,maintainAspectRatio:false,animation:false,color:colors.getPropertyValue('--text'),plugins:{legend:{labels:{color:colors.getPropertyValue('--text')}}},scales:{x:{ticks:{color:colors.getPropertyValue('--muted')},grid:{display:false}},y:{ticks:{color:colors.getPropertyValue('--muted'),callback:money},grid:{color:colors.getPropertyValue('--border')}}}}})
}

function show(title,body,{focus=true}={}) {
  if (!modal.open) restoreFocus=document.activeElement
  modal.innerHTML=`<div class="modal-heading"><h2 id="modal-title" tabindex="-1">${title}</h2>${iconButton('close','Fechar janela','close-modal')}</div>${body}`
  if (!modal.open) modal.showModal()
  if (focus) modal.querySelector('#modal-title').focus()
}
modal.addEventListener('close',()=>{
  if (restoreFocus?.isConnected) restoreFocus.focus()
  else if (lastAccessAction==='access') topbar.querySelector('[data-action=access]')?.focus()
  else main.focus({preventScroll:true})
  lastAccessAction=''
})
navigation.addEventListener('close',()=>{if(menuTrigger?.isConnected) menuTrigger.focus()})
function transactionDialog(row={},id='transaction') {
  show(row.id?'Editar movimentação':'Registrar movimentação fictícia',`
    ${form(id,transactionFields(row,Boolean(voiceRecognition)),'Revisar lançamento',row.id?`data-id="${esc(row.id)}"`:'')}
    ${row.id?action('Excluir lançamento','delete-transaction','text','',`data-id="${esc(row.id)}"`):''}`)
}
function entries(formElement) {
  return Object.fromEntries([...formElement.querySelectorAll('[name]')].map(input=>[input.name,input.type==='checkbox'?input.checked:input.type==='number'?Number(input.value):input.value.trim()]))
}
function errorAt(formElement,message) {
  const error=formElement.querySelector('.form-error')
  if (!error) return announce(message)
  error.hidden=false
  error.textContent=message
}
async function commit(message,{close=true}={}) {
  await store.save()
  render({keep:true})
  if(close && modal.open) modal.close()
  announce(message)
}
async function request(url,init) {
  const response=await fetch(url,{...init,signal:AbortSignal.timeout(8500)})
  const result=await response.json()
  if(!response.ok) throw new Error(result.error || 'Serviço indisponível.')
  return result
}
function journeyActions() {
  const {step}=state.journey
  const last=step===journey.length-1
  return `<nav class="journey-actions" aria-label="Jornada"><span>Etapa ${step+1} de ${journey.length}</span>
    <div class="action-row">${link('Retomar depois','inicio','text')}${action(last?'Concluir jornada':'Concluir etapa','journey-next','primary','arrow')}</div>
  </nav>`
}
function journeyEntry() {
  const {step,done}=state.journey
  if(done) return route==='planejamento' ? `<div class="journey-entry no-print">${action('Revisar etapas','journey','text','book')}</div>` : ''
  const [label,destination]=journey[step]
  if(route!==destination && route!==destination.split('/')[0]) return ''
  return `<div class="journey-entry no-print"><span>Roteiro financeiro</span>${link(label,journeyRoute(step),'text','arrow')}</div>`
}
function journeyDialog() {
  show('Etapas da jornada',`<ol>${journey.map(([label,destination])=>`<li><a href="#${destination}" data-close-dialog>${label}</a></li>`).join('')}</ol>`)
}
function actionDialog(id,label,body,confirmLabel='Confirmar') {
  show(label,`${body}<div class="action-row">${action('Voltar','close-modal')}${action(confirmLabel,id,'primary')}</div>`)
}
function debtDialog(debt) {
  if (!debt) return
  show('Simular renegociação ou portabilidade',`<p>${esc(debt.name)} · saldo informado ${money(debt.balance)}</p>
  ${form('renegotiate',numeric('Novo prazo em meses','months',debt.remaining-debt.paid,{min:1,max:60,step:1})+
    numeric('Novos juros mensais (%)','rate',debt.rate,{max:100})+numeric('Custos adicionais (R$)','fee',0)+field('Primeiro vencimento','due',monthDate(today(),1),{type:'date'}),'Comparar opções',`data-id="${esc(debt.id)}"`)}
  <div id="debt-results" role="status"></div>`)
}
function operationDialog(operation) {
  if (!operation) return
  show('Operação simulada',`<p>${esc(operation.name)} · Principal ${money(operation.principal)}</p>
  ${table('Parcelas simuladas',['Vencimento','Valor','Situação'],operation.installments.map((item,index)=>[dateText(item.date),money(item.amount),index<operation.paid?'Paga':'Pendente']))}
  ${operation.paid<operation.installments.length?action('Registrar pagamento da próxima parcela','pay-operation','secondary','',`data-id="${esc(operation.id)}"`):''}
  ${form('observed',numeric('Ganho mensal observado (R$)','observed',operation.observed,{min:-10000000}),'Salvar resultado',`data-id="${esc(operation.id)}"`)}`)
}
async function payment(row,kind) {
  if (!row) return
  const next=kind==='debt'?{amount:Math.min(row.balance+row.balance*row.rate/100,row.installment),date:monthDate(row.due,row.paid)}:row.installments[row.paid]
  if (!next || !(next.amount>0)) return
  show('Revisar pagamento simulado',`<p>${esc(row.name)} · vencimento em ${dateText(next.date)} · ${money(next.amount)}</p>${form('payment',field('Data de pagamento','date',today(),{type:'date',max:today()}),'Confirmar pagamento',`data-id="${esc(row.id)}" data-kind="${kind}"`)}`)
}

function focusMissionResult() {
  const heading=main.querySelector('.mission-result h2')
  if(heading) {heading.tabIndex=-1;heading.focus()}
}

function playMascotReaction(companion,reaction,message) {
  const mascot=companion.querySelector('.learning-mascot')
  const next=mascot.cloneNode(true)
  next.classList.remove('is-petted','is-fed')
  next.classList.add(reaction)
  mascot.replaceWith(next)
  const feedback=companion.querySelector('.mascot-feedback')
  feedback.textContent=message
  return feedback
}

let confirmedTransaction
let pendingPayment
const handlers = {
  menu:(_,element)=>{menuTrigger=element;navigation.showModal();navigation.querySelector('[data-action=close-menu]').focus()},
  'close-menu':()=>navigation.close(),
  'close-modal':()=>modal.close(),
  collapse:()=>{prefs.collapsed=!prefs.collapsed;savePrefs();chrome();sidebar.querySelector('[data-action=collapse]').focus()},
  access:()=>{lastAccessAction='access';show('Acessibilidade',form('access',accessFields(prefs),'Aplicar preferências')+
    `<div class="action-row">${action('Ler página em voz alta','speak')}${action('Parar leitura','stop-speech')}</div>`)},
  glossary:()=>{if(navigation.open) navigation.close();show('Glossário e ajuda',glossaryContent())},
  speak:()=>{if(!('speechSynthesis' in window)) return announce('Leitura por voz indisponível neste navegador.');speechSynthesis.cancel();const text=new SpeechSynthesisUtterance(main.innerText);text.lang='pt-BR';speechSynthesis.speak(text);announce('Leitura iniciada.')},
  'stop-speech':()=>{window.speechSynthesis?.cancel();announce('Leitura interrompida.')},
  journey:journeyDialog,
  'journey-next':async(_,button)=>{
    if(!inJourney()) return
    button.disabled=true
    const previous={...state.journey}
    const step=previous.step+1
    const done=step===journey.length
    state.journey=done?{...previous,done:true}:{step,done:false}
    try {
      await store.save()
    } catch(error) {
      state.journey=previous
      button.disabled=false
      throw error
    }
    if(route===journey[previous.step][1] && button.isConnected) go(done?'inicio':journeyRoute(step))
    announce(done?'Jornada concluída.':'Etapa concluída.')
  },
  'mission-complete':async(id,button)=>{
    const saved=state.learning?.[id]
    if(!saved?.choice || saved.completed || route!==`aprendizado/${id}`) return
    button.disabled=true
    saved.completed=true
    try { await store.save() }
    catch(error) { saved.completed=false;button.disabled=false;throw error }
    if(button.isConnected) {
      render({keep:true})
      focusMissionResult()
    } else {
      announce('Missão concluída.')
    }
  },
  'mascot-pet':(_,button)=>{
    playMascotReaction(button.closest('.mascot-companion'),'is-petted','Carinho recebido!')
  },
  'mascot-feed':async(id,button)=>{
    const saved=state.learning?.[id]
    if(!saved?.completed || saved.biscuitGiven || route!==`aprendizado/${id}`) return
    button.disabled=true
    saved.biscuitGiven=true
    try { await store.save() }
    catch(error) { saved.biscuitGiven=false;button.disabled=false;throw error }
    if(button.isConnected) {
      render({keep:true})
      const feedback=playMascotReaction(main.querySelector('.mission-result .mascot-companion'),'is-fed','Biscoito entregue!')
      feedback.tabIndex=-1
      feedback.focus()
    }
  },
  'new-sale':()=>transactionDialog({type:'income',scope:'business',category:'Vendas'}),
  'new-transaction':()=>transactionDialog(),
  'edit-transaction':id=>{const item=state.transactions.find(x=>x.id===id);if(item) transactionDialog(item)},
  'delete-transaction':id=>{const item=state.transactions.find(x=>x.id===id);if(item) show('Excluir lançamento?',`<p>${esc(item.description)} · ${money(item.amount)}</p>${form('delete-transaction','','Excluir lançamento',`data-id="${esc(id)}"`)}`)},
  suggest:(_,element)=>{
    const formElement=element.closest('form')
    const values=entries(formElement)
    const result=suggest(values.description,values.category,state.transactions)
    if(result) {formElement.elements.scope.value=result;showMixedShare(formElement.elements.scope);announce('Confira a finalidade sugerida.')}
    else errorAt(formElement,'A finalidade é ambígua. Escolha Casa, Negócio ou Mista.')
  },
  voice:(_,element)=>{
    if(!voiceRecognition || !navigator.onLine) return announce('Use a descrição por texto quando a voz estiver indisponível.')
    const input=element.closest('form').elements.description
    const recognition=new voiceRecognition()
    recognition.lang='pt-BR'
    recognition.onresult=event=>{input.value=event.results[0][0].transcript.slice(0,100);announce('Descrição preenchida. Revise o texto.')}
    recognition.onerror=()=>announce('Não foi possível ouvir. Use a descrição por texto.')
    recognition.start()
  },
  'transaction-back':()=>{if(confirmedTransaction) transactionDialog(confirmedTransaction.record)},
  'confirm-transaction':async()=>{
    if (!confirmedTransaction) return
    const {record}=confirmedTransaction
    confirmedTransaction=null
    const index=state.transactions.findIndex(item=>item.id===record.id)
    if(index<0) state.transactions.push(record);else state.transactions[index]=record
    await commit('Movimentação salva.')
  },
  'import-pluggy':async()=>{
    show('Importar extrato fictício','<p role="status">Consultando os dados de demonstração…</p>')
    try {
      const result=await request('/api/pluggy').catch(()=>({mode:'synthetic',fallback:true,transactions:[{id:'pluggy-fic-104',description:'Costura · extrato fictício',amount:220,type:'income',date:today()},{id:'pluggy-fic-105',description:'Material · extrato fictício',amount:78.9,type:'expense',date:today()}]}))
      if(!modal.open || modal.querySelector('h2').textContent!=='Importar extrato fictício') return
      const existing=new Set(state.transactions.map(item=>item.id))
      const fresh=result.transactions.filter(item=>!existing.has(item.id)&&item.amount>0)
      if(!fresh.length) return show('Extrato já importado','<p>Os registros disponíveis já existem no seu extrato.</p>')
      const mode=result.mode==='sandbox'?'Pluggy Sandbox':'Fonte sintética demonstrativa'
      show('Revisar extrato fictício',`<p>${mode}${result.fallback?' · integração indisponível':''}</p>${table('Registros disponíveis',['Descrição','Data','Valor'],fresh.map(item=>[esc(item.description),dateText(item.date),money(item.amount)]))}${action('Confirmar importação','confirm-import','primary')}`)
      pendingPayment={mode,fresh}
    } catch(error) {if(modal.open) show('Falha ao importar',`<p>${esc(error.message)}</p>`)}
  },
  'confirm-import':async()=>{
    if (!pendingPayment?.fresh) return
    const {fresh,mode}=pendingPayment
    pendingPayment=null
    for(const item of fresh) if (!state.transactions.some(row=>row.id===item.id)) state.transactions.push({...item,category:item.type==='income'?'Outras receitas':'Outros',scope:'business',businessShare:100,method:'Extrato',source:'imported',sourceDetail:mode,status:'paid'})
    await commit('Extrato importado. Revise as classificações em Movimentações.')
  },
  asaas:()=>show('Simular cobrança',form('asaas',field('Descrição do pedido fictício','description','')+numeric('Valor (R$)','amount','',{min:5,max:100000})+`<label class="field"><span>Forma de cobrança</span><select name="method"><option>Pix</option><option>Boleto</option></select></label>`,'Simular cobrança')),
  'pay-asaas':async id=>{
    const item=state.transactions.find(row=>row.id===id)
    if(!item || item.status==='paid') return
    if(item.sourceDetail==='sandbox') {
      try {
        await request('/api/asaas/confirm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})})
      } catch(error) {
        show('Sandbox temporariamente indisponível',`<p>${esc(error.message)} A cobrança permanece pendente. Você pode tentar de novo.</p>${action('Tentar confirmar recebimento','pay-asaas','primary','',`data-id="${esc(id)}"`)}`)
        return
      }
    }
    item.status='paid';item.paidOn=today();item.evidence='PAG-FIC-'+item.id.slice(-8)
    await commit('Pagamento fictício confirmado.')
  },
  'remove-event':async id=>{state.events.splice(Number(id),1);await commit('Imprevisto removido.')},
  'reset-events':async()=>{state.events=[];await commit('Cenário-base restaurado.')},
  'save-scenario':async()=>{
    const result=project(state,{events:state.events})
    state.scenarios.push({date:new Date().toLocaleString('pt-BR'),minimum:result.minimum,deficits:result.deficits,events:structuredClone(state.events),assumptions:structuredClone(state.assumptions),version:VERSION})
    await commit('Comparação salva com as hipóteses atuais.')
  },
  rates:async(_,element)=>{
    const output=document.querySelector('#rate-results')
    element.disabled=true;output.textContent='Consultando dados públicos…'
    try {
      const result=await request('/api/rates')
      output.innerHTML=table('Médias públicas do Banco Central',['Modalidade','Data de referência','Taxa'],result.items.map(row=>[esc(row.name),esc(row.date),`${esc(row.value)} ${esc(row.unit)}`]))
    } catch { output.textContent='Consulta indisponível. Use a referência pública abaixo ou as condições demonstrativas acima.' }
    finally {element.disabled=false}
  },
  print:()=>window.print(),
  pdf:async()=>{
    const {jsPDF}=await import('jspdf')
    const report=passport(state)
    const documentPDF=new jsPDF()
    let y=16
    function line(text,{bold=false}={}) {
      documentPDF.setFont('helvetica',bold?'bold':'normal')
      for (const segment of documentPDF.splitTextToSize(text,180)) {
        if(y>280) { documentPDF.addPage();y=16 }
        documentPDF.text(segment,15,y);y+=6
      }
    }
    line('CredEla - Histórico de vendas e pagamentos',{bold:true})
    line('Dados fictícios. Relatório sem validade bancária ou fiscal.')
    line('Emitido em '+dateText(today())+' · Catálogo '+VERSION)
    line('Faturamento registrado: '+money(report.total))
    line('Receita conciliada: '+Math.round(report.coverage*100)+'%')
    line('Cobertura de evidências: '+Math.round(report.evidenceCoverage*100)+'%')
    line(`Pontualidade observada: ${report.onTime} de ${report.observed} pagamentos.`)
    y+=4
    line('Histórico empresarial',{bold:true})
    for (const row of report.rows) line(`${dateText(row.date)} | ${row.category} | ${money(row.amount)} | ${originNames[row.source]} | ${row.evidence?'Conciliado':'Sem evidência'} | Pago: ${dateText(row.paidOn)}`)
    documentPDF.save('CredEla-historico-vendas-pagamentos.pdf')
    announce('PDF demonstrativo gerado.')
  },
  renegotiate:id=>debtDialog(state.debts.find(row=>row.id===id)),
  'pay-debt':id=>payment(state.debts.find(row=>row.id===id),'debt'),
  operation:()=>{
    const residual=alternatives(state).residual
    if (!residual) return show('Operação simulada','<p>A configuração atual não tem necessidade residual de crédito. Revise as alternativas para testar uma operação.</p>')
    actionDialog('confirm-operation','Registrar operação simulada',`<p>Valor líquido simulado ${money(residual)} em ${state.credit.months} meses. O valor e as parcelas entram no gêmeo digital.</p>`)
  },
  'confirm-operation':async()=>{
    const principal=alternatives(state).residual
    if(!principal) return
    const loan=loanSchedule(principal,state.credit.rate,state.credit.months,monthDate(today(),1),state.credit)
    const id=crypto.randomUUID()
    state.operations.push({...loan,id,name:`Crédito fictício ${state.operations.length+1}`,paid:0,observed:0})
    state.transactions.push({id:'credit-'+id,date:today(),description:'Crédito fictício recebido',amount:principal,type:'loan',scope:'business',businessShare:100,category:'Financeiro',method:'Pix',status:'paid',source:'simulated'})
    await commit('Operação simulada registrada.')
  },
  'operation-details':id=>operationDialog(state.operations.find(row=>row.id===id)),
  'pay-operation':id=>payment(state.operations.find(row=>row.id===id),'operation'),
  sync:()=>store.sync(),
  reset:()=>actionDialog('confirm-reset','Limpar seus registros?', '<p>As movimentações, preferências e cenários desta sessão serão substituídos pelo conjunto original da demonstração. Para excluir uma cópia já sincronizada, é necessário estar online.</p>','Limpar registros'),
  'confirm-reset':async()=>{await store.reset();prefs={...preferenceDefaults};savePrefs();modal.close();chrome();render();announce('Dados de demonstração restaurados.')},
  'conflict-local':async()=>{await store.resolveConflict('local');render();announce('Versão deste aparelho mantida.')},
  'conflict-remote':async()=>{await store.resolveConflict('remote');render();announce('Versão sincronizada carregada.')}
}

const forms = {
  mission:async(_,element)=>{
    const mission=missions.find(item=>item.id===element.dataset.id)
    const choice=new FormData(element).get('choice')
    if(!mission || !Object.hasOwn(mission.options,choice)) throw new Error('Escolha uma opção.')
    state.learning ??={}
    const prior=state.learning[mission.id]
    state.learning[mission.id]={completed:false,...prior,choice}
    await commit('Resultado atualizado.')
    focusMissionResult()
  },
  transaction:async(values,element)=>{
    const current=state.transactions.find(row=>row.id===element.dataset.id)
    if(!values.description) throw new Error('Informe uma descrição fictícia.')
    if(values.type==='transfer' && values.scope==='mixed') throw new Error('Escolha o caixa de origem da transferência: Casa ou Negócio.')
    if(values.scope==='mixed' && values.businessShare>=100) throw new Error('Informe de 1% a 99% para uma movimentação mista.')
    const {id=crypto.randomUUID(),source='self'}=current||{}
    const record={...current,...values,id,source,businessShare:values.scope==='mixed'?values.businessShare:values.scope==='business'?100:0}
    if(record.status==='pending') record.paidOn=''
    if(record.paidOn && record.paidOn>today()) throw new Error('A data de pagamento deve ser hoje ou anterior.')
    const duplicate=duplicateTransaction(state.transactions,record)
    confirmedTransaction={record}
    show('Revisar movimentação',`<h3>${esc(record.description)}</h3>${stats([['Valor',money(record.amount)],['Data',dateText(record.date)],['Finalidade',{home:'Casa',business:'Negócio',mixed:`Mista (${record.businessShare}% no negócio)`}[record.scope]],['Pagamento',esc(record.method)]])}
      ${duplicate?note('Encontramos um lançamento com descrição, valor e data iguais. Confirme somente se forem movimentações distintas.'):''}
      <div class="action-row">${action('Voltar e editar','transaction-back')}${action('Confirmar lançamento','confirm-transaction','primary')}</div>`)
  },
  'delete-transaction':async(_,element)=>{
    state.transactions=state.transactions.filter(row=>row.id!==element.dataset.id).map(row=>row.settlementFor===element.dataset.id?{...row,settlementFor:undefined}:row)
    await commit('Movimentação excluída.')
  },
  'find-evidence':async values=>{
    if(!values.evidence) throw new Error('Informe o identificador do comprovante.')
    if(state.transactions.some(row=>row.evidence===values.evidence)) throw new Error('Esse comprovante já foi conciliado.')
    if(values.date>today()) throw new Error('A data do pagamento deve ser hoje ou anterior.')
    const matches=evidenceMatches(state.transactions,values.amount,values.date,values.reference)
    const imports=matches.filter(row=>row.source==='imported')
    show('Confirmar conciliação',matches.length ? `<p>Selecione o lançamento correspondente. O comprovante será anexado ao registro escolhido.</p>
      ${form('link-evidence',`<label class="field full"><span>Lançamento</span><select name="row" required><option value="" selected disabled>Selecione o lançamento</option>${matches.map(row=>`<option value="${esc(row.id)}">${esc(row.description)} · ${money(row.amount)} · ${dateText(row.date)}</option>`).join('')}</select></label>
      ${imports.length ? `<label class="field full"><span>Pagamento importado do mesmo lançamento (opcional)</span><select name="settlement"><option value="">Nenhum pagamento associado</option>${imports.map(row=>`<option value="${esc(row.id)}">${esc(row.description)} · ${money(row.amount)}</option>`).join('')}</select><small>O pagamento importado fica como evidência do lançamento escolhido.</small></label>` : ''}
      <input type="hidden" name="evidence" value="${esc(values.evidence)}"><input type="hidden" name="date" value="${esc(values.date)}">`,'Conciliar registro')}`: '<p>Nenhuma movimentação corresponde ao valor, data ou referência. Revise os dados e tente novamente.</p>')
  },
  'link-evidence':async values=>{
    const row=state.transactions.find(item=>item.id===values.row)
    if(!row || row.evidence || state.transactions.some(item=>item.evidence===values.evidence)) throw new Error('A evidência ou a movimentação já foi conciliada.')
    if(values.settlement) {
      const receipt=state.transactions.find(item=>item.id===values.settlement)
      if (!receipt || receipt===row || receipt.source!=='imported' || receipt.settlementFor || receipt.evidence || receipt.amount!==row.amount || receipt.type!==row.type) throw new Error('O pagamento associado precisa ser um registro importado distinto, com o mesmo tipo e valor.')
      receipt.settlementFor=row.id
    }
    row.evidence=values.evidence;row.paidOn=values.date;row.status='paid'
    await commit('Comprovante fictício conciliado.')
  },
  asaas:async(values,element)=>{
    if(!values.description) throw new Error('Informe uma descrição fictícia.')
    const button=element.querySelector('button[type=submit]')
    button.disabled=true
    try {
      const result=await request('/api/asaas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount:values.amount,method:values.method})}).catch(()=>({mode:'synthetic',fallback:true,id:'asaas-fic-'+crypto.randomUUID()}))
      state.transactions.push({id:result.id,...values,date:today(),type:'income',scope:'business',businessShare:100,category:'Vendas',source:'simulated',sourceDetail:result.mode,status:'pending'})
      await commit('Cobrança demonstrativa registrada.',{close:false})
      if(modal.open) show('Cobrança fictícia criada',`<p>${result.mode==='sandbox'?'Asaas Sandbox':'Fonte sintética demonstrativa'}${result.fallback?' · integração indisponível':''} · ${money(values.amount)}</p>
      ${action('Simular recebimento','pay-asaas','primary','',`data-id="${esc(result.id)}"`)}`)
    } finally {button.disabled=false}
  },
  family:async values=>{state.family={...state.family,...values};await commit('Perfil e premissas atualizados.')},
  goal:async values=>{
    if(!values.name || !values.impact) throw new Error('Informe o objetivo e o resultado esperado.')
    state.goal=values
    await commit('Objetivo atualizado.')
  },
  event:async values=>{
    if (['clientes','sazonal','essenciais','materia','renda'].includes(values.kind) && values.amount>100) throw new Error('Para este evento, informe uma intensidade entre 0% e 100%.')
    if (['pausa','cuidado'].includes(values.kind) && values.amount>30) throw new Error('Informe até 30 dias de afastamento por mês.')
    if(values.kind==='atraso' && values.amount>90) throw new Error('Informe um atraso de até 90 dias.')
    state.events.push(values)
    await commit('Imprevisto adicionado.')
  },
  assumptions:async values=>{state.assumptions=values;await commit('Projeções atualizadas.')},
  benefit:async values=>{Object.assign(state.assumptions,values);await commit('Hipótese de benefício atualizada.')},
  pricing:async values=>{Object.assign(state.plan,values);await commit('Precificação atualizada.')},
  investment:async values=>{Object.assign(state.plan,values);await commit('Estimativa de retorno atualizada.')},
  alternatives:async values=>{Object.assign(state.credit,values);await commit('Estratégias atualizadas.')},
  terms:async values=>{Object.assign(state.credit,values);await commit('Parcelas recalculadas.')},
  debt:async values=>{
    if(!values.name) throw new Error('Informe uma descrição fictícia.')
    state.debts.push({...values,paid:0,id:crypto.randomUUID()});await commit('Dívida fictícia registrada.')
  },
  renegotiate:async(values,element)=>{
    const row=state.debts.find(item=>item.id===element.dataset.id)
    if(!row) return
    const next=loanSchedule(row.balance,values.rate,values.months,values.due,values)
    const before=project(state,{events:state.events})
    const after=project(state,{events:state.events,loan:next.installments,skipDebt:row.id})
    const currentTotal=row.installment*(row.remaining-row.paid)
    modal.querySelector('#debt-results').innerHTML=stats([['Parcela atual',money(row.installment)],['Total atual',money(currentTotal)],['Meses restantes',row.remaining-row.paid],['Nova parcela',money(next.payment)],['Novo total',money(next.total)],['Novo prazo',values.months],['Caixa mínimo atual',money(before.minimum)],['Caixa mínimo simulado',money(after.minimum)],['Reserva necessária na simulação',money(after.businessReserveUsed)]])+
      (next.payment<row.installment && next.total>currentTotal ? note('Nesta simulação, a parcela menor vem de um prazo maior ou de condições que aumentam o custo total.') : '')
  },
  observed:async(values,element)=>{
    const row=state.operations.find(item=>item.id===element.dataset.id)
    if(row) {row.observed=values.observed;await commit('Resultado observado atualizado.')}
  },
  payment:async(values,element)=>{
    const debt=element.dataset.kind==='debt'
    const row=(debt?state.debts:state.operations).find(item=>item.id===element.dataset.id)
    if(!row || debt&&row.paid>=row.remaining || !debt&&row.paid>=row.installments.length) throw new Error('Não há parcela em aberto.')
    const due=debt?monthDate(row.due,row.paid):row.installments[row.paid].date
    const amount=debt?Math.min(row.balance+row.balance*row.rate/100,row.installment):row.installments[row.paid].amount
    state.transactions.push({id:'payment-'+row.id+'-'+row.paid,date:due,paidOn:values.date,description:'Parcela fictícia paga',amount:Math.round(amount*100)/100,type:'withdrawal',scope:'business',businessShare:100,category:'Financeiro',method:'Pix',source:'simulated',status:'paid',evidence:'PAR-FIC-'+row.paid})
    if(debt) row.balance=Math.max(0,Math.round((row.balance+row.balance*row.rate/100-amount)*100)/100)
    row.paid++
    await commit('Parcela fictícia registrada como paga.')
  },
  access:async values=>{Object.assign(prefs,values);savePrefs();chrome();render({keep:true});if(modal.open)modal.close();announce('Preferências aplicadas.')}
}

let printDetails=[]
window.addEventListener('beforeprint',()=>{
  if(route!=='credito/passaporte') return
  printDetails=[...main.querySelectorAll('details:not([open])')]
  printDetails.forEach(item=>{item.open=true})
})
window.addEventListener('afterprint',()=>{
  printDetails.forEach(item=>{item.open=false})
  printDetails=[]
})

document.addEventListener('click',event=>{
  const element=event.target.closest('[data-action]')
  if(element && handlers[element.dataset.action]) {
    Promise.resolve().then(()=>handlers[element.dataset.action](element.dataset.id,element)).catch(error=>announce(error.message||'Não foi possível concluir.'))
    return
  }
  const localLink=event.target.closest('a[href^="#"]')
  if(localLink && navigation.contains(localLink)) navigation.close()
  if(localLink?.hasAttribute('data-close-dialog') && modal.open) modal.close()
})
document.addEventListener('submit',event=>{
  const element=event.target.closest('[data-form]')
  if(!element || !forms[element.dataset.form]) return
  event.preventDefault()
  const box=element.querySelector('.form-error')
  if(box) box.hidden=true
  Promise.resolve().then(()=>forms[element.dataset.form](entries(element),element)).catch(error=>errorAt(element,error.message||'Não foi possível salvar.'))
})
function showMixedShare(scopeField) {
  if(scopeField.value==='mixed') scopeField.form.elements.businessShare.closest('details').open=true
}
document.addEventListener('invalid',event=>{
  for(let panel=event.target.closest('details'); panel; panel=panel.parentElement.closest('details')) panel.open=true
},true)
document.addEventListener('change',event=>{
  if(event.target.name==='scope' && event.target.form?.dataset.form==='transaction') showMixedShare(event.target)
  if (event.target.hasAttribute('data-ocr')) {
    const input=event.target
    const file=input.files[0]
    const output=document.querySelector('#ocr-status')
    const target=document.querySelector('[data-form=find-evidence]')
    if(!file || !output || !target) return
    if(!navigator.onLine || file.size>5000000 || !['image/png','image/jpeg','image/webp'].includes(file.type)) {
      output.textContent='Use uma imagem PNG, JPG ou WebP de até 5 MB com conexão, ou preencha os campos abaixo.'
      input.value=''
      return
    }
    input.disabled=true
    output.textContent='Lendo valor e data nesta imagem…'
    void import('./ocr.js').then(({readReceipt})=>readReceipt(file)).then(result=>{
      if(result.amount!==null) target.elements.amount.value=result.amount
      if(result.date) target.elements.date.value=result.date
      output.textContent=result.count>1 ? 'Encontrei vários valores. Preencha o valor correto e revise a data.' : 'Leitura terminada. Revise ou preencha o valor e a data antes de buscar.'
    }).catch(()=>{output.textContent='Leitura indisponível. Preencha os dados do comprovante por texto.'}).finally(()=>{input.disabled=false;input.value=''})
    return
  }
  const {task,contingency}=event.target.dataset
  if(task) state.tasks[task]=event.target.checked
  if(contingency) state.actions[contingency]=event.target.value
  if(task || contingency) {
    const item=event.target
    void store.save().then(()=>{
      if(task) {render({keep:true});main.querySelector(`[data-task="${task}"]`)?.focus()}
      else if(item.isConnected) item.focus()
      announce('Progresso salvo.')
    }).catch(()=>announce('Não foi possível salvar o progresso.'))
  }
})
window.addEventListener('hashchange',()=>{
  if(modal.open) modal.close()
  route=routeFromHash()
  chrome()
  render({focus:true})
})
store.onStatus(()=>{
  const label=document.querySelector('.sync-label')
  if(label) label.textContent=store.status()
  if(route==='configuracoes' && store.getConflict() && !main.querySelector('[data-action=conflict-local]')) render({keep:true})
})

try {
  state=await store.init()
  route=routeFromHash()
  chrome()
  render()
  void store.sync()
  if('serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('/sw.js').catch(()=>{})
} catch {
  main.innerHTML='<h1>CredEla</h1><p role="alert">Não foi possível acessar os registros locais. Libere o armazenamento do navegador e recarregue a página.</p>'
}
