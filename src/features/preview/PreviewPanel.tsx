import type { Exercise } from '../../core/schema/exercise.schema'
import type { CodigoAluno } from '../editor/useCodigoDosExercicios'
import TestResultsPanel from '../results/TestResultsPanel'
import { useExecucao } from './useExecucao'

interface Props {
  exercicio: Exercise
  codigo: CodigoAluno
}

export default function PreviewPanel({ exercicio, codigo }: Props) {
  const {
    estado,
    rodada,
    srcDoc,
    erros,
    linhas,
    comTestes,
    resultados,
    iframeRef,
    executar,
    aoCarregarIframe,
  } = useExecucao()
  const interrompido = estado === 'timeout' || estado === 'navegou'
  const timeoutMs = exercicio.execution.timeoutMs

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Resultado</h2>
        <div className="flex gap-2">
          <button className="btn btn-sm" onClick={() => executar(codigo, timeoutMs)}>
            ▶ Executar
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => executar(codigo, timeoutMs, exercicio.tests)}
          >
            ✔ Executar testes
          </button>
        </div>
      </div>

      <div className="h-72 overflow-hidden rounded border border-base-300 bg-white">
        {srcDoc && !interrompido ? (
          <iframe
            key={rodada}
            ref={iframeRef}
            title="Resultado do código"
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            onLoad={aoCarregarIframe}
            referrerPolicy="no-referrer"
            className="h-full w-full"
          />
        ) : (
          <p className="p-4 text-sm text-gray-500">
            {interrompido
              ? 'Execução interrompida.'
              : 'Clique em Executar para ver o resultado.'}
          </p>
        )}
      </div>

      {estado === 'timeout' && (
        <div role="alert" className="alert alert-warning alert-soft">
          <span>
            Seu código demorou mais de {timeoutMs / 1000} s para terminar e foi interrompido.
            Verifique se há um laço infinito (while ou for sem condição de parada).
          </span>
        </div>
      )}

      {comTestes && (
        <TestResultsPanel testes={exercicio.tests} resultados={resultados} estado={estado} />
      )}

      {estado === 'navegou' && (
        <div role="alert" className="alert alert-warning alert-soft">
          <span>
            Seu código tentou levar a página para outro endereço (por exemplo com location.href ou
            recarregando a página). Isso não é permitido no preview, então a execução foi
            interrompida.
          </span>
        </div>
      )}

      {erros.map((e, i) => (
        <div key={i} role="alert" className="alert alert-error alert-soft block">
          <p className="font-mono text-sm">{e.original}</p>
          {e.explicacao && <p className="mt-1 text-sm">{e.explicacao}</p>}
        </div>
      ))}

      {linhas.length > 0 && (
        <div>
          <h3 className="mb-1 text-sm font-semibold">Console</h3>
          <pre className="max-h-40 overflow-auto rounded bg-neutral p-2 text-xs text-neutral-content">
            {linhas.map((l, i) => (
              <div
                key={i}
                className={l.nivel === 'error' ? 'text-error' : l.nivel === 'warn' ? 'text-warning' : ''}
              >
                {l.texto}
              </div>
            ))}
          </pre>
        </div>
      )}
    </section>
  )
}
