import { MARGEM_SEGURANCA } from "../constants/pagina";
import type { Orcamento, Pagina } from "../types/orcamento";

/** Alturas (px) medidas no layout de impressão. */
export interface Medidas {
  /** Altura útil do conteúdo de uma página (folha − padding − rodapé). */
  areaConteudo: number;
  /** Cabeçalho + informações do cliente (só na 1ª página). */
  topoPrimeiraPagina: number;
  /** Cabeçalho da tabela + margem após a tabela (em cada página com itens). */
  cabecalhoTabela: number;
  /** Altura de cada linha de item, por id. */
  alturaLinha: Map<string, number>;
  /** Bloco de pagamento + totais (com margem). */
  resumo: number;
  /** Espaço entre o resumo e as observações quando estão na mesma página. */
  gapObservacao: number;
  /** Mede uma linha de item contendo apenas este trecho de descrição. */
  medirLinha: (texto: string) => number;
  /** Mede o bloco de observações contendo apenas este trecho. */
  medirObservacao: (texto: string) => number;
}

interface Corte {
  /** Fim (exclusivo) do trecho que cabe. */
  fim: number;
  /** Início do próximo trecho (pula os espaços do ponto de corte). */
  proximo: number;
}

/**
 * Maior trecho de `texto` a partir de `inicio` cuja altura cabe em `alturaMax`.
 * Corta entre palavras; se nem a primeira palavra couber, corta a palavra.
 */
export function cortarTexto(
  texto: string,
  inicio: number,
  alturaMax: number,
  medir: (trecho: string) => number,
): Corte | null {
  const cabe = (fim: number) => medir(texto.slice(inicio, fim)) <= alturaMax;
  const pularEspacos = (i: number) => {
    while (i < texto.length && /\s/.test(texto[i])) i++;
    return i;
  };

  const finsDePalavra: number[] = [];
  const re = /\S+/g;
  re.lastIndex = inicio;
  for (let m = re.exec(texto); m; m = re.exec(texto)) {
    finsDePalavra.push(m.index + m[0].length);
  }
  if (finsDePalavra.length === 0) return null;

  // Busca binária pela maior quantidade de palavras que cabe.
  let lo = 0;
  let hi = finsDePalavra.length - 1;
  let melhor = -1;
  while (lo <= hi) {
    const meio = (lo + hi) >> 1;
    if (cabe(finsDePalavra[meio])) {
      melhor = meio;
      lo = meio + 1;
    } else {
      hi = meio - 1;
    }
  }
  if (melhor >= 0) {
    const fim = finsDePalavra[melhor];
    return { fim, proximo: pularEspacos(fim) };
  }

  // Palavra única maior que o espaço: corta por caractere.
  let cLo = pularEspacos(inicio) + 1;
  let cHi = finsDePalavra[0] - 1;
  let melhorChar = -1;
  while (cLo <= cHi) {
    const meio = (cLo + cHi) >> 1;
    if (cabe(meio)) {
      melhorChar = meio;
      cLo = meio + 1;
    } else {
      cHi = meio - 1;
    }
  }
  return melhorChar > 0 ? { fim: melhorChar, proximo: melhorChar } : null;
}

const novaPagina = (): Pagina => ({ linhas: [], resumo: false, observacao: null });

const temConteudo = (p: Pagina) =>
  p.linhas.length > 0 || p.resumo || p.observacao !== null;

/**
 * Distribui itens, resumo e observações em páginas A4.
 * Nada é cortado: o que não cabe vai para a próxima página e textos maiores
 * que uma página inteira são divididos entre páginas.
 */
export function paginar(orcamento: Orcamento, m: Medidas): Pagina[] {
  const capacidade = m.areaConteudo - MARGEM_SEGURANCA;
  const paginas: Pagina[] = [];
  let atual = novaPagina();
  let usado = m.topoPrimeiraPagina;

  const fechar = () => {
    paginas.push(atual);
    atual = novaPagina();
    usado = 0;
  };

  // Itens
  for (const item of orcamento.itens) {
    const texto = item.descricao;
    let inicio = 0;
    let continuacao = false;
    let altura = m.alturaLinha.get(item.id) ?? m.medirLinha(texto);
    const cabeEmPaginaVazia = altura <= capacidade - m.cabecalhoTabela;

    for (;;) {
      const extra = atual.linhas.length === 0 ? m.cabecalhoTabela : 0;
      const livre = capacidade - usado - extra;
      const linha = {
        itemId: item.id,
        inicio,
        continuacao,
        dividida: !cabeEmPaginaVazia,
      };

      if (altura <= livre) {
        atual.linhas.push({ ...linha, fim: texto.length });
        usado += extra + altura;
        break;
      }
      if (cabeEmPaginaVazia && temConteudo(atual)) {
        fechar();
        continue;
      }

      const corte = cortarTexto(texto, inicio, livre, m.medirLinha);
      if (!corte) {
        if (temConteudo(atual)) {
          fechar();
          continue;
        }
        // Nem um caractere cabe numa página vazia (não deve ocorrer): mantém inteiro.
        atual.linhas.push({ ...linha, fim: texto.length });
        usado += extra + altura;
        break;
      }

      atual.linhas.push({ ...linha, fim: corte.fim });
      fechar();
      inicio = corte.proximo;
      continuacao = true;
      if (inicio >= texto.length) break;
      altura = m.medirLinha(texto.slice(inicio));
    }
  }

  // Resumo (pagamento + totais)
  if (usado + m.resumo > capacidade && temConteudo(atual)) fechar();
  atual.resumo = true;
  usado += m.resumo;

  // Observações (só entram na página quando ativadas)
  if (!orcamento.observacaoAtiva) {
    paginas.push(atual);
    return paginas;
  }
  const obs = orcamento.observacao;
  let inicio = 0;
  let continuacao = false;
  let altura = m.medirObservacao(obs);
  const dividida = altura > capacidade;

  for (;;) {
    const gap = atual.resumo ? m.gapObservacao : 0;
    const livre = capacidade - usado - gap;
    const trecho = { inicio, continuacao, dividida };

    if (altura <= livre) {
      atual.observacao = { ...trecho, fim: obs.length };
      break;
    }
    if (!dividida && temConteudo(atual)) {
      fechar();
      continue;
    }

    const corte = cortarTexto(obs, inicio, livre, m.medirObservacao);
    if (!corte) {
      if (temConteudo(atual)) {
        fechar();
        continue;
      }
      atual.observacao = { ...trecho, fim: obs.length };
      break;
    }

    atual.observacao = { ...trecho, fim: corte.fim };
    fechar();
    inicio = corte.proximo;
    continuacao = true;
    if (inicio >= obs.length) break;
    altura = m.medirObservacao(obs.slice(inicio));
  }

  if (temConteudo(atual) || paginas.length === 0) paginas.push(atual);
  return paginas;
}

export function paginasIguais(a: Pagina[], b: Pagina[]) {
  return JSON.stringify(a) === JSON.stringify(b);
}
