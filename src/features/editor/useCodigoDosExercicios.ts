import { useEffect, useReducer, useRef, useState } from 'react'
import type { Exercise, Language } from '../../core/schema/exercise.schema'
import { apagarCodigo, carregarCodigo, salvarCodigo } from '../../core/storage/codeStorage'

export type CodigoAluno = Record<Language, string>

const ATRASO_SALVAR_MS = 400

function codigoInicial(ex: Exercise): CodigoAluno {
  return {
    html: ex.starterCode.html ?? '',
    css: ex.starterCode.css ?? '',
    js: ex.starterCode.js ?? '',
  }
}

// Código do aluno para cada exercício: o que ele salvou no navegador
// ou, se nunca editou, o código inicial do JSON.
// (Exercícios que o aluno nunca editou não são gravados, então continuam
// refletindo o código inicial mais recente do JSON.)
export function useCodigoDosExercicios() {
  const cache = useRef<Record<string, CodigoAluno>>({})
  const pendentes = useRef(new Map<string, CodigoAluno>())
  const timers = useRef(new Map<string, number>())
  const [, redesenhar] = useReducer((n: number) => n + 1, 0)
  const [erroAoSalvar, setErroAoSalvar] = useState(false)

  function codigoDe(ex: Exercise): CodigoAluno {
    if (!cache.current[ex.id]) {
      cache.current[ex.id] = { ...codigoInicial(ex), ...carregarCodigo(ex.id) }
    }
    return cache.current[ex.id]
  }

  // Grava de verdade no navegador o que está pendente para um exercício.
  function gravar(id: string) {
    window.clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    const codigo = pendentes.current.get(id)
    if (!codigo) return
    pendentes.current.delete(id)
    setErroAoSalvar(!salvarCodigo(id, codigo))
  }

  function gravarTudo() {
    for (const id of [...pendentes.current.keys()]) gravar(id)
  }

  // Grava ao fechar a aba ou sair da página, para não perder as últimas teclas.
  useEffect(() => {
    window.addEventListener('pagehide', gravarTudo)
    return () => {
      window.removeEventListener('pagehide', gravarTudo)
      gravarTudo()
    }
  }, [])

  function alterar(ex: Exercise, linguagem: Language, valor: string) {
    const novo = { ...codigoDe(ex), [linguagem]: valor }
    cache.current[ex.id] = novo
    pendentes.current.set(ex.id, novo)
    window.clearTimeout(timers.current.get(ex.id))
    // espera o aluno parar de digitar um instante, em vez de gravar a cada tecla
    timers.current.set(ex.id, window.setTimeout(() => gravar(ex.id), ATRASO_SALVAR_MS))
    redesenhar()
  }

  function restaurar(ex: Exercise) {
    window.clearTimeout(timers.current.get(ex.id))
    timers.current.delete(ex.id)
    pendentes.current.delete(ex.id)
    apagarCodigo(ex.id)
    cache.current[ex.id] = codigoInicial(ex)
    redesenhar()
  }

  return { codigoDe, alterar, restaurar, erroAoSalvar }
}
