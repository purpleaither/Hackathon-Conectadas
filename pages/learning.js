import { missions, suggestedMission } from '../assets/js/learning.js'
import { action, details, link, section, stats, title } from '../assets/js/ui.js'
import { cashOverview, goalOverview } from './overview.js'

function dogCompanion(reduced,happiness,biscuitGiven=false) {
  return `<div class="mascot-companion">
    <button type="button" class="mascot-touch" data-action="mascot-pet" aria-label="Fazer carinho no cachorrinho">
      <picture class="learning-mascot">
        ${reduced?'':'<source media="(prefers-reduced-motion: no-preference)" type="image/webp" srcset="/mascote-cachorrinho.webp">'}
        <img src="/mascote-cachorrinho.png" width="80" height="80" alt="">
      </picture>
    </button>
    <div class="mascot-meter">
      <label for="mascot-happiness">Felicidade <span aria-hidden="true">${happiness}/${missions.length}</span></label>
      <progress id="mascot-happiness" value="${happiness}" max="${missions.length}"></progress>
      <p class="help mascot-feedback" role="status">${biscuitGiven?'Biscoito entregue!':''}</p>
    </div>
  </div>`
}

export function learningPage(state,route,prefs) {
  const mission=missions.find(item=>route===`aprendizado/${item.id}`)
  const progress=state.learning ?? {}
  const happiness=missions.filter(item=>progress[item.id]?.biscuitGiven).length
  const mascot=dogCompanion(prefs.reduced,happiness,progress[mission?.id]?.biscuitGiven)
  if(mission) return missionPage(mission,progress[mission.id] ?? {},mascot)
  const done=missions.filter(item=>progress[item.id]?.completed).length
  const suggested=suggestedMission(progress)
  const started=suggested && progress[suggested.id]?.choice
  return `${title('<span class="learning-heading">Missões</span>')}<div class="learning-grid">
    ${section('<span class="learning-heading">Deixe o cachorro mais feliz</span>',`
      ${mascot}
      <p>Dê ao cachorro os biscoitos que você ganha nas missões.</p>
      <p class="help">${done} de ${missions.length} missões concluídas</p>
      <progress aria-label="Missões concluídas" value="${done}" max="${missions.length}"></progress>
      ${suggested ? `<div class="mission-suggestion">
        <p class="help">${started ? 'Missão em andamento' : 'Missão sugerida'}</p>
        <h3>${suggested.title}</h3>
        ${prefs.simple ? '' : `<p>${suggested.skill}</p>`}
        ${link(started ? 'Continuar missão' : 'Começar missão',`aprendizado/${suggested.id}`,'primary','arrow')}
      </div>` : ''}
      ${details('Ver missões',`<ul class="mission-list">${missions.map(item=>{
        const saved=progress[item.id]
        const label=saved?.completed?'Concluída':saved?.choice?'Em andamento':''
        return `<li><div><a href="#aprendizado/${item.id}">${item.title}</a>${label?`<span class="mission-status">${label}</span>`:''}</div>${prefs.simple ? '' : `<p>${item.skill}</p>`}</li>`
      }).join('')}</ul>`)}`,'learning-overview')}
    <div class="learning-finances">
      ${goalOverview(state.goal)}
      ${cashOverview(state)}
    </div>
    <nav class="learning-shortcuts" aria-label="Atalhos das missões">
      ${action('Registrar venda','new-sale','text','plus')}
      ${link('Simular imprevistos','planejamento/cenarios','text','chart')}
      ${link('Consultar meus direitos','direitos','text','shield')}
    </nav>
  </div>`
}
function missionPage(mission,saved,mascot) {
  const {id,title:label,situation,question,options,tool:[destination,toolLabel]}=mission
  const choice=Object.hasOwn(options,saved.choice)?saved.choice:''
  const result=choice?mission.result(choice):null
  return `${title(label,'',result?'':mascot)}
  <nav class="learning-nav" aria-label="Aprendizado">${link('Todas as missões','aprendizado','text')}</nav>
  <div class="stack">
    ${section('Situação fictícia',`<p>${situation}</p>
      <form data-form="mission" data-id="${id}">
        <fieldset><legend>${question}</legend>
          ${Object.entries(options).map(([key,text])=>`<label class="check"><input type="radio" name="choice" value="${key}" ${key===choice?'checked':''} required><span>${text}</span></label>`).join('')}
        </fieldset>
        <button class="button ${result?'secondary':'primary'}" type="submit">Ver resultado</button>
        <p role="alert" class="form-error" hidden></p>
      </form>`)}
    ${result?section(saved.completed?'Missão concluída':'Resultado da escolha',`
      ${mascot}
      <p><strong>${options[choice]}</strong></p>
      ${stats(result.figures)}
      <p>${result.message}</p>
      ${saved.completed && !saved.biscuitGiven?'<p class="help">Você ganhou 1 biscoito para deixar o cachorro mais feliz.</p>':''}
      <div class="action-row">${saved.completed?
        link('Voltar às missões','aprendizado','primary')+
          (saved.biscuitGiven?'':action('Dar biscoito','mascot-feed','secondary','',`data-id="${id}"`)):
        action('Concluir missão','mission-complete','primary','check',`data-id="${id}"`)}
        ${link(toolLabel,destination,'text','arrow')}</div>`,'mission-result'):''}
  </div>`
}
