import CodeMirror from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { oneDark } from '@codemirror/theme-one-dark'
import type { Language } from '../../core/schema/exercise.schema'

// Criadas uma vez só, para o CodeMirror não reconfigurar a cada digitação.
const extensoes = {
  html: [html(), keymap.of([indentWithTab])],
  css: [css(), keymap.of([indentWithTab])],
  js: [javascript(), keymap.of([indentWithTab])],
}

interface Props {
  linguagem: Language
  valor: string
  onChange: (valor: string) => void
}

export default function CodeEditor({ linguagem, valor, onChange }: Props) {
  return (
    <CodeMirror
      value={valor}
      height="360px"
      theme={oneDark}
      extensions={extensoes[linguagem]}
      basicSetup={{ tabSize: 2 }}
      onChange={onChange}
    />
  )
}
