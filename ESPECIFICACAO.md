# CredEla - Especificação de funcionalidades

**Status:** proposta consolidada, ainda não implementada nem validada.

**Objetivo:** apoiar mulheres empreendedoras na organização financeira, na compreensão de seus direitos, na prevenção do endividamento e na preparação para acessar crédito de maneira responsável.

**Núcleo da solução:** gêmeo digital financeiro familiar e empresarial, entendido no MVP como um modelo computacional de orçamento e fluxo de caixa atualizado pelos registros da empreendedora, capaz de projetar cenários e comparar estratégias.

**Restrição obrigatória:** todos os perfis, empresas, contas, movimentações, documentos, benefícios simulados e demais registros de demonstração serão fictícios. APIs públicas poderão fornecer informações de referência, como taxas de juros e regras oficiais. Integrações privadas deverão operar exclusivamente em sandbox ou por dados sintéticos identificados como tal. Não haverá concessão real de crédito, consulta a cadastros pessoais reais ou solicitação real de benefícios no MVP.

## 1. Público-alvo

Mulheres que empreendem, inclusive trabalhadoras autônomas, empreendedoras informais e microempreendedoras individuais (MEIs). A seleção do regime fiscal deverá determinar quais cálculos e orientações se aplicam. O perfil prioritário do MVP ainda poderá ser delimitado pela equipe.

## 2. Funcionalidades

### F01 - Registro e importação de movimentações financeiras

- Registrar vendas, receitas e despesas por texto, seleção de opções ou voz, quando suportada.
- Registrar pagamentos em dinheiro, Pix e outras modalidades.
- Importar extratos bancários fictícios pelo Pluggy Sandbox.
- Simular cobranças e pagamentos pelo Asaas Sandbox.
- Registrar data, valor, descrição, origem e forma de pagamento.
- Permitir correção de classificações e identificar duplicidades.
- Identificar a procedência de cada registro: importado, simulado ou autodeclarado.

### F02 - Separação de finanças pessoais e empresariais

- Distinguir movimentações da casa, do negócio e de finalidade mista.
- Permitir dividir uma mesma despesa entre as duas finalidades.
- Sugerir classificações conforme categoria, descrição, recorrência e confirmações anteriores.
- Solicitar confirmação quando a finalidade da movimentação for ambígua.
- Identificar transferências internas, aportes, retiradas, estornos e empréstimos, sem confundi-los com vendas.
- Evitar dupla contabilização de transferências entre casa e negócio.

### F03 - Organização financeira e fiscal

- Calcular faturamento, custos, despesas operacionais, margem de contribuição, lucro bruto e lucro líquido estimado.
- Distinguir lucro, saldo em caixa e dinheiro disponível para investir.
- Controlar contas a pagar, contas a receber, recebíveis e dívidas existentes.
- Acompanhar capital de giro e reservas.
- Considerar custos de estoque e produção conforme os dados disponíveis.
- Estimar obrigações tributárias conforme o regime fiscal, incluindo controle de faturamento do MEI e, quando aplicável, estimativas de DAS e IRPF.
- Apresentar limites, vencimentos, fontes e hipóteses das estimativas.
- Não apresentar cálculos simplificados como escrituração contábil ou declaração fiscal oficial.

### F04 - Conciliação e evidências financeiras

- Relacionar registros de vendas, pagamentos, recebíveis e comprovantes fictícios.
- Ler recibos e comprovantes por OCR, quando implementado.
- Detectar correspondências por valor, data, identificador e demais atributos disponíveis.
- Solicitar confirmação quando a correspondência não for inequívoca.
- Evitar que uma venda e seu pagamento sejam contabilizados como duas receitas.
- Exibir a origem das evidências e distinguir registros conciliados de autodeclarados.

### F05 - Análise da realidade familiar

- Registrar despesas essenciais e não essenciais da casa, outras fontes de renda e reservas familiares.
- Considerar, de forma opcional, dependentes, responsabilidades de cuidado e disponibilidade de trabalho.
- Identificar quanto a família depende da renda do empreendimento.
- Calcular a necessidade de retirada do negócio para sustentar o orçamento familiar.
- Preservar separadamente a reserva familiar e o capital de giro empresarial.
- Manter informações familiares privadas, sem utilizá-las para pontuação ou elegibilidade bancária.

### F06 - Gêmeo digital financeiro familiar e empresarial

- Manter dois modelos financeiros conectados: casa e negócio.
- Integrar receitas, despesas, custos, dívidas, reservas, retiradas e objetivos.
- Projetar entradas e saídas por data, durante todo o horizonte de planejamento e de eventual financiamento.
- Considerar sazonalidade, recorrência, atrasos e variabilidade da renda.
- Atualizar as projeções quando os registros ou hipóteses forem alterados.
- Separar dados históricos de resultados simulados e impedir que simulações alterem os registros originais.
- Exibir fórmulas, premissas e limitações relevantes.

### F07 - Simulador de imprevistos e resiliência financeira

