import { today, offset } from '../assets/js/data.js'
import { summarize, calendarEntries } from '../assets/js/finance.js'
import { money, esc, action, details, link, shortDate, title } from '../assets/js/ui.js'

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
  const date=today()
  const upcoming=calendarEntries(state,date,offset(30,date))
  const overdue=upcoming.find(entry=>entry.dueDate<date)
  const next=overdue ?? upcoming[0]
  const {step,done}=state.journey
  const [taskLabel,taskDescription]=journey[step]

  return `${title('Início')}
  <div class="home-grid">
    <section class="card home-task">
      ${done ? '<h2>Jornada concluída</h2>' : `
        <p class="home-task-label">Próxima tarefa</p>
        <h2>${taskLabel}</h2>
        ${prefs.simple ? '' : `<p class="home-task-description">${taskDescription}</p>`}`}
      <div class="home-task-actions">
        ${done ? action('Revisar etapas','journey','primary') : link('Continuar jornada',journeyRoute(step),'primary','arrow')}
        ${action('Registrar venda','new-sale','secondary','plus')}
      </div>
    </section>

    <section class="card home-goal">
      <h2>Seu objetivo</h2>
      <h3 class="home-goal-name">${esc(goal.name)}</h3>
      ${goal.cost>0 ? `<progress aria-label="Progresso do objetivo" value="${goal.available}" max="${goal.cost}"></progress>
      <p class="home-goal-progress"><strong>${money(goal.available)}</strong> guardados de ${money(goal.cost)}</p>` : ''}
      ${link('Ver objetivo','planejamento/objetivo','text','target')}
    </section>

    <div class="home-extras">
      ${overdue ? `<a class="home-overdue" href="#planejamento/calendario">Ver vencimento em atraso</a>` : ''}
      ${details('Ver caixa e vencimentos',`<dl class="home-summary">
        <div><dt>Saldo em caixa do negócio</dt><dd>${money(cash)}</dd><dd><a class="text-action" href="#financas">Ver finanças</a></dd></div>
        <div><dt>${overdue ? 'Vencimento em atraso' : 'Próximo vencimento'}</dt>
          ${next ? `<dd>${esc(next.label)}</dd><dd>${shortDate(next.dueDate)} · ${next.amount>0 ? 'A receber' : 'A pagar'} · ${money(Math.abs(next.amount))}</dd>` : '<dd>Sem compromissos nos próximos 30 dias</dd>'}
          <dd><a class="text-action" href="#planejamento/calendario">Ver calendário</a></dd>
        </div>
      </dl>`)}
      <nav class="home-actions" aria-label="Atalhos do início">
        ${link('Simular imprevisto','planejamento/cenarios','text','chart')}
        ${link('Consultar meus direitos','direitos','text','shield')}
      </nav>
    </div>
  </div>`
}
