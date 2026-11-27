# Regras de negócio

Regras que definem o comportamento esperado da plataforma. Cada regra tem um código (`RN-AREA-NN`)
para ser citada em tarefas, commits e revisões, e aponta para o código que a implementa.
Se uma regra mudar, atualize esta página no mesmo commit.

Áreas: **EX** exercícios · **TS** testes · **EXE** execução e resultados · **ED** editor e persistência ·
**SEG** segurança · **UI** mensagens ao usuário.

## Exercícios (RN-EX)

| Código | Regra | Implementação |
|---|---|---|
| RN-EX-01 | Cada exercício é um arquivo `src/exercises/*.json`. Adicionar um exercício não exige alterar código. | `loadExercises.ts` (`import.meta.glob`) |
| RN-EX-02 | `schemaVersion` deve ser exatamente `1`. | `exercise.schema.ts` |
| RN-EX-03 | `id` usa apenas `a-z`, `0-9` e hífen (`^[a-z0-9-]+$`). | `exercise.schema.ts` |
| RN-EX-04 | `id` é único entre todos os arquivos. Em duplicidade vale o primeiro (ordem alfabética do caminho); o outro vira erro "id já usado em …". | `loadExercises.ts` |
| RN-EX-05 | `title` e `description` são obrigatórios e não vazios. `description` é markdown. | `exercise.schema.ts`, `ExerciseView.tsx` |
| RN-EX-06 | `difficulty` é opcional: `iniciante`, `intermediario` ou `avancado`. `tags` é opcional (padrão `[]`). | `exercise.schema.ts` |
| RN-EX-07 | `languages` tem pelo menos 1 item entre `html`, `css`, `js`. Define as abas do editor, sempre na ordem html → css → js, independentemente da ordem no JSON. | `exercise.schema.ts`, `EditorTabs.tsx` |
| RN-EX-08 | `starterCode` é opcional; linguagem ausente começa vazia (`''`). | `useCodigoDosExercicios.ts` (`codigoInicial`) |
| RN-EX-09 | `execution.timeoutMs` é inteiro positivo; padrão `3000`. | `exercise.schema.ts` |
| RN-EX-10 | `tests` tem pelo menos 1 teste. | `exercise.schema.ts` |
| RN-EX-11 | Exercício inválido **não impede** os demais. O erro aparece na tela com o nome do arquivo e linhas `caminho: mensagem`. | `loadExercises.ts`, `App.tsx` |
| RN-EX-12 | A ordem do menu é a ordem alfabética dos **nomes de arquivo**; o primeiro exercício válido abre selecionado. | `loadExercises.ts`, `App.tsx` |

## Testes (RN-TS)

| Código | Regra | Implementação |
|---|---|---|
| RN-TS-01 | `id` de teste é único dentro do exercício. | `exercise.schema.ts` (`superRefine`) |
| RN-TS-02 | `type` deve ser um tipo conhecido. Tipo desconhecido é erro **na carga** e a mensagem lista os tipos válidos. | `exercise.schema.ts`, `tiposDeTeste.ts` |
| RN-TS-03 | Cada tipo tem campos obrigatórios. Só `undefined` conta como ausente: `""` e `0` são valores válidos. | `tiposDeTeste.ts`, `checks.js` (`exigir`) |
| RN-TS-04 | Em `afterAction`, `actions` é uma lista de `{ type: "click" \| "input", selector, value }` (`value` obrigatório em `input`) e `then` é um teste válido. A validação é recursiva e o erro indica o caminho (`tests.0.then.expected`). | `exercise.schema.ts` (`validarTeste`) |
| RN-TS-05 | Os testes verificam **comportamento real** (DOM, estilo calculado, atributos, interações), não o texto do código-fonte. | `checks.js` |
| RN-TS-06 | Testes `afterAction` e `script` executam por último (podem alterar a página); os resultados seguem a ordem do JSON. | `runner.js` (`rodarTodos`, `COM_EFEITO`) |
| RN-TS-07 | A mensagem de falha é `failMessage` do teste, se existir; senão a mensagem padrão da verificação. | `runner.js` |
| RN-TS-08 | Exceção durante um teste vira falha daquele teste (`Erro ao executar o teste: …`) e não interrompe os demais. | `runner.js` (`executarVerificacao`) |
| RN-TS-09 | Comparações: `textEquals` ignora espaços nas pontas; `elementCount` compara com `===` (use número); `styleEquals` aceita `camelCase` ou `kebab-case` e compara o valor calculado; `attributeEquals` compara como texto (atributo ausente = `null`); `textContains` aceita `ignoreCase`. | `checks.js` |
| RN-TS-10 | `afterAction`: `click` chama `el.click()`; `input` define `value` e dispara `input` e `change` (com *bubbling*); elemento ausente falha o teste; `waitMs` opcional espera antes do `then`. | `checks.js` |
| RN-TS-11 | `script` roda `code` como função assíncrona com `assert(condicao, mensagem)`; qualquer exceção falha o teste com a mensagem. | `checks.js` |
| RN-TS-12 | Tipo desconhecido que chegue ao harness falha com "Tipo de teste desconhecido" (defesa em profundidade). | `runner.js` |

## Execução e resultados (RN-EXE)

