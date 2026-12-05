import { loanSchedule } from './finance.js'
import { money } from './ui.js'

const cost = 1200
const own = 400
const monthlySavings = 200

export const missions = [
  {
    id:'separar-gastos',
    title:'Separar um gasto misto',
    skill:'Identificar o que é da casa e o que é do negócio.',
    tool:['financas/casa','Ver caixa da casa e do negócio'],
    situation:'Uma compra de R$ 120 inclui R$ 90 de tecido para o ateliê e R$ 30 de compras para casa.',
    question:'Como você registraria essa compra?',
    options:{split:'R$ 90 no negócio e R$ 30 na casa',business:'Tudo no negócio',home:'Tudo na casa'},
    result(choice) {
      const business={split:90,business:120,home:0}[choice]
      return {
        figures:[['Gasto do negócio',money(business)],['Gasto da casa',money(120-business)]],
        message:choice==='split'?'Essa divisão mostra quanto cada caixa gastou. O total continua R$ 120.':'Compare com o recibo. O tecido é do negócio e os R$ 30 restantes são da casa.'
      }
    }
  },
  {
    id:'plano-b',
    title:'Criar um plano B',
    skill:'Entender como uma escolha afeta os dois caixas.',
    tool:['planejamento/cenarios','Simular imprevistos'],
    situation:'As vendas caíram. Se mantiver a compra da máquina, faltam R$ 100 no negócio e R$ 50 na casa. A máquina custa R$ 500 e há R$ 300 de reserva na casa.',
    question:'Qual ação você quer testar primeiro?',
    options:{delay:'Adiar a compra da máquina',cut:'Cortar R$ 200 em gastos do negócio',reserve:'Usar R$ 150 da reserva da casa'},
    result(choice) {
      const [businessChange,homeChange,message]={
        delay:[500,0,'Adiar a compra cobre a falta no negócio. A casa ainda precisa de R$ 50.'],
        cut:[200,0,'O corte cobre a falta no negócio e permite manter a compra. A casa ainda precisa de R$ 50.'],
        reserve:[0,150,'A reserva cobre a falta na casa. O negócio ainda precisa de R$ 100.']
      }[choice]
      return {
        figures:[['Saldo do negócio',money(-100+businessChange)],['Saldo da casa',money(-50+homeChange)],['Reserva da casa restante',money(300-homeChange)]],
        message
      }
    }
  },
  {
    id:'comparar-pagamento',
    title:'Comparar formas de pagar',
    skill:'Distinguir o valor emprestado do custo de pagar as parcelas.',
    tool:['credito/comparar','Comparar opções em Meu crédito'],
    situation:'O equipamento custa R$ 1.200. Você tem R$ 400 para investir e pode guardar R$ 200 por mês. A simulação de empréstimo usa juros de 2% ao mês por quatro meses, com tarifas zeradas.',
    question:'Qual opção você quer comparar?',
    options:{save:'Guardar o restante',partial:'Usar R$ 400 e pedir o restante',full:'Simular o valor todo em parcelas'},
    result(choice) {
      if(choice==='save') return {
        figures:[['Prazo para juntar o restante',`${(cost-own)/monthlySavings} meses`],['Juros',money(0)],['Total desembolsado',money(cost)]],
        message:'Se conseguir guardar R$ 200 todo mês, você completa o valor em quatro meses.'
      }
      const ownUsed=choice==='partial'?own:0
      const loan=loanSchedule(cost-ownUsed,2,4,'2027-01-20')
      return {
        figures:[['Valor emprestado',money(loan.principal)],['Primeira parcela',money(loan.payment)],['Total pago pela compra',money(ownUsed+loan.total)]],
        message:`Os juros acrescentam ${money(loan.cost)} ao custo. Confira se as parcelas cabem no orçamento.`
      }
    }
  }
]

export function suggestedMission(progress={}) {
  return missions.find(({id})=>!progress[id]?.completed && progress[id]?.choice)
    ?? missions.find(({id})=>!progress[id]?.completed)
}
