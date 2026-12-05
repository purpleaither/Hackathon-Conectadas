import { missions } from '../assets/js/learning.js'
import { action, details, external, link, section, stats, title } from '../assets/js/ui.js'

const mascot='<img class="learning-mascot is-moving" src="/mascote-corujinha.png" width="66" height="76" alt="">'
const fable='https://en.wikisource.org/wiki/%C3%86sop%27s_Fables_%28V._S._Vernon-Jones%29/The_Owl_and_the_Birds'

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
      }).join('')}</ul>
      ${details('Por que uma coruja?',`<p>Na fábula <em>A coruja e os pássaros</em>, ela vê o linho recém-plantado e imagina a rede que poderia ser feita dele. Nas missões, você vê o que pode acontecer antes de decidir.</p><p>${external('Ler a fábula (em inglês)',fable)}</p>`)}`)}
  </div>`
}
function missionPage(mission,saved) {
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
    ${result?section(`Resultado da escolha ${mascot}`,`
      <p><strong>${options[choice]}</strong></p>
      ${stats(result.figures)}
      <p>${result.message}</p>
      <div class="action-row">${saved.completed?link('Voltar às missões','aprendizado','secondary'):action('Concluir missão','mission-complete','primary','check',`data-id="${id}"`)}</div>`,'mission-result'):''}
  </div>`
}
