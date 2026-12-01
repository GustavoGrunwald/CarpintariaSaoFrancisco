import type { VercelRequest, VercelResponse } from "@vercel/node";
import { protegido } from "../_lib/acesso.js";
import { prisma } from "../_lib/prisma.js";
import {
  dadosItens,
  dadosOrcamento,
  erroInterno,
  idSchema,
  incluirItens,
  naoEncontrado,
  orcamentoSchema,
  serializarCompleto,
} from "../_lib/orcamento.js";

async function handler(req: VercelRequest, res: VercelResponse) {
  const id = typeof req.query.id === "string" ? req.query.id : "";
  if (!idSchema.safeParse(id).success) return res.status(400).json({ erro: "Id inválido." });

  try {
    if (req.method === "GET") {
      const orcamento = await prisma.orcamento.findUnique({
        where: { id },
        include: incluirItens,
      });
      if (!orcamento) return res.status(404).json({ erro: "Orçamento não encontrado." });
      return res.status(200).json(serializarCompleto(orcamento));
    }

    if (req.method === "PUT") {
      const entrada = orcamentoSchema.safeParse(req.body);
      if (!entrada.success) {
        return res.status(400).json({ erro: "Dados inválidos." });
      }
      const [, atualizado] = await prisma.$transaction([
        prisma.itemOrcamento.deleteMany({ where: { orcamentoId: id } }),
        prisma.orcamento.update({
          where: { id },
          data: {
            ...dadosOrcamento(entrada.data),
            itens: { create: dadosItens(entrada.data) },
          },
          include: incluirItens,
        }),
      ]);
      return res.status(200).json(serializarCompleto(atualizado));
    }

    if (req.method === "DELETE") {
      await prisma.orcamento.delete({ where: { id } });
      return res.status(204).end();
    }

    res.setHeader("Allow", "GET, PUT, DELETE");
    return res.status(405).json({ erro: "Método não permitido." });
  } catch (erro) {
    if (naoEncontrado(erro)) return res.status(404).json({ erro: "Orçamento não encontrado." });
    return erroInterno(res, erro);
  }
}

export default protegido(handler);
