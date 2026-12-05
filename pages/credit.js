import { programs, reviewed } from '../assets/js/catalog.js'
import { monthDate, alternatives, investment, loanSchedule, passport, project, stress } from '../assets/js/finance.js'
import { originNames, today, types } from '../assets/js/data.js'
import { action, check, choose, dateText, details, esc, external, field, form, money, note, number, numeric, percent, section, stats, table, tabs, title } from '../assets/js/ui.js'

const items=[
  ['credito','Comparar','Meu crédito'],
  ['credito/linhas','Simular parcelas','Simular parcelas'],
  ['credito/preparacao','Documentos','Preparar documentos'],
  ['credito/passaporte','Passaporte','Passaporte financeiro'],
  ['credito/dividas','Dívidas','Dívidas registradas'],
  ['credito/acompanhamento','Acompanhar','Acompanhar empréstimos simulados']
]
const choicePrograms=Object.fromEntries(programs.slice(0,3).map(item=>[item.title,item.title]))
export function creditPage(state,route) {
  const intro=title(items.find(([id])=>id===route)[2])+tabs(route,items,'Meu crédito')
  if (route.endsWith('/linhas')) return intro+lines(state)
  if (route.endsWith('/preparacao')) return intro+preparation(state)
  if (route.endsWith('/passaporte')) return intro+passportPage(state)
  if (route.endsWith('/dividas')) return intro+debts(state)
  if (route.endsWith('/acompanhamento')) return intro+followup(state)
  return intro+compare(state)
}
function compare(state) {
  const result=alternatives(state)
  const c=state.credit
  return `<div class="stack">
  ${section('Quanto falta para o objetivo?',stats([['Recursos confirmados',money(result.confirmed)],['Recursos ainda incertos',money(result.hypothetical)],['Falta se os recursos se confirmarem',money(result.residual)]])+
    details('Ver composição e prazo',stats([['Custo ajustado do objetivo',money(result.reducedCost)],['Pré-venda líquida',money(result.presales)],['Antecipação líquida',money(result.advances)],['Custos de entrega e antecipação',money(result.cost)],['Prazo informado',`${result.months} mês(es)`]]))+
    details('Editar recursos e prazo',form('alternatives',numeric('Capital próprio pretendido (R$)','own',c.own)+numeric('Pré-vendas brutas (R$)','presales',c.presales)+numeric('Custos e obrigações das pré-vendas (R$)','delivery',c.delivery)+
    numeric('Lucro a reinvestir (R$)','reinvest',c.reinvest)+numeric('Economia com compra coletiva (R$)','shared',c.shared)+numeric('Redução inicial com aluguel (R$)','rent',c.rent)+
    numeric('Redução inicial com etapas (R$)','gradual',c.gradual)+numeric('Recebíveis a antecipar (R$)','receivables',c.receivables)+numeric('Desconto e tarifas da antecipação (R$)','discount',c.discount)+
    numeric('Prazo planejado em meses','wait',c.wait,{min:1,max:60,step:1})+check('Recursos adicionais confirmados na demonstração','confirmed',c.confirmed),'Comparar estratégias'))+
    details('Entender as opções','<ul><li>Recursos próprios dependem do caixa e das reservas.</li><li>Pré-vendas e antecipações rendem o valor líquido de custos.</li><li>Reinvestimento depende do lucro.</li><li>Compra coletiva, aluguel e etapas podem reduzir o custo inicial. Confira prazos e custos recorrentes.</li></ul>'))}
  ${section('Comparar estratégias sob imprevistos',`
    ${table('Comparação no cenário adverso',['Estratégia','Valor emprestado','Custo estimado','Menor caixa do negócio','Meses com déficit','Reservas necessárias','Recuperação'],stress(state).map(({label,loan,result,feasible,cost})=>[
      label+(feasible?'':' · investimento fora da projeção'),money(loan.principal),money(loan.cost+cost),money(result.minimum),result.deficits,
      `Negócio ${money(result.businessReserveUsed)}<br>Casa ${money(result.familyReserveUsed)}`,
      `<span class="${result.working&&result.essentialProtected?'positive':'warning'}">${result.working&&result.essentialProtected?'Caixa e gastos essenciais cobertos':'Caixa ou gastos essenciais sob pressão'}</span><br>${result.recovery===null?'Fora do horizonte':result.recovery===0?'Sem queda no fechamento':`Mês ${result.recovery}`}`
    ]))}<div class="action-row"><a href="#planejamento/cenarios">Ajustar imprevistos e limites</a><a href="#credito/linhas">Ver parcelas e condições</a></div>`)}
  </div>`
}
function lines(state) {
  const terms=state.credit
  const loan=loanSchedule(alternatives(state).residual,terms.rate,terms.months,monthDate(today(),1),terms)
  return `<div class="stack">
  ${section('Parcelas simuladas',stats([['Primeira parcela',money(loan.payment)],['Total a pagar',money(loan.total)],['Custo efetivo total (CET) ao ano',loan.cet===null?'Preencha todos os custos':`${number(loan.cet)}%`]])+
    details('Editar prazo, juros e custos',form('terms',choose('Modalidade de interesse','program',terms.program,choicePrograms)+numeric('Juros mensais (%)','rate',terms.rate,{max:100})+
    numeric('Prazo em meses','months',terms.months,{min:1,max:60,step:1})+numeric('Tarifas financiadas (R$)','fee',terms.fee)+numeric('Seguro financiado (R$)','insurance',terms.insurance)+numeric('Tributos financiados (R$)','tax',terms.tax)+field('Garantias consideradas','guarantees',terms.guarantees,{required:false})+check('Informei todos os custos para estimar o CET','complete',terms.complete),'Calcular parcelas'))+
    details('Ver vencimentos e juros',stats([['Custo do financiamento',money(loan.cost)],['Vendas adicionais por parcela',investment(state.plan,loan.payment).extraSales??'Inaplicável']])+
    table('Cronograma simulado',['Data','Parcela','Juros','Saldo devedor'],loan.installments.map(x=>[dateText(x.date),money(x.amount),money(x.interest),money(x.balance)]))+
    '<p class="help">O CET estima o custo anual dos valores informados. Confira o cálculo oficial com a instituição.</p>')+
    '<a href="#credito/preparacao">Conferir documentos para a modalidade</a>')}
  ${section('Programas e garantias',programs.map(item=>details(item.title,`<p>${item.limit}</p><p>${item.terms}</p><p class="help">${reviewed} · ${external('Fonte oficial',item.url)}</p>`)).join(''))}
  ${section('Taxas de referência',details('Consultar taxas públicas',`${action('Consultar Banco Central','rates','secondary')}<div id="rate-results" role="status"></div>
    <p class="help">Médias para crédito empresarial. Cada instituição oferece condições próprias.</p>
    <p>${external('Taxas por instituição','https://www.bcb.gov.br/estatisticas/txjuros')} · ${external('Open Finance','https://openfinancebrasil.org.br/')}</p>`))}
  </div>`
}
function preparation(state) {
  const program=programs.find(item=>item.title===state.credit.program)||programs[0]
  const coverage=passport(state).coverage
  const modeTask=program.title==='Acredita no Primeiro Passo'
    ? ['program-cad','Confirmar inscrição e encaminhamento pela rede do CadÚnico','Consulte a rede local e os operadores da modalidade.']
    : ['program-revenue','Revisar os critérios de faturamento e porte','Consulte o limite e a documentação exigida pela instituição.']
  const toDo=[
    ['cad','Conferir identificação e cadastro empresarial',`Organize os documentos fictícios de acordo com o regime ${esc(state.family.regime)}.`],
    modeTask,
    ['fiscal','Conferir obrigações fiscais','Separe declarações aplicáveis e eventuais guias fictícias.'],
    ['evidence','Organizar evidências de faturamento',`Cobertura conciliada observada: ${percent(coverage)}.`],
    ['history','Revisar histórico de pagamentos','Confira vencimentos, datas de pagamento e evidências.'],
    ['guarantee','Consultar garantias disponíveis','Verifique documentação e condições dos agentes conveniados.']
  ]
  const done=toDo.filter(([id])=>state.tasks[id]).length
  return `<div class="stack">${section('Documentos e evidências',`<p><strong>${program.title}</strong> · ${esc(state.goal.name)}</p>
    <progress max="${toDo.length}" value="${done}" aria-label="Tarefas documentais concluídas"></progress>
    <p>${done} de ${toDo.length} tarefas concluídas</p>
    ${toDo.map(([id,label])=>`<div class="list-item"><label class="check"><input type="checkbox" data-task="${id}" ${state.tasks[id]?'checked':''}> <strong>${label}</strong></label></div>`).join('')}
    ${details('Ver orientações e fonte oficial',`<dl>${toDo.map(([,label,reason])=>`<dt><strong>${label}</strong></dt><dd>${reason}</dd>`).join('')}</dl><p class="help">${reviewed} · ${external('Consultar requisitos oficiais',program.url)}</p>`)}`)}
    <div class="action-row"><a href="#credito/passaporte">Ver histórico no passaporte</a><a href="#planejamento/contingencia">Revisar ações para imprevistos</a></div>
  </div>`
}
function passportPage(state) {
  const report=passport(state)
  return `<div class="stack">${section('Histórico do negócio',`
    ${note('Relatório fictício, sem validade bancária ou fiscal.')}
    ${stats([['Vendas registradas',money(report.total)],['Receita conciliada',percent(report.coverage)],['Pagamentos pontuais',`${report.onTime} de ${report.observed}`]])}
    <div class="action-row no-print">${action('Baixar PDF demonstrativo','pdf','primary')}${action('Imprimir versão HTML','print')}</div>
    ${details('Ver indicadores e vendas por mês',stats([['Cobertura de evidências',percent(report.evidenceCoverage)],['Estabilidade das vendas',report.stability===null?'Amostra insuficiente':percent(report.stability)],['Atrasos observados',report.observed-report.onTime]])+
      '<p class="help">Estabilidade compara o menor e o maior faturamento entre os meses com registros.</p>'+
      table('Vendas por mês',['Mês','Faturamento'],report.months.map(row=>[esc(row.month),money(row.sales)])))}
    ${details('Ver histórico empresarial',table('Histórico empresarial demonstrativo',['Categoria','Tipo','Valor','Vencimento','Pagamento','Origem','Evidência'],report.rows.map(row=>[esc(row.category),types[row.type],money(row.amount),dateText(row.date),dateText(row.paidOn),originNames[row.source],row.evidence?'Conciliado':row.status==='pending'?'Pendente':'Autodeclarado'])))}
  `)}</div>`
}
function debts(state) {
  return `<div class="stack">
  ${section('Parcelas em aberto',table('Compromissos fictícios',['Dívida','Saldo','Parcela','Juros mensais','Parcelas restantes','Vencimento','Ações'],state.debts.map(row=>[esc(row.name),money(row.balance),money(row.installment),`${number(row.rate)}%`,row.remaining-row.paid,dateText(monthDate(row.due,row.paid)),row.remaining>row.paid?`${action('Simular','renegotiate','text','',`data-id="${esc(row.id)}" aria-label="Simular renegociação de ${esc(row.name)}"`)}${action('Registrar pagamento','pay-debt','text','',`data-id="${esc(row.id)}" aria-label="Registrar pagamento de ${esc(row.name)}"`)}`:'Quitada']))+
    `<p>${external('Informações sobre portabilidade','https://www.bcb.gov.br/meubc/faqs/p/portabilidade-de-credito')}</p>`)}
  ${section('Nova dívida',details('Registrar dívida fictícia',form('debt',field('Descrição','name','')+numeric('Saldo em aberto (R$)','balance','',{min:.01})+numeric('Parcela atual (R$)','installment','',{min:.01})+
    numeric('Juros ao mês (%)','rate',0,{max:100})+numeric('Parcelas a vencer','remaining',1,{min:1,max:60,step:1})+field('Próximo vencimento','due',today(),{type:'date'}),'Registrar dívida')))}
  </div>`
}
function followup(state) {
  const forecast=investment(state.plan)
  return `<div class="stack">
  ${section('Operações e pagamentos',`${action('Registrar operação simulada','operation','primary')}
  ${table('Operações ativas e concluídas',['Operação','Saldo a pagar','Próximo vencimento','Pagas','Retorno observado','Ações'],state.operations.map(row=>[
    esc(row.name),money(row.installments.slice(row.paid).reduce((sum,item)=>sum+item.amount,0)),dateText(row.installments[row.paid]?.date),`${row.paid}/${row.installments.length}`,money(row.observed),
    `${action('Ver operação','operation-details','text','',`data-id="${esc(row.id)}" aria-label="Ver operação ${esc(row.name)}"`)}`
  ]))}
  ${details('Ver projeção e retorno',stats([['Ganho mensal previsto',money(forecast.gain)],['Menor saldo projetado',money(project(state,{events:state.events}).minimum)]]))}
  <p><a href="#planejamento/contingencia">Revisar o plano de contingência</a></p>`)}
  </div>`
}
