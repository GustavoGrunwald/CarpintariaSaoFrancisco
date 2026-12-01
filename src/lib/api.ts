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

export const EVENTO_SESSAO_EXPIRADA = "sessao-expirada";

export type ResultadoLogin = "ok" | "invalido" | "bloqueado";

export async function entrar(usuario: string, senha: string): Promise<ResultadoLogin> {
  const resposta = await fetch("/api/sessao", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, senha }),
  });
  if (resposta.status === 401) return "invalido";
  if (resposta.status === 429) return "bloqueado";
  if (!resposta.ok) throw new Error(`Erro ${resposta.status} ao entrar`);
  return "ok";
}

export async function verificarSessao(): Promise<boolean> {
  const { autenticado } = await requisitar<{ autenticado: boolean }>("/api/sessao");
  return autenticado;
}

export function encerrarSessao() {
  return requisitar<void>("/api/sessao", { method: "DELETE" });
}

async function requisitar<T>(url: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!resposta.ok) {
    if (resposta.status === 401) window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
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
