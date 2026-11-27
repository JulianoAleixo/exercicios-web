import { useState } from 'react'
import type { Language } from '../../core/schema/exercise.schema'
import type { CodigoAluno } from './useCodigoDosExercicios'
import CodeEditor from './CodeEditor'

const ORDEM: Language[] = ['html', 'css', 'js']

interface Props {
  linguagens: Language[]
  codigo: CodigoAluno
  onAlterar: (linguagem: Language, valor: string) => void
}

export default function EditorTabs({ linguagens, codigo, onAlterar }: Props) {
  const abas = ORDEM.filter((l) => linguagens.includes(l))
  const [ativa, setAtiva] = useState<Language>(abas[0])

  return (
    <div>
      <div role="tablist" className="tabs tabs-lift">
        {abas.map((l) => (
          <button
            key={l}
            role="tab"
            className={`tab ${l === ativa ? 'tab-active' : ''}`}
            onClick={() => setAtiva(l)}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-b border border-base-300">
        <CodeEditor
          key={ativa}
          linguagem={ativa}
          valor={codigo[ativa]}
          onChange={(v) => onAlterar(ativa, v)}
        />
      </div>
    </div>
  )
}
