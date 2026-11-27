# Segurança

O código escrito pelo aluno é **não confiável**: pode ser malicioso, tentar acessar a página principal,
fazer requisições, travar o navegador ou fugir do preview. Este documento descreve o modelo de ameaças,
as mitigações implementadas e o que elas **não** cobrem.
Regras: [RN-SEG](regras-de-negocio.md#segurança-rn-seg). Implementação: `PreviewPanel.tsx`,
`buildSrcDoc.ts`, `mensagens.ts`, `useExecucao.ts`, `guardaDeIframe.ts`.

## 1. Modelo de ameaças

| Ameaça | Mitigação | Cobertura |
|---|---|---|
| Código do aluno lê/altera a página principal, `localStorage` ou cookies | Iframe com `sandbox="allow-scripts"` **sem** `allow-same-origin` (origem opaca) | Forte |
| Requisições de rede ou carregamento de recursos externos | CSP no iframe: `default-src 'none'`, só scripts/estilos inline, imagens/fontes/mídia `data:` | Forte (por convenção do navegador) |
| Iframe forja mensagens para o app | Validação de `ev.source`, formato, `rodada` e truncamento (`lerMensagem`) | Forte |
| Iframe navega para o endereço do app (segunda cópia da interface) | Interceptação de links, detecção de 2ª carga (`navegou`) e `guardaDeIframe` no app | Forte |
| Popups, envio de formulário, navegação do topo | Flags ausentes do `sandbox` (`allow-popups`, `allow-forms`, `allow-top-navigation`) | Forte |
| Fechar a tag do `srcdoc` para injetar HTML/script | Escape de `</script` e `</style` no código; `<` do JSON dos testes vira `\u003c` | Forte |
| Laço infinito trava a execução | Watchdog (`timeoutMs`) remove o iframe | **Parcial** (ver §3) |
| Consumo excessivo de memória/CPU | — | Não coberto |
| Aluno adultera os testes ou o harness | — | Não coberto |

## 2. Controles em detalhe

### Sandbox do iframe

`sandbox="allow-scripts"` e `referrerPolicy="no-referrer"`. O conteúdo vem por `srcdoc`.
**Nunca** adicionar `allow-same-origin` (anularia o isolamento: o código do aluno poderia remover o próprio
sandbox e acessar o app), `allow-forms`, `allow-popups` ou `allow-top-navigation`.

### CSP (meta no `srcdoc`)

```
default-src 'none'; script-src 'unsafe-inline' ['unsafe-eval']; style-src 'unsafe-inline';
img-src data:; font-src data:; media-src data:
```

- `'unsafe-eval'` só é incluído quando algum teste **de primeiro nível** é do tipo `script` (necessário para
  `AsyncFunction`). Sem esse tipo de teste, o iframe não permite `eval` nem `new Function`.
- Imagens, fontes e mídia externas ficam bloqueadas; só `data:` funciona.

### Mensagens do iframe

- Sentido único: iframe → app (`postMessage`, com `targetOrigin '*'`, pois a origem do iframe é opaca).
- O app só processa mensagens com `ev.source === iframeRef.current.contentWindow`, formato válido
  (`origem: 'exercicios-preview'`, `rodada` numérica, `tipo` conhecido) e `rodada === rodadaAtual`.
- Limites: texto ≤ 500 caracteres, ≤ 200 resultados, ≤ 20 erros e ≤ 200 linhas de console por execução.
- Resultados de teste são cruzados com os testes do exercício **pelo `id`**; o app nunca usa descrições
  enviadas pelo iframe.

### Navegação do iframe

Links são interceptados no bootstrap (`#secao` rola; o resto é ignorado). Navegações por código
(`location.href`, `location.reload()`) são detectadas porque o iframe dispara `load` uma segunda vez; o app
descarta o iframe. Como defesa final, `main.tsx` não renderiza o app se estiver dentro de um iframe.

## 3. Limitações conhecidas

1. **Laço infinito.** O timeout depende de o navegador isolar o iframe em outro processo. Em testes com
   Chromium, o watchdog funcionou com o isolamento de sites ligado (padrão do Chrome desktop) e **não**
   funcionou com ele desligado (a aba inteira travou). Mitigação futura: instrumentar os laços do código do
   aluno com um contador de iterações. Alternativa: executar em Web Worker (sem DOM) ou em outra origem.
2. **Recursos.** Uso excessivo de memória, CPU ou DOM não é contido.
3. **Testes visíveis e adulteráveis.** Os testes estão no JSON do bundle e rodam na mesma página do aluno,
   depois do código dele; o aluno pode sobrescrever funções nativas ou o próprio harness. Por isso a
   plataforma serve para **prática, não para avaliação com nota**.
4. **Navegadores sem suporte.** As garantias dependem de suporte a `sandbox` e CSP; navegadores sem esse
   suporte não são suportados.
5. **`script` aninhado.** Teste `script` dentro de `then` falha por falta de `unsafe-eval` (comportamento
   seguro, mas pouco intuitivo).

## 4. Evolução para execução no servidor

Se o projeto passar a executar código no servidor (outras linguagens, notas oficiais), execução 100% no
navegador deixa de ser suficiente. Medidas necessárias:

- Executar em contêineres ou microVMs descartáveis (gVisor, Firecracker), um por tentativa.
- Sem rede; limites de CPU, memória, processos e tempo; sistema de arquivos somente leitura; usuário sem privilégios.
- Fila de jobs com *rate limiting* e cotas por aluno.
- Testes privados no servidor (o aluno não os vê), com resultados assinados/registrados.
- Registrar tentativas e resultados por aluno; reaproveitar o formato de `resultados` já estruturado por teste.

## 5. Checklist para mudanças que tocam segurança

- [ ] O `sandbox` continua só com `allow-scripts`?
- [ ] O CSP continua sem origens externas? Algum `unsafe-eval` novo é realmente necessário?
- [ ] Toda mensagem nova passa por `lerMensagem` e tem limite de tamanho?
- [ ] Algo do iframe é exibido sem passar por React (que escapa texto)? Evitar `dangerouslySetInnerHTML`.
- [ ] Texto novo inserido no `srcdoc` é escapado?
- [ ] `docs/seguranca.md` e as RN-SEG foram atualizados?
