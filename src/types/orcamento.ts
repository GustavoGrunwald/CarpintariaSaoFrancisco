export interface Item {
  id: string;
  descricao: string;
  quantidade: number;
  preco: number;
}

export interface Orcamento {
  id: string | null;
  cliente: string;
  referencia: string;
  dataEmissao: string;
  descontoPorcentagem: number;
  itens: Item[];
  observacaoAtiva: boolean;
  observacao: string;
  pagamentoAtivo: boolean;
  pagamento: string;
}

export type ModoDocumento = "edicao" | "impressao";

export interface Trecho {
  inicio: number;
  fim: number;
  continuacao: boolean;
}

export interface LinhaPagina extends Trecho {
  itemId: string;
  dividida: boolean;
}

export interface Pagina {
  linhas: LinhaPagina[];
  resumo: boolean;
  observacao: (Trecho & { dividida: boolean }) | null;
}

export type { Totais } from "../lib/calculos";

export interface ResumoOrcamento {
  id: string;
  numero: number;
  cliente: string;
  referencia: string;
  dataEmissao: string;
  total: number;
  updatedAt: string;
}