| Código | Regra | Implementação |
|---|---|---|
| RN-EXE-01 | **Executar** só renderiza o código; **Executar testes** renderiza e roda as verificações. Só o segundo injeta o harness. | `PreviewPanel.tsx`, `buildSrcDoc.ts` |
| RN-EXE-02 | Cada execução cria um iframe novo (`key={rodada}`) e passa a ignorar mensagens de rodadas anteriores. | `useExecucao.ts` |
| RN-EXE-03 | Há um tempo limite por exercício (`timeoutMs`) que cobre o carregamento da página **e** os testes. Ao estourar, o iframe é removido e o estado vira `timeout`. | `useExecucao.ts` |
| RN-EXE-04 | Com testes, a mensagem `carregado` não conclui a execução; só `testes` conclui. | `useExecucao.ts` |
| RN-EXE-05 | O iframe deve carregar **uma única vez** por execução. Uma segunda carga (navegação ou recarga) interrompe a execução (`navegou`) e remove o iframe. | `useExecucao.ts` (`aoCarregarIframe`) |
| RN-EXE-06 | Cliques em links dentro do preview nunca navegam: `#secao` rola até o alvo; qualquer outro `href` é ignorado com `console.warn`. | `buildSrcDoc.ts` (bootstrap) |
| RN-EXE-07 | Erros de execução e rejeições de promise aparecem com a mensagem original e, se reconhecida, uma explicação em português. Máximo de 20 erros e 200 linhas de console por execução. | `useExecucao.ts`, `explicarErro.ts` |
| RN-EXE-08 | `console.log/info/warn/error` do aluno é espelhado num painel "Console". | `buildSrcDoc.ts`, `PreviewPanel.tsx` |
| RN-EXE-09 | Os resultados são cruzados com os testes do exercício **pelo `id`**. Teste sem resultado aparece como "Não executado.". A descrição exibida vem do JSON do app. | `TestResultsPanel.tsx` |
| RN-EXE-10 | Se todos passam: "Parabéns! Todos os N testes passaram."; senão: "X de N testes passaram." | `TestResultsPanel.tsx` |
| RN-EXE-11 | Os testes alteram o iframe visível; após "Executar testes" o preview mostra o estado final. | `checks.js` (`afterAction`) |

## Editor e persistência (RN-ED)

| Código | Regra | Implementação |
|---|---|---|
| RN-ED-01 | O código do aluno é salvo no navegador, por exercício, na chave `exercicios-web:codigo:<id>`, como `{ html, css, js }`. | `codeStorage.ts` |
| RN-ED-02 | A gravação espera 400 ms sem digitação (debounce) e também ocorre em `pagehide` e na desmontagem do hook. | `useCodigoDosExercicios.ts` |
| RN-ED-03 | Exercício nunca editado não é gravado; portanto mostra sempre o `starterCode` mais recente do JSON. | `useCodigoDosExercicios.ts` |
| RN-ED-04 | Ao carregar, o código salvo sobrepõe o inicial apenas nas linguagens com texto válido. JSON corrompido ou formato inesperado é ignorado (volta ao inicial). | `codeStorage.ts`, `useCodigoDosExercicios.ts` |
| RN-ED-05 | "Restaurar código inicial" exige confirmação, apaga o salvo e volta ao `starterCode`; vale só para o exercício atual. | `ExerciseView.tsx`, `useCodigoDosExercicios.ts` |
| RN-ED-06 | Falha ao salvar (armazenamento cheio ou bloqueado) não impede a edição; um alerta informa que o código só dura enquanto a página estiver aberta. | `useCodigoDosExercicios.ts`, `App.tsx` |
| RN-ED-07 | Trocar de exercício preserva o código de cada um na sessão, mas reinicia aba ativa, preview, resultados e console. | `App.tsx` (`key`), `useCodigoDosExercicios.ts` |
| RN-ED-08 | Só `core/storage/codeStorage.ts` acessa `localStorage`. | `codeStorage.ts` |

## Segurança (RN-SEG)

| Código | Regra | Implementação |
|---|---|---|
| RN-SEG-01 | Código do aluno só executa dentro de um iframe com `sandbox="allow-scripts"` (sem `allow-same-origin`). | `PreviewPanel.tsx` |
| RN-SEG-02 | O iframe recebe CSP que bloqueia rede e recursos externos. `unsafe-eval` só é concedido se houver teste `script` de primeiro nível. | `buildSrcDoc.ts` |
| RN-SEG-03 | Toda mensagem do iframe é aceita somente se vier do iframe atual, tiver o formato esperado e a rodada atual; textos são truncados. | `useExecucao.ts`, `mensagens.ts` |
| RN-SEG-04 | O app não renderiza dentro de um iframe (evita uma segunda cópia da interface no preview). | `guardaDeIframe.ts`, `main.tsx` |
| RN-SEG-05 | Código do aluno e JSON dos testes são escapados ao compor o `srcdoc` (`</script`, `</style`, `<`). | `buildSrcDoc.ts` |
| RN-SEG-06 | Os testes servem para **prática**; não são adequados para avaliação com nota (são visíveis e rodam na página do aluno). | [seguranca.md](seguranca.md) |

## Mensagens ao usuário (RN-UI)

Toda a interface é em português. `explicarErro` traduz estes erros (formato do Chrome):

| Erro do navegador | Explicação ao aluno |
|---|---|
| `ReferenceError: x is not defined` | O nome não existe; confira declaração e maiúsculas/minúsculas |
| `TypeError: Cannot read/set properties of null/undefined` | Tentou ler/alterar algo em `null`/`undefined`; confira se o id/seletor existe no HTML |
| `… is not a function` | Chamou como função algo que não é função |
| `Assignment to constant variable` | Mudou valor de `const`; use `let` |
| `SyntaxError …` | Erro de sintaxe (parêntese, chave ou aspas sem fechar) |
| Qualquer outro | Só a mensagem original |
