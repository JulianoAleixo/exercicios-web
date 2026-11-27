# Fluxos de funcionamento

Passo a passo do que acontece em cada ação do usuário. Os nomes entre `crases` apontam para o código.
Visão estrutural: [arquitetura.md](arquitetura.md). Regras: [regras-de-negocio.md](regras-de-negocio.md).

## 1. Inicialização

1. `main.tsx` chama `estaDentroDeIframe()`. Se verdadeiro, escreve um aviso no `body` e **para**
   (ver [seguranca.md](seguranca.md)). Caso contrário, renderiza `<App />` em `StrictMode`.
2. Ao importar `App.tsx`, `loadExercises()` roda **uma vez**:
   - lê todos os `src/exercises/*.json` (`import.meta.glob`, ordenados por caminho);
   - valida cada um com `exerciseSchema.safeParse`;
   - arquivo inválido vira um item em `erros` (nome do arquivo + lista `caminho: mensagem`) e é ignorado;
   - `id` repetido: o primeiro (na ordem dos arquivos) vale; o seguinte vira erro "id já usado em …".
3. `App` seleciona o primeiro exercício válido (`exercicios[0]`) ou mostra "Nenhum exercício disponível.".
4. Erros de carga aparecem como alertas vermelhos acima do exercício; os válidos funcionam normalmente.

## 2. Selecionar um exercício

1. `ExerciseList` chama `onSelecionar(id)`; `App` atualiza `selecionadoId`.
2. `App` renderiza `<ExerciseView key={selecionado.id} … codigo={codigoDe(selecionado)} />`.
3. A `key` troca, então toda a árvore do exercício é remontada: aba ativa volta à primeira,
   o iframe, os resultados, o console e os timers de execução são descartados.
4. `codigoDe(ex)` devolve o código do cache; na primeira consulta do exercício na sessão, mescla
   `starterCode` com o que estiver no `localStorage` (`{ ...codigoInicial, ...carregarCodigo(id) }`).

## 3. Editar e persistir o código

```mermaid
sequenceDiagram
  participant U as Aluno
  participant E as CodeEditor
  participant H as useCodigoDosExercicios
  participant S as codeStorage
  U->>E: digita
  E->>H: alterar(ex, linguagem, valor)
  H->>H: atualiza cache e marca como pendente
  H-->>E: redesenha (código novo na tela)
  Note over H: reinicia o timer de 400 ms
  H->>S: salvarCodigo(id, codigo) após 400 ms sem digitar
  S-->>H: true / false
  Note over H: false liga erroAoSalvar (alerta no App)
```

- **Debounce:** várias alterações em sequência geram **uma** gravação (ATRASO_SALVAR_MS = 400).
- **Flush:** `pagehide` e a desmontagem do hook gravam imediatamente tudo que estiver pendente.
- **Gravado:** o objeto completo `{ html, css, js }` do exercício (as três chaves), em
  `exercicios-web:codigo:<id>`.
- **Restaurar código inicial:** `ExerciseView` pede `window.confirm`; ao confirmar, `restaurar(ex)`
  cancela o timer e o pendente, apaga a chave do `localStorage` e volta o cache para o `starterCode`.
- **Falha ao gravar** (armazenamento cheio ou bloqueado): o aluno continua editando; um alerta informa
  que o código só será mantido enquanto a página estiver aberta. Gravar com sucesso desliga o alerta.

## 4. Executar (só pré-visualizar)

1. Clique em **▶ Executar** → `executar(codigo, timeoutMs)` em `useExecucao`.
2. Incrementa `rodadaAtual`, zera erros/console/resultados, `estado = 'executando'`.
3. `montarSrcDoc(codigo, rodada)` produz o documento (ver §7) **sem harness** e sem `unsafe-eval`.
4. Inicia o watchdog: `setTimeout(timeoutMs)` que, se ainda for a mesma rodada, muda para `'timeout'`.
5. `PreviewPanel` renderiza `<iframe key={rodada} sandbox="allow-scripts" srcDoc=…>`.
6. No iframe, o bootstrap roda primeiro, depois CSS/HTML/JS do aluno. No evento `load`, envia `carregado`.
7. O app recebe `carregado` → cancela o watchdog e `estado = 'concluido'`.
8. Erros de execução e `console.*` do aluno chegam como mensagens e aparecem em "erros" e "Console".

## 5. Executar testes

Igual ao fluxo 4, com estas diferenças:

1. `executar(codigo, timeoutMs, exercicio.tests)`; `esperaTestes = true`.
2. `montarSrcDoc` injeta o harness (`checks.js` + `runner.js`, com `RODADA` e `TESTES` substituídos) **depois**
   do script do aluno. Se algum teste de **primeiro nível** for do tipo `script`, o CSP inclui `'unsafe-eval'`.
3. Ao receber `carregado`, o app **não** cancela o watchdog (os testes ainda não terminaram).
4. No `load`, `rodarTodos` do harness:
   - ordena os testes: sem efeito colateral primeiro; `afterAction` e `script` por último (estável);
   - executa um a um com `await`, capturando exceções (`Erro ao executar o teste: …`);
   - guarda cada resultado na posição **original** do teste;
   - envia `{ tipo: 'testes', resultados: [{ id, passou, mensagem }] }`.
