# Documentação do projeto

Índice da documentação técnica da plataforma de exercícios de HTML/CSS/JS com correção automática.
Para uma visão rápida (comandos, limites e convenções), comece pelo [`AGENTS.md`](../AGENTS.md) na raiz.

## Mapa

| Documento | Responde a | Leia quando |
|---|---|---|
| [arquitetura.md](arquitetura.md) | Como o sistema está organizado? | Vai criar ou mover módulos, ou precisa entender responsabilidades |
| [fluxos.md](fluxos.md) | O que acontece, passo a passo, em cada ação? | Vai mexer em execução, testes, preview ou persistência |
| [regras-de-negocio.md](regras-de-negocio.md) | O que o sistema deve (e não deve) fazer? | Vai alterar comportamento visível ao aluno ou ao autor de exercícios |
| [formato-exercicio.md](formato-exercicio.md) | Como escrever um exercício e um teste? | Vai criar exercícios ou novos tipos de teste |
| [seguranca.md](seguranca.md) | Como o código do aluno é contido? | Vai tocar em iframe, CSP, mensagens ou execução |
| [decisoes.md](decisoes.md) | Por que foi feito assim? | Quer questionar ou reverter uma escolha de arquitetura |
| [guia-de-desenvolvimento.md](guia-de-desenvolvimento.md) | Como trabalhar e verificar mudanças? | Vai implementar algo e precisa de checklist e armadilhas |

## Convenções desta documentação

- **Fonte da verdade é o código.** Cada documento lista os arquivos relacionados; se houver
  divergência, o código vence e o documento deve ser corrigido.
- **Regras de negócio têm código** (`RN-AREA-NN`) para serem citadas em commits, revisões e tarefas.
- Diagramas usam [Mermaid](https://mermaid.js.org/) (renderizam no GitHub e na maioria dos editores).
- Idioma: português (pt-BR). Nomes de arquivos e símbolos de código aparecem em `monoespaçado`.

## Como manter

Atualize a documentação **no mesmo commit** da mudança:

| Se você mudou... | Atualize |
|---|---|
| Schema do exercício ou `tiposDeTeste.ts` | `formato-exercicio.md`, `regras-de-negocio.md` |
| `checks.js` / `runner.js` (harness) | `formato-exercicio.md`, `fluxos.md` |
| `buildSrcDoc.ts`, `mensagens.ts`, `useExecucao.ts` | `fluxos.md`, `seguranca.md` |
| `codeStorage.ts` ou `useCodigoDosExercicios.ts` | `fluxos.md`, `regras-de-negocio.md` |
| Estrutura de pastas ou dependências entre camadas | `arquitetura.md`, `AGENTS.md` |
| Uma decisão relevante de arquitetura | `decisoes.md` (novo ADR; não reescreva ADRs antigos, marque como substituídos) |

Última revisão completa: 26/11/2026, contra o código da versão `0.1.0`.
