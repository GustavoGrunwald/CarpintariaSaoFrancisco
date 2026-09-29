import { useEffect, useMemo, useReducer } from "react";
import type { Item, Orcamento } from "../types/orcamento";
import { hojeISO, limitar, parseNumeroBR } from "../lib/calculos";
import type { AcoesDocumento } from "../components/documento/acoes";

const STORAGE_KEY = "orcamento-carpintaria:v2";
const STORAGE_KEY_V1 = "orcamento-carpintaria:v1";

const novoItem = (): Item => ({
  id: crypto.randomUUID(),
  descricao: "",
  quantidade: 1,
  preco: 0,
});

export function orcamentoVazio(referencia = "1"): Orcamento {
  return {
    id: null,
    cliente: "",
    referencia,
    dataEmissao: hojeISO(),
    descontoPorcentagem: 0,
    itens: [novoItem()],
    observacaoAtiva: false,
    observacao: "",
    pagamentoAtivo: false,
    pagamento: "",
  };
}

interface Estado {
  orcamento: Orcamento;
  /** Há alterações ainda não baixadas/salvas no histórico. */
  alterado: boolean;
}

type Acao =
  | { tipo: "campo"; campo: "cliente" | "referencia" | "pagamento"; valor: string }
  | { tipo: "desconto"; valor: number }
  | { tipo: "adicionarItem" }
  | { tipo: "atualizarItem"; id: string; campo: "quantidade" | "preco"; valor: number }
  | { tipo: "editarDescricao"; id: string; inicio: number; fim: number; texto: string }
  | { tipo: "editarObservacao"; inicio: number; fim: number; texto: string }
  | { tipo: "removerItem"; id: string }
  | { tipo: "alternarObservacao" }
  | { tipo: "alternarPagamento" }
  | { tipo: "limpar" }
  | { tipo: "carregar"; orcamento: Orcamento }
  | { tipo: "salvo"; id: string };

const substituir = (texto: string, inicio: number, fim: number, novo: string) =>
  texto.slice(0, inicio) + novo + texto.slice(Math.min(fim, texto.length));

function editar(orcamento: Orcamento, acao: Acao): Orcamento {
  switch (acao.tipo) {
    case "campo":
      return { ...orcamento, [acao.campo]: acao.valor };
    case "desconto":
      return { ...orcamento, descontoPorcentagem: limitar(acao.valor, 0, 100) };
    case "adicionarItem":
      return { ...orcamento, itens: [...orcamento.itens, novoItem()] };
    case "atualizarItem":
      return {
        ...orcamento,
        itens: orcamento.itens.map((i) =>
          i.id === acao.id ? { ...i, [acao.campo]: acao.valor } : i,
        ),
      };
    case "editarDescricao":
      return {
        ...orcamento,
        itens: orcamento.itens.map((i) =>
          i.id === acao.id
            ? { ...i, descricao: substituir(i.descricao, acao.inicio, acao.fim, acao.texto) }
            : i,
        ),
      };
    case "editarObservacao":
      return {
        ...orcamento,
        observacao: substituir(orcamento.observacao, acao.inicio, acao.fim, acao.texto),
      };
    case "removerItem": {
      const itens = orcamento.itens.filter((i) => i.id !== acao.id);
      return { ...orcamento, itens: itens.length > 0 ? itens : [novoItem()] };
    }
    case "alternarObservacao":
      return orcamento.observacaoAtiva
        ? { ...orcamento, observacaoAtiva: false, observacao: "" }
        : { ...orcamento, observacaoAtiva: true, observacao: "Obs" };
    case "alternarPagamento":
      return orcamento.pagamentoAtivo
        ? { ...orcamento, pagamentoAtivo: false, pagamento: "" }
        : { ...orcamento, pagamentoAtivo: true, pagamento: "A combinar" };
    case "limpar":
      // Mantém referência/desconto/data; vira um orçamento novo (não sobrescreve o histórico).
      return {
        ...orcamentoVazio(orcamento.referencia),
        descontoPorcentagem: orcamento.descontoPorcentagem,
        dataEmissao: orcamento.dataEmissao,
      };
    default:
      return orcamento;
  }
}

