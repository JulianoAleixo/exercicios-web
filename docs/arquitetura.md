# Arquitetura

## 1. Visão geral

Aplicação *single-page* que roda inteiramente no navegador. Não há servidor de aplicação: o Vite
serve arquivos estáticos e os exercícios são empacotados no build como JSON.

**Objetivos**
- Alunos resolvem exercícios práticos de HTML/CSS/JS e recebem correção automática imediata.
- Novos exercícios entram por arquivo JSON, sem tocar no código da aplicação.
- Arquitetura modular, com pontos de troca claros para evoluir (API, histórico, outras linguagens).

**Fora do escopo desta versão**: autenticação, banco de dados, backend, histórico de tentativas,
acompanhamento de turma, linguagens além de HTML/CSS/JS.

## 2. Stack

| Camada | Tecnologia | Observação |
|---|---|---|
| UI | React 18 + TypeScript 5 (`strict`) | Componentes funcionais e hooks; sem roteador nem store global |
| Build/dev | Vite 6 | `import.meta.glob` (exercícios) e `?raw` (harness) são recursos do Vite |
| Estilo | Tailwind CSS 4 + daisyUI 5 + `@tailwindcss/typography` | Classes utilitárias; `prose` para o enunciado |
| Editor | CodeMirror 6 via `@uiw/react-codemirror`, tema One Dark | Linguagens: `lang-html`, `lang-css`, `lang-javascript` |
| Validação | Zod 3 | Schema do exercício |
| Markdown | `react-markdown` | Renderiza o enunciado |

## 3. Visão de componentes

```mermaid
flowchart TB
  subgraph Build["Em tempo de build"]
    J["src/exercises/*.json"]
    H["src/harness/*.js (como texto, via ?raw)"]
  end

  subgraph App["Aplicação (origem principal)"]
    APP["app/App.tsx"]
    LIST["features/exercise-list"]
    VIEW["features/exercise-view"]
    ED["features/editor"]
    PRE["features/preview"]
    RES["features/results"]
    LOAD["core/loader"]
    SCH["core/schema"]
    RUN["core/runner"]
    STO["core/storage"]
  end

  subgraph Sandbox["iframe sandbox (origem opaca)"]
    BOOT["bootstrap: erros, console, links"]
    CODE["HTML + CSS + JS do aluno"]
    HAR["harness: checks.js + runner.js"]
  end

  LS[("localStorage")]

  J --> LOAD
  H --> RUN
  APP --> LOAD --> SCH
  APP --> LIST
  APP --> VIEW
  VIEW --> ED
  VIEW --> PRE
  PRE --> RES
  ED --> STO --> LS
  PRE --> RUN
  RUN -- "srcdoc" --> Sandbox
  Sandbox -- "postMessage (validado)" --> PRE
```

## 4. Camadas e regras de dependência

| Camada | Pasta | Pode depender de | Não pode |
|---|---|---|---|
| Composição | `src/app` | `features`, `core` | Conter regra de negócio |
| Funcionalidades (UI) | `src/features/*` | `core`, outras `features` (só tipos ou props) | Acessar `localStorage` ou montar `srcdoc` direto |
| Núcleo | `src/core/*` | Apenas bibliotecas puras (Zod) e outros módulos de `core` | Importar React ou componentes |
| Harness | `src/harness` | Nada (JS puro, injetado como texto) | `import`/`export`, DOM do app, APIs do app |
| Dados | `src/exercises` | — | Conter código executável do app |

