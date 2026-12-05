export const today = () => new Date().toISOString().slice(0, 10)
export function offset(days, from = today()) {
  const date = new Date(from + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
export const categories = ['Vendas', 'Outras receitas', 'Produção e estoque', 'Operação', 'Casa essencial', 'Casa não essencial', 'Impostos', 'Financeiro', 'Outros']
export const types = { income:'Receita', expense:'Despesa', transfer:'Transferência', refund:'Estorno de despesa', loan:'Empréstimo', contribution:'Aporte externo', withdrawal:'Retirada externa' }
export const originNames = { self:'Autodeclarado', imported:'Importado', simulated:'Simulado' }
export const scopes = { business:'Negócio', home:'Casa', mixed:'Mista' }
export const eventLabels = {
  pausa:'Dias sem trabalhar', clientes:'Perda de clientes', sazonal:'Queda sazonal nas vendas',
  casa:'Despesa inesperada da casa', essenciais:'Aumento de gastos essenciais', cuidado:'Afastamento e cuidados',
  materia:'Aumento do custo de matéria-prima', equipamento:'Quebra de equipamento',
  atraso:'Atraso de recebimentos', renda:'Interrupção de outra renda ou pensão'
}
export const defaultEvent = { kind:'clientes', amount:25, duration:2, start:1, recovery:1 }
export const planDefaults = { unitCost:20, fixed:650, fees:5, tax:0, margin:30, price:50, volume:65, investment:3800, incrementalSales:800, incrementalCosts:250, demand:100 }
export const creditDefaults = { months:12, rate:2.4, fee:0, insurance:0, tax:0, guarantees:'A verificar', complete:false, own:1450, presales:600, delivery:250, reinvest:250, shared:0, rent:0, gradual:0, receivables:0, discount:0, confirmed:false, wait:1, program:'ProCred 360' }
const row = (id, days, type, scope, category, description, amount, extra = {}) => ({
  id, date:offset(days), type, scope, category, description, amount, method:'Pix', source:'self', status:'paid', businessShare:scope === 'home' ? 0 : 100, ...extra
})
export function seed() {
  const monthStart = today().slice(0, 8) + '01'
  const previousEnd = offset(-1,monthStart)
  const earlierEnd = offset(-1,previousEnd.slice(0,8)+'01')
  const transactions = [
    row('sew-1',0,'income','business','Vendas','Encomendas de junho',2850,{date:monthStart,description:'Encomendas de costura',evidence:'PED-FIC-001',paidOn:monthStart}),
    row('sew-2',0,'income','business','Vendas','Ajustes e consertos',1250,{date:monthStart}),
    row('sew-3',0,'expense','business','Produção e estoque','Tecidos e aviamentos',960,{date:monthStart,evidence:'REC-FIC-003',paidOn:monthStart}),
    row('sew-4',0,'expense','business','Operação','Despesas do ateliê',520,{date:monthStart}),
    row('sew-5',0,'income','home','Outras receitas','Outra renda familiar',1250,{date:monthStart}),
    row('sew-6',0,'expense','home','Casa essencial','Moradia e alimentação',2010,{date:monthStart}),
    row('sew-7',0,'expense','home','Casa não essencial','Lazer',180,{date:monthStart}),
    row('sew-8',3,'expense','business','Produção e estoque','Fornecedor de tecidos',320,{status:'pending',recurring:true}),
    row('sew-9',7,'income','business','Vendas','Recebimento de encomenda',480,{status:'pending'}),
    row('sew-10',12,'expense','business','Impostos','DAS estimado',86.05,{status:'pending',recurring:true}),
    row('sew-11',0,'income','business','Vendas','Encomendas do mês anterior',3550,{date:previousEnd}),
    row('sew-12',0,'income','business','Vendas','Encomendas de costura',3870,{date:earlierEnd}),
    row('sew-13',0,'expense','business','Produção e estoque','Custos de produção anteriores',2350,{date:previousEnd}),
    row('sew-14',0,'expense','business','Operação','Custos de operação anteriores',840,{date:previousEnd}),
    row('sew-15',0,'expense','business','Produção e estoque','Custos de produção anteriores',2700,{date:earlierEnd}),
    row('sew-16',0,'expense','business','Operação','Custos de operação anteriores',920,{date:earlierEnd})
  ]
  return {
    transactions, family:{ familyReserve:1200, businessReserve:1700, minWorking:850, extraIncome:0, essential:0, nonEssential:0, dependents:0, careHours:0, regime:'MEI', activity:'Serviços', pension:0, incomeTaxBase:0, incomeTaxGross:0, openingBusiness:1050, openingHome:1600 },
    goal:{ name:'Comprar uma máquina de costura', cost:3800, available:1450, due:offset(110), impact:'Aumentar a produção e aceitar mais encomendas.', essential:false },
    plan:{...planDefaults}, credit:{...creditDefaults}, events:[{...defaultEvent}], scenarios:[], assumptions:{ horizon:12, seasonality:0, variability:0, benefit:0, benefitMonth:1 },
    debts:[{id:'debt-demo',name:'Parcelamento fictício de equipamento',balance:600,installment:150,rate:0,remaining:4,due:offset(21),paid:0}],
    operations:[], tasks:{}, actions:{}, learning:{}, journey:{step:0,done:false}, workspaceName:'Ateliê Aurora'
  }
}
