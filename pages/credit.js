import { programs, reviewed } from '../assets/js/catalog.js'
import { monthDate, alternatives, investment, loanSchedule, passport, project, stress } from '../assets/js/finance.js'
import { originNames, today, types } from '../assets/js/data.js'
import { action, check, choose, dateText, details, esc, external, field, form, money, note, number, numeric, percent, section, stats, table, tabs, title } from '../assets/js/ui.js'

const items=[['credito','Alternativas'],['credito/linhas','Crédito e garantias'],['credito/preparacao','Preparação'],['credito/passaporte','Passaporte'],['credito/dividas','Dívidas'],['credito/acompanhamento','Pós-crédito']]
const choicePrograms=Object.fromEntries(programs.slice(0,3).map(item=>[item.title,item.title]))
export function creditPage(state,route) {
  const intro=title('Meu crédito','Compare caminhos e organize os compromissos do negócio.')+tabs(route,items)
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
  ${section('Alternativas ao endividamento',stats([['Custo ajustado do objetivo',money(result.reducedCost)],['Recursos confirmados',money(result.confirmed)],['Recursos hipotéticos',money(result.hypothetical)],['Pré-venda líquida',money(result.presales)],['Antecipação líquida',money(result.advances)],['Crédito residual estimado',money(result.residual)],['Custo de entrega e antecipação',money(result.cost)],['Prazo informado',`${result.months} mês(es)`]])+
    form('alternatives',numeric('Capital próprio pretendido (R$)','own',c.own)+numeric('Pré-vendas brutas (R$)','presales',c.presales)+numeric('Custos e obrigações das pré-vendas (R$)','delivery',c.delivery)+
    numeric('Lucro a reinvestir (R$)','reinvest',c.reinvest)+numeric('Economia com compra coletiva (R$)','shared',c.shared)+numeric('Redução inicial com aluguel (R$)','rent',c.rent)+
    numeric('Redução inicial com etapas (R$)','gradual',c.gradual)+numeric('Recebíveis a antecipar (R$)','receivables',c.receivables)+numeric('Desconto e tarifas da antecipação (R$)','discount',c.discount)+
    numeric('Prazo planejado em meses','wait',c.wait,{min:1,max:60,step:1})+check('Recursos adicionais confirmados na demonstração','confirmed',c.confirmed),'Comparar estratégias')+
    details('Benefícios e condições',`<ul><li>Capital próprio preserva juros, limitado aos recursos reservados e ao caixa depois da proteção mínima.</li><li>Pré-vendas geram recursos líquidos após os custos e comprometem a entrega.</li><li>Reinvestir lucros depende do resultado. Compras coletivas podem reduzir custo, com prazos compartilhados.</li><li>Alugar reduz o investimento inicial, com custos recorrentes. Inclua-os na análise de retorno.</li><li>Crescer em etapas reduz o custo inicial e pode adiar a produção prevista.</li><li>Antecipar recebíveis reduz valores futuros pelo desconto e pelas tarifas.</li></ul>`))}
  ${section('Teste de resistência',`<p>As três estratégias usam os mesmos imprevistos do planejamento.</p>
    ${table('Comparação no cenário adverso',['Estratégia','Novo crédito','Custo estimado','Menor caixa do negócio','Meses com déficit','Reservas necessárias','Recuperação'],stress(state).map(({label,loan,result,feasible,cost})=>[
      label+(feasible?'':' · objetivo sem recursos suficientes'),money(loan.principal),money(loan.cost+cost),money(result.minimum),result.deficits,
      `Negócio ${money(result.businessReserveUsed)}<br>Casa ${money(result.familyReserveUsed)}`,
      `<span class="${result.working&&result.essentialProtected?'positive':'warning'}">${result.working&&result.essentialProtected?'Proteções preservadas':'Proteções pressionadas'}</span><br>${result.recovery===null?'Fora do horizonte':result.recovery===0?'Sem queda no fechamento':`Mês ${result.recovery}`}`
    ]))}<div class="action-row"><a href="#planejamento/cenarios">Ajustar imprevistos e limites</a><a href="#credito/linhas">Ver parcelas e condições</a></div>`)}
  </div>`
}
function lines(state) {
  const terms=state.credit
  const loan=loanSchedule(alternatives(state).residual,terms.rate,terms.months,monthDate(today(),1),terms)
  return `<div class="stack">
  ${section('Condições demonstrativas',form('terms',choose('Modalidade de interesse','program',terms.program,choicePrograms)+numeric('Juros mensais (%)','rate',terms.rate,{max:100})+
    numeric('Prazo em meses','months',terms.months,{min:1,max:60,step:1})+numeric('Tarifas financiadas (R$)','fee',terms.fee)+numeric('Seguro financiado (R$)','insurance',terms.insurance)+numeric('Tributos financiados (R$)','tax',terms.tax)+field('Garantias consideradas','guarantees',terms.guarantees,{required:false})+check('Informei todos os custos para estimar o CET','complete',terms.complete),'Calcular parcelas')+
    stats([['Parcela inicial',money(loan.payment)],['Total a pagar',money(loan.total)],['Custo do financiamento',money(loan.cost)],['CET anual estimado',loan.cet===null?'Componentes insuficientes':`${number(loan.cet)}%`],['Vendas adicionais por parcela',investment(state.plan,loan.payment).extraSales??'Inaplicável']])+
    note('Simulação com prestações mensais e encargos financiados. O CET estima a taxa anual dos fluxos informados. Consulte o cálculo oficial da instituição.')+
    details('Ver prazo completo',table('Cronograma simulado',['Data','Parcela','Juros','Saldo devedor'],loan.installments.map(x=>[dateText(x.date),money(x.amount),money(x.interest),money(x.balance)]))))}
  ${section('Taxas públicas de referência',`<p>Médias do Banco Central para capital de giro de pessoa jurídica. As instituições têm condições próprias.</p>
    ${action('Consultar Banco Central','rates','secondary')}<div id="rate-results" role="status"></div>
    <p>${external('Consultar taxas por instituição','https://www.bcb.gov.br/estatisticas/txjuros')} · ${external('Produtos e serviços de crédito no Open Finance','https://openfinancebrasil.org.br/')}</p>`)}
  ${section('Programas públicos e garantias',`<p class="help">${reviewed}</p>${programs.map(item=>details(item.title,`<p><strong>${item.tag}</strong></p><p>${item.limit}</p><p>${item.terms}</p><p>${external('Consultar fonte oficial',item.url)}</p>`)).join('')}`)}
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
  return `<div class="stack">${section('Documentos e evidências',`<p>Modalidade atual: <strong>${program.title}</strong></p><p>Objetivo: ${esc(state.goal.name)}</p>
    <progress max="${toDo.length}" value="${done}" aria-label="Tarefas documentais concluídas"></progress>
    <p>${done} de ${toDo.length} tarefas concluídas</p>
    ${toDo.map(([id,label,reason])=>`<div class="list-item"><label class="check"><input type="checkbox" data-task="${id}" ${state.tasks[id]?'checked':''}> <strong>${label}</strong></label><p class="help">${reason}</p></div>`).join('')}
    <p class="help">${reviewed} · ${external('Consultar requisitos oficiais',program.url)}</p>`)}
    ${section('Cuidados no seu planejamento privado',`<ul><li>Compare o efeito de novas parcelas no fluxo de caixa.</li><li>Preserve despesas essenciais e capital de giro.</li><li>Revise o plano se o objetivo ou as condições mudarem.</li></ul><a href="#planejamento/contingencia">Abrir plano de contingência</a>`)}
  </div>`
}
function passportPage(state) {
  const report=passport(state)
  return `<div class="stack">${section('Passaporte financeiro demonstrativo',`
    ${note('Dados empresariais fictícios. Relatório de organização financeira para demonstração. Consulte a versão HTML abaixo ou baixe o PDF.')}
    ${stats([['Vendas registradas',money(report.total)],['Receita conciliada',percent(report.coverage)],['Cobertura de evidências',percent(report.evidenceCoverage)],['Estabilidade entre meses com vendas',report.stability===null?'Amostra insuficiente':percent(report.stability)],['Pagamentos com evidências e data',report.observed],['Pagamentos pontuais observados',report.onTime],['Atrasos observados',report.observed-report.onTime]])}
    <p class="help">Estabilidade = menor faturamento mensal dividido pelo maior entre os meses observados. O relatório contém apenas valores empresariais e categorias padronizadas.</p>
    <div class="action-row no-print">${action('Baixar PDF demonstrativo','pdf','primary')}${action('Imprimir versão HTML','print')}</div>
    ${table('Vendas por mês',['Mês','Faturamento'],report.months.map(row=>[esc(row.month),money(row.sales)]))}
    ${table('Histórico empresarial demonstrativo',['Categoria','Tipo','Valor','Vencimento','Pagamento','Origem','Evidência'],report.rows.map(row=>[esc(row.category),types[row.type],money(row.amount),dateText(row.date),dateText(row.paidOn),originNames[row.source],row.evidence?'Conciliado':row.status==='pending'?'Pendente':'Autodeclarado']))}
  `)}</div>`
}
function debts(state) {
  return `<div class="stack">
  ${section('Dívidas registradas',table('Compromissos fictícios',['Dívida','Saldo','Parcela','Juros mensais','Parcelas restantes','Vencimento','Ações'],state.debts.map(row=>[esc(row.name),money(row.balance),money(row.installment),`${number(row.rate)}%`,row.remaining-row.paid,dateText(monthDate(row.due,row.paid)),row.remaining>row.paid?`${action('Simular','renegotiate','text','',`data-id="${esc(row.id)}" aria-label="Simular renegociação de ${esc(row.name)}"`)}${action('Pagar','pay-debt','text','',`data-id="${esc(row.id)}" aria-label="Pagar parcela de ${esc(row.name)}"`)}`:'Quitada']))+
    `<p>${external('Informações sobre portabilidade','https://www.bcb.gov.br/meubc/faqs/p/portabilidade-de-credito')}</p>`)}
  ${section('Registrar dívida fictícia',form('debt',field('Descrição','name','')+numeric('Saldo em aberto (R$)','balance','',{min:.01})+numeric('Parcela atual (R$)','installment','',{min:.01})+
    numeric('Juros ao mês (%)','rate',0,{max:100})+numeric('Parcelas a vencer','remaining',1,{min:1,max:60,step:1})+field('Próximo vencimento','due',today(),{type:'date'}),'Registrar dívida'))}
  </div>`
}
function followup(state) {
  const forecast=investment(state.plan)
  return `<div class="stack">
  ${section('Operações de crédito simuladas',`<p>Use a condição atual de crédito residual para acompanhar uma operação de teste.</p>${action('Registrar operação simulada','operation','primary')}
  ${table('Operações ativas e concluídas',['Operação','Saldo a pagar','Próximo vencimento','Pagas','Retorno observado','Ações'],state.operations.map(row=>[
    esc(row.name),money(row.installments.slice(row.paid).reduce((sum,item)=>sum+item.amount,0)),dateText(row.installments[row.paid]?.date),`${row.paid}/${row.installments.length}`,money(row.observed),
    `${action('Ver operação','operation-details','text','',`data-id="${esc(row.id)}" aria-label="Ver operação ${esc(row.name)}"`)}`
  ]))}
  ${stats([['Ganho mensal previsto no investimento',money(forecast.gain)],['Menor saldo projetado com operações',money(project(state,{events:state.events}).minimum)]])}
  <p><a href="#planejamento/contingencia">Revisar o plano de contingência</a></p>`)}
  </div>`
}
