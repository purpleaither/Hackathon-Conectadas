import { offset, today } from '../assets/js/data.js'
import { calendarEntries, summarize } from '../assets/js/finance.js'
import { details, esc, link, money, section, shortDate } from '../assets/js/ui.js'
import { goalProgress } from './planning.js'

export function goalOverview(goal) {
  return section('Seu objetivo',`
    <h3>${esc(goal.name)}</h3>
    ${goalProgress(goal)}
    ${link('Ver objetivo','planejamento/objetivo','text','target')}`,'overview-goal')
}

function nextDue(state) {
  const date=today()
  const upcoming=calendarEntries(state,date,offset(30,date))
  const [next]=upcoming.sort((a,b)=>a.dueDate.localeCompare(b.dueDate))
  return {next,overdue:next && next.dueDate<date}
}

function dueDescription(entry) {
  return `${shortDate(entry.dueDate)} · ${entry.amount>0 ? 'A receber' : 'A pagar'} · ${money(Math.abs(entry.amount))}`
}

export function dueOverview(state) {
  const {next,overdue}=nextDue(state)
  const heading=overdue ? '<span class="warning">Vencimento em atraso</span>' : next ? 'Próximo vencimento' : 'Vencimentos'
  return section(heading,`
    <div class="home-due-content">
      <div>${next ? `<h3>${esc(next.label)}</h3><p>${dueDescription(next)}</p>` : '<p>Nenhum vencimento nos próximos 30 dias.</p>'}</div>
      ${link('Ver calendário','planejamento/calendario','text','calendar')}
    </div>`,'home-due')
}

export function cashOverview(state) {
  const {cash}=summarize(state)
  const {next,overdue}=nextDue(state)
  return `<div class="cash-overview">
    ${overdue ? '<a class="cash-overdue" href="#planejamento/calendario">Ver vencimento em atraso</a>' : ''}
    ${details('Ver caixa e vencimentos',`<dl class="cash-summary">
      <div><dt>Saldo em caixa do negócio</dt><dd>${money(cash)}</dd><dd><a class="text-action" href="#financas">Ver finanças</a></dd></div>
      <div><dt>${overdue ? 'Vencimento em atraso' : 'Próximo vencimento'}</dt>
        ${next ? `<dd>${esc(next.label)}</dd><dd>${dueDescription(next)}</dd>` : '<dd>Sem compromissos nos próximos 30 dias</dd>'}
        <dd><a class="text-action" href="#planejamento/calendario">Ver calendário</a></dd>
      </div>
    </dl>`)}
  </div>`
}
