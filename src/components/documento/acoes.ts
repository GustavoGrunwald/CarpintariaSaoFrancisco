/** Handlers de edição usados pelos blocos do documento no modo "edicao". */
export interface AcoesDocumento {
  setCliente: (valor: string) => void;
  setReferencia: (valor: string) => void;
  setDesconto: (valor: number) => void;
  setPagamento: (valor: string) => void;
  editarObservacao: (inicio: number, fim: number, texto: string) => void;
  editarDescricao: (id: string, inicio: number, fim: number, texto: string) => void;
  atualizarItem: (id: string, campo: "quantidade" | "preco", valor: number) => void;
  removerItem: (id: string) => void;
}
