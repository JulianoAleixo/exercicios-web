# Guia de desenvolvimento

Como trabalhar no projeto: setup, convenções, verificação, armadilhas e melhorias conhecidas.

## Setup

Pré-requisito: Node.js compatível com Vite 6 (18 ou superior) e npm.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # tsc (estrito) + vite build → dist/
npm run preview   # serve o build
```

Não há testes automatizados, ESLint ou Prettier configurados. A verificação é `npm run build`
(checagem de tipos) mais o roteiro manual abaixo.

## Convenções

**Idioma.** Interface, comentários, mensagens e nomes de domínio em português (`exercicio`, `codigo`,
`executar`, `resultados`). Nomes de pastas de `features/` e de alguns módulos técnicos em inglês
(`exercise-list`, `loadExercises`, `codeStorage`) — siga o padrão do arquivo vizinho.

**TypeScript.** `strict: true`. Evite `any` e asserções sem checagem; valide dados externos (JSON, mensagens do
iframe, `localStorage`) antes de usar — o projeto trata todos como `unknown` na borda.

**React.** Componentes funcionais; um componente por arquivo em PascalCase; hooks `useX`; props tipadas com
`interface Props`. Lógica sem React vai em `core/`. Nada de estado global: o estado fica no componente que o
possui (ver [arquitetura.md](arquitetura.md#6-propriedade-do-estado)).

**Estilo.** Classes Tailwind/daisyUI (`btn`, `alert`, `badge`, `tabs`); sem CSS avulso. `index.css` só importa
Tailwind, daisyUI e typography.

**Harness (`src/harness/*.js`).** JS puro, sem `import`/`export`, sem tipos. Usa `var` e `function` por consistência
com o código injetado; `async/await` é permitido. Não passa pelo `tsc`: revise com atenção e teste no navegador.

**Comentários.** Explicam o porquê, em português. Sem código comentado, sem `console.log` esquecido.

## Roteiro de verificação manual

Execute o que for relevante à sua mudança (`npm run dev`):

| Área | Verifique |
|---|---|
| Carga de exercícios | Os exercícios aparecem no menu; um JSON inválido mostra alerta com arquivo e caminho do campo, sem derrubar os outros |
| Troca de exercício | Fica **um** editor e **um** painel "Resultado"; o console do navegador não tem avisos de `key` duplicada; cada exercício mantém seu código |
| Editor/persistência | Digitar, recarregar e ver o código mantido; "Restaurar" pede confirmação e volta ao inicial; DevTools → Application → Local Storage mostra `exercicios-web:codigo:<id>` |
| Executar | Resultado aparece no preview; `console.log('oi')` aparece em "Console"; `variavelInexistente` mostra erro com explicação |
| Executar testes | Solução correta passa em todos; solução vazia falha com mensagens claras; a ordem na tela segue o JSON |
| Timeout | `while (true) {}` no JS → aviso de tempo limite sem travar a aba (em Chrome com isolamento de sites) |
| Links no preview | `<a href="#">`, `<a href="/">` e `location.href='x.html'` não colocam o app dentro do preview |
| Segurança | O iframe mantém `sandbox="allow-scripts"`; `parent.document` e `localStorage` ficam inacessíveis ao código do aluno |

## Armadilhas e histórico de bugs

1. **`key` duplicada em irmãos.** `EditorTabs` e `PreviewPanel` chegaram a usar `key={exercicio.id}` na mesma
   `<section>`; ao trocar de exercício o React duplicou o editor (e avisou "two children with the same key").
   Hoje há uma única `key` em `<ExerciseView>` dentro de `App`. Nunca repita `key` entre irmãos.
2. **Preview navegando para o app.** `<a href="">`, `<a href="/">` e `location.href` faziam o iframe carregar a
   própria aplicação (outro editor aparecia no preview). Corrigido com interceptação de links, detecção de
   segunda carga e `guardaDeIframe`. Não remova nenhuma das três camadas.
3. **Marcadores do harness.** `runner.js` usa `__RODADA__` e `__TESTES__`, trocados pela **primeira** ocorrência
   (`String.replace`). Não escreva esses tokens em comentários desse arquivo. A troca usa função de substituição
   para que `$&` no JSON dos testes não seja interpretado — mantenha.
4. **`?raw` e cache do harness.** O harness chega como texto no bundle; alterações em `checks.js`/`runner.js` só
   valem depois de recarregar a página.
5. **`script` aninhado.** Teste `script` dentro de `then` falha por falta de `unsafe-eval` (o CSP só o libera para
   `script` de primeiro nível).
6. **Hook de código com cache em `useRef`.** `useCodigoDosExercicios` guarda o cache em ref e força re-render com
   `useReducer` de propósito, para evitar *closures* velhas entre teclas. Não o converta para `useState` sem
   preservar debounce, flush em `pagehide` e cancelamento em `restaurar`.
7. **`StrictMode`.** Em desenvolvimento os efeitos rodam duas vezes; os `cleanup` (remover listeners, limpar timers,
   gravar pendentes) precisam continuar idempotentes.
8. **Testes que alteram a página.** `afterAction` clica/digita no iframe visível. Se um novo tipo de teste tiver
   efeito colateral, inclua-o em `COM_EFEITO` (`runner.js`).
9. **Cores em `styleEquals`.** O valor calculado é `rgb(...)`; escrever `red` no `expected` falha.
10. **Ordem do menu.** Vem do nome do arquivo, não do título. Prefixe os arquivos (`01-…`, `02-…`) se precisar
    controlar a ordem.

## Limitações conhecidas

- Testes visíveis e adulteráveis; não servem para avaliação com nota ([seguranca.md](seguranca.md)).
- O timeout não interrompe laço infinito sem isolamento de iframe pelo navegador.
- `explicarErro` reconhece o formato de mensagens do Chrome; em outros navegadores mostra só a mensagem original.
- Campos opcionais dos testes (`ignoreCase`, `waitMs`) não são validados pelo schema.
- Não há histórico de tentativas, progresso de turma, login nem outras linguagens.

## Roadmap e melhorias conhecidas

Itens candidatos, ainda **não** implementados (confirme prioridade antes de começar):

- Mover o tipo `CodigoAluno` para `core/schema` e eliminar a única dependência de `core` → `features`.
- Detectar `script` em qualquer nível de `then` ao decidir o `unsafe-eval` (ou proibir no schema).
- Validar também os campos opcionais dos testes no schema.
- Instrumentar laços do código do aluno com contador para garantir interrupção sem depender do isolamento do navegador.
- Rodar os testes em um iframe separado para não alterar o preview visível.
- Adicionar Vitest para os módulos puros de `core/` (schema, loader, `lerMensagem`, `explicarErro`, `codeStorage`) e
  ESLint/Prettier.
- Persistência remota, histórico de tentativas e acompanhamento de turma (trocando `core/storage` e usando os
  `resultados` já estruturados).
- Execução no servidor para outras linguagens (ver [seguranca.md](seguranca.md#4-evolução-para-execução-no-servidor)).

## Definição de pronto

- [ ] `npm run build` passa sem erros de tipo.
- [ ] O roteiro manual das áreas afetadas foi executado.
- [ ] Nenhuma regra de [segurança](seguranca.md) foi enfraquecida.
- [ ] `docs/` e `README.md` refletem a mudança (ver tabela em [README.md](README.md#como-manter)).
- [ ] Sem avisos novos no console do navegador.