- Simular dias ou semanas sem trabalhar.
- Simular perda de clientes e queda sazonal nas vendas.
- Simular despesas domésticas inesperadas e aumento de despesas essenciais.
- Simular afastamento por maternidade, incapacidade temporária ou responsabilidades de cuidado.
- Simular aumento do custo de matéria-prima, quebra de equipamento e atraso de recebimentos.
- Simular interrupção de outra renda familiar ou de pensão.
- Permitir combinar acontecimentos, definir duração e intensidade e testar períodos de recuperação.
- Comparar cenário habitual, adverso e estratégias de resposta.
- Indicar déficit de caixa, consumo de reservas, compromissos descobertos e tempo estimado de recuperação.
- Utilizar simulações determinísticas no MVP; Monte Carlo poderá ser uma evolução posterior, mediante hipóteses explícitas e validação.

### F08 - Direitos, benefícios e proteção da mulher

- Identificar direitos potencialmente aplicáveis a partir de informações e regras públicas verificáveis.
- Orientar sobre salário-maternidade e benefícios por incapacidade temporária, quando pertinentes ao perfil.
- Orientar sobre autonomia patrimonial, pensão alimentícia, proteção contra práticas abusivas de crédito, portabilidade e assistência jurídica gratuita.
- Explicar situações de violência patrimonial, como retenção de dinheiro, documentos ou instrumentos de trabalho e contratação de dívidas sem autorização.
- Disponibilizar canais oficiais de atendimento, incluindo Ligue 180, Defensoria Pública e serviços da rede de proteção.
- Permitir incluir benefícios hipotéticos nas simulações financeiras, comparando cenários com e sem recebimento.
- Apresentar fonte oficial, data de revisão, condições e limitações de cada orientação.
- Não prometer concessão de benefícios, oferecer diagnóstico jurídico definitivo ou exigir relatos de violência.
- Garantir acesso discreto e opcional às orientações, sem notificações reveladoras e sem coletar informações sensíveis desnecessárias.

### F09 - Objetivos e planejamento de crescimento

- Registrar objetivos como comprar equipamentos, ampliar produção, formar estoque ou manter capital de giro.
- Informar custo, prazo, recursos já disponíveis e resultado esperado.
- Distinguir objetivos essenciais de investimentos que podem ser adiados ou divididos em etapas.
- Utilizar as informações do gêmeo digital para analisar a viabilidade do objetivo.

### F10 - Precificação e ponto de equilíbrio

- Registrar custos unitários, despesas fixas, taxas, tributos aplicáveis e margem desejada.
- Estimar preço de venda e margem de contribuição por produto ou serviço.
- Calcular quantas unidades ou quanto faturamento são necessários para cobrir os custos do negócio.
- Calcular separadamente a meta de vendas que inclui a retirada necessária para a família.
- Simular efeitos de mudanças em preço, volume e custos.
- Alertar quando a margem de contribuição for insuficiente ou quando o cálculo não for aplicável.

### F11 - Viabilidade e retorno do investimento

- Estimar custos iniciais, receitas adicionais, custos incrementais e resultado esperado do investimento.
- Calcular prazo de retorno simples e vendas adicionais necessárias para cobrir a parcela, quando aplicável.
- Comparar cenários com e sem investimento, incluindo hipóteses de demanda.
- Submeter a projeção de retorno a imprevistos e reduções nas vendas.
- Explicitar que resultados futuros não são garantidos.

### F12 - Alternativas ao endividamento

- Comparar capital próprio disponível, pré-vendas, reinvestimento de lucros, compras coletivas, aluguel de equipamentos e crescimento gradual.
- Avaliar antecipação de recebíveis como alternativa financeira com custo, sem tratá-la como recurso gratuito.
- Considerar combinações de estratégias, preservando reservas e capital de giro.
- Calcular a necessidade residual de crédito, o custo total e o prazo para alcançar o objetivo.
- Considerar somente recursos líquidos de pré-vendas, descontados os custos e obrigações de entrega; distinguir recursos confirmados de hipóteses.
- Mostrar benefícios, limitações e trade-offs de cada caminho, sem decidir pela empreendedora.

### F13 - Comparação de linhas de crédito

- Consultar taxas públicas de referência por modalidade e instituição, quando disponíveis.
- Apresentar modalidades, prazos, parcelas, juros, garantias e custo total.
- Calcular CET somente quando todos os componentes necessários estiverem disponíveis; caso contrário, mostrar estimativa de custo explicitamente identificada.
- Apresentar programas potencialmente compatíveis, como ProCred 360, Pronampe e Acredita no Primeiro Passo, conforme critérios oficiais vigentes.
- Separar requisitos oficiais de elegibilidade das análises privadas de planejamento financeiro.
- Projetar os pagamentos durante todo o prazo do financiamento.
- Não apresentar taxas médias como ofertas personalizadas, nem prometer aprovação de crédito.

### F14 - Fundos garantidores

