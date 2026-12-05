import { glossary, rights, reviewed } from '../assets/js/catalog.js'
import { action, check, choose, details, external, form, numeric, section, title, toolPage } from '../assets/js/ui.js'

export function accessFields(prefs) {
  return choose('Aparência','theme',prefs.theme,{system:'Seguir o sistema',light:'Claro',dark:'Escuro'})+
    choose('Tamanho do texto','size',prefs.size,{normal:'Padrão',large:'Maior',larger:'Muito maior'})+
    check('Alto contraste','contrast',prefs.contrast)+check('Reduzir movimento','reduced',prefs.reduced)+check('Linguagem simples','simple',prefs.simple)
}
export function settings(prefs,syncState,conflict) {
  return title('Configurações')+`<div class="stack">
  ${section('Aparência e acessibilidade',form('access',accessFields(prefs),'Aplicar preferências')+
  `<div class="action-row">${action('Ler em voz alta','speak')}${action('Parar leitura','stop-speech')}</div>`)}
  ${section('Privacidade e sincronização',`<p class="sync-label" role="status">${syncState}</p>
    ${details('Como os dados são guardados','<p>Os registros ficam neste aparelho e sincronizam com o perfil demonstrativo quando há conexão. A área de direitos não guarda relatos.</p>')}
    <div class="action-row">${action('Sincronizar agora','sync')}${action('Limpar meus registros locais','reset')}</div>
    ${conflict?`<div class="action-row">${action('Manter versão deste aparelho','conflict-local')}${action('Usar versão sincronizada','conflict-remote')}</div>`:''}`)}
  ${section('Sobre a CredEla',details('Ver tecnologia e uso de IA','<p>O Codex apoiou a implementação e os testes. As simulações usam fórmulas. A leitura e a digitação por voz usam os recursos do navegador, quando disponíveis.</p><p>Happy Dog, de Heather Boswell. <a href="/licenca-mascote.txt">Licença do mascote</a></p>'))}
  </div>`
}
const rightsGroups=[
  ['Informação e apoio',[
    ['direitos/atendimento','Canais de atendimento','shield',rightsSupport],
    ['direitos/orientacoes','Orientações por assunto','book',rightsTopics]
  ]],
  ['Planejar um benefício',[
    ['direitos/beneficio','Simular um benefício','calculator',benefitPage]
  ]]
]
export function rightsPage(state,route) {
  return toolPage(state,route,{
    root:'direitos',label:'Meus direitos',back:'Voltar aos meus direitos',groups:rightsGroups,
    intro:'Violência contra a mulher: <a href="tel:180">ligue 180</a>. Em emergência, <a href="tel:190">ligue 190</a>.'
  })
}
function rightsSupport() {
  return section('Falar com um serviço oficial',`<div class="action-row">${external('Ligue 180','https://www.gov.br/mulheres/pt-br/ligue180')}${external('Consumidor.gov.br','https://www.consumidor.gov.br/')}</div><p class="help">Em emergência, ligue 190.</p>`)
}
function rightsTopics() {
  return section('Escolha um assunto',rights.map(item=>details(item.title,`<p>${item.body}</p><p class="help">${reviewed} · ${external(item.label,item.url)}</p>`)).join(''))
}
function benefitPage(state) {
  return section('Testar um valor hipotético',
    form('benefit',numeric('Valor hipotético (R$)','benefit',state.assumptions.benefit)+numeric('Mês de recebimento','benefitMonth',state.assumptions.benefitMonth,{min:1,max:60,step:1}),'Atualizar simulação')+
    '<p><a href="#planejamento/cenarios">Ver comparação</a></p>')
}
export function glossaryContent() {
  return Object.entries(glossary).map(([term,meaning])=>details(term,`<p>${meaning}</p>`)).join('')
}
