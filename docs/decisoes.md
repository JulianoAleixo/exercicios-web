# Decisões de arquitetura (ADRs)

Registro curto das decisões que moldam o projeto. Formato: contexto → decisão → consequências.
Para revisar uma decisão, acrescente um novo ADR e marque o anterior como **Substituído**; não reescreva o histórico.

| # | Decisão | Status |
|---|---|---|
| 001 | CodeMirror 6 em vez de Monaco | Aceita |
| 002 | Motor de testes próprio, declarativo, em vez de Jest/Vitest | Aceita |
| 003 | Execução em iframe com `sandbox` e `srcdoc` | Aceita |
| 004 | Descoberta de exercícios com `import.meta.glob` | Aceita |
| 005 | Persistência em `localStorage` atrás de `core/storage` | Aceita |
| 006 | Harness em JS puro, importado como texto (`?raw`) | Aceita |
| 007 | Timeout por *watchdog* no app principal | Aceita (com ressalva) |
| 008 | Tipos de teste registrados em dois pontos | Aceita |
| 009 | `key` única em `ExerciseView` para reiniciar o exercício | Aceita |

## ADR-001 — CodeMirror 6 em vez de Monaco
- **Contexto:** exercícios curtos, necessidade de realce, indentação e edição confortável.
- **Decisão:** CodeMirror 6 (`@uiw/react-codemirror`) com tema One Dark.
- **Consequências:** bundle bem menor e modular; sem recursos de IDE completa (IntelliSense avançado).

## ADR-002 — Motor de testes próprio
- **Contexto:** os testes precisam rodar sobre o DOM real da página do aluno, no navegador, dentro do iframe.
  Jest/Vitest são pensados para Node ou exigiriam empacotamento pesado.
- **Decisão:** harness pequeno com tipos de verificação declarativos (`CHECKS`) e um escape `script`.
- **Consequências:** extensível por função, sem dependência externa; os testes são dados (JSON) e ficam visíveis.

## ADR-003 — iframe com sandbox e `srcdoc`
- **Contexto:** código do aluno é não confiável e precisa de preview isolado.
- **Decisão:** `sandbox="allow-scripts"` sem `allow-same-origin`, CSP via meta, comunicação só por `postMessage` validado.
- **Consequências:** isolamento forte do app; não há acesso a `localStorage`/rede no iframe; navegação do iframe
  precisa ser tratada (ver [seguranca.md](seguranca.md)).

## ADR-004 — `import.meta.glob`
- **Contexto:** adicionar exercício sem tocar no código e sem `index.json` manual.
- **Decisão:** o Vite embute todos os `src/exercises/*.json` no build.
- **Consequências:** zero configuração por exercício; exercícios entram no bundle (não são carregados de um servidor
  em runtime); ordem do menu = ordem alfabética dos arquivos.

## ADR-005 — `localStorage` atrás de `core/storage`
- **Contexto:** guardar o código do aluno sem backend, preparando uma futura API.
- **Decisão:** uma única camada (`codeStorage.ts`) com chave `exercicios-web:codigo:<id>`; o hook não conhece `localStorage`.
- **Consequências:** trocar por API/banco mexe em um arquivo; o prefixo evita colisão com outros apps em `localhost`.

## ADR-006 — Harness em JS puro via `?raw`
- **Contexto:** o harness executa dentro do iframe, fora do bundle e do contexto do app.
- **Decisão:** `checks.js` e `runner.js` em JS puro, concatenados em um IIFE e injetados no `srcdoc` como texto,
  com `__RODADA__` e `__TESTES__` substituídos.
- **Consequências:** sem segundo entry de build; porém fora do `tsc` e do linter, e com marcadores de texto frágeis
  (ver [guia](guia-de-desenvolvimento.md#armadilhas-e-histórico-de-bugs)).

## ADR-007 — Watchdog no app principal
- **Contexto:** laço infinito no código do aluno não pode travar a plataforma.
- **Decisão:** `setTimeout(timeoutMs)` no app; se o iframe não concluir, ele é removido.
- **Consequências:** simples e eficaz com isolamento de processo; **não** garante nada se o navegador rodar o iframe
  na mesma thread. Plano B documentado em [seguranca.md](seguranca.md).

## ADR-008 — Tipos de teste em dois pontos
- **Contexto:** erros de digitação no `type` do JSON só apareceriam quando o aluno executasse os testes.
- **Decisão:** além da função em `checks.js`, o tipo é registrado em `tiposDeTeste.ts` com campos obrigatórios; o
  schema valida na carga.
- **Consequências:** feedback imediato ao autor do exercício; custo de manter dois pontos sincronizados.

## ADR-009 — `key` única em `ExerciseView`
- **Contexto:** trocar de exercício deve reiniciar aba ativa, preview e resultados. Uma versão anterior usava a mesma
  `key` em dois irmãos, e o React duplicou o editor.
- **Decisão:** uma única `key={selecionado.id}` aplicada ao `ExerciseView` dentro de `App`.
- **Consequências:** reinício completo e previsível; evitar `key` repetidas entre irmãos.
