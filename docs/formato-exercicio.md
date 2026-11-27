# Formato do exercício e tipos de teste

Referência para quem escreve exercícios (`src/exercises/*.json`) ou novos tipos de teste.
A validação é feita por `core/schema/exercise.schema.ts` ao carregar a página; erros aparecem na tela.
Regras relacionadas: [RN-EX](regras-de-negocio.md#exercícios-rn-ex) e [RN-TS](regras-de-negocio.md#testes-rn-ts).

## 1. Estrutura do exercício

```json
{
  "schemaVersion": 1,
  "id": "meu-exercicio",
  "title": "Título exibido no menu",
  "difficulty": "iniciante",
  "tags": ["dom", "eventos"],
  "languages": ["html", "css", "js"],
  "description": "Enunciado em **markdown**.",
  "starterCode": { "html": "", "css": "", "js": "// comece aqui\n" },
  "execution": { "timeoutMs": 3000 },
  "tests": []
}
```

| Campo | Tipo | Obrigatório | Padrão | Regra |
|---|---|---|---|---|
| `schemaVersion` | `1` | sim | — | Literal `1` |
| `id` | string | sim | — | `^[a-z0-9-]+$`, único entre arquivos |
| `title` | string | sim | — | Não vazio |
| `difficulty` | `iniciante` \| `intermediario` \| `avancado` | não | — | |
| `tags` | string[] | não | `[]` | |
| `languages` | (`html` \| `css` \| `js`)[] | sim | — | ≥ 1; define as abas |
| `description` | string (markdown) | sim | — | Use `\n` para quebrar linha no JSON |
| `starterCode` | `{ html?, css?, js? }` | não | `{}` | Ausente = vazio |
| `execution.timeoutMs` | inteiro > 0 | não | `3000` | Cobre carregamento + testes |
| `tests` | teste[] | sim | — | ≥ 1 |

Linguagens fora de `languages` não ganham aba (o aluno não edita), mas o `starterCode` delas ainda entra no preview.

## 2. Estrutura comum de um teste

| Campo | Obrigatório | Descrição |
|---|---|---|
| `id` | sim | Único no exercício |
| `description` | sim | Texto exibido ao aluno na lista de resultados |
| `type` | sim | Um dos tipos da seção 3 |
| `failMessage` | não | Substitui a mensagem de falha padrão |
| *(campos do tipo)* | conforme o tipo | Ver tabela |

Campos opcionais específicos (`ignoreCase`, `waitMs`) **não** são validados pelo schema; erros neles só
aparecem na execução.

## 3. Tipos de teste

| `type` | Obrigatórios | Opcionais | Passa quando |
|---|---|---|---|
| `elementExists` | `selector` | — | `document.querySelector(selector)` existe |
| `textEquals` | `selector`, `expected` | — | `textContent` (sem espaços nas pontas) é igual a `expected` |
| `textContains` | `selector`, `expected` | `ignoreCase` | `textContent` contém `expected` |
| `elementCount` | `selector`, `expected` (número) | — | Quantidade de elementos é exatamente `expected` |
| `styleEquals` | `selector`, `property`, `expected` | — | Estilo **calculado** é igual a `expected` |
| `attributeEquals` | `selector`, `attribute`, `expected` | — | `getAttribute(attribute)` é igual a `expected` (como texto) |
| `afterAction` | `actions`, `then` | `waitMs` | Executa as ações e então o teste `then` passa |
| `script` | `code` | — | `code` termina sem lançar exceção |

Detalhes que costumam causar erro:

- **Cores:** estilo calculado vem em `rgb(...)`. Para `red`, use `"expected": "rgb(255, 0, 0)"`.
- **`property`:** aceita `color`, `backgroundColor` ou `background-color`.
- **`elementCount`:** `expected` deve ser **número** (`3`), não texto (`"3"`).
- **`textEquals`:** compara o texto exato (após remover espaços das pontas); `""` é válido.
- **Elemento não encontrado:** nos tipos com `selector` (exceto `elementCount`, que só compara a quantidade), o teste falha com "Elemento "x" não encontrado na página.".

### `afterAction`

```json
{
  "id": "clique-troca-texto",
  "description": "Após o clique, #mensagem exibe 'Olá, mundo!'",
  "type": "afterAction",
  "actions": [
    { "type": "input", "selector": "#numero", "value": "4" },
    { "type": "click", "selector": "#meu-botao" }
  ],
  "then": { "type": "textEquals", "selector": "#mensagem", "expected": "Olá, mundo!" },
  "waitMs": 0
}
```

- Ações em ordem. `click` → `el.click()`. `input` → define `value` e dispara `input` e `change`.
- `then` é qualquer tipo de teste (inclusive outro `afterAction`) e é validado recursivamente.
- Use `waitMs` (ms) quando o código do aluno atualiza a página de forma assíncrona (`setTimeout`, `fetch`).
- Roda por último entre os testes e altera o preview.

### `script`

```json
{
  "id": "resultado-unico",
  "description": "Existe um único elemento com id 'resultado'",
  "type": "script",
  "code": "assert(document.querySelectorAll('#resultado').length === 1, 'Deve existir exatamente um #resultado.')"
}
```

- O código roda dentro da página do aluno, como função assíncrona (`await` permitido).
- `assert(condicao, 'mensagem')` falha o teste com a mensagem; qualquer exceção também falha.
- **Só funciona em primeiro nível** da lista `tests`. Um `script` dentro de `then` falha porque o CSP não
  libera `unsafe-eval` nesse caso.
- Prefira os tipos declarativos; use `script` só quando eles não bastarem.

## 4. Exemplo completo (exercício real do repositório)

`src/exercises/botao-troca-texto.json`:

```json
{
  "schemaVersion": 1,
  "id": "botao-troca-texto",
  "title": "Botão que troca o texto",
  "difficulty": "iniciante",
  "tags": ["dom", "eventos"],
  "languages": ["html", "css", "js"],
  "description": "Crie um botão com o id `meu-botao` e o texto **Clique aqui**.\n\nAo clicar nele, o parágrafo `#mensagem` deve exibir **Olá, mundo!**.",
  "starterCode": {
    "html": "<p id=\"mensagem\"></p>\n",
    "css": "",
    "js": "// seu código aqui\n"
  },
  "execution": { "timeoutMs": 3000 },
  "tests": [
    { "id": "botao-existe", "description": "Existe um botão com id 'meu-botao'", "type": "elementExists", "selector": "button#meu-botao" },
    { "id": "botao-texto", "description": "O botão tem o texto 'Clique aqui'", "type": "textEquals", "selector": "#meu-botao", "expected": "Clique aqui" },
    { "id": "mensagem-vazia-inicio", "description": "A mensagem começa vazia", "type": "textEquals", "selector": "#mensagem", "expected": "" },
    {
      "id": "clique-troca-texto",
      "description": "Após o clique, #mensagem exibe 'Olá, mundo!'",
      "type": "afterAction",
      "actions": [{ "type": "click", "selector": "#meu-botao" }],
      "then": { "type": "textEquals", "selector": "#mensagem", "expected": "Olá, mundo!" }
    }
  ]
}
```

Outros exemplos: `lista-vermelha.json` (`elementCount`, `styleEquals`, só HTML/CSS) e `dobro-do-numero.json`
(`attributeEquals`, `script`, dois `afterAction` com `input` + `click`).

## 5. Criar um exercício

1. Crie `src/exercises/<id>.json` (o nome do arquivo define a **ordem** no menu; o `id` é independente).
2. Preencha os campos da seção 1 e escreva os testes (seção 3).
3. Rode `npm run dev`. Se houver erro de formato, ele aparece na tela com o arquivo e o caminho do campo
   (ex.: `tests.2.expected: falta o campo "expected" (teste textEquals)`).
4. Valide manualmente: uma solução correta deve passar em todos os testes; uma solução vazia deve falhar
   com mensagens compreensíveis.

Boas práticas para testes: testar comportamento, não implementação; manter `description` clara para o
aluno; usar seletores por `id` mencionados no enunciado; colocar a verificação inicial (`elementExists`)
antes das interações; definir `failMessage` quando a mensagem padrão não orientar o aluno.

## 6. Criar um novo tipo de teste

1. **Harness** — adicione uma função em `CHECKS` em `src/harness/checks.js`. Recebe o objeto do teste e devolve
   `ok()` ou `falha('mensagem')` (pode ser `async`). Use `exigir(t, [...])` para checar campos obrigatórios:

   ```js
   // dentro de var CHECKS = { ... }
   elementHidden: function (t) {
     var erro = exigir(t, ['selector'])
     if (erro) return erro
     var el = achar(t.selector)
     if (!el) return naoAchou(t.selector)
     return getComputedStyle(el).display === 'none'
       ? ok()
       : falha('O elemento "' + t.selector + '" deveria estar oculto.')
   },
   ```

2. **Schema** — registre o nome e os campos obrigatórios em `src/core/schema/tiposDeTeste.ts`:

   ```ts
   elementHidden: ['selector'],
   ```

3. **Efeitos colaterais** — se o teste altera a página (clica, digita), inclua o tipo em `COM_EFEITO` em
   `src/harness/runner.js` para executar por último.
4. **Documentação** — acrescente o tipo na tabela da seção 3 e em [regras-de-negocio.md](regras-de-negocio.md).
5. Lembre que `checks.js` é JS puro, fora do `tsc`: use `var`/`function`, sem `import`, e teste no navegador.

Sem o passo 2, o tipo falha na carga com "tipo de teste desconhecido". Sem o passo 1, passa na carga mas
falha na execução com "Tipo de teste desconhecido".
