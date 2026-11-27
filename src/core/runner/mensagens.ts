export type NivelConsole = 'log' | 'info' | 'warn' | 'error'

export interface ResultadoTeste {
  id: string
  passou: boolean
  mensagem: string
}

export type MensagemPreview =
  | { tipo: 'carregado'; rodada: number }
  | { tipo: 'erro'; rodada: number; texto: string }
  | { tipo: 'console'; rodada: number; nivel: NivelConsole; texto: string }
  | { tipo: 'testes'; rodada: number; resultados: ResultadoTeste[] }

const NIVEIS: NivelConsole[] = ['log', 'info', 'warn', 'error']
const LIMITE_TEXTO = 500
const LIMITE_RESULTADOS = 200

function cortar(valor: unknown): string {
  return typeof valor === 'string' ? valor.slice(0, LIMITE_TEXTO) : ''
}

// O iframe não é confiável: tudo que chega dele é validado antes de ser usado.
export function lerMensagem(dados: unknown): MensagemPreview | null {
  if (typeof dados !== 'object' || dados === null) return null
  const d = dados as Record<string, unknown>
  if (d.origem !== 'exercicios-preview' || typeof d.rodada !== 'number') return null

  const rodada = d.rodada
  const texto = cortar(d.texto)

  if (d.tipo === 'carregado') return { tipo: 'carregado', rodada }
  if (d.tipo === 'erro') return { tipo: 'erro', rodada, texto }

  if (d.tipo === 'console') {
    const nivel = NIVEIS.find((n) => n === d.nivel)
    if (!nivel) return null
    return { tipo: 'console', rodada, nivel, texto }
  }

  if (d.tipo === 'testes') {
    if (!Array.isArray(d.resultados)) return null
    const resultados: ResultadoTeste[] = []
    for (const item of d.resultados.slice(0, LIMITE_RESULTADOS)) {
      if (typeof item !== 'object' || item === null) continue
      const r = item as Record<string, unknown>
      if (typeof r.id !== 'string' || typeof r.passou !== 'boolean') continue
      resultados.push({ id: r.id, passou: r.passou, mensagem: cortar(r.mensagem) })
    }
    return { tipo: 'testes', rodada, resultados }
  }

  return null
}
