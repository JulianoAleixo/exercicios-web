import type { CodigoAluno } from '../../features/editor/useCodigoDosExercicios'
import checksRaw from '../../harness/checks.js?raw'
import runnerRaw from '../../harness/runner.js?raw'

// Bloqueia rede e qualquer recurso externo dentro do preview.
// 'unsafe-eval' só é liberado quando algum teste usa o tipo "script".
function montarCsp(permitirEval: boolean): string {
  return [
    "default-src 'none'",
    `script-src 'unsafe-inline'${permitirEval ? " 'unsafe-eval'" : ''}`,
    "style-src 'unsafe-inline'",
    'img-src data:',
    'font-src data:',
    'media-src data:',
  ].join('; ')
}

// Roda ANTES do código do aluno: captura erros e console e avisa o app via postMessage.
const BOOTSTRAP = `
(function () {
  var RODADA = __RODADA__;
  function enviar(msg) {
    msg.origem = 'exercicios-preview';
    msg.rodada = RODADA;
    try { parent.postMessage(msg, '*'); } catch (e) {}
  }
  function texto(v) {
    if (typeof v === 'string') return v;
    try {
      var s = JSON.stringify(v);
      return s === undefined ? String(v) : s;
    } catch (e) { return String(v); }
  }
  ['log', 'info', 'warn', 'error'].forEach(function (nivel) {
    var original = console[nivel];
    console[nivel] = function () {
      enviar({ tipo: 'console', nivel: nivel, texto: Array.prototype.map.call(arguments, texto).join(' ') });
      original.apply(console, arguments);
    };
  });
  window.addEventListener('error', function (ev) {
    enviar({ tipo: 'erro', texto: ev.error ? String(ev.error) : String(ev.message) });
  });
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev.reason;
    enviar({ tipo: 'erro', texto: 'Promise rejeitada: ' + (r && r.message ? r.message : texto(r)) });
  });
  // Links nunca levam o preview para outro endereço (isso carregaria o próprio app dentro
  // do iframe). Links internos (#secao) rolam a página; os demais são ignorados com um aviso.
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    ev.preventDefault();
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) === '#') {
      var alvo = null;
      try { alvo = href.length > 1 ? document.getElementById(decodeURIComponent(href.slice(1))) : document.documentElement; } catch (e) {}
      if (alvo) alvo.scrollIntoView();
    } else {
      console.warn('Links para outras páginas ficam desativados no preview: "' + href + '"');
    }
  }, true);
  window.addEventListener('load', function () { enviar({ tipo: 'carregado' }); });
})();
`

// Evita que "</script>" ou "</style>" dentro do código do aluno feche a tag antes da hora.
const protegerScript = (s: string) => s.replace(/<\/(script)/gi, '<\\/$1')
const protegerStyle = (s: string) => s.replace(/<\/(style)/gi, '<\\/$1')

// Une checks.js + runner.js num único escopo e injeta a rodada e os testes.
// (replace com função: evita que "$&" dentro do JSON seja interpretado.)
function montarHarness(rodada: number, testes: readonly object[]): string {
  const json = JSON.stringify(testes).replace(/</g, '\\u003c')
  const runner = runnerRaw
    .replace('__RODADA__', () => String(rodada))
    .replace('__TESTES__', () => json)
  return `(function () {\n${checksRaw}\n${runner}\n})();`
}

export function montarSrcDoc(
  codigo: CodigoAluno,
  rodada: number,
  testes: readonly object[] = [],
): string {
  const usaScript = testes.some((t) => (t as { type?: unknown }).type === 'script')
  const harness =
    testes.length > 0 ? `<script>${montarHarness(rodada, testes)}</script>` : ''

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${montarCsp(usaScript)}">
<script>${BOOTSTRAP.replace('__RODADA__', String(rodada))}</script>
<style>${protegerStyle(codigo.css)}</style>
</head>
<body>
${codigo.html}
<script>${protegerScript(codigo.js)}</script>
${harness}
</body>
</html>`
}
