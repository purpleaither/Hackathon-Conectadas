import { suggestedMission } from '../assets/js/learning.js'
import { action, link, title } from '../assets/js/ui.js'
import { cashOverview, goalOverview } from './overview.js'

export function home(state, prefs, areas) {
  const progress=state.learning ?? {}
  const mission=suggestedMission(progress)
  const started=mission && progress[mission.id]?.choice

  return `${title('Início')}
  <div class="home-grid">
    <section class="card home-task">
      ${mission ? `
        <p class="home-task-label">${started ? 'Missão em andamento' : 'Missão sugerida'}</p>
        <h2>${mission.title}</h2>
        ${prefs.simple ? '' : `<p class="home-task-description">${mission.skill}</p>`}` :
        '<h2>Todas as missões concluídas</h2>'}
      <div class="home-task-actions">
        ${mission ? link(started ? 'Continuar missão' : 'Começar missão',`aprendizado/${mission.id}`,'primary','arrow') :
          link('Ver missões','aprendizado','primary','book')}
        ${action('Registrar venda','new-sale','secondary','plus')}
      </div>
    </section>

    ${goalOverview(state.goal)}
    <div class="home-extras">${cashOverview(state)}</div>

    <nav class="home-areas" aria-labelledby="home-areas-heading">
      <h2 id="home-areas-heading">Áreas do app</h2>
      <ul>${areas.map(([id,label,symbol])=>`<li>${link(label,id,'text',symbol)}</li>`).join('')}</ul>
    </nav>
  </div>`
}
