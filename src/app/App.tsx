import { useState } from 'react'
import { loadExercises } from '../core/loader/loadExercises'
import ExerciseList from '../features/exercise-list/ExerciseList'
import ExerciseView from '../features/exercise-view/ExerciseView'
import { useCodigoDosExercicios } from '../features/editor/useCodigoDosExercicios'

const { exercicios, erros } = loadExercises()

export default function App() {
  const [selecionadoId, setSelecionadoId] = useState<string | null>(exercicios[0]?.id ?? null)
  const selecionado = exercicios.find((e) => e.id === selecionadoId) ?? null
  const { codigoDe, alterar, restaurar, erroAoSalvar } = useCodigoDosExercicios()

  return (
    <div className="flex min-h-screen">
      <aside className="w-72 shrink-0 border-r border-base-300 bg-base-200 p-2">
        <ExerciseList
          exercicios={exercicios}
          selecionadoId={selecionadoId}
          onSelecionar={setSelecionadoId}
        />
      </aside>

      <main className="flex-1 space-y-4 p-6">
        {erroAoSalvar && (
          <div role="alert" className="alert alert-warning alert-soft">
            <span>
              Não foi possível salvar seu código neste navegador (armazenamento cheio ou bloqueado).
              Ele só será mantido enquanto esta página estiver aberta.
            </span>
          </div>
        )}

        {erros.map((e) => (
          <div key={e.arquivo} role="alert" className="alert alert-error alert-soft">
            <div>
              <strong>Exercício inválido: {e.arquivo}</strong>
              <ul className="list-disc pl-5">
                {e.mensagens.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}

        {selecionado ? (
          // key: ao trocar de exercício, o editor, a aba ativa e o preview recomeçam do zero
          <ExerciseView
            key={selecionado.id}
            exercicio={selecionado}
            codigo={codigoDe(selecionado)}
            onAlterar={(linguagem, valor) => alterar(selecionado, linguagem, valor)}
            onRestaurar={() => restaurar(selecionado)}
          />
        ) : (
          <p>Nenhum exercício disponível.</p>
        )}
      </main>
    </div>
  )
}
