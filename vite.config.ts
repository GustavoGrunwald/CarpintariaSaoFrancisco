import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Em desenvolvimento, serve as funções de /api (as mesmas usadas na Vercel)
 * pelo próprio servidor do Vite: `npm run dev` já sobe front + API.
 */
function apiLocal(): Plugin {
  return {
    name: "api-local",
    apply: "serve",
    configureServer(server) {
      Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ""));

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const partes = url.pathname.split("/").filter(Boolean);
        if (partes[0] !== "api" || partes.length < 2 || partes.length > 3) return next();

        const query: Record<string, string> = Object.fromEntries(url.searchParams);
        const arquivo =
          partes.length === 2 ? `/api/${partes[1]}/index.ts` : `/api/${partes[1]}/[id].ts`;
        if (partes.length === 3) query.id = decodeURIComponent(partes[2]);

        try {
          const pedacos: Buffer[] = [];
          for await (const pedaco of req) pedacos.push(pedaco as Buffer);
          const corpo = Buffer.concat(pedacos).toString("utf8");

          const modulo = await server.ssrLoadModule(arquivo);
          const resposta = Object.assign(res, {
            status(codigo: number) {
              res.statusCode = codigo;
              return resposta;
            },
            json(dados: unknown) {
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(dados));
              return resposta;
            },
            send(dados: string) {
              res.end(dados);
              return resposta;
            },
          });
          const requisicao = Object.assign(req, {
            query,
            body: corpo ? JSON.parse(corpo) : undefined,
          });
          await modulo.default(requisicao, resposta);
        } catch (erro) {
          console.error(erro);
          res.statusCode = 500;
          res.end(JSON.stringify({ erro: "Erro interno do servidor." }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), apiLocal()],
  build: {
    chunkSizeWarningLimit: 1000,
  },
});