- Identificar mecanismos de garantia potencialmente aplicáveis, como o Fampe Mulher.
- Apresentar requisitos, limites, instituições participantes e condições, conforme fontes oficiais verificadas.
- Explicar a diferença entre garantia de crédito, aprovação e obrigação de pagamento.
- Integrar a identificação de garantias ao plano de preparação, sem realizar solicitações reais.

### F15 - Teste de resistência das estratégias financeiras

- Aplicar os mesmos cenários de imprevistos a cada alternativa de financiamento.
- Comparar estratégias com empréstimo integral, crédito reduzido e ausência de novo empréstimo, quando viáveis.
- Avaliar saldo mínimo, meses com déficit, consumo de reservas, custo e tempo de recuperação.
- Destacar quando uma estratégia não preserva despesas essenciais ou capital de giro.
- Permitir ajustar premissas e limites de reserva, sem atribuir um score bancário à usuária.

### F16 - Calendário financeiro preditivo

- Consolidar vencimentos, parcelas, impostos, recebíveis e receitas esperadas.
- Projetar saldos por data e identificar antecipadamente períodos com possível falta de dinheiro.
- Exibir avisos acessíveis e indicar quais compromissos precisam de atenção.
- Atualizar previsões conforme novos registros e mudanças nas hipóteses.

### F17 - Plano personalizado de contingência

- Transformar os resultados dos cenários adversos em ações de planejamento.
- Apresentar possibilidades de reorganização de vencimentos, uso planejado de reservas, redução de custos, verificação de direitos e revisão de metas.
- Indicar impactos, condições e ordem sugerida das ações.
- Permitir que a empreendedora selecione, acompanhe e revise suas próprias ações.

### F18 - Renegociação e portabilidade de dívidas

- Registrar dívidas existentes, saldo devedor, parcelas, juros, prazos e vencimentos.
- Simular reorganização de compromissos, renegociação e portabilidade, quando aplicáveis.
- Comparar custo total, duração, parcelas e efeito no orçamento e nas reservas.
- Explicar quando uma parcela menor pode resultar em custo total maior.
- Direcionar para canais oficiais sem efetuar renegociação ou contratação real.

### F19 - Jornada adaptativa de preparação para o crédito

- Identificar pendências de organização financeira, documentação e obrigações fiscais.
- Gerar tarefas conforme requisitos públicos da modalidade pretendida.
- Incluir preparação de evidências de faturamento, histórico de pagamentos e verificação de garantias.
- Diferenciar tarefas de documentação de sugestões privadas de proteção financeira.
- Apresentar progresso, motivo de cada tarefa e fontes oficiais.
- Recalcular o plano quando houver mudanças no perfil, objetivo ou modalidade.
- Não confundir percentual de tarefas concluídas com chance de aprovação.

### F20 - Passaporte financeiro

- Consolidar histórico de faturamento, estabilidade da receita, despesas empresariais e compromissos financeiros.
- Registrar datas de vencimento, pagamento, pontualidade e atrasos, quando houver evidências.
- Apresentar indicadores de qualidade e cobertura dos registros, não uma pontuação de risco de crédito.
- Distinguir evidências conciliadas, autodeclaradas e ainda pendentes de confirmação.
- Permitir visualizar e exportar relatório acessível em formato digital e PDF demonstrativo.
- Excluir informações familiares sensíveis, relatos de violência, deficiência, maternidade e responsabilidades de cuidado.
- Identificar claramente que o relatório contém dados fictícios e não constitui comprovante bancário ou fiscal oficial.

### F21 - Acompanhamento pós-crédito

- Registrar operações de crédito exclusivamente simuladas.
- Acompanhar parcelas, vencimentos, saldos, pagamentos e compromissos futuros.
- Comparar resultados previstos e observados no negócio fictício, incluindo retorno do investimento.
- Atualizar o gêmeo digital, os testes de resistência e o plano de contingência.
- Apresentar possibilidades de reorganização quando houver alteração nas condições financeiras.

### F22 - Educação financeira contextual

- Explicar termos como faturamento, lucro, capital de giro, CET, juros, margem, reserva e garantias no momento em que forem utilizados.
- Disponibilizar exemplos simples, glossário contextual e orientações por etapas.
- Oferecer visualizações simplificadas e detalhadas sem ocultar informações essenciais.
- Explicar os motivos de cada sugestão com base nas variáveis, regras e hipóteses efetivamente utilizadas.
- Utilizar IA generativa apenas como apoio opcional à linguagem e classificação, nunca como fonte exclusiva de cálculos ou direitos.

### F23 - Funcionamento offline

- Disponibilizar a plataforma como PWA, quando tecnicamente viável.
- Permitir consultar conteúdo previamente carregado e registrar movimentações fictícias sem conexão.
- Armazenar registros localmente e sincronizar posteriormente.
- Mostrar estado de sincronização, tratar conflitos e evitar registros duplicados.
- Não pressupor que APIs externas ou reconhecimento de voz funcionem offline.
- Permitir limpar dados locais e não armazenar relatos sensíveis em cache desnecessariamente.

## 3. Acessibilidade transversal

Meta de conformidade: WCAG 2.2 AA, sujeita a testes e avaliação. A acessibilidade será incorporada desde o início e aplicada a todas as funcionalidades.

