import type { Orcamento, ResumoOrcamento } from "../types/orcamento";

interface OrcamentoApi {
  id: string;
  numero: number;
  cliente: string;
  referencia: string;
  dataEmissao: string;
  descontoPorcentagem: number;
  observacao: string | null;
  pagamento: string | null;
  itens: { id: string; descricao: string; quantidade: number; preco: number }[];
}

async function requisitar<T>(url: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!resposta.ok) {
    const erro = new Error(`Erro ${resposta.status} em ${url}`) as Error & {
      status?: number;
    };
    erro.status = resposta.status;
    throw erro;
  }
  return resposta.status === 204 ? (undefined as T) : resposta.json();
}

export function listarOrcamentos(busca: string, signal?: AbortSignal) {
  const params = busca ? `?busca=${encodeURIComponent(busca)}` : "";
  return requisitar<ResumoOrcamento[]>(`/api/orcamentos${params}`, { signal });
}

export async function buscarOrcamento(id: string): Promise<Orcamento> {
  const o = await requisitar<OrcamentoApi>(`/api/orcamentos/${id}`);
  return {
    id: o.id,
    cliente: o.cliente,
    referencia: o.referencia,
    dataEmissao: o.dataEmissao,
    descontoPorcentagem: o.descontoPorcentagem,
    itens: o.itens.map(({ id, descricao, quantidade, preco }) => ({
      id,
      descricao,
      quantidade,
      preco,
    })),
    observacaoAtiva: o.observacao !== null,
    observacao: o.observacao ?? "",
    pagamentoAtivo: o.pagamento !== null,
    pagamento: o.pagamento ?? "",
  };
}

function paraPayload(o: Orcamento) {
  return {
    cliente: o.cliente,
    referencia: o.referencia,
    dataEmissao: o.dataEmissao,
    descontoPorcentagem: o.descontoPorcentagem,
    observacao: o.observacaoAtiva ? o.observacao : null,
    pagamento: o.pagamentoAtivo ? o.pagamento : null,
    itens: o.itens.map(({ descricao, quantidade, preco }) => ({
      descricao,
      quantidade,
      preco,
    })),
  };
}

/** Cria (POST) ou atualiza (PUT) o orçamento. Retorna o id salvo. */
export async function salvarOrcamento(o: Orcamento): Promise<string> {
  const body = JSON.stringify(paraPayload(o));
  if (o.id) {
    try {
      const salvo = await requisitar<OrcamentoApi>(`/api/orcamentos/${o.id}`, {
        method: "PUT",
        body,
      });
      return salvo.id;
    } catch (erro) {
      // Excluído do histórico enquanto estava aberto: cria de novo.
      if ((erro as { status?: number }).status !== 404) throw erro;
    }
  }
  const criado = await requisitar<OrcamentoApi>("/api/orcamentos", {
    method: "POST",
    body,
  });
  return criado.id;
}

export function excluirOrcamento(id: string) {
  return requisitar<void>(`/api/orcamentos/${id}`, { method: "DELETE" });
}
