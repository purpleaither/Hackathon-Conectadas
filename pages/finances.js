import { categories, scopes, types, originNames, today } from '../assets/js/data.js'
import { summarize, scopeAmount, taxEstimate } from '../assets/js/finance.js'
import { action, choose, dateText, details, esc, external, field, form, money, note, numeric, percent, section, stats, table, tabs, title, check } from '../assets/js/ui.js'

const items=[['financas','Visão geral'],['financas/movimentacoes','Movimentações'],['financas/casa','Casa e negócio'],['financas/conciliacao','Conciliação']]
export function finances(state,route) {
  const summary=summarize(state)
  const intro=title('Finanças','Organize os registros da casa e do negócio.',action('Registrar movimentação','new-transaction','primary','plus'))+tabs(route,items)
  if (route.endsWith('/movimentacoes')) return intro+movements(state)
  if (route.endsWith('/casa')) return intro+family(state,summary)
  if (route.endsWith('/conciliacao')) return intro+reconciliation(state)
  const tax=taxEstimate(state.family,summary.annual)
  return intro+`<div class="stack">
  ${section('Resultado do negócio neste mês',stats([['Faturamento recebido',money(summary.sales)],['Produção e estoque',money(summary.production)],['Lucro bruto',money(summary.gross)],['Margem de contribuição',money(summary.contribution)],['Despesas operacionais',money(summary.operating)],['Tributos pagos',money(summary.taxPaid)],['Lucro líquido estimado',money(summary.net)],['Saldo em caixa',money(summary.cash)],['Disponível para investir',money(summary.investable)],['Reserva do negócio',money(state.family.businessReserve)],['Capital de giro mínimo',money(state.family.minWorking)]])+details('Como calculamos',`<p>Faturamento recebido menos produção = lucro bruto. O lucro bruto menos custos financeiros variáveis = margem de contribuição. Somamos outras receitas e descontamos despesas operacionais e tributos pagos para estimar o lucro líquido. O caixa inclui saldos iniciais e movimentações pagas. Para investir, preservamos o capital de giro mínimo e a retirada familiar.</p>`))}
  ${section('Contas e recebíveis',stats([['Contas a pagar',money(state.transactions.filter(x=>x.status==='pending'&&x.type==='expense').reduce((sum,x)=>sum+x.amount,0))],['Contas a receber',money(state.transactions.filter(x=>x.status==='pending'&&x.type==='income').reduce((sum,x)=>sum+x.amount,0))],['Dívidas registradas',money(state.debts.reduce((sum,x)=>sum+x.balance,0))]])+`<a href="#planejamento/calendario">Consultar o calendário</a>`)}
  ${section('Estimativas tributárias',stats([['Regime',esc(state.family.regime)],['Faturamento registrado no ano',money(summary.annual)],['Limite anual MEI',money(tax.limit)],['Margem até o limite',money(tax.remaining)],['DAS mensal estimado',money(tax.das)],['IRPF mensal estimado',money(tax.incomeTax)]])+note('O DAS vence geralmente no dia 20. O limite MEI é proporcional no ano de abertura. O IRPF usa a tabela mensal de 2026. A redução usa o rendimento informado ou a própria base quando o rendimento está em branco. Valores são demonstrativos. Verifique guias e declarações nos portais oficiais.')+`<p>${external('Portal do Empreendedor','https://www.gov.br/empresas-e-negocios/pt-br/empreendedor')} · ${external('Tabelas do IRPF','https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026')}</p>`)}
  </div>`
}
function movements(state) {
  return `<div class="stack">${section('Registros financeiros',`<div class="action-row">${action('Importar extrato','import-pluggy','secondary','wallet')}${action('Simular cobrança','asaas','secondary','credit')}</div>
  ${note('Use registros fictícios. Os extratos e cobranças usam sandbox quando configurado ou dados sintéticos identificados.')}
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
  ${section('Orçamento da casa',stats([['Renda da casa',money(summary.homeIncome)],['Despesas essenciais',money(summary.essential)],['Despesas não essenciais',money(summary.nonEssential)],['Retirada necessária',money(summary.withdrawal)],['Dependência da renda do negócio',percent(summary.homeDependency)],['Saldo da casa',money(summary.homeCash)],['Reserva da família',money(profile.familyReserve)]])+note('A retirada necessária cobre a diferença entre gastos da casa e outras rendas. Os dados familiares são privados e ficam fora do passaporte.'))}
  ${section('Premissas e perfil fictício',form('family',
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
  ))}
  </div>`
}
function reconciliation(state) {
  return `<div class="stack">
  ${section('Conciliar comprovante fictício',`<p>Encontre um registro por valor, data ou identificador. A confirmação registra a evidência sobre a movimentação existente.</p>
  <label class="field"><span>Ler imagem de comprovante fictício (opcional)</span><input id="receipt-file" type="file" accept="image/png,image/jpeg,image/webp" data-ocr><small>A leitura ocorre neste navegador. Revise valor e data. A imagem não é armazenada.</small></label>
  <p id="ocr-status" class="help" role="status"></p>
  ${form('find-evidence',numeric('Valor do comprovante (R$)','amount','',{min:.01})+field('Data do pagamento','date',today(),{type:'date'})+field('Referência do lançamento','reference','',{required:false})+field('Identificador do comprovante','evidence','',{placeholder:'REC-FIC-001'}),'Buscar correspondências')}`)}
  ${section('Evidências e origem',table('Evidências dos registros',['Movimentação','Valor','Evidência','Origem','Pagamento'],state.transactions.map(row=>[esc(row.description),money(row.amount),row.settlementFor ? 'Pagamento associado' : row.evidence ? esc(row.evidence) : 'Pendente de confirmação',originNames[row.source],dateText(row.paidOn)])))}
  </div>`
}
export function transactionFields(row={}, voice=false) {
  return field('Descrição fictícia','description',row.description,{placeholder:'Ex.: encomenda de costura'})+
    numeric('Valor (R$)','amount',row.amount,{min:.01})+
    field('Data ou vencimento','date',row.date || today(),{type:'date'})+
    choose('Tipo','type',row.type||'income',types)+
    choose('Categoria','category',row.category||'Vendas',Object.fromEntries(categories.map(x=>[x,x])))+
    choose('Finalidade','scope',row.scope||'',{'':'Selecione ou use a sugestão',...scopes})+
    numeric('Percentual do negócio, se misto','businessShare',row.businessShare??50,{min:1,max:100,step:1})+
    choose('Pagamento','method',row.method||'Pix',{Pix:'Pix',Dinheiro:'Dinheiro',Cartão:'Cartão',Boleto:'Boleto','Outro':'Outro'})+
    choose('Situação','status',row.status||'paid',{paid:'Pago',pending:'Pendente'})+
    field('Data de pagamento','paidOn',row.paidOn,{type:'date',required:false})+
    check('Compromisso recorrente mensal','recurring',row.recurring)+
    action('Sugerir finalidade','suggest','secondary')+
    (voice?action('Ditar descrição','voice','secondary'): '')
}