- Interface responsiva e compatível com leitores de tela, teclado e tecnologias assistivas.
- HTML semântico, rótulos de campos, foco visível, ordem lógica de navegação e mensagens de estado acessíveis.
- Menu de acessibilidade identificado por símbolo internacional, com nome acessível.
- Opções de tamanho de texto, alto contraste, redução de animações e linguagem simplificada.
- Ampliação de texto sem perda de conteúdo ou funcionalidade.
- Contraste adequado e ausência de dependência exclusiva de cores para comunicar resultados.
- Botões e alvos de interação amplos; alternativas textuais a controles deslizantes.
- Leitura de conteúdo em voz alta e registro por voz opcional, sempre com alternativa por texto.
- Gráficos acompanhados de tabelas, valores e resumos textuais.
- Formulários orientados por etapas, erros compreensíveis e possibilidade de revisão antes de confirmar.
- Linguagem simples, exemplos cotidianos e glossário financeiro contextual.
- Testes automatizados com axe-core e Playwright e testes manuais com teclado e leitores de tela.

## 4. Segurança, privacidade e explicabilidade

- Segregar dados privados de planejamento familiar dos dados exportáveis do passaporte.
- Não utilizar informações sobre gênero, deficiência, dependentes, maternidade, violência ou cuidados como critérios de avaliação de risco bancário.
- Minimizar coleta e armazenamento; permitir correção e exclusão de registros.
- Proteger credenciais no backend; isolar perfis e aplicar controle de acesso no banco de dados.
- Utilizar exclusivamente ambientes de teste para integrações bancárias e de pagamentos.
- Identificar claramente registros sintéticos, dados de referência e resultados calculados.
- Versionar regras, fórmulas e fontes; registrar as hipóteses de cada cenário.
- Permitir revisar classificações e escolhas; preservar a autonomia da empreendedora.
- Usar cálculos determinísticos verificáveis, separados de respostas de IA generativa.
- Não apresentar projeções como garantias, nem emitir decisões automáticas de crédito ou concessão de benefícios.
- Declarar as ferramentas de IA utilizadas e suas finalidades conforme as regras do evento; não compartilhar materiais restritos com serviços externos.

## 5. Integrações e tecnologias propostas

A disponibilidade, os custos, as permissões e o funcionamento das integrações deverão ser verificados antes de implementá-las. Fontes sem API adequada serão representadas por catálogos de regras públicas versionados.

| Tecnologia / fonte | Aplicação | Modalidade no MVP |
|---|---|---|
| Pluggy | Extratos e transações | Sandbox |
| Asaas | Cobranças, pagamentos e pré-vendas | Sandbox |
| Banco Central (dados abertos/OData) | Taxas de referência de crédito | Dados públicos |
| Open Finance Brasil | Características públicas dos produtos de crédito | Dados públicos, quando disponíveis |
| Receita Federal | Regras e tabelas tributárias | Referência oficial |
| GitHub da Receita Federal | Reutilização de calculadoras tributárias quando aplicáveis ao regime e ao cálculo pretendido | Código aberto, sujeito à verificação de licença e escopo; não pressupõe calculadora de IRPF |
| INSS, LexML e legislação oficial | Direitos e requisitos previdenciários | Base pública de regras |
| Sebrae e órgãos responsáveis por programas de crédito | Garantias e linhas de financiamento | Base pública de regras |
| Ministério das Mulheres e rede de proteção | Direitos e canais oficiais de atendimento | Conteúdo público |
| Supabase / PostgreSQL | Dados e controle de acesso | Infraestrutura proposta |
| Vercel | Hospedagem e backend | Infraestrutura proposta |
| Tesseract.js | OCR de comprovantes sintéticos | Biblioteca opcional |
| Chart.js | Gráficos com alternativas acessíveis | Biblioteca proposta |
| jsPDF ou equivalente | Exportação do passaporte | Biblioteca proposta; complementar com versão HTML acessível |
| javascript-lp-solver ou enumeração de cenários | Comparação de combinações de financiamento | Motor próprio |
| Web Speech API | Leitura e registro por voz | Recurso opcional conforme suporte |
| IndexedDB e Service Workers | Registro offline e sincronização | PWA |
| API de IA generativa | Classificação assistida e explicações | Opcional; apenas dados sintéticos autorizados |
| axe-core e Playwright | Testes automatizados | Validação |

## 6. Integração da jornada

1. A empreendedora utiliza um perfil fictício e registra ou importa movimentações.
2. O sistema classifica e concilia receitas e despesas, separando casa e negócio.
3. O gêmeo digital calcula o orçamento familiar e empresarial e projeta o fluxo de caixa.
4. A empreendedora informa seu objetivo e configura possíveis imprevistos.
5. O sistema identifica direitos e proteções potencialmente aplicáveis e avalia cenários com e sem eles.
6. O motor compara alternativas ao endividamento e estima a necessidade residual de crédito.
7. O comparador apresenta condições de referência, garantias e resultados dos testes de resistência.
8. A plataforma gera um plano de preparação, um plano de contingência e um passaporte financeiro demonstrativo.
9. O acompanhamento de compromissos e do retorno do investimento atualiza as projeções e os planos.