function reducer(estado: Estado, acao: Acao): Estado {
  if (acao.tipo === "carregar") return { orcamento: acao.orcamento, alterado: false };
  if (acao.tipo === "salvo") {
    return { orcamento: { ...estado.orcamento, id: acao.id }, alterado: false };
  }
  return { orcamento: editar(estado.orcamento, acao), alterado: true };
}

function carregarRascunho(): Estado {
  try {
    const v2 = localStorage.getItem(STORAGE_KEY);
    if (v2) return JSON.parse(v2) as Estado;

    // Migra o rascunho do formato antigo.
    const v1 = localStorage.getItem(STORAGE_KEY_V1);
    if (v1) {
      const antigo = JSON.parse(v1);
      const orcamento: Orcamento = {
        ...orcamentoVazio(String(antigo.referencia ?? "1")),
        cliente: String(antigo.cliente ?? ""),
        descontoPorcentagem: Number(antigo.descontoPorcentagem) || 0,
        itens: Array.isArray(antigo.itens) && antigo.itens.length > 0
          ? antigo.itens.map((i: Record<string, unknown>) => ({
              id: String(i.id ?? crypto.randomUUID()),
              descricao: String(i.descricao ?? ""),
              quantidade: parseNumeroBR(String(i.quantidade ?? 0)),
              preco: parseNumeroBR(String(i.preco ?? 0)),
            }))
          : [novoItem()],
        observacaoAtiva: Boolean(antigo.observacao),
        observacao: String(antigo.observacao ?? ""),
        pagamentoAtivo: Boolean(antigo.pagamento),
        pagamento: String(antigo.pagamento ?? ""),
      };
      return { orcamento, alterado: true };
    }
  } catch {
    // Rascunho corrompido: começa do zero.
  }
  return { orcamento: orcamentoVazio(), alterado: false };
}

export function useOrcamento() {
  const [estado, dispatch] = useReducer(reducer, undefined, carregarRascunho);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch {
      // Sem acesso ao storage (modo privado): segue só em memória.
    }
  }, [estado]);

  const acoes = useMemo(() => {
    const documento: AcoesDocumento = {
      setCliente: (valor) => dispatch({ tipo: "campo", campo: "cliente", valor }),
      setReferencia: (valor) => dispatch({ tipo: "campo", campo: "referencia", valor }),
      setPagamento: (valor) => dispatch({ tipo: "campo", campo: "pagamento", valor }),
      setDesconto: (valor) => dispatch({ tipo: "desconto", valor }),
      editarObservacao: (inicio, fim, texto) =>
        dispatch({ tipo: "editarObservacao", inicio, fim, texto }),
      editarDescricao: (id, inicio, fim, texto) =>
        dispatch({ tipo: "editarDescricao", id, inicio, fim, texto }),
      atualizarItem: (id, campo, valor) =>
        dispatch({ tipo: "atualizarItem", id, campo, valor }),
      removerItem: (id) => dispatch({ tipo: "removerItem", id }),
    };
    return {
      documento,
      adicionarItem: () => dispatch({ tipo: "adicionarItem" }),
      alternarObservacao: () => dispatch({ tipo: "alternarObservacao" }),
      alternarPagamento: () => dispatch({ tipo: "alternarPagamento" }),
      limpar: () => dispatch({ tipo: "limpar" }),
      carregar: (orcamento: Orcamento) => dispatch({ tipo: "carregar", orcamento }),
      novo: (referencia: string) =>
        dispatch({ tipo: "carregar", orcamento: orcamentoVazio(referencia) }),
      marcarSalvo: (id: string) => dispatch({ tipo: "salvo", id }),
    };
  }, []);

  return { orcamento: estado.orcamento, alterado: estado.alterado, acoes };
}
