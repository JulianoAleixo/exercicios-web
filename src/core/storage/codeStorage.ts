import type { Language } from '../schema/exercise.schema'

// Único ponto da aplicação que conhece o localStorage.
// Para guardar o código em outro lugar (API, banco), troque só este arquivo.

export type CodigoSalvo = Partial<Record<Language, string>>

const LINGUAGENS: Language[] = ['html', 'css', 'js']

// Prefixo próprio: outros projetos em localhost:5173 compartilham o mesmo localStorage.
const chave = (idExercicio: string) => `exercicios-web:codigo:${idExercicio}`

// Devolve o que foi salvo, ou null se não há nada (ou se o dado está corrompido).
export function carregarCodigo(idExercicio: string): CodigoSalvo | null {
  try {
    const bruto = localStorage.getItem(chave(idExercicio))
    if (bruto === null) return null
    const dados: unknown = JSON.parse(bruto)
    if (typeof dados !== 'object' || dados === null) return null

    const codigo: CodigoSalvo = {}
    for (const l of LINGUAGENS) {
      const valor = (dados as Record<string, unknown>)[l]
      if (typeof valor === 'string') codigo[l] = valor
    }
    return codigo
  } catch {
    return null // armazenamento bloqueado ou JSON inválido
  }
}

// Devolve false se não foi possível salvar (armazenamento cheio ou bloqueado).
export function salvarCodigo(idExercicio: string, codigo: CodigoSalvo): boolean {
  try {
    localStorage.setItem(chave(idExercicio), JSON.stringify(codigo))
    return true
  } catch {
    return false
  }
}

export function apagarCodigo(idExercicio: string): void {
  try {
    localStorage.removeItem(chave(idExercicio))
  } catch {
    // nada a fazer
  }
}
