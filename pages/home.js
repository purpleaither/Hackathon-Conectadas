import { today, offset } from '../assets/js/data.js'
import { summarize, calendarEntries } from '../assets/js/finance.js'
import { money, esc, action, link, shortDate, title } from '../assets/js/ui.js'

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

export function home(state, prefs) {
  const {cash}=summarize(state)
  const {goal}=state
  const progress=goal.cost > 0 ? Math.min(1,goal.available/goal.cost) : 0
  const [next]=calendarEntries(state,today(),offset(30))
  const [taskLabel,taskDescription]=journey[state.journey.step]
  const completed=state.journey.done

  return `${title('Início')}
  <div class="home-grid">
    <div class="home-main">
      <section class="card goal-card">
        <h2>Seu objetivo</h2>
        <h3>${esc(goal.name)}</h3>
        <progress aria-label="Progresso do objetivo" value="${progress}" max="1"></progress>
        <p class="goal-progress"><strong>${money(goal.available)}</strong> reservados de ${money(goal.cost)}</p>
        ${link('Ver planejamento','planejamento','text','arrow')}
      </section>

      <section class="home-task">
        <h2>${completed ? 'Jornada concluída' : 'Próxima tarefa'}</h2>
        ${completed ? '' : `<h3>${taskLabel}</h3><p>${prefs.simple ? journey[state.journey.step][3] : taskDescription}</p>`}
        ${action(completed ? 'Revisar jornada' : 'Continuar jornada','journey','primary','arrow')}
      </section>
    </div>

    <section class="home-summary">
      <h2>Resumo financeiro</h2>
      <div class="summary-item">
        <p>Saldo em caixa do negócio <strong>${money(cash)}</strong></p>
        <a class="text-action" href="#financas">Ver minhas finanças</a>
      </div>
      <div class="summary-item">
        <p>Próximo vencimento <strong>${next ? esc(next.label) : 'Sem compromissos nos próximos 30 dias'}</strong></p>
        ${next ? `<p>${shortDate(next.date)} · ${next.amount > 0 ? 'A receber' : 'A pagar'} · ${money(Math.abs(next.amount))}</p>` : ''}
        <a class="text-action" href="#planejamento/calendario">Ver calendário</a>
      </div>
    </section>

    <nav class="home-actions" aria-label="Ações rápidas">
      ${action('Registrar venda','new-sale','text','plus')}
      ${link('Simular imprevisto','planejamento/cenarios','text')}
      ${link('Consultar meus direitos','direitos','text')}
    </nav>
  </div>`
}
