// Executa os testes dentro do iframe, depois que a página do aluno carregou,
// e envia os resultados para o app via postMessage.
// As funções de checks.js ficam no mesmo escopo (os dois arquivos são unidos).

var RODADA = __RODADA__
var TESTES = __TESTES__

// Testes que mexem na página (clicar, digitar) ou rodam código livre.
// Rodam por último, para não alterar o que os testes simples vão ler.
var COM_EFEITO = { afterAction: true, script: true }

function enviar(msg) {
  msg.origem = 'exercicios-preview'
  msg.rodada = RODADA
  try {
    parent.postMessage(msg, '*')
  } catch (e) {}
}

async function executarVerificacao(t) {
  if (!t || !Object.prototype.hasOwnProperty.call(CHECKS, t.type)) {
    return falha('Tipo de teste desconhecido: "' + (t && t.type) + '".')
  }
  try {
    return await CHECKS[t.type](t)
  } catch (e) {
    return falha('Erro ao executar o teste: ' + (e && e.message ? e.message : String(e)))
  }
}

async function rodarTodos() {
  var ordem = TESTES.map(function (_, i) {
    return i
  })
  ordem.sort(function (a, b) {
    var pa = COM_EFEITO[TESTES[a].type] ? 1 : 0
    var pb = COM_EFEITO[TESTES[b].type] ? 1 : 0
    return pa - pb || a - b
  })

  // O resultado é guardado na posição original, então a ordem exibida é a do JSON.
  var resultados = new Array(TESTES.length)
  for (var k = 0; k < ordem.length; k++) {
    var i = ordem[k]
    var t = TESTES[i]
    var r = await executarVerificacao(t)
    resultados[i] = { id: t.id, passou: r.ok, mensagem: r.ok ? '' : t.failMessage || r.msg }
  }
  enviar({ tipo: 'testes', resultados: resultados })
}

window.addEventListener('load', rodarTodos)
