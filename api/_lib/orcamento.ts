import type { VercelResponse } from "@vercel/node";
import { z } from "zod";
import type { Prisma } from "../../generated/prisma/client.js";
import { calcularTotais } from "../../src/lib/calculos.js";

export const orcamentoSchema = z.object({
  cliente: z.string().trim().max(300),
  referencia: z.string().trim().max(100),
  dataEmissao: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  descontoPorcentagem: z.number().min(0).max(100),
  observacao: z.string().max(50_000).nullable(),
  pagamento: z.string().max(5_000).nullable(),
  itens: z
    .array(
      z.object({
        descricao: z.string().max(50_000),
        quantidade: z.number().min(0).max(1_000_000),
        preco: z.number().min(-1_000_000_000).max(1_000_000_000),
      }),
    )
    .min(1)
    .max(1_000),
});

export type OrcamentoEntrada = z.infer<typeof orcamentoSchema>;

/** Campos do orçamento para o Prisma; os totais são sempre recalculados no servidor. */
export function dadosOrcamento(entrada: OrcamentoEntrada) {
  const totais = calcularTotais(entrada.itens, entrada.descontoPorcentagem);
  return {
    cliente: entrada.cliente,
    referencia: entrada.referencia,
    dataEmissao: new Date(`${entrada.dataEmissao}T00:00:00Z`),
    descontoPorcentagem: entrada.descontoPorcentagem,
    observacao: entrada.observacao,
    pagamento: entrada.pagamento,
    subtotal: totais.subtotal,
    total: totais.total,
  };
}

export function dadosItens(entrada: OrcamentoEntrada) {
  return entrada.itens.map((item, ordem) => ({ ...item, ordem }));
}

export const incluirItens = {
  itens: { orderBy: { ordem: "asc" } },
} satisfies Prisma.OrcamentoInclude;

type OrcamentoComItens = Prisma.OrcamentoGetPayload<{ include: typeof incluirItens }>;

export const selecionarResumo = {
  id: true,
  numero: true,
  cliente: true,
  referencia: true,
  dataEmissao: true,
  total: true,
  updatedAt: true,
} satisfies Prisma.OrcamentoSelect;

type OrcamentoResumo = Prisma.OrcamentoGetPayload<{ select: typeof selecionarResumo }>;

const dataISO = (data: Date) => data.toISOString().slice(0, 10);

export function serializarResumo(o: OrcamentoResumo) {
  return {
    ...o,
    dataEmissao: dataISO(o.dataEmissao),
    total: Number(o.total),
    updatedAt: o.updatedAt.toISOString(),
  };
}

export function serializarCompleto(o: OrcamentoComItens) {
  return {
    id: o.id,
    numero: o.numero,
    cliente: o.cliente,
    referencia: o.referencia,
    dataEmissao: dataISO(o.dataEmissao),
    descontoPorcentagem: Number(o.descontoPorcentagem),
    observacao: o.observacao,
    pagamento: o.pagamento,
    subtotal: Number(o.subtotal),
    total: Number(o.total),
    itens: o.itens.map((i) => ({
      id: i.id,
      descricao: i.descricao,
      quantidade: Number(i.quantidade),
      preco: Number(i.preco),
    })),
    updatedAt: o.updatedAt.toISOString(),
  };
}

export function erroInterno(res: VercelResponse, erro: unknown) {
  console.error(erro);
  return res.status(500).json({ erro: "Erro interno do servidor." });
}

/** Registro não encontrado (update/delete em id inexistente). */
export function naoEncontrado(erro: unknown) {
  return (erro as { code?: string })?.code === "P2025";
}
