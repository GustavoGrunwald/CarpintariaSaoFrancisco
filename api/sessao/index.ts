import { z } from "zod";
import {
  apagarSessao,
  autenticado,
  baseSegura,
  credenciaisCorretas,
  criarSessao,
  limparTentativas,
  registrarTentativa,
} from "../_lib/acesso.js";
import { erroInterno } from "../_lib/orcamento.js";

const loginSchema = z.object({
  usuario: z.string().min(1).max(100),
  senha: z.string().min(1).max(200),
});

export default baseSegura(async (req, res) => {
  try {
    if (req.method === "GET") {
      const logado = autenticado(req);
      if (logado) criarSessao(res);
      return res.status(200).json({ autenticado: logado });
    }

    if (req.method === "POST") {
      const entrada = loginSchema.safeParse(req.body);
      if (!entrada.success) return res.status(400).json({ erro: "Dados inválidos." });
      if (!registrarTentativa(req)) {
        res.setHeader("Retry-After", "900");
        return res.status(429).json({ erro: "Muitas tentativas." });
      }
      if (!(await credenciaisCorretas(entrada.data.usuario, entrada.data.senha))) {
        return res.status(401).json({ erro: "Usuário ou senha incorretos." });
      }
      limparTentativas(req);
      criarSessao(res);
      return res.status(204).end();
    }

    if (req.method === "DELETE") {
      apagarSessao(res);
      return res.status(204).end();
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ erro: "Método não permitido." });
  } catch (erro) {
    return erroInterno(res, erro);
  }
});
