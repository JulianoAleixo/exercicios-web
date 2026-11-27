// Traduz as mensagens de erro mais comuns do navegador (formato do Chrome)
// para algo que um aluno iniciante consiga entender. Se não reconhecer, devolve null.
export function explicarErro(original: string): string | null {
  const texto = original.replace(/^Uncaught\s+/, '')
  let m: RegExpMatchArray | null

  m = texto.match(/^ReferenceError: (.+) is not defined/)
  if (m) {
    return `"${m[1]}" não existe. Confira se você declarou essa variável ou função e se escreveu o nome certo (maiúsculas e minúsculas importam).`
  }

  m = texto.match(/^TypeError: Cannot (read|set) propert(?:y|ies) of (null|undefined) \((?:reading|setting) '(.+)'\)/)
  if (m) {
    const acao = m[1] === 'read' ? 'ler' : 'alterar'
    return `Você tentou ${acao} "${m[3]}" em algo que vale ${m[2]}. Se for um elemento da página, confira se o id ou seletor existe no HTML.`
  }

  if (/is not a function/.test(texto)) {
    return 'Você tentou chamar como função algo que não é uma função. Confira o nome e o que está guardado nessa variável.'
  }

  if (/Assignment to constant variable/.test(texto)) {
    return 'Você tentou mudar o valor de uma variável declarada com const. Use let se o valor precisa mudar.'
  }

  if (/^SyntaxError/.test(texto)) {
    return 'Erro de sintaxe: algo está escrito de forma inválida, como parêntese, chave ou aspas sem fechar.'
  }

  return null
}
