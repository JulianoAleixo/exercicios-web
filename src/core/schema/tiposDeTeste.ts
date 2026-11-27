// Tipos de teste conhecidos e os campos obrigatórios de cada um.
// Ao criar um tipo novo em src/harness/checks.js, registre o nome aqui também:
// assim erros de digitação no JSON aparecem ao carregar a página,
// e não só quando o aluno clica em "Executar testes".
export const CAMPOS_OBRIGATORIOS: Record<string, string[]> = {
  elementExists: ['selector'],
  textEquals: ['selector', 'expected'],
  textContains: ['selector', 'expected'],
  elementCount: ['selector', 'expected'],
  styleEquals: ['selector', 'property', 'expected'],
  attributeEquals: ['selector', 'attribute', 'expected'],
  afterAction: ['actions', 'then'],
  script: ['code'],
}

export const TIPOS_DE_ACAO = ['click', 'input']
