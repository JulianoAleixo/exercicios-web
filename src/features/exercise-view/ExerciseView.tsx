import ReactMarkdown from 'react-markdown'
import type { Exercise, Language } from '../../core/schema/exercise.schema'
import EditorTabs from '../editor/EditorTabs'
import type { CodigoAluno } from '../editor/useCodigoDosExercicios'
import PreviewPanel from '../preview/PreviewPanel'

interface Props {
  exercicio: Exercise
  codigo: CodigoAluno
  onAlterar: (linguagem: Language, valor: string) => void
  onRestaurar: () => void
}

export default function ExerciseView({ exercicio, codigo, onAlterar, onRestaurar }: Props) {
  return (
    <article className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-4">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">{exercicio.title}</h1>
          <div className="flex flex-wrap gap-2">
            {exercicio.difficulty && (
              <span className="badge badge-primary">{exercicio.difficulty}</span>
            )}
            {exercicio.languages.map((l) => (
              <span key={l} className="badge badge-outline">
                {l.toUpperCase()}
              </span>
            ))}
            {exercicio.tags.map((t) => (
              <span key={t} className="badge badge-ghost">
                {t}
              </span>
            ))}
          </div>
        </header>

        <div className="prose max-w-none">
          <ReactMarkdown>{exercicio.description}</ReactMarkdown>
        </div>
      </section>

      <section className="space-y-3">
        <EditorTabs
          linguagens={exercicio.languages}
          codigo={codigo}
          onAlterar={onAlterar}
        />
        <div className="flex items-center gap-3">
          <button
            className="btn btn-sm btn-ghost"
            onClick={() => {
              if (
                window.confirm(
                  'Restaurar o código inicial? Suas alterações neste exercício serão perdidas.',
                )
              ) {
                onRestaurar()
              }
            }}
          >
            Restaurar código inicial
          </button>
          <span className="text-xs opacity-60">Seu código é salvo automaticamente neste navegador.</span>
        </div>
        <PreviewPanel exercicio={exercicio} codigo={codigo} />
      </section>
    </article>
  )
}
