// Verificações disponíveis para os testes dos exercícios.
//
// Cada verificação recebe o objeto do teste (como está no JSON) e devolve
// { ok: true } ou { ok: false, msg: '...' }. Pode ser async.
// Para criar um tipo novo de teste, basta adicionar uma função em CHECKS.
// Este arquivo é JS puro porque é injetado como texto dentro do iframe.

function ok() {
  return { ok: true }
}

function falha(msg) {
  return { ok: false, msg: msg }
}

function mostrar(valor) {
  return JSON.stringify(valor)
}

function achar(seletor) {
  return document.querySelector(seletor)
}

function naoAchou(seletor) {
  return falha('Elemento "' + seletor + '" não encontrado na página.')
}

// Confere se o teste tem os campos obrigatórios (evita erro silencioso de configuração).
function exigir(t, campos) {
  for (var i = 0; i < campos.length; i++) {
    if (t[campos[i]] === undefined) {
      return falha('Teste mal configurado: falta o campo "' + campos[i] + '".')
    }
  }
  return null
}

function esperar(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms)
  })
}

function assertar(condicao, msg) {
  if (!condicao) throw new Error(msg || 'Condição falhou.')
}

var CHECKS = {
  elementExists: function (t) {
    var erro = exigir(t, ['selector'])
    if (erro) return erro
    return achar(t.selector) ? ok() : naoAchou(t.selector)
  },

  textEquals: function (t) {
    var erro = exigir(t, ['selector', 'expected'])
    if (erro) return erro
    var el = achar(t.selector)
    if (!el) return naoAchou(t.selector)
    var atual = el.textContent.trim()
    if (atual === String(t.expected).trim()) return ok()
    return falha('Esperado ' + mostrar(t.expected) + ', mas o texto atual é ' + mostrar(atual) + '.')
  },

  textContains: function (t) {
    var erro = exigir(t, ['selector', 'expected'])
    if (erro) return erro
    var el = achar(t.selector)
    if (!el) return naoAchou(t.selector)
    var atual = el.textContent
    var procurado = String(t.expected)
    if (t.ignoreCase) {
      atual = atual.toLowerCase()
      procurado = procurado.toLowerCase()
    }
    if (atual.indexOf(procurado) !== -1) return ok()
    return falha('O texto de "' + t.selector + '" deveria conter ' + mostrar(t.expected) + '.')
  },

  elementCount: function (t) {
    var erro = exigir(t, ['selector', 'expected'])
    if (erro) return erro
    var total = document.querySelectorAll(t.selector).length
    if (total === t.expected) return ok()
    return falha('Esperado ' + t.expected + ' elemento(s) "' + t.selector + '", mas encontrei ' + total + '.')
  },

  styleEquals: function (t) {
    var erro = exigir(t, ['selector', 'property', 'expected'])
    if (erro) return erro
    var el = achar(t.selector)
    if (!el) return naoAchou(t.selector)
    // aceita "backgroundColor" ou "background-color"
    var propriedade = t.property.replace(/[A-Z]/g, function (m) {
      return '-' + m.toLowerCase()
    })
    var atual = getComputedStyle(el).getPropertyValue(propriedade).trim()
    if (atual === String(t.expected).trim()) return ok()
    return falha('Em "' + t.selector + '", ' + propriedade + ' deveria ser ' + mostrar(t.expected) + ', mas é ' + mostrar(atual) + '.')
  },

  attributeEquals: function (t) {
    var erro = exigir(t, ['selector', 'attribute', 'expected'])
    if (erro) return erro
    var el = achar(t.selector)
    if (!el) return naoAchou(t.selector)
    var atual = el.getAttribute(t.attribute)
    if (atual === String(t.expected)) return ok()
    return falha('O atributo "' + t.attribute + '" de "' + t.selector + '" deveria ser ' + mostrar(t.expected) + ', mas é ' + mostrar(atual) + '.')
  },

  // Executa ações do usuário (click, input) e depois aplica outra verificação ("then").
  afterAction: async function (t) {
    var erro = exigir(t, ['actions', 'then'])
    if (erro) return erro
    for (var i = 0; i < t.actions.length; i++) {
      var a = t.actions[i]
      var el = achar(a.selector)
      if (!el) return falha('Não foi possível executar a ação "' + a.type + '": elemento "' + a.selector + '" não encontrado.')
      if (a.type === 'click') {
        el.click()
      } else if (a.type === 'input') {
        el.value = a.value
        el.dispatchEvent(new Event('input', { bubbles: true }))
        el.dispatchEvent(new Event('change', { bubbles: true }))
      } else {
        return falha('Ação desconhecida: "' + a.type + '".')
      }
    }
    if (t.waitMs) await esperar(t.waitMs)
    return executarVerificacao(t.then)
  },

  // Escape para casos que os tipos acima não cobrem: roda um trecho de JS
  // dentro da página do aluno. Use assert(condicao, 'mensagem') para falhar.
  script: async function (t) {
    var erro = exigir(t, ['code'])
    if (erro) return erro
    var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
    try {
      await new AsyncFunction('assert', t.code)(assertar)
    } catch (e) {
      return falha(e && e.message ? e.message : String(e))
    }
    return ok()
  },
}
