// O app nunca deve rodar dentro de um iframe. Se o código de um aluno levar o preview
// para o endereço do app, esta checagem impede que uma segunda cópia da interface apareça.
export function estaDentroDeIframe(): boolean {
  try {
    return window.self !== window.top
  } catch {
    return true
  }
}
