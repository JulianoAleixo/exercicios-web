import { useCallback, useEffect, useRef, useState } from 'react'
import { montarSrcDoc } from '../../core/runner/buildSrcDoc'
import { explicarErro } from '../../core/runner/explicarErro'
import {
  lerMensagem,
  type NivelConsole,
  type ResultadoTeste,
} from '../../core/runner/mensagens'
import type { CodigoAluno } from '../editor/useCodigoDosExercicios'

export type EstadoExecucao = 'parado' | 'executando' | 'concluido' | 'timeout' | 'navegou'
export interface ErroExecucao {
  original: string
  explicacao: string | null
}
export interface LinhaConsole {
  nivel: NivelConsole
  texto: string
}

const MAX_ERROS = 20
const MAX_LINHAS = 200

export function useExecucao() {
  const [estado, setEstado] = useState<EstadoExecucao>('parado')
  const [rodada, setRodada] = useState(0)
  const [srcDoc, setSrcDoc] = useState('')
  const [erros, setErros] = useState<ErroExecucao[]>([])
  const [linhas, setLinhas] = useState<LinhaConsole[]>([])
  const [comTestes, setComTestes] = useState(false)
  const [resultados, setResultados] = useState<ResultadoTeste[] | null>(null)

  const iframeRef = useRef<HTMLIFrameElement>(null)
  const rodadaAtual = useRef(0)
  const esperaTestes = useRef(false)
  const cargasDoIframe = useRef(0)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    function aoReceber(ev: MessageEvent) {
      // 1) só aceita mensagens do iframe atual; 2) valida o formato; 3) ignora rodadas antigas
      if (ev.source !== iframeRef.current?.contentWindow) return
      const msg = lerMensagem(ev.data)
      if (!msg || msg.rodada !== rodadaAtual.current) return

      if (msg.tipo === 'carregado') {
        // Com testes, o watchdog só termina quando os resultados chegam.
        if (!esperaTestes.current) {
          window.clearTimeout(timer.current)
          setEstado((e) => (e === 'executando' ? 'concluido' : e))
        }
      } else if (msg.tipo === 'testes') {
        window.clearTimeout(timer.current)
        setResultados(msg.resultados)
        setEstado((e) => (e === 'executando' ? 'concluido' : e))
      } else if (msg.tipo === 'erro') {
        setErros((prev) =>
          prev.length >= MAX_ERROS
            ? prev
            : [...prev, { original: msg.texto, explicacao: explicarErro(msg.texto) }],
        )
      } else {
        setLinhas((prev) =>
          prev.length >= MAX_LINHAS ? prev : [...prev, { nivel: msg.nivel, texto: msg.texto }],
        )
      }
    }
    window.addEventListener('message', aoReceber)
    return () => {
      window.removeEventListener('message', aoReceber)
      window.clearTimeout(timer.current)
    }
  }, [])

  // Sem "testes": só executa e mostra o resultado. Com "testes": executa e verifica.
  const executar = useCallback(
    (codigo: CodigoAluno, timeoutMs: number, testes: readonly object[] = []) => {
      window.clearTimeout(timer.current)
      rodadaAtual.current += 1
      const id = rodadaAtual.current
      esperaTestes.current = testes.length > 0
      cargasDoIframe.current = 0

      setRodada(id)
      setErros([])
      setLinhas([])
      setResultados(null)
      setComTestes(testes.length > 0)
      setEstado('executando')
      setSrcDoc(montarSrcDoc(codigo, id, testes))

      // Watchdog: se o iframe não terminar a tempo (página + testes),
      // ele é removido da página (ver PreviewPanel).
      timer.current = window.setTimeout(() => {
        if (rodadaAtual.current === id) setEstado('timeout')
      }, timeoutMs)
    },
    [],
  )

  // O iframe só deve carregar UMA vez por execução. Uma segunda carga significa que o código
  // do aluno levou a página para outro endereço (ou a recarregou): o iframe é descartado.
  const aoCarregarIframe = useCallback(() => {
    cargasDoIframe.current += 1
    if (cargasDoIframe.current > 1) {
      window.clearTimeout(timer.current)
      setEstado('navegou')
    }
  }, [])

  return {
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
  }
}
