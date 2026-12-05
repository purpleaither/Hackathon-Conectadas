import { glossary, rights, reviewed } from '../assets/js/catalog.js'
import { action, check, choose, details, external, form, note, numeric, section, title } from '../assets/js/ui.js'

export function accessFields(prefs) {
  return choose('Aparência','theme',prefs.theme,{system:'Seguir o sistema',light:'Claro',dark:'Escuro'})+
    choose('Tamanho do texto','size',prefs.size,{normal:'Padrão',large:'Maior',larger:'Muito maior'})+
    check('Alto contraste','contrast',prefs.contrast)+check('Reduzir movimento','reduced',prefs.reduced)+check('Linguagem simples','simple',prefs.simple)
}
export function settings(prefs,syncState,conflict) {
  return title('Configurações','Ajuste sua experiência e gerencie os dados de demonstração.')+`<div class="stack">
  ${section('Aparência e acessibilidade',form('access',accessFields(prefs),'Aplicar preferências')+
  `<div class="action-row">${action('Ler o conteúdo em voz alta','speak')}${action('Parar leitura','stop-speech')}</div>`)}
  ${section('Privacidade e sincronização',`<p class="sync-label" role="status">${syncState}</p>
    <p>O navegador armazena dados fictícios neste aparelho. Quando há conexão, os registros são sincronizados no mesmo perfil demonstrativo. A área de direitos não armazena relatos.</p>
    <div class="action-row">${action('Sincronizar agora','sync')}${action('Limpar meus registros locais','reset')}</div>
    ${conflict?`<div class="action-row">${action('Manter versão deste aparelho','conflict-local')}${action('Usar versão sincronizada','conflict-remote')}</div>`:''}`)}
  ${section('Sobre a demonstração','<p>A CredEla usa regras e fórmulas reproduzíveis. O Codex auxiliou na implementação e nos testes. A interface pode usar reconhecimento e síntese de voz do navegador quando disponíveis, com alternativa por texto.</p>')}
  </div>`
}
export function rightsPage(state) {
  return title('Meus direitos','Consulte orientações e canais oficiais quando precisar.')+`<div class="stack">
  ${section('Orientações e serviços',note('Esta área é opcional. Você pode consultar os conteúdos sem compartilhar informações pessoais.')+
    `<p class="help">${reviewed}</p>`+rights.map(item=>details(item.title,`<p>${item.body}</p><p>${external(item.label,item.url)}</p>`)).join('')+
    `<p>${external('Conhecer a rede de atendimento','https://www.gov.br/mulheres/pt-br/ligue180')} · ${external('Consumidor.gov.br','https://www.consumidor.gov.br/')}</p>`)}
  ${section('Testar um benefício hipotético',`<p>Informe um valor fictício para comparar o orçamento com e sem recebimento. Consulte as condições no canal oficial.</p>`+
  form('benefit',numeric('Valor hipotético (R$)','benefit',state.assumptions.benefit)+numeric('Mês de recebimento','benefitMonth',state.assumptions.benefitMonth,{min:1,max:60,step:1}),'Atualizar simulação')+
  '<p><a href="#planejamento/cenarios">Ver comparação no gêmeo digital</a></p>')}
  </div>`
}
export function glossaryContent() {
  return Object.entries(glossary).map(([term,meaning])=>details(term,`<p>${meaning}</p>`)).join('')
}
