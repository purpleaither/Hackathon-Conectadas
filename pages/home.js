import { suggestedMission } from '../assets/js/learning.js'
import { action, link, section, title } from '../assets/js/ui.js'
import { dueOverview, goalOverview } from './overview.js'

export function home(state) {
  const progress=state.learning ?? {}
  const mission=suggestedMission(progress)
  const started=mission && progress[mission.id]?.choice
  return `<div class="home-overview">
    ${title('Início','',action('Registrar venda','new-sale','primary','plus'))}
    <div class="home-grid">
      ${goalOverview(state.goal)}
      ${mission ? section(started ? 'Missão em andamento' : 'Missão sugerida',`
        <h3>${mission.title}</h3>
        ${link(started ? 'Continuar missão' : 'Começar missão',`aprendizado/${mission.id}`,'text','arrow')}`,'home-mission') :
        section('Missões concluídas',link('Ver missões','aprendizado','text','book'),'home-mission')}
      ${dueOverview(state)}
    </div>
  </div>`
}
