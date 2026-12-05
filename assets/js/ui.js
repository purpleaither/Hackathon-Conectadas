import { icon } from './icons.js'

const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})
export const money = value => Number.isFinite(value) ? currency.format(value) : '—'
export const percent = value => new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:1}).format(value)
export const number = value => new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(value)
export const dateText = date => date ? new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC'}).format(new Date(date+'T12:00:00Z')) : '—'
export const shortDate = date => new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z')).replace('.','')
export const esc = (value='') => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
export const action = (label,id,appearance='secondary',symbol='',data='') => `<button type="button" class="button ${appearance}" data-action="${id}" ${data}>${symbol?icon(symbol,18):''}<span>${label}</span></button>`
export const link = (label,route,appearance='secondary',symbol='') => `<a class="button ${appearance}" href="#${route}">${symbol?icon(symbol,18):''}<span>${label}</span></a>`
export const section = (title,body,extra='') => `<section class="card ${extra}"><h2>${title}</h2>${body}</section>`
export const field = (label,name,value='',options={}) => {
  const {type='text',min,max,step,hint='',required=true,placeholder='',maxlength=100}=options
  return `<label class="field"><span>${label}${required?'':' <small>(opcional)</small>'}</span><input name="${name}" type="${type}" value="${esc(value)}" ${required?'required':''} ${min===undefined?'':`min="${min}"`} ${max===undefined?'':`max="${max}"`} ${step===undefined?'':`step="${step}"`} ${type==='text'?`maxlength="${maxlength}"`:''} ${placeholder?`placeholder="${esc(placeholder)}"`:''}>${hint?`<small>${hint}</small>`:''}</label>`
}
export const numeric = (label,name,value,options={}) => field(label,name,value,{type:'number',min:0,max:100000000,step:'.01',...options})
export const choose = (label,name,value,items) => `<label class="field"><span>${label}</span><select name="${name}" required>${Object.entries(items).map(([key,text])=>`<option value="${esc(key)}" ${String(value)===key?'selected':''} ${key===''?'disabled':''}>${esc(text)}</option>`).join('')}</select></label>`
export const check = (label,name,on) => `<label class="check"><input type="checkbox" name="${name}" ${on?'checked':''}> <span>${label}</span></label>`
export const form = (id,fields,label='Salvar',extra='') => `<form data-form="${id}" ${extra}><div class="form-grid">${fields}</div><div class="form-actions"><button class="button primary" type="submit">${label}</button></div><p role="alert" class="form-error" hidden></p></form>`
export function table(caption,headers,rows) {
  if(!rows.length) return '<p class="empty">Nenhum registro para exibir.</p>'
  const columns=headers.map(header=>`<th scope="col" role="columnheader">${header}</th>`).join('')
  const body=rows.map(([label,...cells])=>`<tr role="row">
    <th scope="row" role="rowheader">${label}</th>
    ${cells.map((cell,index)=>`<td role="cell"><span class="mobile-cell-label" aria-hidden="true">${headers[index+1]}</span><div class="table-value">${cell}</div></td>`).join('')}
  </tr>`).join('')
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${esc(caption)}">
    <table role="table"><caption>${caption}</caption><thead role="rowgroup"><tr role="row">${columns}</tr></thead><tbody role="rowgroup">${body}</tbody></table>
  </div>`
}
export const details = (label,body,open=false) => `<details ${open?'open':''}><summary>${label}</summary><div class="detail-body">${body}</div></details>`
export const stats = items => `<dl class="stats">${items.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
export const external = (label,url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
export const note = body => `<p class="note">${icon('info',18)}<span>${body}</span></p>`
export const title = (name,description='',tools='') => `<div class="page-heading"><div><h1>${name}</h1>${description?`<p>${description}</p>`:''}</div>${tools}</div>`
export const tabs = (current,items,label) => `<nav class="tabs" aria-label="${label}">${items.map(([route,label])=>`<a href="#${route}" ${route===current?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`

export function toolPage(state,route,{root,label,back,groups,intro=''}) {
  if(route===root) {
    return `${title(label,intro)}<nav class="tool-menu" aria-label="${label}">
      ${groups.map(([name,items])=>section(name,`<ul class="tool-links">
        ${items.map(([id,text,symbol])=>`<li><a href="#${id}">
          <span class="tool-link-icon">${icon(symbol)}</span><span>${text}</span>${icon('right',16)}
        </a></li>`).join('')}
      </ul>`)).join('')}
    </nav>`
  }
  const [,heading,,renderPage]=groups.flatMap(([,items])=>items).find(([id])=>id===route)
  return title(heading)+`<nav class="tool-back" aria-label="${label}">${link(back,root,'text')}</nav>`+renderPage(state)
}
