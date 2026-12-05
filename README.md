# CredEla · Conectadas Hackathon

**Uma ferramenta de planejamento financeiro para mulheres que querem investir no próprio negócio sem comprometer as contas da casa.**

## A proposta

Uma empreendedora que pensa em comprar equipamento, aumentar a produção ou formar estoque precisa responder a uma pergunta prática. Quanto dá para investir sem faltar dinheiro para a casa ou para as contas do negócio?

A CredEla parte de um objetivo, organiza o dinheiro da casa e do negócio e mostra o que muda se as vendas caírem, um pagamento atrasar ou uma nova parcela entrar no orçamento. A empreendedora pode comparar usar recursos próprios, comprar em etapas ou tomar um empréstimo simulado.

O público inicial são microempreendedoras individuais e trabalhadoras autônomas que precisam planejar um investimento. A demonstração usa o **Ateliê Aurora**, um negócio fictício de costura que quer comprar uma máquina.

## Como funciona

| Tela | O que a empreendedora pode fazer |
| --- | --- |
| **Início** | Conferir o objetivo, o saldo, o próximo vencimento e retomar a jornada. |
| **Finanças** | Registrar entradas e saídas, separar as contas da casa e do negócio e vincular comprovantes. |
| **Planejamento** | Definir o objetivo, testar imprevistos, calcular preços e conferir vencimentos e saldos projetados. |
| **Meu crédito** | Comparar formas de financiar o objetivo, simular parcelas, preparar documentos e exportar o histórico empresarial. |
| **Meus direitos** | Encontrar canais oficiais e consultar orientações sobre benefícios e proteção. |
| **Aprender** | Testar decisões em três missões fictícias e acompanhar o que já praticou. |

O ponto central é projetar **dois caixas ligados pela retirada do negócio para a casa**. Uma queda nas vendas pode reduzir o dinheiro para investir e afetar o orçamento familiar. A CredEla mostra os dois efeitos e permite comparar alternativas usando o mesmo conjunto de registros. O histórico exportado contém apenas informações do negócio.

Cada tela começa pela decisão ou ação principal. Fontes, fórmulas e ajustes ficam disponíveis ao expandir. O roxo do logotipo orienta as ações e a navegação. A lavanda organiza as superfícies, e o verde sinaliza progresso ou resultados positivos.

## Missões de aprendizagem

Em **Aprender**, três missões opcionais permitem praticar a separação de gastos, montar um plano B e comparar formas de pagar. Em **Criar um plano B**, por exemplo, a empreendedora escolhe entre adiar a compra, reduzir um gasto ou usar parte da reserva. A tela mostra o efeito nos dois saldos.

O progresso indica missões concluídas. Dá para repetir e experimentar outra escolha sem alterar os registros do ateliê.

A mascote vem de *A coruja e os pássaros*, fábula atribuída a Esopo. Ao ver o linho recém-plantado, a coruja antecipa a rede que poderia ser feita dele. Nas missões do ateliê, a coruja marca o momento de olhar o que uma escolha de hoje pode mudar nas contas de amanhã. A ilustração é **Purple Owl**, do ClipSafari, em domínio público (CC0). [Texto da fábula](https://en.wikisource.org/wiki/%C3%86sop%27s_Fables_%28V._S._Vernon-Jones%29/The_Owl_and_the_Birds) · [Arte e licença](https://www.clipsafari.com/clips/o270662-purple-owl)

## Referências próximas

- **Sebrae Delas.** Apoia mulheres empreendedoras com capacitação, conexão e orientação para o negócio. [Conhecer o Sebrae Delas](https://es.loja.sebrae.com.br/sebrae-delas)
- **Meu Bolso em Dia.** Plataforma de educação financeira da Febraban com apoio do Banco Central. [Conhecer a plataforma](https://plataforma.meubolsoemdia.com.br/faq)
- **ProCred 360.** Linha pública de crédito para MEIs e microempresas. É uma das modalidades que a CredEla ajuda a entender e preparar. [Consultar o programa](https://www.gov.br/memp/pt-br/programa-acredita/procred360)

## Estado do projeto

O protótipo usa perfis fictícios, cálculos de simulação e taxas públicas de referência. O passaporte em HTML e PDF é demonstrativo. A jornada de crédito termina em comparação, preparação ou registro simulado. A aprovação e a contratação pertencem à instituição financeira.

O próximo passo é observar empreendedoras usando a demo sem ajuda, do objetivo à comparação de parcelas. Queremos medir onde elas precisam voltar ou pedir explicação e se conseguem distinguir saldo em caixa, saldo projetado e valor disponível para investir. A avaliação manual com leitor de tela e a validação dos adaptadores com credenciais de sandbox seguem pendentes.

## Rodar a demonstração

Requer Node.js 24.5 ou posterior e npm.

```sh
npm ci
npm run build
npm start
```

Abra `http://localhost:3000`. Use `npm run dev` para editar com Vite. O modo offline é ativado no build de produção em HTTPS ou localhost. A variável `PORT` altera a porta.

- [Roteiro de demonstração e apresentação](docs/ROTEIRO-DEMO.md)
- [Especificação de funcionalidades](ESPECIFICACAO.md)

<details>
<summary>Integrações, armazenamento e testes</summary>

O backend Node consulta o Banco Central (SGS 20723 e 20724) e oferece links para taxas por instituição e catálogos de Open Finance. Pluggy e Asaas usam dados sintéticos por padrão. Para explorar os adaptadores de sandbox, configure as variáveis no ambiente ou em um arquivo local `.env`.

| Integração | Variáveis |
| --- | --- |
| Pluggy Sandbox | `PLUGGY_SANDBOX_CONFIRMED=true`, `PLUGGY_CLIENT_ID`, `PLUGGY_CLIENT_SECRET`, `PLUGGY_SANDBOX_ACCOUNT_ID` |
| Asaas Sandbox | `ASAAS_SANDBOX_KEY`, `ASAAS_SANDBOX_CUSTOMER_ID` |
| Armazenamento | `CREDELA_DATA_DIR`, padrão `.data` |

Use uma conta Pluggy com conector de sandbox e um cliente fictício do Asaas Sandbox. O backend verifica a indicação de sandbox do item Pluggy e usa o host de teste do Asaas.

Os registros e a fila de sincronização ficam no IndexedDB. As preferências de aparência ficam em localStorage. A sincronização usa arquivos isolados por sessão e controle de revisão. O OCR de comprovantes ocorre no navegador. O armazenamento em arquivos atende à demonstração em um processo Node. Uma implantação multiprocesso exige armazenamento transacional.

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

Para usar um Chromium instalado, informe `CHROMIUM_PATH=/caminho/do/chromium`. A suíte cobre cálculos, importação, navegação, OCR, PDF, sincronização offline e verificações automáticas de acessibilidade. O Codex apoiou a implementação e os testes.

</details>
