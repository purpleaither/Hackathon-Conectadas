# Conectadas Hackathon · CredEla

A CredEla é um MVP demonstrativo de planejamento financeiro para mulheres que empreendem. O perfil fictício Ateliê Aurora permite explorar a jornada completa, do registro de uma venda ao acompanhamento de uma operação de crédito simulada.

## Direção visual

Cada tela abre com a ação ou informação que ajuda a dar o próximo passo. Use rótulos curtos e revele fontes, fórmulas e ajustes sob demanda. O roxo do logotipo da CredEla guia ações e navegação, a lavanda apoia a hierarquia e o verde sinaliza progresso ou resultados positivos.

## Executar

Requer Node.js 24.5 ou posterior e npm.

```sh
npm ci
npm run build
npm start
```

Abra `http://localhost:3000`. Use `npm run dev` para editar com Vite. O service worker é ativado no build de produção, servido em HTTPS ou localhost. A variável `PORT` altera a porta.

## Experimentar

- Em **Finanças**, registre uma venda, separe casa e negócio e concilie um comprovante fictício. O OCR de imagens roda no navegador.
- Em **Planejamento**, edite o objetivo, combine imprevistos, revise o fluxo previsto e escolha ações de contingência.
- Em **Meu crédito**, compare recursos próprios, crédito residual e empréstimo integral. Veja parcelas, garantias, preparação e o passaporte HTML ou PDF.
- Em **Meus direitos**, consulte fontes públicas e compare um benefício hipotético.
- Em **Configurações**, ajuste a acessibilidade, acompanhe a sincronização e restaure os dados fictícios.

## Integrações

O MVP inicia com dados sintéticos. O backend Node consulta o Banco Central (SGS 20723 e 20724) para referências agregadas. Para taxas por instituição e produtos de Open Finance, o app oferece links para os catálogos públicos.

Variáveis opcionais no backend, via ambiente ou arquivo `.env` local:

| Integração | Variáveis |
| --- | --- |
| Pluggy Sandbox | `PLUGGY_SANDBOX_CONFIRMED=true`, `PLUGGY_CLIENT_ID`, `PLUGGY_CLIENT_SECRET`, `PLUGGY_SANDBOX_ACCOUNT_ID` |
| Asaas Sandbox | `ASAAS_SANDBOX_KEY`, `ASAAS_SANDBOX_CUSTOMER_ID` |
| Armazenamento demonstrativo | `CREDELA_DATA_DIR`, padrão `.data` |

Use apenas uma conta Pluggy pertencente a um item com conector de sandbox e um cliente fictício do Asaas Sandbox. O adaptador Pluggy verifica a indicação de sandbox antes de buscar as movimentações. A API Asaas usa o host do sandbox para criar e confirmar cobranças fictícias. Os adaptadores externos exigem credenciais de teste para validação ponta a ponta. O fluxo local funciona com registros sintéticos identificados.

IndexedDB mantém os dados e a fila local. Preferências de aparência ficam em localStorage. O backend mantém arquivos de sessão separados por credencial aleatória, com controle de revisão e mutações idempotentes. O armazenamento em arquivos destina-se à demonstração em um processo Node. Para implantação multiprocesso, a alternativa prevista na especificação é um armazenamento transacional, como PostgreSQL.

## Validação

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

É possível usar um Chromium instalado com `CHROMIUM_PATH=/caminho/do/chromium`. A suíte cobre cálculos, conciliação, isolamento das sessões, navegação por teclado, axe-core, PDF, OCR e sincronização offline. A meta WCAG 2.2 AA também exige avaliação manual com tecnologias assistivas.

O [documento de especificação](ESPECIFICACAO.md) descreve o escopo. As fórmulas e os catálogos versionados estão em `assets/js/finance.js` e `assets/js/catalog.js`. O Codex apoiou implementação e testes. As simulações usam cálculos determinísticos. Todo conteúdo operacional da demonstração usa perfis fictícios e o passaporte inclui apenas registros empresariais.
