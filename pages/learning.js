import { missions } from '../assets/js/learning.js'
import { action, details, link, section, stats, title } from '../assets/js/ui.js'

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

export function learningPage(state,route,reduced) {
  const mission=missions.find(item=>route===`aprendizado/${item.id}`)
  const progress=state.learning ?? {}
  const happiness=missions.filter(item=>progress[item.id]?.biscuitGiven).length
  const mascot=dogCompanion(reduced,happiness,progress[mission?.id]?.biscuitGiven)
  if(mission) return missionPage(mission,progress[mission.id] ?? {},mascot)
  const done=missions.filter(item=>progress[item.id]?.completed).length
  return `${title('<span class="learning-heading">Aprender</span>')}<div class="stack">
    ${section('<span class="learning-heading">Missões de aprendizagem</span>',`
      ${mascot}
      <p>Conclua missões para ganhar biscoitos. Dê os biscoitos ao cachorro para aumentar a felicidade dele.</p>
      <p class="help">${done} de ${missions.length} missões concluídas</p>
      <progress aria-label="Missões concluídas" value="${done}" max="${missions.length}"></progress>
      ${details('Ver missões',`<ul class="mission-list">${missions.map(item=>{
        const saved=progress[item.id]
        const label=saved?.completed?'Concluída':saved?.choice?'Em andamento':''
        return `<li><div><a href="#aprendizado/${item.id}">${item.title}</a>${label?`<span class="mission-status">${label}</span>`:''}</div><p>${item.skill}</p></li>`
      }).join('')}</ul>`)}`,'learning-overview')}
  </div>`
}
function missionPage(mission,saved,mascot) {
  const {id,title:label,situation,question,options}=mission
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
        action('Concluir missão','mission-complete','primary','check',`data-id="${id}"`)}</div>`,'mission-result'):''}
  </div>`
}
