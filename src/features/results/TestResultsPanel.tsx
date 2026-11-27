import type { Exercise } from '../../core/schema/exercise.schema'
import type { ResultadoTeste } from '../../core/runner/mensagens'
import type { EstadoExecucao } from '../preview/useExecucao'

interface Props {
  testes: Exercise['tests']
  resultados: ResultadoTeste[] | null
  estado: EstadoExecucao
}

export default function TestResultsPanel({ testes, resultados, estado }: Props) {
  if (!resultados) {
    if (estado === 'executando') {
      return <p className="text-sm">Executando testes…</p>
    }
    if (estado === 'timeout' || estado === 'navegou') {
      return (
        <div role="alert" className="alert alert-warning alert-soft">
          <span>Os testes não terminaram porque a execução foi interrompida.</span>
        </div>
      )
    }
    return null
  }

  const linhas = testes.map((t) => ({ teste: t, r: resultados.find((x) => x.id === t.id) }))
  const passaram = linhas.filter((l) => l.r?.passou).length
  const tudoCerto = passaram === testes.length

  return (
    <div className="space-y-2">
      <div
        role="alert"
        className={`alert alert-soft ${tudoCerto ? 'alert-success' : 'alert-warning'}`}
      >
        <span className="font-semibold">
          {tudoCerto
            ? `Parabéns! Todos os ${testes.length} testes passaram.`
            : `${passaram} de ${testes.length} testes passaram.`}
        </span>
      </div>

      <ul className="space-y-1">
        {linhas.map(({ teste, r }) => (
          <li key={teste.id} className="rounded border border-base-300 p-2 text-sm">
            <div className="flex items-start gap-2">
              <span className={r?.passou ? 'text-success' : r ? 'text-error' : 'opacity-60'}>
                {r?.passou ? '✔' : r ? '✖' : '–'}
              </span>
              <div>
                <p>{teste.description}</p>
                {r && !r.passou && r.mensagem && (
                  <p className="mt-1 text-error">{r.mensagem}</p>
                )}
                {!r && <p className="mt-1 opacity-60">Não executado.</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
