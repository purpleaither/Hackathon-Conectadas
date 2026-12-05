import { offset, today } from './data.js'

export const VERSION = '2026.12-mvp.1'
export const round = value => Math.round((value + Number.EPSILON) * 100) / 100
export const monthKey = date => date.slice(0, 7)
export const sale = row => row.type === 'income' && row.category === 'Vendas'
const part = row => row.scope === 'mixed' ? row.businessShare / 100 : Number(row.scope === 'business')
export const effectiveDate = row => row.paidOn || row.date
export function monthDate(date, delta) {
  const [year, month, day] = date.split('-').map(Number)
  const end = new Date(Date.UTC(year, month + delta, 0)).getUTCDate()
  return new Date(Date.UTC(year, month - 1 + delta, Math.min(day, end))).toISOString().slice(0, 10)
}
export function scopeAmount(row, side) {
  const business = round(row.amount * part(row))
  return side === 'business' ? business : round(row.amount - business)
}
export function cashMovement(row, side) {
  if (row.type === 'transfer') return row.amount * (row.scope === side ? -1 : 1)
  return scopeAmount(row, side) * (['expense', 'withdrawal'].includes(row.type) ? -1 : 1)
}
export function summarize(state, date = today()) {
  const rows = state.transactions.filter(row => row.status === 'paid' && !row.settlementFor && effectiveDate(row) <= date)
  const month = rows.filter(row => monthKey(effectiveDate(row)) === monthKey(date))
  const sum = (group, filter, side) => round(group.filter(filter).reduce((total,row) => total + scopeAmount(row,side),0))
  const business = filter => sum(month,filter,'business')
  const home = filter => sum(month,filter,'home')
  const sales = business(sale)
  const production = business(row => row.type === 'expense' && row.category === 'Produção e estoque') - business(row => row.type === 'refund' && row.category === 'Produção e estoque')
  const variableFees = business(row => row.type === 'expense' && row.category === 'Financeiro')
  const operating = business(row => row.type === 'expense' && !['Produção e estoque','Financeiro','Impostos'].includes(row.category)) - business(row => row.type === 'refund' && row.category !== 'Produção e estoque')
  const taxPaid = business(row => row.type === 'expense' && row.category === 'Impostos')
  const otherBusinessIncome = business(row => row.type === 'income' && !sale(row))
  const annual = sum(rows,row => sale(row) && effectiveDate(row).slice(0,4) === date.slice(0,4),'business')
  const homeIncome = home(row => row.type === 'income') + state.family.extraIncome + state.family.pension
  const essential = home(row => row.type === 'expense' && row.category === 'Casa essencial') + state.family.essential
  const nonEssential = Math.max(0,home(row => row.type === 'expense' && row.category !== 'Casa essencial') - home(row => row.type === 'refund')) + state.family.nonEssential
  const withdrawal = Math.max(0, essential + nonEssential - homeIncome)
  const balance = side => round(rows.reduce((total,row) => total+cashMovement(row,side),side === 'business' ? state.family.openingBusiness : state.family.openingHome))
  const cash = balance('business')
  const homeCash = balance('home')
  const contribution = round(sales - production - variableFees)
  const gross = round(sales - production)
  const net = round(contribution + otherBusinessIncome - operating - taxPaid)
  return {sales, annual, production, variableFees, operating, taxPaid, otherBusinessIncome, gross, contribution, net, homeIncome, essential, nonEssential, withdrawal, cash, homeCash, investable:Math.max(0,cash-state.family.minWorking-withdrawal), homeDependency:essential+nonEssential ? withdrawal/(essential+nonEssential) : 0}
}
export function taxEstimate(family, annual, year = Number(today().slice(0,4))) {
  const mei = family.regime === 'MEI'
  const minimum = {2025:1518,2026:1621}[year]
  const das = mei && minimum ? round(minimum * .05 + (family.activity === 'Comércio' ? 1 : family.activity === 'Mista' ? 6 : 5)) : null
  const base = family.incomeTaxBase
  const gross = family.incomeTaxGross || base
  const monthlyBrackets = [[2428.80,0,0],[2826.65,.075,182.16],[3751.05,.15,394.16],[4664.68,.225,675.49],[Infinity,.275,908.73]]
  const [,rate,deduction] = monthlyBrackets.find(([limit])=>base<=limit) ?? monthlyBrackets[0]
  const beforeReduction = Math.max(0,base*rate-deduction)
  const reduction = gross <= 5000 ? Math.min(312.89,beforeReduction) : Math.max(0,978.62-.133145*gross)
  return {limit:mei ? 81000 : null, remaining:mei ? 81000-annual : null, das,
    incomeTax: year !== 2026 || !base ? null : round(Math.max(0,beforeReduction-reduction))}
}
export function suggest(description, category, existing) {
  const text = description.trim().toLocaleLowerCase('pt-BR')
  const confirmed = existing.find(row => row.description.toLocaleLowerCase('pt-BR') === text)
  if (confirmed) return confirmed.scope
  if (category.startsWith('Casa') || /moradia|escola|farmácia/.test(text)) return 'home'
  if (['Vendas','Produção e estoque','Operação','Impostos'].includes(category) || /atel[iê]|encomenda|tecido/.test(text)) return 'business'
  return ''
}
export function evidenceMatches(rows, amount, date, reference = '') {
  return rows.filter(row => !row.evidence && !row.settlementFor && (reference && row.id === reference ||
    Math.abs(row.amount - amount) < .01 && Math.abs(new Date(row.date) - new Date(date)) <= 3 * 86400000))
}
export function duplicateTransaction(rows, row) {
  return rows.find(existing => existing.id !== row.id && existing.date === row.date && existing.amount === row.amount && existing.type === row.type &&
    existing.description.trim().toLocaleLowerCase('pt-BR') === row.description.trim().toLocaleLowerCase('pt-BR'))
}
export function priceModel(plan, withdrawal = 0) {
  const rate = (plan.fees + plan.tax) / 100
  const denominator = 1 - rate - plan.margin / 100
  const suggested = denominator > 0 ? round(plan.unitCost / denominator) : null
  const contribution = plan.price * (1 - rate) - plan.unitCost
  const target = cost => contribution > 0 ? Math.ceil(cost / contribution) : null
  const breakEven = target(plan.fixed)
  return {suggested, contribution:round(contribution), breakEven, businessRevenue:breakEven === null ? null : round(breakEven * plan.price), householdTarget:target(plan.fixed+withdrawal), result:round(contribution*plan.volume-plan.fixed)}
}
export function loanSchedule(principal, rate, months, due, charges = {}) {
  if (principal <= 0 || months < 1) return { installments:[], total:0, payment:0, cost:0, cet:null, principal:0 }
  const financed = round(principal + (charges.fee || 0) + (charges.insurance || 0) + (charges.tax || 0))
  const monthly = rate / 100
  const payment = monthly ? financed * monthly / -Math.expm1(-months * Math.log1p(monthly)) : financed / months
  const installments = []
  let balance = financed
  for (let index=0; index<months; index++) {
    const interest = round(balance * monthly)
    const amount = index === months-1 ? round(balance + interest) : Math.min(round(payment),round(balance+interest))
    balance = round(balance + interest - amount)
    installments.push({date:monthDate(due,index),amount,interest,balance})
  }
  const total = round(installments.reduce((sum,item) => sum+item.amount,0))
  let cet = null
  if (charges.complete) {
    let lower = 0
    let upper = 1
    const presentValue = rateValue => installments.reduce((sum,item,index) => sum+item.amount/(1+rateValue)**(index+1),0)
    while (upper < 1024 && presentValue(upper) > principal) upper *= 2
    for (let index=0; index<52; index++) {
      const middle = (lower+upper)/2
      if (presentValue(middle) > principal) lower=middle
      else upper=middle
    }
    cet = round(((1+(lower+upper)/2)**12-1)*100)
  }
  return {installments,total,payment:installments[0].amount,cost:round(total-principal),cet,principal}
}
export function alternatives(state) {
  const {goal,credit} = state
  const own = Math.min(credit.own,goal.available,summarize(state).investable)
  const advances = Math.max(0,credit.receivables-credit.discount)
  const presales = Math.max(0,credit.presales-credit.delivery)
  const resources = Math.max(0,own)+presales+credit.reinvest+advances
  const reducedCost = Math.max(0,goal.cost-credit.shared-credit.rent-credit.gradual)
  const residual = Math.max(0,reducedCost-resources)
  return {own:Math.max(0,own),presales,advances,resources,reducedCost,residual,confirmed:credit.confirmed ? resources : Math.max(0,own),hypothetical:credit.confirmed ? 0 : resources-Math.max(0,own),months:credit.wait,cost:credit.discount+credit.delivery}
}
export function investment(plan, payment = 0) {
  const revenue = plan.incrementalSales * plan.demand / 100
  const gain = revenue - plan.incrementalCosts
  const contribution = priceModel(plan).contribution
  return {gain:round(gain),payback:gain > 0 ? plan.investment/gain : null, extraSales:contribution > 0 ? Math.ceil(payment/contribution) : null, revenue:round(revenue), stressed:round(revenue*.75-plan.incrementalCosts)}
}
export function calendarEntries(state, from, through, extraLoan = [], skipDebt = '') {
  const events = []
  function add(date, amount, label, scope, dueDate = date, status = 'pending') {
    if (date >= from && date <= through) events.push({date,dueDate,amount,label,scope,status})
  }
  for (const row of state.transactions) {
    if (row.status !== 'pending' || row.settlementFor) continue
    const dates = [row.date < from ? from : row.date]
    if (row.recurring) for (let index=1; monthDate(row.date,index) <= through; index++) {
      const date = monthDate(row.date,index)
      if (date > from) dates.push(date)
    }
    for (const date of dates) for (const side of ['business','home']) {
      const amount = cashMovement(row,side)
      if (amount) add(date,amount,row.description,side,date === from && row.date < from ? row.date : date)
    }
  }
  for (const debt of state.debts.filter(item => item.id !== skipDebt)) for (let index=debt.paid; index<debt.remaining; index++) {
    const dueDate=monthDate(debt.due,index)
    add([dueDate,from].sort().at(-1),-debt.installment,debt.name,'business',dueDate)
  }
  for (const operation of state.operations) for (const item of operation.installments.slice(operation.paid)) {
    add([item.date,from].sort().at(-1),-item.amount,operation.name,'business',item.date)
  }
  for (const item of extraLoan) add(item.date,-item.amount,'Parcela simulada','business',item.date,'projected')
  return events.sort((a,b) => a.date.localeCompare(b.date))
}
const weight = (event, month) => {
  const elapsed = month - event.start
  if (elapsed < 0) return 0
  if (elapsed < event.duration) return 1
  return event.recovery ? Math.max(0,1-(elapsed-event.duration+1)/(event.recovery+1)) : 0
}
export function project(state, options = {}) {
  const from = options.from ?? today()
  const base = summarize(state,from)
  const {family,assumptions,plan} = state
  const {events = [],loan = [],benefit = false,investmentCost = 0,investmentMonth = 0,skipDebt = '',includeInvestment = investmentCost > 0} = options
  const lastPayment = loan.at(-1)?.date
  const [startYear,startMonth] = from.split('-').map(Number)
  const [endYear,endMonth] = lastPayment?.split('-').map(Number) ?? [startYear,startMonth]
  const periodsToLastPayment = (endYear-startYear)*12+endMonth-startMonth+1
  const horizon = Math.max(assumptions.horizon, periodsToLastPayment)
  const dated = calendarEntries(state,from,monthDate(from,horizon),loan,skipDebt)
  const rows = []
  const daily = []
  let business = base.cash
  let home = base.homeCash
  const timePeriod = (date,start,end) => date >= start && date < end
  for (let index=0; index<horizon; index++) {
    const start = monthDate(from,index)
    const end = monthDate(from,index+1)
    const month = index+1
    let change = assumptions.seasonality/100 + (index%2 ? -1 : 1)*assumptions.variability/100
    let businessExtra=0, homeExtra=0, productionScale=1, delayed=0, lostHome=0
    for (const event of events) {
      const strength = weight(event,month)
      const percent = Math.min(1,event.amount/100)*strength
      switch(event.kind) {
        case 'pausa': case 'cuidado': change -= Math.min(1,event.amount/30)*strength; break
        case 'clientes': case 'sazonal': change -= percent; break
        case 'casa': if (month === event.start) homeExtra += event.amount; break
        case 'essenciais': homeExtra += base.essential*percent; break
        case 'materia': productionScale += percent; break
        case 'equipamento': if (month === event.start) businessExtra += event.amount; break
        case 'atraso': delayed = Math.min(90,delayed+event.amount*strength); break
        case 'renda': lostHome += base.homeIncome*percent; break
      }
    }
    const multiplier = Math.max(0,1+change)
    const investing = includeInvestment && month >= investmentMonth
    const recurring = [
      {date:offset(2,start),amount:Math.max(0,base.homeIncome-lostHome)+(benefit && month===assumptions.benefitMonth ? assumptions.benefit : 0),label:'Renda da casa projetada',scope:'home'},
      {date:offset(3,start),amount:-base.essential-base.nonEssential-homeExtra,label:'Gastos da casa projetados',scope:'home'},
      {date:offset(Math.min(delayed,90)+4,start),amount:base.sales*multiplier+base.otherBusinessIncome+(investing ? investment(plan).revenue*multiplier : 0),label:'Vendas projetadas',scope:'business'},
      {date:offset(8,start),amount:-base.production*productionScale*multiplier-base.variableFees*multiplier-base.operating-base.taxPaid-businessExtra-(investing ? plan.incrementalCosts : 0),label:'Custos do negócio projetados',scope:'business'},
      {date:offset(9,start),amount:Math.max(0,base.withdrawal+homeExtra+Math.min(base.homeIncome,lostHome)-(benefit && month===assumptions.benefitMonth ? assumptions.benefit : 0)),label:'Retirada planejada',scope:'transfer'}
    ]
    if (investing && month === investmentMonth) recurring.push({date:start,amount:-investmentCost,label:'Investimento planejado',scope:'business'})
    daily.push(...recurring.filter(item => item.amount))
    rows.push({start,end})
  }
  // Shift only expected business receipts. Loan installments and costs keep their dates.
  daily.push(...dated.map(item => {
    if (item.scope !== 'business' || item.amount <= 0) return item
    const month = rows.findIndex(period => timePeriod(item.date,period.start,period.end)) + 1
    const delay = events.filter(event => event.kind === 'atraso').reduce((sum,event) => sum+event.amount*weight(event,month),0)
    return {...item,date:offset(Math.min(90,delay),item.date)}
  }))
  daily.sort((a,b) => a.date.localeCompare(b.date))
  const result = rows.map(period => {
    let minimum = business
    let homeMinimum = home
    const entries = daily.filter(item => timePeriod(item.date,period.start,period.end)).map(item => {
      if (item.scope === 'home') home += item.amount
      else if (item.scope === 'business') business += item.amount
      else { business -= item.amount; home += item.amount }
      minimum = Math.min(minimum,business)
      homeMinimum = Math.min(homeMinimum,home)
      return {...item,business:round(business),home:round(home)}
    })
    return {date:period.start,business:round(business),home:round(home),minimum:round(minimum),homeMinimum:round(homeMinimum),entries}
  })
  const minimum = Math.min(base.cash,...result.map(row => row.minimum))
  const homeMinimum = Math.min(base.homeCash,...result.map(row => row.homeMinimum))
  const low = result.findLastIndex(row => row.business < family.minWorking || row.home < 0)
  return {rows:result,minimum,homeMinimum,deficits:result.filter(row => row.minimum < 0 || row.homeMinimum < 0).length,
    working:minimum >= family.minWorking,essentialProtected:homeMinimum >= 0,
    businessReserveUsed:round(Math.min(family.businessReserve,Math.max(0,family.minWorking-minimum))),
    familyReserveUsed:round(Math.min(family.familyReserve,Math.max(0,-homeMinimum))),
    uncovered:round(Math.max(0,-minimum-family.businessReserve)+Math.max(0,-homeMinimum-family.familyReserve)),
    recovery:low < 0 ? 0 : low === result.length-1 ? null : low+2}
}
export function stress(state) {
  const alt = alternatives(state)
  const due = monthDate(today(),1)
  const terms = state.credit
  return [
    {label:'Empréstimo integral',principal:state.goal.cost, cost:0, feasible:true, investmentCost:0, investmentMonth:1},
    {label:'Crédito reduzido',principal:alt.residual,cost:alt.cost,feasible:alt.reducedCost > 0,investmentCost:Math.max(0,alt.own),investmentMonth:Math.max(1,alt.months)},
    {label:'Sem novo empréstimo',principal:0,cost:alt.cost,feasible:alt.residual===0,investmentCost:alt.residual===0 ? alt.own : 0,investmentMonth:Math.max(1,alt.months)}
  ].map(item => {
    const loan = loanSchedule(item.principal,terms.rate,terms.months,due,terms)
    return {...item,loan,result:project(state,{events:state.events,loan:loan.installments,investmentCost:item.investmentCost,investmentMonth:item.investmentMonth,includeInvestment:item.feasible})}
  })
}
export function passport(state) {
  const rows = state.transactions.filter(row => row.scope !== 'home' && row.type !== 'transfer' && !row.settlementFor)
  const revenue = rows.filter(row => sale(row) && row.status === 'paid')
  const total = revenue.reduce((sum,row) => sum+scopeAmount(row,'business'),0)
  const reconciled = revenue.filter(row => row.evidence).reduce((sum,row) => sum+scopeAmount(row,'business'),0)
  const observed = rows.filter(row => row.evidence && row.paidOn)
  const months = Object.entries(Object.groupBy(revenue,row => monthKey(effectiveDate(row)))).sort().map(([month,items]) => ({
    month,sales:round(items.reduce((sum,row) => sum+scopeAmount(row,'business'),0))
  }))
  return {total:round(total),coverage:total ? reconciled/total : 0, evidenceCoverage:rows.length ? rows.filter(row => row.evidence).length/rows.length : 0, months, observed:observed.length,
    stability:months.length > 1 ? Math.min(...months.map(row=>row.sales))/Math.max(...months.map(row=>row.sales)) : null,
    onTime:observed.filter(row => row.paidOn <= row.date).length,
    rows:rows.map(row => ({date:row.date,paidOn:row.paidOn || '',type:row.type,category:row.category,amount:scopeAmount(row,'business'),status:row.status,source:row.source,evidence:Boolean(row.evidence)}))}
}