Cada módulo utiliza a mesma base financeira; as decisões da usuária e as mudanças nos registros alimentam novos cálculos, sem modificar retroativamente as simulações salvas.

## 7. Indicadores e validação

- Redução potencial do valor de crédito necessário e do custo de financiamento.
- Saldo projetado, meses com déficit, consumo de reservas e tempo de recuperação em cenários adversos.
- Viabilidade estimada do investimento e vendas necessárias para cobrir compromissos.
- Percentual de receitas conciliadas e cobertura de evidências financeiras.
- Compromissos documentados e pontualidade observada nos registros fictícios.
- Requisitos documentais atendidos e direitos potencialmente identificados.
- Testes matemáticos, unitários, de integração, de segurança, funcionais e de acessibilidade.
- Cenários de teste com diferentes atividades econômicas, rendas variáveis, atrasos, reservas insuficientes e imprevistos combinados.
- Testes de casos-limite, incluindo ausência de faturamento, juros zero, margem não positiva, registros duplicados e dados incompletos.

Os indicadores serão resultados de cenários sintéticos e testes do protótipo, não evidência de impacto real nem de validação bancária.

## 8. Priorização proposta para o hackathon

- **Núcleo demonstrável:** F01-F07, F09, F12-F15, F19-F20; subconjunto de direitos de F08; acessibilidade e privacidade transversais. Implementar uma jornada integrada de ponta a ponta com dados fictícios.
- **Complementos conforme disponibilidade:** F10-F11, F16-F18, F21-F23, OCR e aprofundamento tributário. As explicações acessíveis de F22 e os avisos essenciais de F16 devem existir desde o núcleo.
- **Evoluções futuras:** Monte Carlo validado, ampliação de catálogos fiscais e jurídicos, emissão fiscal real, parcerias com credores e eventual validação do passaporte financeiro.

Essa priorização não elimina nenhuma funcionalidade do escopo conceitual. É uma sugestão para tornar a entrega viável no prazo do evento.

## 9. Frontend - especificação visual e de interação

### 9.1. Decisões definidas pela equipe

- Identidade visual acolhedora, minimalista e sóbria, com aparência de produto financeiro de uso cotidiano, sem infantilizar a empreendedora.
- Caixas bem delimitadas, com bordas visíveis, cantos arredondados e sombra em bloco sólido deslocado, como uma segunda caixa atrás da principal (efeito de caixa sobre caixa, sem desfoque).
- Tipografia sem serifa uniforme na interface, seguindo o estilo dos rótulos do menu lateral (Finanças, Planejamento, Meu crédito etc.). Exceção exclusiva para a marca CredEla, que deve usar letras cursivas com sombra sólida deslocada no logotipo.
- Paleta anterior de roxo, lavanda e verde, escolhida pela usuária, sujeita a teste de contraste.
- Navegação principal por menu lateral.
- Tela inicial orientada a objetivos e tarefas, e não a uma grade extensa de indicadores.
- Jornadas guiadas por etapas, com combinação de cartões, gráficos, fluxogramas e tabelas quando fizerem sentido.
- Celular e computador com a mesma prioridade funcional.
- Modos claro e escuro e opção independente de alto contraste.
- Frontend em HTML, CSS e JavaScript puro, sem necessidade de framework.

### 9.2. Identidade visual

A interface deve parecer um produto financeiro de uso cotidiano, com identidade própria. Priorizar legibilidade, ritmo editorial, alinhamentos consistentes e hierarquia de informação, em vez de uma coleção de componentes decorativos.

| Elemento | Modo claro | Modo escuro |
|---|---|---|
| Fundo | `#F7F4FA` | `#191622` |
| Superfícies | `#FFFFFF` | `#252130` |
| Texto principal | `#292438` | `#F7F4FA` |
| Texto secundário | `#5E536B` | `#D0C6DC` |
| Ação principal (fundo de botão) | `#674391` | `#D5B8F2` |
| Texto sobre ação principal | `#FFFFFF` | `#241333` |
| Destaque positivo (texto sobre superfície) | `#176B52` | `#8DDFC0` |
| Alerta (texto sobre superfície) | `#895018` | `#F5C37F` |
| Erro (texto sobre superfície) | `#A3304B` | `#FFABB8` |
| Borda de cartão | `#DCD4E5` | `#494154` |
| Borda de controles | `#81748F` | `#A69BB5` |
| Sombra sólida dos cartões | `#DCD4E5` | `#494154` |
| Sombra sólida do logotipo | `#DCD4E5` | `#494154` |

O roxo identifica ações principais e navegação; a lavanda define a sombra sólida das caixas e o verde destaca progresso e resultados positivos. O fundo claro e as superfícies brancas preservam a aparência acolhedora. Os estados financeiros devem ter descrição textual além da cor. A paleta anterior foi retomada por preferência da usuária, mantendo a composição sóbria da V4. Validar contraste de textos, controles e estados.

