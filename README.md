# Exercícios de Programação

Plataforma web para praticar **HTML, CSS e JavaScript** direto no navegador: você lê o enunciado, escreve o código
em um editor, vê o resultado na hora e recebe **correção automática** com o motivo de cada erro.

Não precisa de conta, de banco de dados nem de servidor: tudo roda no seu navegador.

## O que você pode fazer

- **Resolver exercícios** com editor de código (realce de sintaxe, indentação e abas de HTML, CSS e JS).
- **Ver o resultado** da sua página em tempo real, com o `console.log` e os erros do seu código.
- **Testar a solução** com um clique e ver quais testes passaram ou falharam, com mensagens que explicam o porquê.
- **Continuar de onde parou:** seu código é salvo automaticamente no navegador.
- **Criar novos exercícios** apenas adicionando um arquivo JSON, sem programar a plataforma.

## Começando

**Requisitos:** [Node.js](https://nodejs.org) 18 ou superior e npm, e um navegador atual (Chrome recomendado).

```bash
npm install     # instala as dependências (só na primeira vez)
npm run dev     # abre a plataforma em http://localhost:5173
```

Para publicar:

```bash
npm run build     # gera a pasta dist/
npm run preview   # opcional: testa o build localmente
```

A pasta `dist/` é um site estático: hospede em qualquer serviço de arquivos estáticos. Se for publicar em um
subcaminho (por exemplo `meusite.com/exercicios/`), configure `base` no `vite.config.ts`.

## Como resolver um exercício

1. **Escolha o exercício** no menu da esquerda e leia o enunciado. Ele diz quais `id`s e comportamentos o seu código deve ter.
2. **Escreva o código** nas abas do editor. Cada exercício mostra só as linguagens que usa (por exemplo, HTML e JS).
3. Clique em **▶ Executar** para ver o resultado da sua página, o `console.log` e eventuais erros.
4. Clique em **✔ Executar testes** para a correção automática. Você verá:
   - o resumo (`3 de 4 testes passaram` ou `Parabéns! Todos os 4 testes passaram.`);
   - cada teste com ✔ ou ✖ e, quando falha, o que era esperado e o que foi encontrado.
5. Ajuste o código e repita até todos os testes passarem.

**Dicas**

- Use exatamente os `id`s citados no enunciado: os testes procuram os elementos por eles.
- Os testes verificam o **comportamento** (o que aparece na página e o que acontece ao clicar), não como você escreveu.
- Quando o código dá erro, a mensagem vem com uma explicação em português para os casos mais comuns.
- Depois de **Executar testes**, o resultado mostrado pode estar alterado: os testes clicam e digitam na sua página.
  Clique em **▶ Executar** para ver a página limpa de novo.

### Seu código fica salvo

O código é salvo automaticamente **neste navegador** (poucos instantes depois de você parar de digitar) e volta
quando você reabre a página. Cada exercício tem seu próprio código.

- **Restaurar código inicial** apaga o seu código daquele exercício e volta ao ponto de partida (pede confirmação).
- O código não é enviado a lugar nenhum e **não acompanha você** para outro navegador, outro computador ou outro
  endereço (por exemplo, outra porta). Limpar os dados do navegador também apaga o código salvo.

## Perguntas frequentes

**"Seu código demorou mais de 3 s para terminar e foi interrompido."**
Provavelmente há um laço infinito (um `while` ou `for` sem condição de parada). Corrija e execute de novo.

**"Seu código tentou levar a página para outro endereço…"**
O preview não permite navegar para outras páginas (`location.href`, recarregar a página, links externos). Links
internos como `<a href="#secao">` funcionam; os demais são ignorados.

**"Não foi possível salvar seu código neste navegador."**
O armazenamento do navegador está cheio ou bloqueado (modo privado, por exemplo). Você pode continuar, mas o código só
dura enquanto a página estiver aberta. Copie o que for importante.

**Meu código sumiu.**
Verifique se está no mesmo navegador e no mesmo endereço de antes e se os dados do site não foram apagados.

**Apareceu "Exercício inválido: …" na tela.**
Há um erro no arquivo JSON daquele exercício (veja a seção abaixo). Os demais exercícios continuam funcionando.

**Um teste diz "Não executado".**
A execução foi interrompida (tempo limite ou navegação) antes de ele rodar. Corrija o problema indicado e execute de novo.

## Para quem cria exercícios

Cada exercício é um arquivo `.json` na pasta `src/exercises/`. Basta criar o arquivo: **não é preciso alterar o
código da plataforma**.

```json
{
  "schemaVersion": 1,
  "id": "ola-mundo",
  "title": "Olá, mundo",
  "difficulty": "iniciante",
  "languages": ["html"],
  "description": "Crie um título `<h1>` com id `titulo` e o texto **Olá, mundo!**.",
  "starterCode": { "html": "<!-- seu HTML aqui -->\n" },
  "tests": [
    {
      "id": "titulo-existe",
      "description": "Existe um h1 com id 'titulo'",
      "type": "elementExists",
      "selector": "h1#titulo"
    },
    {
      "id": "titulo-texto",
      "description": "O título diz 'Olá, mundo!'",
      "type": "textEquals",
      "selector": "#titulo",
      "expected": "Olá, mundo!"
    }
  ]
}
```

- **`languages`** define as abas do editor (`html`, `css`, `js`).
- **`description`** aceita markdown (negrito, `código`, listas).
- **`starterCode`** é opcional e dá ao aluno um ponto de partida.
- O **nome do arquivo** define a ordem no menu (use `01-…`, `02-…` se precisar controlar).
- Se o JSON tiver um erro (campo faltando, tipo de teste digitado errado), a plataforma mostra na tela o arquivo e o
  campo com problema.

### Tipos de teste disponíveis

| Tipo | O que verifica |
|---|---|
| `elementExists` | Existe um elemento com o seletor CSS informado |
| `textEquals` / `textContains` | O texto do elemento é igual a / contém o valor esperado |
| `elementCount` | Quantidade exata de elementos com o seletor |
| `styleEquals` | Um estilo aplicado (por exemplo `color` → `rgb(255, 0, 0)`) |
| `attributeEquals` | O valor de um atributo (por exemplo `type` = `number`) |
| `afterAction` | Clica ou digita em elementos e então aplica outro teste (para checar eventos e interações) |
| `script` | Verificação livre em JavaScript, para casos que os tipos acima não cobrem |

A referência completa, com todos os campos e exemplos, está em [`docs/formato-exercicio.md`](docs/formato-exercicio.md).

## Limitações

- **Prática, não prova:** os testes ficam no código do site e rodam na própria página do aluno, então não servem
  para avaliação com nota.
- **Só HTML, CSS e JavaScript**, sem login, sem histórico de tentativas e sem acompanhamento de turma.
- O código fica só no navegador de quem escreveu.
- As explicações de erro em português foram feitas para as mensagens do Chrome; em outros navegadores você vê a
  mensagem original.

## Documentação técnica

Para quem vai evoluir o projeto:

| Documento | Conteúdo |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Resumo para agentes de IA e novos contribuidores: comandos, convenções e limites |
| [`docs/arquitetura.md`](docs/arquitetura.md) | Como o sistema está organizado |
| [`docs/fluxos.md`](docs/fluxos.md) | O que acontece em cada ação, passo a passo |
| [`docs/regras-de-negocio.md`](docs/regras-de-negocio.md) | Regras numeradas do comportamento esperado |
| [`docs/formato-exercicio.md`](docs/formato-exercicio.md) | Referência do JSON dos exercícios e dos testes |
| [`docs/seguranca.md`](docs/seguranca.md) | Como o código do aluno é isolado e quais são os limites |
| [`docs/guia-de-desenvolvimento.md`](docs/guia-de-desenvolvimento.md) | Convenções, verificação e roadmap |

## Tecnologias

React, TypeScript, Vite, Tailwind CSS, daisyUI, CodeMirror e Zod.
