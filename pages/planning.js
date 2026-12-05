import { defaultEvent, eventLabels, today } from '../assets/js/data.js'
import { investment, priceModel, project, summarize, VERSION } from '../assets/js/finance.js'
import { action, check, choose, dateText, details, esc, field, form, money, note, numeric, number, section, stats, table, tabs, title } from '../assets/js/ui.js'

const items=[['planejamento','Objetivo'],['planejamento/cenarios','Imprevistos'],['planejamento/precos','Preços e retorno'],['planejamento/calendario','Calendário'],['planejamento/contingencia','Plano de ação']]
export const contingency = [
  ['agenda','Revisar vencimentos','Confira no calendário as contas que vencem antes das entradas previstas. Considere pedir novas datas no canal do fornecedor.'],
  ['reserva','Definir quanto usar das reservas','Compare a falta de dinheiro de cada caixa com a reserva correspondente. Preserve o mínimo necessário de capital de giro.'],
  ['custos','Rever custos e retiradas','Confira despesas adiáveis e separe os gastos essenciais da casa e do negócio.'],
  ['direitos','Conferir proteções aplicáveis','Consulte informações públicas e teste um recebimento hipotético quando fizer sentido.'],
  ['meta','Revisar prazo e etapas do objetivo','Compare reduzir o investimento inicial com aguardar novos recursos.']
]
const assumptions = `<p>O gêmeo usa dois caixas. Parte dos saldos de hoje, repete os totais recebidos e pagos no mês como referência e adiciona os vencimentos pendentes, dívidas e parcelas por data. A retirada planejada sai do negócio e entra na casa uma vez. Os cenários ajustam volumes, custos e datas sem escrever no histórico. Reservas informadas ficam separadas; o consumo indicado mede quanto seria necessário para cobrir a falta. Variabilidade alterna sinal por mês. Os resultados dependem dos lançamentos e das hipóteses.</p><p class="help">Motor determinístico · ${VERSION} · base em ${dateText(today())}</p>`
export function planning(state,route) {
  const intro=title('Planejamento')+tabs(route,items)
  if (route.endsWith('/cenarios')) return intro+scenarios(state)
  if (route.endsWith('/precos')) return intro+pricing(state)
  if (route.endsWith('/calendario')) return intro+calendar(state)
  if (route.endsWith('/contingencia')) return intro+contingencies(state)
  const goal=state.goal
  const base=summarize(state)
  return intro+`<div class="stack">${section('Seu objetivo',`
  ${stats([['Já reservado',money(goal.available)],['Falta reservar',money(Math.max(0,goal.cost-goal.available))],['Disponível para investir',money(base.investable)]])}
  ${form('goal',field('Objetivo','name',goal.name)+numeric('Custo estimado (R$)','cost',goal.cost,{min:.01})+
    numeric('Recursos já disponíveis (R$)','available',goal.available)+field('Data desejada','due',goal.due,{type:'date'})+
    field('Resultado esperado','impact',goal.impact,{maxlength:160})+check('Objetivo essencial','essential',goal.essential))}
  <div class="action-row"><a href="#planejamento/cenarios">Simular imprevistos</a><a href="#credito">Ver opções de financiamento</a></div>`)}</div>`
}
function scenarioStats(result) {
  const recovery=result.recovery===null?'Fora do período':result.recovery===0?'Sem queda no fechamento':`Mês ${result.recovery}`
  return stats([['Menor saldo do negócio',money(result.minimum)],['Menor saldo da casa',money(result.homeMinimum)],['Meses com falta de caixa',result.deficits]])+
    details('Ver reservas e recuperação',stats([['Reserva do negócio necessária',money(result.businessReserveUsed)],['Reserva familiar necessária',money(result.familyReserveUsed)],['Valor descoberto',money(result.uncovered)],['Recuperação',recovery]]))
}
function scenarios(state) {
  const base=project(state)
  const adverse=project(state,{events:state.events})
  const benefit=project(state,{events:state.events,benefit:true})
  const a=state.assumptions
  return `<div class="stack">
  ${section('Cenário habitual e adverso',`
  ${scenarioStats(adverse)}
  <div class="chart-wrap"><canvas id="cash-chart" aria-hidden="true"></canvas></div>
  ${details('Ver os dados do gráfico',table('Saldos projetados ao fim de cada período',['Período','Negócio habitual','Negócio adverso','Casa habitual','Casa adversa','Casa com benefício'],base.rows.map((row,index)=>[`Mês ${index+1} · ${dateText(row.date)}`,money(row.business),money(adverse.rows[index].business),money(row.home),money(adverse.rows[index].home),money(benefit.rows[index].home)])))}
  ${details('Como projetamos os saldos',assumptions)}`)}
  ${section('Imprevistos combinados',`
    ${table('Imprevistos ativos',['Evento','Intensidade','Início','Duração','Recuperação','Ação'],state.events.map((event,index)=>[eventLabels[event.kind],number(event.amount),`Mês ${event.start}`,`${event.duration} mês(es)`,`${event.recovery} mês(es)`,action('Remover','remove-event','text','',`data-id="${index}" aria-label="Remover ${eventLabels[event.kind]}"`)]))}
    ${details('Adicionar imprevisto',form('event',choose('Tipo de imprevisto','kind',defaultEvent.kind,eventLabels)+numeric('Intensidade','amount',25,{hint:'Use % para quedas e aumentos, dias para pausas e atrasos, ou R$ para despesas pontuais.'})+
    numeric('Mês de início','start',1,{min:1,max:60,step:1})+numeric('Duração em meses','duration',2,{min:1,max:60,step:1})+numeric('Recuperação em meses','recovery',1,{max:60,step:1}),'Adicionar à simulação'),true)}
    <div class="action-row">${action('Restaurar cenário-base','reset-events')}${action('Salvar comparação','save-scenario')}</div>
    ${details('Comparações salvas',table('Cópias de cenários e resultados',['Data e hora','Eventos','Saldo mínimo do negócio','Meses com déficit','Premissas'],state.scenarios.map(s=>[esc(s.date),s.events.length,money(s.minimum),s.deficits,details('Mostrar snapshot',`<p>Motor ${esc(s.version)} · ${s.assumptions.horizon} meses</p><ul>${s.events.map(e=>`<li>${eventLabels[e.kind]} · ${e.amount} · início ${e.start}, duração ${e.duration}, recuperação ${e.recovery}</li>`).join('')}</ul>`)])))}
  `)}
  ${section('Ajustes da projeção',details('Editar horizonte, sazonalidade e benefício',form('assumptions',numeric('Horizonte em meses','horizon',a.horizon,{min:1,max:60,step:1})+
    numeric('Ajuste sazonal das vendas (%)','seasonality',a.seasonality,{min:-100,max:200})+numeric('Variabilidade mensal (%)','variability',a.variability,{max:100})+
    numeric('Benefício hipotético (R$)','benefit',a.benefit)+numeric('Mês do recebimento hipotético','benefitMonth',a.benefitMonth,{min:1,max:60,step:1}),'Atualizar projeções')+
    '<p class="help">Veja o efeito do benefício na tabela da projeção.</p>'))}
  </div>`
}
function pricing(state) {
  const model=priceModel(state.plan,summarize(state).withdrawal)
  const returns=investment(state.plan)
  const plan=state.plan
  return `<div class="stack">
    ${section('Preço e ponto de equilíbrio',stats([['Preço sugerido',money(model.suggested)],['Vendas para cobrir custos',model.breakEven??'Inaplicável'],['Vendas com retirada da casa',model.householdTarget??'Inaplicável']])+details('Ver margem e resultado',stats([['Margem por unidade',money(model.contribution)],['Faturamento de equilíbrio',money(model.businessRevenue)],['Resultado no volume informado',money(model.result)]]))+
    (model.contribution<=0 ? note('A margem de contribuição insuficiente impede o cálculo de ponto de equilíbrio.') : '')+
    details('Editar preço, custos e volume',form('pricing',numeric('Custo unitário (R$)','unitCost',plan.unitCost)+numeric('Despesas fixas mensais (R$)','fixed',plan.fixed)+numeric('Taxas sobre a venda (%)','fees',plan.fees,{max:100})+numeric('Tributos sobre a venda (%)','tax',plan.tax,{max:100})+numeric('Margem desejada (%)','margin',plan.margin,{max:100})+numeric('Preço a testar (R$)','price',plan.price)+numeric('Volume mensal','volume',plan.volume,{step:1}),'Calcular preço'))+
    details('Como calculamos','<p>Preço sugerido = custo unitário ÷ (1 − taxas − tributos − margem desejada). Margem de contribuição = preço líquido das taxas e tributos − custo unitário. A meta familiar acrescenta a retirada necessária às despesas fixas.</p>'))}
    ${section('Retorno do investimento',stats([['Ganho adicional por mês',money(returns.gain)],['Prazo de retorno',returns.payback===null?'Sem retorno no cenário':`${number(returns.payback)} meses`]])+details('Comparar cenários',stats([['Ganho com queda de 25%',money(returns.stressed)],['Resultado sem investimento',money(model.result)],['Resultado com investimento',money(model.result+returns.gain)]]))+
    details('Editar investimento e demanda',form('investment',numeric('Custo inicial (R$)','investment',plan.investment)+numeric('Receita adicional mensal (R$)','incrementalSales',plan.incrementalSales)+numeric('Custos mensais adicionais (R$)','incrementalCosts',plan.incrementalCosts)+numeric('Demanda prevista (%)','demand',plan.demand,{max:200}),'Calcular retorno'))+
    details('Como calculamos o retorno','<p>Dividimos o custo inicial pelo ganho mensal estimado. O ganho depende da demanda e dos custos. Em Meu crédito, veja as vendas adicionais para cobrir a parcela.</p>'))}
  </div>`
}
function calendar(state) {
  const result=project(state,{events:state.events})
  const entries=result.rows.flatMap(row=>row.entries)
  return `<div class="stack">${section('Vencimentos e projeções',`
  ${note(result.deficits?`${result.deficits} mês(es) com saldo negativo na projeção.`:'Sem falta de caixa no cenário atual.')}
  ${table('Compromissos e saldos projetados por data',['Data','Compromisso','Caixa','Valor','Saldo do negócio','Saldo da casa'],entries.slice(0,12).map(calendarRow))}
  ${entries.length>12?details('Ver o restante do horizonte',table('Continuação da projeção',['Data','Compromisso','Caixa','Valor','Saldo do negócio','Saldo da casa'],entries.slice(12).map(calendarRow))):''}
  ${details('Premissas da previsão',assumptions)}
  `)}</div>`
}
function calendarRow(item) {
  return [dateText(item.date),esc(item.label),{home:'Casa',business:'Negócio',transfer:'Transferência'}[item.scope],money(item.amount),
    `<span class="${item.business<0?'warning':''}">${money(item.business)}${item.business<0?' · déficit':''}</span>`,
    `<span class="${item.home<0?'warning':''}">${money(item.home)}${item.home<0?' · déficit':''}</span>`]
}
function contingencies(state) {
  const adverse=project(state,{events:state.events})
  const choices=adverse.deficits ? contingency : [contingency[4],...contingency.slice(0,4)]
  return `<div class="stack">${section('Ações para imprevistos',
    choices.map(([id,label,body])=>`<div class="list-item"><h3>${label}</h3><p class="help">${body}</p>
      <label class="field"><span>Status de ${label.toLocaleLowerCase('pt-BR')}</span><select data-contingency="${id}">${Object.entries({none:'A avaliar',planned:'Planejada',done:'Concluída'}).map(([key,text])=>`<option value="${key}" ${state.actions[id]===key?'selected':''}>${text}</option>`).join('')}</select></label>
    </div>`).join(''))}</div>`
}
