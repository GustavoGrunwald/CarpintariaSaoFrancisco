export interface Item {
  id: string;
  descricao: string;
  quantidade: number;
  preco: number;
}

export interface Orcamento {
  /** Id no banco; null enquanto o orçamento ainda não foi baixado/salvo. */
  id: string | null;
  cliente: string;
  referencia: string;
  /** Data no formato ISO (yyyy-mm-dd). */
  dataEmissao: string;
  descontoPorcentagem: number;
  itens: Item[];
  observacaoAtiva: boolean;
  observacao: string;
  pagamentoAtivo: boolean;
  pagamento: string;
}

export type ModoDocumento = "edicao" | "impressao";

/** Trecho [inicio, fim) de um texto longo que pode ser dividido entre páginas. */
export interface Trecho {
  inicio: number;
  fim: number;
  continuacao: boolean;
}

export interface LinhaPagina extends Trecho {
  itemId: string;
  /** true quando a descrição do item está dividida em mais de uma página. */
  dividida: boolean;
}

export interface Pagina {
  linhas: LinhaPagina[];
  resumo: boolean;
  observacao: (Trecho & { dividida: boolean }) | null;
}

export type { Totais } from "../lib/calculos";

/** Linha do histórico (listagem da barra lateral). */
export interface ResumoOrcamento {
  id: string;
  numero: number;
  cliente: string;
  referencia: string;
  dataEmissao: string;
  total: number;
  updatedAt: string;
}
