import { action, title } from '../assets/js/ui.js'
import { goalOverview } from './overview.js'

export function home(state) {
  return `<div class="home-overview">
    ${title('Início','',action('Registrar venda','new-sale','primary','plus'))}
    ${goalOverview(state.goal)}
  </div>`
}