**Tipografia**

- Usar na interface a família sem serifa dos rótulos do menu lateral: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif`.
- Texto base de 16 px, entrelinha de aproximadamente 1,5 e títulos de página de 26 a 30 px, ajustados ao dispositivo. Títulos de seção de 18 a 20 px. Usar peso médio ou seminegrito, sem negrito em todos os elementos.
- Manter a mesma família em botões, formulários, números e gráficos. Usar `font-variant-numeric: tabular-nums` em colunas monetárias, quando suportado. Permitir ampliação sem truncamento.
- A marca **CredEla** terá letras cursivas simples, semelhantes à escrita manual cotidiana, com traços discretos e legíveis. Usar [Cedarville Cursive](https://fonts.google.com/specimen/Cedarville+Cursive), peso 400, sem acrescentar floreios, laços ornamentais, curvas exageradas, sublinhados ou prolongamentos decorativos. Preservar a grafia CredEla, com C e E maiúsculos, sem alterar o restante da tipografia.
- Aplicar a fonte cursiva exclusivamente ao nome da marca no menu lateral, na tela de acesso e nas demais ocorrências do logotipo. Não usar em títulos de páginas, textos, valores financeiros ou controles.
- Utilizar a cor principal do tema: roxo `#674391` no modo claro, lavanda `#D5B8F2` no modo escuro e amarelo `#FFFF00` no alto contraste. Tamanho inicial de 32 px, ajustável em unidades relativas.
- Aplicar uma hard shadow diretamente aos contornos das letras do logotipo (não a uma caixa): duplicação sólida em lavanda, deslocada 2 px para a direita e 2 px para baixo, sem desfoque, gradiente ou transparência. No modo escuro usar `#494154`; no alto contraste e em cores forçadas, remover a sombra para preservar a legibilidade. O texto frontal permanece na cor principal do tema. Ajustar o deslocamento proporcionalmente em tamanhos maiores e evitar recortes.
- Hospedar a fonte localmente em `assets/fonts/`, preservar sua licença e incluí-la no cache offline da PWA. Manter alternativa sem serifa caso não carregue. A marca deve permanecer texto selecionável e com nome acessível; se usada como link inicial, identificar o destino. Validar legibilidade e ausência de recorte em todas as resoluções e ao ampliar o texto.

**Caixas e sombra**

- Manter o efeito de caixa sobre caixa: superfície frontal com borda visível e segunda silhueta sólida deslocada 5 px para baixo e para a direita. Sem desfoque, transparência ou gradiente. Raio de 12 px, mantendo a aparência de duas caixas arredondadas.
- Aplicar a sombra aos cartões e caixas principais de conteúdo, inclusive em desktop e celular. Não transformar cada item de lista, ícone, campo, informação ou título em um cartão separado.
- Preferir seções abertas para listas de tarefas, tabelas e formulários internos. Agrupar informações relacionadas em uma única caixa. Evitar caixas dentro de caixas, exceto pela camada posterior que constitui a sombra solicitada.
- Reservar espaço para a sombra e o foco, evitando recorte e rolagem horizontal. No alto contraste, preservar as bordas e a distinção dos componentes mesmo quando o sistema suprimir a sombra.

**Composição e linguagem visual**

- Menu lateral de largura estável, com rótulos alinhados à esquerda, separadores discretos e indicação clara da seção atual. Usar ícones lineares pequenos apenas quando facilitarem a navegação.
- Usar uma composição assimétrica e funcional: objetivo atual como área principal, próximos vencimentos ou resumo como área auxiliar. Em celular, empilhar na ordem de leitura. Não construir um mosaico de cartões idênticos.
- Cabeçalhos diretos e alinhados à esquerda. Usar espaço em branco para separar seções, não faixas decorativas ou títulos gigantes. Manter escala de espaçamento consistente (4, 8, 12, 16, 24 e 32 px).
- Uma ação principal por etapa. Ações secundárias com borda ou aparência de link. Evitar botões em formato de pílula, selos decorativos, ilustrações genéricas, emojis, brilhos, glassmorphism, gradientes, animações ornamentais e excesso de ícones.
- Não usar gráficos para preencher espaços; apresentar gráficos somente quando ajudarem a comparar valores ou entender a evolução temporal. Usar tabela ou lista quando forem mais claras.
- Não exibir frases motivacionais genéricas, slogans repetidos, descrições redundantes ou chamadas como “desbloqueie seu potencial”. Utilizar textos concretos em português brasileiro: “Seu objetivo”, “Próxima tarefa”, “Separar gastos”, “Registrar venda”, “Simular imprevisto” e “Ver parcelas”.
- Apresentar os valores e consequências diretamente, por exemplo: “Faltam R$ 300 para cobrir as despesas neste cenário”, sem dramatizar nem infantilizar a usuária. Não ocultar os avisos de dados fictícios, limites das simulações ou a declaração de uso de IA exigida pelo evento.

**Referência CSS - lettering e caixa sobre caixa**

