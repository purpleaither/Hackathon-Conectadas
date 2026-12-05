import { today, offset } from '../assets/js/data.js'
import { summarize, calendarEntries } from '../assets/js/finance.js'
import { money, esc, action, link, shortDate, title } from '../assets/js/ui.js'

export const journey = [
  ['Conferir o caixa','Veja quanto há no negócio e o que ainda falta receber.','financas'],
  ['Separar os gastos da casa','Veja quanto a casa precisa tirar do negócio.','financas/casa'],
  ['Definir um objetivo','Confira o custo e quanto já guardou.','planejamento/objetivo'],
  ['Testar um imprevisto','Veja o que acontece com o saldo se as vendas caírem.','planejamento/cenarios'],
  ['Comparar como financiar o objetivo','Veja quanto pode cobrir com recursos próprios.','credito/comparar'],
  ['Simular parcelas','Confira quanto pagaria por mês e no total.','credito/linhas'],
  ['Revisar documentos','Confira o que já preparou e o que ainda falta.','credito/preparacao'],
  ['Conferir vencimentos','Veja o que está registrado para pagar ou receber.','planejamento/calendario']
]

export const journeyRoute = step => `${journey[step][2]}?etapa=${step+1}`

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
        ${completed ? '' : `<h3>${taskLabel}</h3>${prefs.simple ? '' : `<p>${taskDescription}</p>`}`}
        ${completed ? action('Revisar etapas','journey','secondary') : link('Continuar jornada',journeyRoute(state.journey.step),'primary','arrow')}
      </section>
    </div>

    <section class="home-summary">
      <h2>Resumo financeiro</h2>
      <div class="summary-item">
        <p>Saldo em caixa do negócio <strong>${money(cash)}</strong></p>
        <a class="text-action" href="#financas">Ver minhas finanças</a>
      </div>
      <div class="summary-item">
        <p>${next && next.dueDate<today() ? 'Vencimento em atraso' : 'Próximo vencimento'} <strong>${next ? esc(next.label) : 'Sem compromissos nos próximos 30 dias'}</strong></p>
        ${next ? `<p>${shortDate(next.dueDate)} · ${next.amount > 0 ? 'A receber' : 'A pagar'} · ${money(Math.abs(next.amount))}</p>` : ''}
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
