import type { VercelRequest, VercelResponse } from "@vercel/node";
import { prisma } from "../_lib/prisma.js";
import {
  dadosItens,
  dadosOrcamento,
  erroInterno,
  incluirItens,
  orcamentoSchema,
  selecionarResumo,
  serializarCompleto,
  serializarResumo,
} from "../_lib/orcamento.js";

/** GET /api/orcamentos?busca=  → histórico  |  POST /api/orcamentos → cria */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === "GET") {
      const busca = typeof req.query.busca === "string" ? req.query.busca.trim() : "";
      const orcamentos = await prisma.orcamento.findMany({
        where: busca ? { cliente: { contains: busca, mode: "insensitive" } } : undefined,
        orderBy: { updatedAt: "desc" },
        take: 300,
        select: selecionarResumo,
      });
      return res.status(200).json(orcamentos.map(serializarResumo));
    }

    if (req.method === "POST") {
      const entrada = orcamentoSchema.safeParse(req.body);
      if (!entrada.success) {
        return res.status(400).json({ erro: "Dados inválidos.", detalhes: entrada.error.issues });
      }
      const criado = await prisma.orcamento.create({
        data: {
          ...dadosOrcamento(entrada.data),
          itens: { create: dadosItens(entrada.data) },
        },
        include: incluirItens,
      });
      return res.status(201).json(serializarCompleto(criado));
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ erro: "Método não permitido." });
  } catch (erro) {
    return erroInterno(res, erro);
  }
}
