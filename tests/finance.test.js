import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed, today } from '../assets/js/data.js'
import { cashMovement, duplicateTransaction, loanSchedule, passport, priceModel, project, summarize, taxEstimate } from '../assets/js/finance.js'

test('transferência interna não altera caixa conjunto ou faturamento',()=>{
  const state=seed()
  const base=summarize(state)
  const row={id:'transfer',date:today(),description:'Retirada interna',type:'transfer',category:'Financeiro',scope:'business',amount:300,status:'paid'}
  state.transactions.push(row)
  const result=summarize(state)
  assert.equal(result.cash,base.cash-300)
  assert.equal(result.homeCash,base.homeCash+300)
  assert.equal(result.sales,base.sales)
})
test('despesas mistas distribuem corretamente arredondamentos em centavos',()=>{
  const row={scope:'mixed',businessShare:50,amount:.03,type:'expense'}
  assert.equal(cashMovement(row,'business')+cashMovement(row,'home'),-.03)
})
test('financiamento sem juros e cálculo de CET quando o custo está detalhado',()=>{
  const loan=loanSchedule(100,0,3,'2026-01-31',{complete:true})
  assert.deepEqual(loan.installments.map(x=>x.amount),[33.33,33.33,33.34])
  assert.equal(loan.installments[1].date,'2026-02-28')
  assert.equal(loan.installments.at(-1).balance,0)
  assert.equal(loan.cet,0)
  assert.equal(loanSchedule(100,0,12,today(),{fee:10}).cet,null)
})
test('simulações combinadas não alteram registros e cobrem o prazo do financiamento',()=>{
  const state=seed()
  state.assumptions.horizon=2
  const data=structuredClone(state)
  const loan=loanSchedule(1200,1,18,today())
  const baseline=project(state,{loan:loan.installments})
  const adverse=project(state,{loan:loan.installments,events:[
    {kind:'clientes',amount:90,start:1,duration:2,recovery:1},
    {kind:'casa',amount:20000,start:1,duration:1,recovery:0}
  ]})
  assert.equal(adverse.rows.length,18)
  assert.ok(adverse.minimum<baseline.minimum)
  assert.ok(adverse.homeMinimum<baseline.homeMinimum)
  assert.ok(adverse.uncovered>0)
  assert.deepEqual(state,data)
})
test('passaporte não exporta descrições livres, perfil familiar ou transferências',()=>{
  const state=seed()
  state.family.secret='Família privada'
  state.transactions[0].description='Informação sensível'
  const result=JSON.stringify(passport(state))
  assert.doesNotMatch(result,/Família privada|Informação sensível|Moradia/)
})
test('ausência de faturamento, margem negativa e lançamento duplicado',()=>{
  const state=seed()
  const copy={...state.transactions[0],id:'new'}
  assert.equal(duplicateTransaction(state.transactions,copy).id,'sew-1')
  state.transactions=[]
  assert.equal(summarize(state).sales,0)
  assert.equal(passport(state).coverage,0)
  assert.equal(priceModel({...state.plan,price:0}).breakEven,null)
  assert.equal(taxEstimate({regime:'MEI',activity:'Serviços'},0,2026).das,86.05)
})

test('pagamento importado associado à venda não entra duas vezes no caixa ou passaporte',()=>{
  const state=seed()
  const reference=state.transactions[0]
  const original=summarize(state)
  const report=passport(state)
  state.transactions.push({...reference,id:'payment',source:'imported',settlementFor:reference.id})
  assert.deepEqual(summarize(state),original)
  assert.deepEqual(passport(state),report)
})
