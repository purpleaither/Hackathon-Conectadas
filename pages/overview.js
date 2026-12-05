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

export function cashOverview(state) {
  const {cash}=summarize(state)
  const date=today()
  const upcoming=calendarEntries(state,date,offset(30,date))
  const overdue=upcoming.find(entry=>entry.dueDate<date)
  const next=overdue ?? upcoming[0]
  return `<div class="cash-overview">
    ${overdue ? '<a class="cash-overdue" href="#planejamento/calendario">Ver vencimento em atraso</a>' : ''}
    ${details('Ver caixa e vencimentos',`<dl class="cash-summary">
      <div><dt>Saldo em caixa do negócio</dt><dd>${money(cash)}</dd><dd><a class="text-action" href="#financas">Ver finanças</a></dd></div>
      <div><dt>${overdue ? 'Vencimento em atraso' : 'Próximo vencimento'}</dt>
        ${next ? `<dd>${esc(next.label)}</dd><dd>${shortDate(next.dueDate)} · ${next.amount>0 ? 'A receber' : 'A pagar'} · ${money(Math.abs(next.amount))}</dd>` : '<dd>Sem compromissos nos próximos 30 dias</dd>'}
        <dd><a class="text-action" href="#planejamento/calendario">Ver calendário</a></dd>
      </div>
    </dl>`)}
  </div>`
}
