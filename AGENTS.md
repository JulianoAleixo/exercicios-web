# AGENTS.md

Plataforma web **somente front-end** para alunos resolverem exercícios de HTML, CSS e JavaScript:
editor de código, preview isolado e correção automática por casos de teste. Os exercícios são
arquivos JSON; adicionar um exercício **não exige alterar código**. Sem backend, banco ou login.

> Idioma: interface, comentários, nomes de domínio e documentação são em **português (pt-BR)**. Mantenha.

## Stack

React 18 + TypeScript 5 (strict) · Vite 6 · Tailwind 4 + daisyUI 5 · CodeMirror 6
(`@uiw/react-codemirror`) · Zod 3 · react-markdown. Sem gerenciador de estado nem roteador.

## Comandos

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # tsc (estrito) + vite build — verificação mínima antes de concluir
npm run preview   # serve o build
```

Não há testes automatizados nem linter/formatador configurados. Valide com `npm run build` e com
o roteiro manual em `docs/guia-de-desenvolvimento.md`.

## Estrutura

```
src/
  app/                  App.tsx (composição, estado de navegação), guardaDeIframe.ts
  exercises/            *.json — um arquivo por exercício (fonte de dados)
  core/                 lógica sem React
    schema/             Zod do exercício + tiposDeTeste.ts (tipos e campos obrigatórios)
    loader/             loadExercises.ts (import.meta.glob + validação)
    runner/             buildSrcDoc.ts, mensagens.ts, explicarErro.ts
    storage/            codeStorage.ts (ÚNICO uso de localStorage)
  harness/              JS puro injetado no iframe: checks.js + runner.js (motor de testes)
  features/             UI por funcionalidade
    editor/  exercise-list/  exercise-view/  preview/  results/
```

## Como funciona (resumo)

1. `loadExercises` lê `src/exercises/*.json`, valida com Zod e devolve `{ exercicios, erros }`.
2. O aluno edita HTML/CSS/JS; o código é salvo no `localStorage` por exercício (debounce 400 ms).
3. **Executar** monta um `srcdoc` (bootstrap + CSS + HTML + JS) e o carrega num `iframe` com sandbox.
4. **Executar testes** faz o mesmo e injeta o harness, que roda os testes após o `load` e responde por `postMessage`.
5. Um watchdog (`execution.timeoutMs`, padrão 3000 ms) descarta o iframe se a execução não terminar.

Detalhes: `docs/arquitetura.md` e `docs/fluxos.md`.

## Regras de negócio essenciais

- `id` do exercício: `^[a-z0-9-]+$`, único entre arquivos. `id` de teste: único dentro do exercício.
- `languages` define as abas (ordem fixa: html, css, js). `tests` tem no mínimo 1 teste.
- Exercício inválido **não derruba o app**: aparece como alerta de erro e os demais carregam.
- Testes `afterAction` e `script` rodam por último, mas o resultado segue a ordem do JSON.
- Tipo de teste desconhecido ou campo obrigatório ausente é erro **na carga**, não na execução.
- Exercício nunca editado mostra sempre o `starterCode` atual do JSON; "Restaurar" apaga o salvo.
- Lista completa e rastreável: `docs/regras-de-negocio.md`.

## Convenções de código

- TypeScript estrito, componentes funcionais, hooks `useX`, um componente por arquivo (PascalCase).
- Lógica pura e testável vai em `core/`; `core/` **não importa React**. UI vai em `features/`.
- Estilo com classes Tailwind/daisyUI; sem CSS avulso. Sem `any` sem justificativa.
- Harness (`src/harness/*.js`): JS puro, sem `import`/`export`, fora do `tsc` — cuidado redobrado.
- Comentários explicam o *porquê*, em português. Não deixe código morto nem `console.log`.

## Limites

**Sempre**
- Rodar `npm run build` antes de dar a tarefa por concluída.
- Atualizar `docs/` (e `README.md`) quando mudar fluxo, regra de negócio, formato do JSON ou tipo de teste.
- Passar todo dado vindo do iframe por `lerMensagem` (`core/runner/mensagens.ts`).

**Pergunte antes**
- Adicionar dependência, backend, banco, autenticação ou trocar a stack.
- Mudar `schemaVersion`, a chave do `localStorage` ou o protocolo de `postMessage`.
- Alterar `sandbox`, CSP ou qualquer item de `docs/seguranca.md`.

**Nunca**
- Adicionar `allow-same-origin`, `allow-forms`, `allow-popups` ou `allow-top-navigation` ao sandbox do iframe.
- Usar `localStorage` fora de `core/storage/codeStorage.ts`.
- Executar código do aluno fora do iframe (`eval`, `new Function`, `innerHTML` do código do aluno no app).
- Confiar em mensagem do iframe sem validar origem (`ev.source`), formato e `rodada`.
- Colocar duas `key` iguais entre irmãos (causou duplicação de editores; ver guia).

## Tarefas comuns

- **Novo exercício:** criar `src/exercises/<id>.json` (formato em `docs/formato-exercicio.md`). Nada mais.
- **Novo tipo de teste:** (1) função em `CHECKS` em `src/harness/checks.js`; (2) nome + campos
  obrigatórios em `src/core/schema/tiposDeTeste.ts`; (3) documentar em `docs/formato-exercicio.md`.
- **Nova fonte de persistência:** trocar só `core/storage/codeStorage.ts`, mantendo a assinatura.

## Armadilhas

- `harness/runner.js` usa os marcadores `__RODADA__` e `__TESTES__`, trocados pela **primeira**
  ocorrência: não os escreva em comentários desse arquivo.
- `?raw` é recurso do Vite: o harness chega ao app como *string*; mudanças nele só valem após recarregar.
- Teste do tipo `script` aninhado em `then` falha: o CSP só libera `unsafe-eval` para `script` de primeiro nível.
- O timeout só interrompe laço infinito se o navegador isolar o iframe em outro processo.
- Os testes ficam visíveis e rodam na página do aluno: servem para prática, **não para avaliação com nota**.

## Documentação detalhada

| Documento | Conteúdo |
|---|---|
| `docs/README.md` | Índice e como manter a documentação |
| `docs/arquitetura.md` | Camadas, módulos, dependências, estado, pontos de extensão |
| `docs/fluxos.md` | Carga, edição, execução, testes, estados e protocolo de mensagens |
| `docs/regras-de-negocio.md` | Regras numeradas (RN-*) com o código que as implementa |
| `docs/formato-exercicio.md` | Referência do JSON e dos tipos de teste; passo a passo |
| `docs/seguranca.md` | Modelo de ameaças, mitigações e limitações |
| `docs/decisoes.md` | Decisões de arquitetura (ADRs) |
| `docs/guia-de-desenvolvimento.md` | Convenções, verificação manual, armadilhas, roadmap |
