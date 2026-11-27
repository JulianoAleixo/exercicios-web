import { exerciseSchema, type Exercise } from '../schema/exercise.schema'

// O Vite lê todos os .json da pasta em tempo de build.
// Para adicionar um exercício, basta criar um arquivo novo nessa pasta.
const arquivos = import.meta.glob('/src/exercises/*.json', {
  eager: true,
  import: 'default',
})

export interface ErroDeExercicio {
  arquivo: string
  mensagens: string[]
}

export interface ResultadoCarga {
  exercicios: Exercise[]
  erros: ErroDeExercicio[]
}

export function loadExercises(): ResultadoCarga {
  const exercicios: Exercise[] = []
  const erros: ErroDeExercicio[] = []
  const idsUsados = new Map<string, string>()

  const caminhos = Object.keys(arquivos).sort()

  for (const caminho of caminhos) {
    const nome = caminho.split('/').pop() ?? caminho
    const resultado = exerciseSchema.safeParse(arquivos[caminho])

    if (!resultado.success) {
      erros.push({
        arquivo: nome,
        mensagens: resultado.error.issues.map(
          (i) => `${i.path.join('.') || '(raiz)'}: ${i.message}`,
        ),
      })
      continue
    }

    const ex = resultado.data
    const outro = idsUsados.get(ex.id)
    if (outro) {
      erros.push({
        arquivo: nome,
        mensagens: [`id "${ex.id}" já usado em ${outro}`],
      })
      continue
    }

    idsUsados.set(ex.id, nome)
    exercicios.push(ex)
  }

  return { exercicios, erros }
}