5. O app recebe `testes` → cancela o watchdog, grava `resultados`, `estado = 'concluido'`.
6. `TestResultsPanel` cruza `exercicio.tests` com `resultados` **pelo `id`** e mostra ✔ / ✖ / – (não executado).
   A descrição exibida vem do JSON do app, nunca do iframe.

```mermaid
sequenceDiagram
  participant A as Aluno
  participant P as PreviewPanel / useExecucao
  participant B as buildSrcDoc
  participant F as iframe (sandbox)
  A->>P: Executar testes
  P->>B: montarSrcDoc(codigo, rodada, tests)
  B-->>P: srcdoc (CSP + bootstrap + código + harness)
  P->>F: cria iframe key=rodada
  P->>P: inicia watchdog (timeoutMs)
  F->>F: executa HTML, CSS e JS do aluno
  F-->>P: carregado (load)
  F->>F: harness executa os testes
  F-->>P: testes [{id, passou, mensagem}]
  P->>P: valida mensagem, cancela watchdog, concluido
  P-->>A: painel de resultados
```

Observação: os testes `afterAction` clicam/digitam **no mesmo iframe visível**; ao final, o preview mostra o
estado resultante (por exemplo, o texto já alterado pelo clique).

## 6. Estados da execução

```mermaid
stateDiagram-v2
  [*] --> parado
  parado --> executando: executar()
  concluido --> executando: executar()
  timeout --> executando: executar()
  navegou --> executando: executar()
  executando --> concluido: carregado (sem testes) ou testes
  executando --> timeout: watchdog estourou
  executando --> navegou: iframe carregou uma 2ª vez
  concluido --> navegou: iframe carregou uma 2ª vez
```

| Estado | Iframe | UI |
|---|---|---|
| `parado` | não existe | "Clique em Executar para ver o resultado." |
| `executando` | visível | "Executando testes…" (se houver testes) |
| `concluido` | visível | Resultado, resultados de teste, erros, console |
| `timeout` | **removido** | "Execução interrompida." + alerta de laço infinito |
| `navegou` | **removido** | "Execução interrompida." + alerta de navegação |

Toda execução recria o iframe (`key={rodada}`) e descarta mensagens de rodadas antigas.

## 7. Montagem do `srcdoc`

Ordem do documento gerado por `montarSrcDoc` (a ordem importa):

1. `<meta http-equiv="Content-Security-Policy">` — bloqueia rede e recursos externos (ver [seguranca.md](seguranca.md)).
2. `<script>` **bootstrap** — captura `console.*`, `error`, `unhandledrejection`; intercepta cliques em
   `a[href]`; avisa `carregado` no `load`. Roda antes do código do aluno.
3. `<style>` com o CSS do aluno (com `</style` escapado).
4. HTML do aluno no `<body>`.
5. `<script>` com o JS do aluno (com `</script` escapado).
6. `<script>` do **harness** — só em "Executar testes".

## 8. Protocolo de mensagens (iframe → app)

Toda mensagem leva `origem: 'exercicios-preview'` e `rodada: <número>`. Não existe mensagem do app para o iframe.

| `tipo` | Campos extras | Efeito no app |
|---|---|---|
| `carregado` | — | Conclui a execução, **exceto** quando há testes |
| `erro` | `texto` | Acrescenta em "erros" com explicação (`explicarErro`), máx. 20 |
| `console` | `nivel` (`log`/`info`/`warn`/`error`), `texto` | Acrescenta em "Console", máx. 200 linhas |
| `testes` | `resultados: [{ id, passou, mensagem }]` | Mostra resultados e conclui a execução |

Validação (`lerMensagem`): objeto com `origem` correta e `rodada` numérica; `texto`/`mensagem` truncados em 500
caracteres; no máximo 200 resultados; itens malformados são descartados. O app ainda exige
`ev.source === iframe.contentWindow` e `rodada === rodadaAtual`.

## 9. Casos de borda

| Situação | Comportamento |
|---|---|
| Laço infinito no JS | O watchdog estoura (`timeout`), o iframe é removido. Só funciona se o navegador isolar o iframe (ver [seguranca.md](seguranca.md)) |
| Laço infinito dentro de um clique de `afterAction` | Os testes não terminam; o watchdog estoura; o painel diz que os testes não terminaram |
| Código do aluno usa `<a href="#x">` | Rola até `#x` sem navegar. `href` externo ou relativo é ignorado com `console.warn` |
| Código faz `location.href = …` ou `location.reload()` | Segunda carga do iframe → `navegou`; iframe removido |
| Erro de sintaxe ou de execução no JS | Aparece como erro vermelho (original + explicação, se reconhecida); o restante da página continua |
| Mensagem de rodada antiga chega tarde | Ignorada |
| Teste sem resultado correspondente | Exibido como "Não executado." |
| Clicar em Executar durante uma execução | Nova rodada; a anterior é descartada |
| `localStorage` indisponível | `carregarCodigo` devolve `null`; `salvarCodigo` devolve `false`; app segue funcionando |
