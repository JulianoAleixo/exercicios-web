import type { Exercise } from '../../core/schema/exercise.schema'

interface Props {
  exercicios: Exercise[]
  selecionadoId: string | null
  onSelecionar: (id: string) => void
}

export default function ExerciseList({ exercicios, selecionadoId, onSelecionar }: Props) {
  return (
    <ul className="menu w-full gap-1">
      <li className="menu-title">Exercícios</li>
      {exercicios.map((ex) => (
        <li key={ex.id}>
          <button
            className={ex.id === selecionadoId ? 'menu-active' : ''}
            onClick={() => onSelecionar(ex.id)}
          >
            {ex.title}
          </button>
        </li>
      ))}
    </ul>
  )
}
