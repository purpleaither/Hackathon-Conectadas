import { icon } from '../assets/js/icons.js'
import { today, offset } from '../assets/js/data.js'
import { summarize, calendarEntries } from '../assets/js/finance.js'
import { money, percent, esc, action, link, shortDate, title } from '../assets/js/ui.js'

export const journey = [
  ['Entender minha situação financeira','Veja o que entrou, o que saiu e o saldo atual.','financas','Ver minhas finanças','wallet'],
  ['Separar gastos da casa e do negócio','Confirme quais despesas entram em cada orçamento.','financas/casa','Ver orçamento da casa','home'],
  ['Planejar meu próximo investimento','Revise o valor do objetivo e quanto já está reservado.','planejamento','Revisar meu objetivo','target'],
  ['Simular um imprevisto','Teste como uma queda de vendas pode mudar o caixa.','planejamento/cenarios','Abrir simulador','chart'],
  ['Comparar caminhos com e sem empréstimo','Calcule quanto falta após usar recursos próprios e outras estratégias.','credito','Comparar alternativas','credit'],
  ['Consultar crédito e garantias','Confira requisitos, prazos e condições das modalidades.','credito/linhas','Consultar condições','shield'],
  ['Preparar documentos e evidências','Confira as tarefas e revise o passaporte demonstrativo.','credito/preparacao','Ver tarefas','book'],
  ['Acompanhar o plano e os compromissos','Revise o calendário e escolha ações para imprevistos.','planejamento/calendario','Ver calendário','calendar']
]

export function home(state,prefs) {
  const {cash,investable}=summarize(state)
  const {goal}=state
  const progress=goal.cost?Math.max(0,Math.min(1,goal.available/goal.cost)):0
  const next=calendarEntries(state,today(),offset(30)).slice(0,3)
  const taskIndex=state.journey.step
  const tasks=journey.map((item,index)=>({item,index})).slice(taskIndex,taskIndex+3)
  return `${title('Início',prefs.simple?'Veja sua meta e o que fazer agora.':'Seu planejamento financeiro, em um só lugar.')}
  <div class="home-grid">
    <section class="card goal-card">
      <div class="card-kicker"><span class="icon-tile">${icon('target',22)}</span><h2>Seu objetivo</h2></div>
      <h3>${esc(goal.name)}</h3><p class="goal-description">${esc(goal.impact)}</p>
      <div class="goal-values"><div><span>Já reservado</span><strong>${money(goal.available)}</strong></div><div><span>Valor do objetivo</span><strong>${money(goal.cost)}</strong></div></div>
      <progress aria-label="Progresso do objetivo, recursos reservados divididos pelo valor total" value="${progress}" max="1">${percent(progress)}</progress>
      <div class="progress-copy"><strong>${percent(progress)} do objetivo</strong><span>${money(Math.max(0,goal.cost-goal.available))} para completar</span></div>
      <div class="goal-footer"><p>Próximo passo: ${state.journey.done ? 'revisar o plano' : esc(journey[Math.min(taskIndex,7)][0].toLocaleLowerCase('pt-BR'))}.</p>${link('Ver planejamento','planejamento','secondary','arrow')}</div>
    </section>
    <section class="card tasks-card"><div class="card-kicker"><span class="icon-tile neutral">${icon('check',22)}</span><h2>Próximas tarefas</h2></div>
      <p class="muted tasks-intro">Organize suas finanças e prepare os próximos passos.</p>
      ${state.journey.done?'<p>Você concluiu a jornada. Revise as tarefas sempre que seu objetivo mudar.</p>':`<ol class="task-list" start="${taskIndex+1}">${tasks.map(({item,index})=>`<li><a href="#${item[2]}"><span class="task-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><span><strong>${item[0]}</strong><small>${item[1]}</small></span>${icon('right',16)}</a></li>`).join('')}</ol>`}
      ${action(state.journey.done?'Revisar jornada':'Continuar jornada','journey','primary','arrow')}
    </section>
    <div class="home-side">
      <section class="card balance-card"><div class="card-kicker"><span class="icon-tile green">${icon('wallet',21)}</span><h2>Saldo disponível</h2></div>
        <p class="balance-value">${money(cash)}</p><p class="muted">Em caixa no negócio hoje</p>
        <div class="balance-foot"><span>Disponível para investir</span><strong>${money(investable)}</strong></div>
        <a class="text-action" href="#financas">Ver minhas finanças ${icon('arrow',16)}</a>
      </section>
      <section class="card due-card"><div class="card-kicker"><span class="icon-tile neutral">${icon('calendar',21)}</span><h2>Próximos vencimentos</h2></div>
      <ul class="due-list">${next.map(item=>`<li><div><strong>${esc(item.label)}</strong><small>${shortDate(item.date)} · ${item.amount > 0?'A receber':'A pagar'}</small></div><span class="${item.amount>0?'positive':''}">${money(Math.abs(item.amount))}</span></li>`).join('') || '<li>Sem compromissos nos próximos 30 dias.</li>'}</ul>
      <a class="text-action" href="#planejamento/calendario">Ver calendário ${icon('arrow',16)}</a></section>
      <section class="card quick-card"><h2>Acesso rápido</h2>
      ${action('Registrar venda','new-sale','text','plus')}
      ${link('Simular imprevisto','planejamento/cenarios','text','chart')}
      ${link('Consultar meus direitos','direitos','text','shield')}</section>
    </div>
  </div>`
}