```css
@font-face {
  font-family: "Cedarville Cursive";
  src: url("../fonts/cedarville-cursive-regular.woff2") format("woff2");
  font-style: normal;
  font-weight: 400;
  font-display: swap;
}
:root {
  --page-bg: #F7F4FA;
  --card-surface: #FFFFFF;
  --text: #292438;
  --card-border: #DCD4E5;
  --card-shadow: #DCD4E5;
  --brand-shadow: #DCD4E5;
  --primary: #674391;
  font-family: system-ui, -apple-system, BlinkMacSystemFont,
    "Segoe UI", Arial, sans-serif;
}
[data-theme="dark"] {
  --page-bg: #191622;
  --card-surface: #252130;
  --text: #F7F4FA;
  --card-border: #494154;
  --card-shadow: #494154;
  --brand-shadow: #494154;
  --primary: #D5B8F2;
}
[data-theme="contrast"] {
  --page-bg: #000000;
  --card-surface: #000000;
  --text: #FFFFFF;
  --card-border: #FFFFFF;
  --card-shadow: #FFFFFF;
  --brand-shadow: transparent;
  --primary: #FFFF00;
}
body {
  background: var(--page-bg);
  color: var(--text);
  font-size: 1rem;
  line-height: 1.5;
}
button, input, select, textarea { font: inherit; }
.brand {
  font-family: "Cedarville Cursive", system-ui, sans-serif;
  font-weight: 400;
  font-size: 2rem;
  line-height: 1.4;
  color: var(--primary);
  text-shadow: 0.0625em 0.0625em 0 var(--brand-shadow);
}
.card {
  background: var(--card-surface);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  padding: 1.25rem;
  margin: 0 5px 5px 0;
  box-shadow: 5px 5px 0 0 var(--card-shadow);
}
[data-theme="contrast"] .brand { text-shadow: none; }
@media (forced-colors: active) {
  .brand { text-shadow: none; }
  .card {
    border: 2px solid CanvasText;
    box-shadow: none;
  }
}
```

Os tokens acima definem a direção visual, não um CSS completo de produção. Validar foco, contraste de textos e controles, estados de erro, temas e reflow na implementação.

### 9.3. Navegação e organização das telas

O menu lateral deve agrupar as 23 funcionalidades em poucas áreas, sem transformar cada funcionalidade em um item de primeiro nível.

| Área | Conteúdo | Funcionalidades relacionadas |
|---|---|---|
| Início | Objetivo atual, próximas tarefas, alertas e resumo essencial | F09, F16, F19 |
| Minhas finanças | Movimentações, classificação, conciliação, orçamento da casa e do negócio, precificação | F01-F06, F10 |
| Meu planejamento | Objetivos, imprevistos, viabilidade do investimento, teste de resistência e contingência | F07, F09, F11, F15, F17 |
| Meu crédito | Alternativas, comparação, garantias, preparação, passaporte, renegociação e acompanhamento | F12-F14, F18-F21 |
| Meus direitos | Direitos, benefícios e canais de proteção; conteúdo sensível privado e opcional | F08 |
| Configurações | Aparência, acessibilidade, privacidade e sincronização | F23 e requisitos transversais |

A educação financeira (F22) aparecerá de maneira contextual em todas as áreas, com glossário e acesso à ajuda. O registro de movimentações será uma ação de acesso rápido. A navegação não exigirá abrir um menu separado para cada etapa da jornada.

- Em computador: menu lateral persistente, com opção de recolher; área central de conteúdo com largura de leitura confortável.
- Em celular: menu lateral recolhível, acessível por botão identificado; ao abrir, o foco deve permanecer no menu até seu fechamento, retornar ao acionador e permitir fechamento por teclado.
- Indicar seção atual por texto e estado visual, além de `aria-current` quando aplicável.
- Garantir acesso direto às funcionalidades essenciais nos dois dispositivos, sem perda de conteúdo ou operações.

### 9.4. Tela inicial orientada por objetivos e tarefas

Ordem proposta dos elementos:

1. Cabeçalho simples (“Início”), com identificação discreta e permanente de dados fictícios e acesso à acessibilidade.
2. Caixa principal “Seu objetivo”, com nome do objetivo, valor pretendido, recursos já disponíveis e próximo passo. Mostrar progresso apenas quando calculável, com base explícita.
3. Seção “Próximas tarefas”, preferencialmente dentro de uma única caixa, com tarefas em lista e uma ação principal para continuar.
4. Área auxiliar com saldo disponível e próximos vencimentos, distinguindo dinheiro em caixa de projeções. Em desktop, usar uma coluna secundária; em celular, posicionar após o objetivo e as tarefas.
5. Ações de acesso rápido para registrar venda, simular imprevisto e consultar direitos, por meio de botões ou links textuais, sem mais uma grade de cartões.

Não repetir o nome da plataforma em cada tela nem exibir saudação promocional. Evitar uma página inicial com doze caixas, excesso de números ou uma seção separada para cada funcionalidade.

