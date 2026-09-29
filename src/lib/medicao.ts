import { PAGE_HEIGHT, PAGE_PADDING, SONDA_ID, VAZIO } from "../constants/pagina";
import type { Medidas } from "./paginacao";


const altura = (el: Element | null | undefined) =>
  el ? el.getBoundingClientRect().height : 0;

const exigir = <T extends Element>(raiz: Element, seletor: string) => {
  const el = raiz.querySelector<T>(seletor);
  if (!el) throw new Error(`Elemento de medição não encontrado: ${seletor}`);
  return el;
};

/** Lê as alturas da ArvoreMedicao. */
export function medir(raiz: HTMLElement): Medidas {
  const conteudo = exigir(raiz, '[data-medir="conteudo"]');
  const tabela = exigir<HTMLTableElement>(raiz, '[data-medir="tabela"]');
  const totais = exigir(raiz, '[data-medir="totais"]');
  const resumo = exigir(totais, '[data-bloco="resumo"]');
  const observacao = exigir(totais, '[data-bloco="observacao"]');
  const rodape = exigir(raiz, '[data-medir="rodape"]');
  const sondaLinha = exigir<HTMLTableRowElement>(
    tabela,
    `tr[data-item-id="${SONDA_ID}"]`,
  );
  const sondaDescricao = exigir<HTMLElement>(sondaLinha, "td > div");
  const sondaObs = exigir(raiz, '[data-medir="sonda-observacao"] [data-bloco="observacao"]');
  const sondaObsTexto = exigir<HTMLElement>(sondaObs, ":scope > div");

  const topoConteudo = conteudo.getBoundingClientRect().top;
  const retTabela = tabela.getBoundingClientRect();
  const retResumo = resumo.getBoundingClientRect();
  const retObs = observacao.getBoundingClientRect();

  // Cada linha real tem borda inferior (divide-y); a sonda é a última e não tem.
  const bordaLinha = 1;

  const alturaLinha = new Map<string, number>();
  tabela.querySelectorAll<HTMLTableRowElement>("tbody > tr[data-item-id]").forEach((tr) => {
    const id = tr.dataset.itemId!;
    if (id !== SONDA_ID) alturaLinha.set(id, altura(tr));
  });

  const margemResumo = parseFloat(getComputedStyle(resumo).marginBottom) || 0;

  const medirComSonda = (alvo: HTMLElement, medido: Element, texto: string) => {
    const original = alvo.textContent;
    alvo.textContent = texto || VAZIO;
    const h = altura(medido);
    alvo.textContent = original;
    return h;
  };

  return {
    areaConteudo: PAGE_HEIGHT - 2 * PAGE_PADDING - altura(rodape),
    topoPrimeiraPagina: retTabela.top - topoConteudo,
    cabecalhoTabela:
      altura(tabela.tHead) + (totais.getBoundingClientRect().top - retTabela.bottom),
    alturaLinha,
    resumo: retResumo.height + margemResumo,
    gapObservacao: retObs.top - retResumo.bottom - margemResumo,
    medirLinha: (texto) => medirComSonda(sondaDescricao, sondaLinha, texto) + bordaLinha,
    medirObservacao: (texto) => medirComSonda(sondaObsTexto, sondaObs, texto),
  };
}
