import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import App from "../App";
import { EVENTO_SESSAO_EXPIRADA, verificarSessao } from "../lib/api";
import { TelaLogin } from "./TelaLogin";

type Estado = "verificando" | "erro" | "login" | "expirada" | "autenticado";

export function ControleAcesso() {
  const [estado, setEstado] = useState<Estado>("verificando");

  useEffect(() => {
    if (estado !== "verificando") return;
    let ativo = true;
    verificarSessao()
      .then((autenticado) => {
        if (ativo) setEstado(autenticado ? "autenticado" : "login");
      })
      .catch((erro) => {
        console.error("Erro ao verificar a sessão:", erro);
        if (ativo) setEstado("erro");
      });
    return () => {
      ativo = false;
    };
  }, [estado]);

  useEffect(() => {
    const aoExpirar = () =>
      setEstado((atual) => (atual === "autenticado" ? "expirada" : atual));
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
  }, []);

  if (estado === "autenticado") return <App onSair={() => setEstado("login")} />;

  if (estado === "login" || estado === "expirada") {
    return (
      <TelaLogin
        sessaoExpirada={estado === "expirada"}
        onEntrar={() => setEstado("autenticado")}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-200 flex flex-col items-center justify-center gap-3 p-4 text-sm text-gray-600">
      {estado === "erro" ? (
        <>
          <p role="alert">Não foi possível conectar ao servidor.</p>
          <button
            type="button"
            onClick={() => setEstado("verificando")}
            className="text-amber-900 font-semibold hover:underline cursor-pointer"
          >
            Tentar novamente
          </button>
        </>
      ) : (
        <LoaderCircle className="w-6 h-6 animate-spin" aria-label="Carregando" />
      )}
    </div>
  );
}
