# APIs sugeridas para o futuro da CredEla

O protótipo já consulta séries do Banco Central e tem integração de teste com Pluggy e Asaas, com dados fictícios por padrão. As opções abaixo mostram como evoluir **Finanças**, **Planejamento** e **Meu crédito**. [Integrações do protótipo](../README.md#rodar-a-demonstração)

## Bancos e extratos

| API | O que faria na CredEla | Acesso e documentação |
| --- | --- | --- |
| **Pluggy** | Importar movimentações das contas conectadas para revisar em **Finanças** e conferir os lançamentos já registrados. | O protótipo já usa o conector de teste. Para produção, verificar a cobertura dos bancos e contas usados pelas empreendedoras. [Transações](https://docs.pluggy.ai/en/docs/products/transactions) · [Sandbox](https://v2.docs.pluggy.ai/en/docs/guides/sandbox) |
| **Belvo** | Alternativa ao Pluggy para importar saldos e extratos de bancos brasileiros por Open Finance. | Tem sandbox com dados fictícios. Comparar cobertura de contas PJ, experiência de consentimento e custo do plano antes de escolher. [Agregação bancária no Brasil](https://developers.belvo.com/products/aggregation_brazil/aggregation-brazil-introduction) · [Sandbox](https://developers.belvo.com/pt-br/developer_resources/resources-sandbox) |
| **Inter Empresas** | Sincronizar saldo e extrato da conta Inter da empresa. Dá para avaliar também cobranças Pix com vencimento. | A API Banking e a API Pix têm recursos próprios e exigem configuração na conta empresarial. [Portal do desenvolvedor](https://developers.inter.co/docs/introducao/nossas-apis) |
| **Banco do Brasil** | Criar cobranças com QR Code e confirmar a liquidação de vendas cobradas pelo BB. | O Portal Developers descreve o cadastro, as permissões e o processo de ativação. [API Pix](https://www.bb.com.br/site/developers/api-pix/) |
| **Itaú Empresas** | Usar a API de conciliação da conta PJ para conferir movimentações. O produto de QR Code Pix também permite acompanhar recebimentos. | Verificar a disponibilidade do produto na conta da empresa e como habilitar as credenciais. [Gestão financeira](https://www.itau.com.br/empresas/pagamentos-recebimentos/gestao-financeira) · [Guia de integração](https://devportal.itau.com.br/como-se-conectar-as-apis-itau) |

Para conexões via Open Finance, a pessoa autoriza quais dados compartilhar. A documentação pública descreve o padrão e os critérios para participar do ecossistema. [Como participar do Open Finance Brasil](https://openfinancebrasil.org.br/como-participar/) · [Compartilhamento para consumidores](https://openfinancebrasil.org.br/consumidor/)

## Maquininhas e repasses

| API ou SDK | O que faria na CredEla | Acesso e documentação |
| --- | --- | --- |
| **Stone Conciliação** | Importar vendas e dados dos repasses da Stone para conferir quanto entrou no caixa e o que ainda falta receber. | A integração entrega arquivos de conciliação. Verificar as credenciais, o leiaute atual e a autorização de cada loja. [Stone Dev Center](https://devcenter.stone.com.br/conciliacao) |
| **Cielo Extrato Eletrônico** | Conferir vendas e recebíveis Cielo e comparar os repasses com os lançamentos em **Finanças**. | A Cielo documenta formas de obter arquivos de extrato. O fluxo de contratação via API é destinado a conciliadores, com aprovação do estabelecimento. [Modelos de conciliação](https://docs.cielo.com.br/extrato-webview/docs/modelos-de-conciliacao) |
| **Mercado Pago Point — Orders** | Enviar o valor de uma venda do app a um terminal Point compatível e acompanhar o status da cobrança presencial. | Requer vincular o terminal. Integrações em nome de outros vendedores usam OAuth. [Referência da API Point](https://www.mercadopago.com.br/developers/pt/reference/in-person-payments/point/overview) |
| **PagBank PlugPag** | Enviar o valor da venda para uma Moderninha compatível a partir de um aplicativo integrado. | É um SDK. Para a CredEla, que roda no navegador, avaliar uma integração nativa ou uma ponte local conforme o modelo e o sistema operacional. [Exemplo Android para Moderninha Pro](https://developer.pagbank.com.br/v1.0/reference/plugpag-android-moderninha-pro-guide) · [Smart POS](https://developer.pagbank.com.br/v1.0/reference/smart-pos-guide) |

## Cobranças Pix e boleto

| API | O que faria na CredEla | Acesso e documentação |
| --- | --- | --- |
| **Asaas** | Gerar Pix ou boleto vinculado a uma venda, acompanhar a cobrança e atualizar o registro quando o provedor confirmar o recebimento. | A CredEla já tem um adaptador para sandbox. A confirmação pode chegar por webhook, um aviso enviado pelo provedor ao servidor. [Guia de cobranças](https://docs.asaas.com/docs/guia-de-cobrancas) |
| **Efí Bank** | Gerar QR Code Pix para cobrança imediata ou com vencimento e acompanhar a confirmação. | Tem ambiente de homologação para testar cobrança e webhook. [API Pix](https://sejaefi.com.br/efi-pay/api-pix) · [Webhooks](https://dev.efipay.com.br/en/docs/api-pix/webhooks/) |

## Crédito e cadastro do negócio

| API | O que faria na CredEla | Acesso e documentação |
| --- | --- | --- |
| **Banco Central — SGS** | Ampliar as taxas médias exibidas em **Meu crédito** por modalidade, com período, unidade e fonte visíveis. | Dados públicos. O app já consulta as séries de capital de giro acima de 365 dias e capital de giro rotativo. As médias servem de referência para simulações. [Capital de giro acima de 365 dias](https://dadosabertos.bcb.gov.br/dataset/20723-taxa-media-de-juros-das-operacoes-de-credito-com-recursos-livres---pessoas-juridicas---capita) · [Capital de giro rotativo](https://dadosabertos.bcb.gov.br/dataset/20724-taxa-media-de-juros-das-operacoes-de-credito-com-recursos-livres---pessoas-juridicas---capita) |
| **Open Finance Brasil — dados abertos de empréstimos** | Montar um catálogo para consultar modalidades que as instituições divulgam em **Meu crédito**. A simulação continua usando os valores informados pela pessoa. | Consultar a especificação atual de dados abertos para empréstimos de pessoa física e jurídica. [Especificação de empréstimos](https://openfinancebrasil.atlassian.net/wiki/spaces/OF/pages/1719173420/Informa%2Bes%2BGerais%2B-%2BDA%2BEmpr%2Bstimos%2B-%2Bv1.1.0) |
| **Serpro Consulta CNPJ** | Preencher razão social, situação cadastral e atividade a partir do CNPJ da própria empresa, com revisão da pessoa antes de salvar. | Serviço contratado do Serpro com dados da Receita Federal. [Documentação](https://apicenter.estaleiro.serpro.gov.br/documentacao/consulta-cnpj/) · [Contratação](https://apicenter.estaleiro.serpro.gov.br/documentacao/consulta-cnpj/pt/como_contratar/) |
| **NFS-e Nacional** | Vincular uma nota de prestação de serviço a uma venda e, numa etapa posterior, emitir pelo app quando o caso for atendido pelo padrão nacional. | Há documentação e ambiente de testes. A emissão via API exige credenciamento conforme o serviço nacional. [APIs de teste e produção](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/apis-prod-restrita-e-producao) · [Serviço nacional](https://www.gov.br/pt-br/servicos/emitir-nota-fiscal-de-servico-eletronica) |

## Ordem sugerida para a CredEla

1. **Importar e revisar extratos.** Evoluir primeiro o adaptador Pluggy já presente. Importar uma conta de teste, permitir revisar os lançamentos em **Finanças** e garantir que importar o mesmo extrato duas vezes preserve um único lançamento por transação.
2. **Conferir repasses de uma maquininha.** Escolher Stone ou Cielo conforme a operadora das empreendedoras do piloto. Mostrar valor bruto, taxas, valor líquido e data ou status do repasse quando disponíveis. Vincular o depósito bancário à venda correspondente para evitar contar a receita duas vezes.
3. **Confirmar cobranças Pix e boleto.** Testar o Asaas de ponta a ponta no sandbox. Vincular cada cobrança à venda e registrar o recebimento confirmado. Avaliar o Efí caso o piloto precise de uma alternativa focada em Pix.
4. **Ampliar as referências de crédito.** Acrescentar modalidades do SGS e avaliar o catálogo aberto de empréstimos. Deixar integrações com terminais e emissão fiscal para os casos em que o piloto mostrar demanda.
