import { useState, type FormEvent } from "react";
import logo from "../assets/logo.png";
import { entrar } from "../lib/api";

interface TelaLoginProps {
  sessaoExpirada: boolean;
  onEntrar: () => void;
}

const CAMPO =
  "mt-1 w-full px-3 py-2 text-base border border-gray-300 rounded-lg outline-none focus:border-amber-900";

export function TelaLogin({ sessaoExpirada, onEntrar }: TelaLoginProps) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErro(null);
    try {
      const resultado = await entrar(usuario, senha);
      if (resultado === "ok") return onEntrar();
      setSenha("");
      setErro(
        resultado === "bloqueado"
          ? "Muitas tentativas. Aguarde 15 minutos e tente novamente."
          : "Usuário ou senha incorretos.",
      );
    } catch {
      setErro("Não foi possível entrar. Tente novamente.");
    }
    setEnviando(false);
  };

  return (
    <main className="min-h-screen bg-gray-200 flex items-center justify-center p-4">
      <form
        onSubmit={enviar}
        className="w-full max-w-sm bg-white rounded-xl shadow-lg p-6 space-y-4 text-sm text-gray-700"
      >
        <img src={logo} alt="Carpintaria São Francisco" className="h-24 mx-auto object-contain" />
        <h1 className="text-lg font-bold text-center text-amber-950">Entrar</h1>

        {sessaoExpirada && (
          <p role="status" className="p-3 rounded-lg bg-amber-50 text-amber-950">
            Sua sessão terminou e o rascunho foi mantido. Se acabou de gerar um PDF, gere-o
            de novo depois de entrar para salvar no histórico.
          </p>
        )}

        <label className="block">
          Usuário
          <input
            name="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={100}
            required
            autoFocus
            className={CAMPO}
          />
        </label>

        <label className="block">
          Senha
          <input
            type="password"
            name="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            autoComplete="current-password"
            maxLength={200}
            required
            className={CAMPO}
          />
        </label>

        {erro && (
          <p role="alert" className="text-red-600">
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full px-4 py-2 bg-amber-900 hover:bg-amber-800 disabled:opacity-60 text-white font-semibold rounded-lg transition cursor-pointer"
        >
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