Exceção conhecida: `core/runner/buildSrcDoc.ts` importa o **tipo** `CodigoAluno` de
`features/editor/useCodigoDosExercicios.ts` (somente tipo, sem custo em runtime). O ideal é mover esse
tipo para `core/schema`; ver [guia](guia-de-desenvolvimento.md#roadmap-e-melhorias-conhecidas).

## 5. Mapa de módulos

| Arquivo | Responsabilidade |
|---|---|
| `src/main.tsx` | Ponto de entrada. Se estiver dentro de um iframe, mostra só um aviso; senão renderiza `<App />` em `StrictMode` |
| `src/app/App.tsx` | Carrega os exercícios (uma vez, no módulo), guarda o exercício selecionado, compõe a tela e exibe erros de carga e de salvamento |
| `src/app/guardaDeIframe.ts` | `estaDentroDeIframe()` — impede o app de rodar dentro do preview |
| `src/core/loader/loadExercises.ts` | `import.meta.glob` dos JSON, validação, detecção de `id` duplicado, retorno `{ exercicios, erros }` |
| `src/core/schema/exercise.schema.ts` | Schema Zod do exercício, tipos `Exercise` e `Language`, validação dos testes (`validarTeste`) |
| `src/core/schema/tiposDeTeste.ts` | `CAMPOS_OBRIGATORIOS` por tipo de teste e `TIPOS_DE_ACAO` |
| `src/core/runner/buildSrcDoc.ts` | `montarSrcDoc`: CSP, bootstrap, escapes, harness. Importa `checks.js` e `runner.js` com `?raw` |
| `src/core/runner/mensagens.ts` | Tipos e `lerMensagem` — validação e truncamento de tudo que vem do iframe |
| `src/core/runner/explicarErro.ts` | Traduz erros comuns do navegador (formato Chrome) para o aluno |
| `src/core/storage/codeStorage.ts` | `carregarCodigo`, `salvarCodigo`, `apagarCodigo`. Único ponto que conhece `localStorage` |
| `src/harness/checks.js` | Objeto `CHECKS` com os tipos de teste e helpers (`ok`, `falha`, `exigir`...) |
| `src/harness/runner.js` | Ordena e executa os testes após o `load`; envia `{ tipo: 'testes' }` ao app |
| `src/features/editor/useCodigoDosExercicios.ts` | Código do aluno por exercício: cache, persistência com debounce, restaurar |
| `src/features/editor/EditorTabs.tsx` | Abas HTML/CSS/JS conforme `languages`; guarda a aba ativa |
| `src/features/editor/CodeEditor.tsx` | Wrapper do CodeMirror (tema, linguagem, indentação com Tab) |
| `src/features/exercise-list/ExerciseList.tsx` | Menu lateral de exercícios |
| `src/features/exercise-view/ExerciseView.tsx` | Layout de um exercício: enunciado, editor, restaurar, preview |
| `src/features/preview/useExecucao.ts` | Máquina de execução: iframe, mensagens, watchdog, console, erros |
| `src/features/preview/PreviewPanel.tsx` | Botões Executar / Executar testes, iframe, alertas, console |
| `src/features/results/TestResultsPanel.tsx` | Resumo e lista de resultados por teste |

## 6. Propriedade do estado

| Estado | Onde vive | Duração |
|---|---|---|
| Exercício selecionado (`selecionadoId`) | `useState` em `App` | Sessão da página |
| Código do aluno por exercício | `useCodigoDosExercicios` (cache em `useRef` + `redesenhar`) e `localStorage` | Persistente entre sessões |
| Aba ativa do editor | `useState` em `EditorTabs` | Até trocar de exercício |
| Estado da execução, erros, console, resultados | `useExecucao` (dentro de `PreviewPanel`) | Até trocar de exercício |
| Exercícios carregados e erros de carga | Constante de módulo em `App.tsx` (`loadExercises()`) | Vida do módulo |

**Reinício por exercício:** `App` renderiza `<ExerciseView key={selecionado.id} … />`. Ao trocar de
exercício, o React desmonta e remonta tudo abaixo, o que zera aba ativa, iframe, resultados e timers.
Há **uma única** `key` desse tipo, de propósito (ver [guia](guia-de-desenvolvimento.md#armadilhas-e-histórico-de-bugs)).

## 7. Compilação e carregamento especiais do Vite

- **`import.meta.glob('/src/exercises/*.json', { eager: true, import: 'default' })`** — os JSON entram no
  bundle; o caminho é relativo à raiz do projeto. Os arquivos são ordenados por caminho
  (`Object.keys(...).sort()`), então a **ordem do menu é a ordem alfabética dos nomes de arquivo**.
- **`import x from '…/checks.js?raw'`** — o harness chega como *string*. Ele é montado dentro de um
  `<script>` do `srcdoc`; não é executado no contexto do app e não passa pelo `tsc`
  (o `tsconfig` não inclui JS).

## 8. Pontos de extensão

| Quero... | Mexa em | Observação |
|---|---|---|
| Novo exercício | `src/exercises/` | Só dados |
| Novo tipo de teste | `harness/checks.js` + `schema/tiposDeTeste.ts` | Dois pontos, por desenho: o segundo dá erro precoce no JSON |
| Nova ação em `afterAction` | `checks.js` (`afterAction`) + `TIPOS_DE_ACAO` | |
| Outro armazenamento (API/banco) | `core/storage/codeStorage.ts` | Manter assinaturas; o hook não conhece `localStorage` |
| Registrar tentativas/histórico | `useExecucao` (mensagem `testes`) → nova camada em `core` | `resultados` já são estruturados por teste |
| Novas mensagens do iframe | `mensagens.ts` + bootstrap/harness + `useExecucao` | Atualize `fluxos.md` e `seguranca.md` |
| Outras linguagens | Novo executor (servidor) e `languages` no schema | Exige novo `schemaVersion` e backend; ver [seguranca.md](seguranca.md#4-evolução-para-execução-no-servidor) |

## 9. Evolução prevista

A arquitetura isola os pontos de troca para as funcionalidades futuras já levantadas: registro de
exercícios respondidos por aluno, acompanhamento de turma, histórico de tentativas e novas
linguagens. Nada disso está implementado; ver [roadmap](guia-de-desenvolvimento.md#roadmap-e-melhorias-conhecidas).
