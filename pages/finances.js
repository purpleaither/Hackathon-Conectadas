import { categories, scopes, types, originNames, today } from '../assets/js/data.js'
import { summarize, taxEstimate } from '../assets/js/finance.js'
import { action, choose, dateText, details, esc, external, field, form, money, numeric, percent, section, stats, table, tabs, title, check } from '../assets/js/ui.js'

const items=[
  ['financas','Visão geral','Finanças'],
  ['financas/movimentacoes','Movimentações','Movimentações'],
  ['financas/casa','Casa e negócio','Casa e negócio'],
  ['financas/conciliacao','Comprovantes','Conferir comprovantes']
]
export function finances(state,route) {
  const heading=items.find(([id])=>id===route)[2]
  const register=['financas','financas/movimentacoes'].includes(route)?`<div class="action-row">
    ${action('Registrar movimentação','new-transaction','primary','plus')}
    ${action('Registrar venda','new-sale','secondary')}
  </div>`:''
  const intro=title(heading,'',register)+tabs(route,items,'Finanças')
  const summary=summarize(state)
  if (route.endsWith('/movimentacoes')) return intro+movements(state)
  if (route.endsWith('/casa')) return intro+family(state,summary)
  if (route.endsWith('/conciliacao')) return intro+reconciliation(state)
  const tax=taxEstimate(state.family,summary.annual)
  const pending=type=>state.transactions.filter(row=>row.status==='pending'&&row.type===type&&!row.settlementFor).reduce((sum,row)=>sum+row.amount,0)
  return intro+`<div class="stack">
  ${section('Caixa do negócio',stats([['Saldo em caixa',money(summary.cash)],['Disponível para investir',money(summary.investable)],['Lucro do mês (estimado)',money(summary.net)]])+
    details('Ver receitas, custos e reservas',stats([['Faturamento recebido',money(summary.sales)],['Produção e estoque',money(summary.production)],['Lucro bruto',money(summary.gross)],['Margem de contribuição',money(summary.contribution)],['Despesas operacionais',money(summary.operating)],['Tributos pagos',money(summary.taxPaid)],['Reserva do negócio',money(state.family.businessReserve)],['Capital de giro mínimo',money(state.family.minWorking)]])+
    '<p class="help">Para estimar quanto pode investir, descontamos do saldo o capital de giro mínimo e a retirada da casa. O lucro considera as receitas e despesas registradas como pagas no mês.</p>'))}
  ${section('Contas a pagar e a receber',stats([['A pagar',money(pending('expense'))],['A receber',money(pending('income'))],['Dívidas',money(state.debts.reduce((sum,row)=>sum+row.balance,0))]])+`<a href="#planejamento/calendario">Ver calendário</a>`)}
  ${section('Tributos',details('Ver estimativas e fontes',stats([['Regime',esc(state.family.regime)],['Faturamento registrado no ano',money(summary.annual)],['Limite anual MEI',money(tax.limit)],['Margem até o limite',money(tax.remaining)],['DAS mensal estimado',money(tax.das)],['IRPF mensal estimado',money(tax.incomeTax)]])+
    '<p class="help">O DAS vence geralmente no dia 20. No ano de abertura, o limite do MEI é proporcional. O IRPF usa a tabela de 2026 e o rendimento informado para o redutor. Na falta desse valor, usa a própria base. Estimativas demonstrativas.</p>'+
    `<p>${external('Portal do Empreendedor','https://www.gov.br/empresas-e-negocios/pt-br/empreendedor')} · ${external('Tabela do IRPF','https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026')}</p>`))}
  </div>`
}
function movements(state) {
  return `<div class="stack">${section('Registros financeiros',`<div class="action-row">${action('Importar extrato','import-pluggy','secondary','wallet')}${action('Simular cobrança','asaas','secondary','credit')}</div>
  ${table('Movimentações da demonstração',['Descrição','Data','Finalidade','Valor','Status e origem','Ações'],[...state.transactions].sort((a,b)=>b.date.localeCompare(a.date)).map(row=>[
    `${esc(row.description)}<br><small>${esc(row.category)} · ${esc(row.method)}</small>`,dateText(row.date),
    row.scope==='mixed'?`Mista · ${row.businessShare}% negócio`:scopes[row.scope],money(row.amount),
    `${row.status==='paid'?'Pago':'Pendente'} · ${originNames[row.source]}<br><small>${row.settlementFor?'Pagamento associado':row.evidence?'Conciliado':types[row.type]}</small>`,
    `${action('Editar','edit-transaction','text','',`data-id="${esc(row.id)}" aria-label="Editar ${esc(row.description)}"`)}${row.status==='pending' && (row.id.startsWith('asaas-fic-') || row.sourceDetail==='sandbox') ? action('Receber em teste','pay-asaas','text','',`data-id="${esc(row.id)}" aria-label="Simular recebimento de ${esc(row.description)}"`) : ''}`
  ]))}`)}</div>`
}
function family(state,summary) {
  const profile=state.family
  return `<div class="stack">
  ${section('Orçamento da casa',stats([['Saldo da casa',money(summary.homeCash)],['Reserva da família',money(profile.familyReserve)],['Retirada necessária do negócio',money(summary.withdrawal)]])+
    details('Ver renda e despesas',stats([['Renda da casa',money(summary.homeIncome)],['Despesas essenciais',money(summary.essential)],['Outras despesas',money(summary.nonEssential)],['Dependência da renda do negócio',percent(summary.homeDependency)]])+
    '<p class="help">A retirada cobre os gastos da casa que excedem outras rendas. O histórico de vendas e pagamentos reúne só dados do negócio.</p>'))}
  ${section('Perfil financeiro',details('Editar dados da casa e do negócio',form('family',
    choose('Regime fiscal','regime',profile.regime,{MEI:'MEI',Informal:'Informal',Autônoma:'Autônoma','Outro':'Outro'})+
    choose('Atividade','activity',profile.activity,{'Comércio':'Comércio','Serviços':'Serviços','Mista':'Comércio e serviços'})+
    numeric('Saldo inicial do negócio (R$)','openingBusiness',profile.openingBusiness,{min:-10000000})+
    numeric('Saldo inicial da casa (R$)','openingHome',profile.openingHome,{min:-10000000})+
    numeric('Reserva do negócio (R$)','businessReserve',profile.businessReserve)+numeric('Capital de giro mínimo (R$)','minWorking',profile.minWorking)+
    numeric('Reserva familiar (R$)','familyReserve',profile.familyReserve)+numeric('Outra renda mensal adicional (R$)','extraIncome',profile.extraIncome)+
    numeric('Pensão mensal adicional (R$)','pension',profile.pension,{required:false})+
    numeric('Despesas essenciais adicionais (R$)','essential',profile.essential)+numeric('Despesas não essenciais adicionais (R$)','nonEssential',profile.nonEssential)+
    numeric('Base mensal do IRPF após deduções (R$)','incomeTaxBase',profile.incomeTaxBase,{required:false})+
    numeric('Rendimento tributável antes de deduções (R$)','incomeTaxGross',profile.incomeTaxGross,{required:false})+
    numeric('Dependentes fictícios','dependents',profile.dependents,{required:false,step:1,max:30})+
    numeric('Horas semanais de cuidado','careHours',profile.careHours,{required:false,step:1,max:168})
  )))}
  </div>`
}
function reconciliation(state) {
  return `<div class="stack">
  ${section('Vincular a um registro fictício',`${details('Ler imagem do comprovante',`<label class="field"><span>Selecionar imagem fictícia</span><input id="receipt-file" type="file" accept="image/png,image/jpeg,image/webp" data-ocr><small>A imagem é processada no navegador e descartada.</small></label>
  <p id="ocr-status" class="help" role="status"></p>`)}
  ${form('find-evidence',numeric('Valor do comprovante (R$)','amount','',{min:.01})+field('Data do pagamento','date',today(),{type:'date'})+field('Referência do lançamento','reference','',{required:false})+field('Identificador do comprovante','evidence','',{placeholder:'REC-FIC-001'}),'Buscar registros')}`)}
  ${section('Evidências',details('Ver comprovantes vinculados',table('Evidências dos registros',['Movimentação','Valor','Evidência','Origem','Pagamento'],state.transactions.map(row=>[esc(row.description),money(row.amount),row.settlementFor ? 'Pagamento associado' : row.evidence ? esc(row.evidence) : 'Pendente de confirmação',originNames[row.source],dateText(row.paidOn)]))))}
  </div>`
}
export function transactionFields(row={}, voice=false) {
  return field('Descrição fictícia','description',row.description,{placeholder:'Ex.: encomenda de costura'})+
    numeric('Valor (R$)','amount',row.amount,{min:.01})+
    field('Data ou vencimento','date',row.date || today(),{type:'date'})+
    choose('Tipo','type',row.type||'income',types)+
    choose('Categoria','category',row.category||'Vendas',Object.fromEntries(categories.map(x=>[x,x])))+
    choose('Finalidade','scope',row.scope||'',{'':'Selecione ou use a sugestão',...scopes})+
    action('Sugerir finalidade','suggest','text')+
    (voice?action('Ditar descrição','voice','text'): '')+
    `<div class="full">${details('Forma de pagamento e outros dados',`<div class="form-grid">`+
      numeric('Percentual do negócio, se misto','businessShare',row.scope==='mixed'?row.businessShare:50,{min:1,max:99,step:1})+
      choose('Pagamento','method',row.method||'Pix',{Pix:'Pix',Dinheiro:'Dinheiro',Cartão:'Cartão',Boleto:'Boleto','Outro':'Outro'})+
      choose('Situação','status',row.status||'paid',{paid:'Pago',pending:'Pendente'})+
      field('Data de pagamento','paidOn',row.paidOn,{type:'date',required:false})+
      check('Recorrência mensal','recurring',row.recurring)+'</div>',row.scope==='mixed')}</div>`
}
