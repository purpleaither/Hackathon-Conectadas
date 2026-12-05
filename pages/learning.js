import { missions } from '../assets/js/learning.js'
import { action, link, section, stats, title } from '../assets/js/ui.js'

const mascot='<img class="learning-mascot" src="/mascote-corujinha.png" width="80" height="80" alt="">'

export function learningPage(state,route) {
  const mission=missions.find(item=>route===`aprendizado/${item.id}`)
  const progress=state.learning ?? {}
  if(mission) return missionPage(mission,progress[mission.id] ?? {})
  const done=missions.filter(item=>progress[item.id]?.completed).length
  return `${title('Aprender','',mascot)}<div class="stack">
    ${section('Missões de aprendizagem',`
      <p>${done} de ${missions.length} missões concluídas</p>
      <progress aria-label="Missões concluídas" value="${done}" max="${missions.length}"></progress>
      <ul class="mission-list">${missions.map(item=>{
        const saved=progress[item.id]
        const label=saved?.completed?'Concluída':saved?.choice?'Em andamento':''
        return `<li><div><a href="#aprendizado/${item.id}">${item.title}</a>${label?`<span class="mission-status">${label}</span>`:''}</div><p>${item.skill}</p></li>`
      }).join('')}</ul>`)}
  </div>`
}
function missionPage(mission,saved) {
  const {id,title:label,situation,question,options}=mission
  const choice=Object.hasOwn(options,saved.choice)?saved.choice:''
  const result=choice?mission.result(choice):null
  return `${title(label,'',mascot)}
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
    ${result?section('Resultado da escolha',`
      <p><strong>${options[choice]}</strong></p>
      ${stats(result.figures)}
      <p>${result.message}</p>
      <div class="action-row">${saved.completed?link('Voltar às missões','aprendizado','secondary'):action('Concluir missão','mission-complete','primary','check',`data-id="${id}"`)}</div>`,'mission-result'):''}
  </div>`
}
