import { z } from 'zod'
import { CAMPOS_OBRIGATORIOS, TIPOS_DE_ACAO } from './tiposDeTeste'

export const languageSchema = z.enum(['html', 'css', 'js'])
export type Language = z.infer<typeof languageSchema>

// Cada teste tem campos comuns; os campos específicos de cada "type"
// (selector, expected, ...) passam adiante e serão validados pelo motor de testes.
const testSchema = z
  .object({
    id: z.string().min(1),
    description: z.string().min(1),
    type: z.string().min(1),
    failMessage: z.string().optional(),
  })
  .passthrough()


type Caminho = (string | number)[]

// Confere o tipo do teste e os campos obrigatórios (inclusive do "then" de um afterAction).
function validarTeste(t: Record<string, unknown>, caminho: Caminho, ctx: z.RefinementCtx) {
  const erro = (path: Caminho, message: string) => ctx.addIssue({ code: 'custom', path, message })

  const tipo = t.type
  if (typeof tipo !== 'string' || !Object.hasOwn(CAMPOS_OBRIGATORIOS, tipo)) {
    erro(
      [...caminho, 'type'],
      `tipo de teste desconhecido: "${String(tipo)}". Tipos válidos: ${Object.keys(CAMPOS_OBRIGATORIOS).join(', ')}`,
    )
    return
  }

  for (const campo of CAMPOS_OBRIGATORIOS[tipo]) {
    if (t[campo] === undefined) erro([...caminho, campo], `falta o campo "${campo}" (teste ${tipo})`)
  }

  if (tipo === 'afterAction') {
    if (Array.isArray(t.actions)) {
      t.actions.forEach((a: unknown, i: number) => {
        const acao = (a ?? {}) as Record<string, unknown>
        const valida =
          typeof acao.type === 'string' &&
          TIPOS_DE_ACAO.includes(acao.type) &&
          typeof acao.selector === 'string' &&
          (acao.type !== 'input' || acao.value !== undefined)
        if (!valida) {
          erro(
            [...caminho, 'actions', i],
            `ação inválida: use { "type": "click" | "input", "selector": "...", "value": "..." (só no input) }`,
          )
        }
      })
    } else if (t.actions !== undefined) {
      erro([...caminho, 'actions'], '"actions" deve ser uma lista')
    }

    if (typeof t.then === 'object' && t.then !== null) {
      validarTeste(t.then as Record<string, unknown>, [...caminho, 'then'], ctx)
    } else if (t.then !== undefined) {
      erro([...caminho, 'then'], '"then" deve ser um teste')
    }
  }
}

export const exerciseSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: z.string().regex(/^[a-z0-9-]+$/, 'use só letras minúsculas, números e hífen'),
    title: z.string().min(1),
    difficulty: z.enum(['iniciante', 'intermediario', 'avancado']).optional(),
    tags: z.array(z.string()).default([]),
    languages: z.array(languageSchema).min(1),
    description: z.string().min(1),
    starterCode: z
      .object({
        html: z.string().optional(),
        css: z.string().optional(),
        js: z.string().optional(),
      })
      .default({}),
    execution: z
      .object({
        timeoutMs: z.number().int().positive().default(3000),
      })
      .default({}),
    tests: z.array(testSchema).min(1),
  })
  .superRefine((ex, ctx) => {
    const vistos = new Set<string>()
    ex.tests.forEach((t, i) => {
      if (vistos.has(t.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['tests', i, 'id'],
          message: `id de teste repetido: "${t.id}"`,
        })
      }
      vistos.add(t.id)
      validarTeste(t, ['tests', i], ctx)
    })
  })

export type Exercise = z.infer<typeof exerciseSchema>