O painel não deve apresentar pontuação de crédito, probabilidade de aprovação ou indicador de risco baseado em informações familiares. Avisos sensíveis não devem revelar situações de violência ou condições privadas.

### 9.5. Jornadas guiadas

A experiência principal será organizada em etapas reutilizáveis:

1. Entender minha situação financeira.
2. Separar o dinheiro da casa e do negócio.
3. Escolher um objetivo de crescimento.
4. Simular imprevistos e conhecer possíveis proteções.
5. Comparar caminhos com e sem empréstimo.
6. Consultar crédito e garantias, quando pertinente.
7. Preparar documentos e evidências financeiras.
8. Acompanhar o plano e os compromissos.

Cada etapa deve apresentar uma pergunta ou tarefa principal, explicação em linguagem simples, progresso, ações de voltar e continuar, possibilidade de salvar e retomar e revisão antes de confirmar. Permitir pular informações opcionais e distinguir campos necessários dos complementares. Não solicitar novamente informações já registradas. Cenários de simulação devem ser independentes dos registros históricos reais da demonstração, sem alterar o saldo-base.

### 9.6. Componentes de interface

- Cartões para objetivos, tarefas, saldos e resultados resumidos, todos com borda, cantos arredondados e sombra sólida deslocada (caixa sobre caixa) conforme a identidade visual.
- Gráficos para evolução do fluxo de caixa e comparação temporal, sempre com resumo textual e tabela acessível.
- Tabelas para movimentações, empréstimos, custos, garantias e comparação de estratégias, com adaptação responsiva.
- Fluxogramas simples para explicar jornadas e relações entre etapas, acompanhados de versão textual.
- Formulários semânticos, com rótulos visíveis, validação compreensível e revisão de valores monetários.
- Simuladores com campos numéricos acessíveis e controles deslizantes opcionais; permitir restaurar o cenário-base e comparar cenários lado a lado ou sequencialmente em telas pequenas.
- Estados de carregamento, lista vazia, erro, ausência de internet, sincronização pendente e falha de integração com alternativa demonstrativa identificada.
- Resultados de cálculos com fontes, hipóteses, data de referência e explicações sob demanda, evitando excesso de informação na primeira tela.

### 9.7. Acessibilidade e responsividade

- Meta de conformidade WCAG 2.2 AA, conforme seção 3.
- Menu de acessibilidade disponível em todas as telas, identificado pelo símbolo internacional e por nome acessível.
- Configurações de tamanho do texto, contraste, redução de movimento, linguagem simples e leitura em voz alta quando suportada.
- Modos claro, escuro e alto contraste persistidos como preferências de interface, sem armazenar informações financeiras sensíveis no mesmo mecanismo.
- Respeitar preferências do sistema, incluindo tema, redução de movimento e cores forçadas; oferecer alternativa manual.
- Layout fluido, com reflow em telas estreitas e ao ampliar o conteúdo; evitar rolagem horizontal de página e disponibilizar alternativa para tabelas extensas.
- Elementos operáveis por teclado, foco visível, alvos de interação amplos, mensagens acessíveis de erro e atualização de resultados.
- Testar navegadores em desktop e celular, navegação por teclado, leitores de tela, ampliação de fonte, contraste e modos de aparência.

### 9.8. Stack e arquitetura do frontend

- HTML5 semântico, CSS moderno com Grid, Flexbox, media queries e propriedades personalizadas, JavaScript modular com ES Modules.
- Organização proposta: `pages/` (telas), `assets/css/` (tokens, temas, componentes e responsividade), `assets/js/` (interface, jornadas e serviços), `assets/icons/` (ícones locais), `assets/fonts/` (lettering da marca e licença), `manifest.webmanifest` e service worker (PWA).
- Separar renderização e interação da camada de cálculos, integrações e persistência. Os módulos financeiros devem usar a mesma fonte de dados.
- Usar `fetch` para consumir o backend e manter chaves secretas de APIs fora do navegador.
- IndexedDB para fila de lançamentos fictícios offline e sincronização posterior, com indicação de status e prevenção de duplicidade.
- Chart.js para gráficos, com alternativa acessível; jsPDF para exportação demonstrativa e versão HTML acessível do passaporte.
- Playwright e axe-core para validação automatizada, complementados por testes manuais.
- Nenhuma tela deve coletar dados pessoais reais, solicitar conexão com conta bancária real ou enviar solicitações reais de crédito e benefícios.

A escolha da fonte cursiva, o agrupamento do menu e os componentes são propostas de implementação dentro das preferências definidas. O layout, os recursos e a conformidade ainda precisam ser implementados e testados.

## 10. Diferencial e posicionamento

A CredEla combina planejamento familiar e empresarial, direitos da mulher, simulação de imprevistos, alternativas ao endividamento e preparação adaptativa para o crédito em uma única jornada. O diferencial proposto é a integração e a rastreabilidade entre essas funcionalidades, não a alegação de ineditismo de cada componente.

**Slogan provisório para materiais de apresentação:** Crédito para crescer. Autonomia para escolher. Não repetir o slogan na interface operacional.
