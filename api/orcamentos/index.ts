import type { VercelRequest, VercelResponse } from "@vercel/node";
import { protegido } from "../_lib/acesso.js";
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

async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === "GET") {
      const busca = typeof req.query.busca === "string" ? req.query.busca.trim().slice(0, 300) : "";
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
        return res.status(400).json({ erro: "Dados inválidos." });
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

export default protegido(handler);
