/** Enter avança para o próximo campo editável (Shift+Enter quebra linha nos campos multilinha). */
export function focarProximoCampo(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== "Enter" || e.shiftKey) return;
  e.preventDefault();

  const campos = Array.from(
    document.querySelectorAll<HTMLElement>("[data-campo]"),
  ).filter((el) => !el.closest('[aria-hidden="true"]'));

  const proximo = campos[campos.indexOf(e.currentTarget) + 1];
  proximo?.focus();
}

export function selecionarConteudo(el: HTMLElement) {
  const selecao = window.getSelection();
  if (!selecao) return;
  const intervalo = document.createRange();
  intervalo.selectNodeContents(el);
  selecao.removeAllRanges();
  selecao.addRange(intervalo);
}
