import { useEffect } from "react";
import {
  FolderOpen,
  LoaderCircle,
  LogOut,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { GrupoCliente } from "../hooks/useHistorico";
import { formatarData, formatarMoeda } from "../lib/calculos";

interface HistoricoSidebarProps {
  aberto: boolean;
  onFechar: () => void;
  busca: string;
  onBuscar: (valor: string) => void;
  grupos: GrupoCliente[];
  carregando: boolean;
  erro: string | null;
  onRecarregar: () => void;
  orcamentoAtualId: string | null;
  onNovo: () => void;
  onAbrir: (id: string) => void;
  onExcluir: (id: string) => void;
  onSair: () => void;
}

export function HistoricoSidebar({
  aberto,
  onFechar,
  busca,
  onBuscar,
  grupos,
  carregando,
  erro,
  onRecarregar,
  orcamentoAtualId,
  onNovo,
  onAbrir,
  onExcluir,
  onSair,
}: HistoricoSidebarProps) {
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, onFechar]);

  return (
    <div
      className={`fixed inset-0 z-50 print:hidden ${aberto ? "" : "pointer-events-none"}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity ${
          aberto ? "opacity-100" : "opacity-0"
        }`}
        onClick={onFechar}
      />

      <aside
        className={`absolute left-0 top-0 h-full w-full sm:w-80 bg-white shadow-2xl flex flex-col transition-transform duration-200 ${
          aberto ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Histórico de orçamentos"
        inert={!aberto}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h2 className="text-base font-bold text-amber-950">Histórico</h2>
          <button
            type="button"
            onClick={onFechar}
            className="p-1 rounded-md text-gray-500 hover:bg-gray-100 cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-3 border-b border-gray-200">
          <button
            type="button"
            onClick={onNovo}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-amber-900 hover:bg-amber-800 text-white text-sm font-semibold rounded-lg shadow-sm transition cursor-pointer active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Novo orçamento
          </button>

          <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg focus-within:border-amber-900">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="search"
              value={busca}
              onChange={(e) => onBuscar(e.target.value)}
              placeholder="Buscar cliente..."
              className="w-full text-sm outline-none bg-transparent"
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {carregando && grupos.length === 0 ? (
            <div className="flex justify-center py-8 text-gray-400">
              <LoaderCircle className="w-5 h-5 animate-spin" />
            </div>
          ) : erro ? (
            <div className="p-4 text-sm text-center text-gray-600 space-y-2">
              <p>{erro}</p>
              <button
                type="button"
                onClick={onRecarregar}
                className="text-amber-900 font-semibold hover:underline cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          ) : grupos.length === 0 ? (
            <div className="p-4 text-sm text-center text-gray-500 space-y-2">
              <FolderOpen className="w-6 h-6 mx-auto text-gray-300" />
              <p>
                {busca
                  ? "Nenhum orçamento encontrado para esse cliente."
                  : "Nenhum orçamento salvo ainda. Eles aparecem aqui quando o PDF é baixado."}
              </p>
            </div>
          ) : (
            grupos.map((grupo) => (
              <section key={grupo.cliente} className="mb-3">
                <h3 className="px-2 py-1 text-xs font-bold uppercase text-amber-950 truncate">
                  {grupo.cliente}
                </h3>
                <ul>
                  {grupo.orcamentos.map((o) => (
                    <li key={o.id} className="group flex items-center">
                      <button
                        type="button"
                        onClick={() => onAbrir(o.id)}
                        className={`flex-1 min-w-0 flex items-center justify-between gap-2 px-2 py-2 rounded-md text-left text-sm transition cursor-pointer ${
                          o.id === orcamentoAtualId
                            ? "bg-amber-50 ring-1 ring-amber-900/30"
                            : "hover:bg-gray-100"
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block text-gray-800 truncate">
                            Ref. {o.referencia || "—"}
                          </span>
                          <span className="block text-xs text-gray-500">
                            {formatarData(o.dataEmissao)}
                          </span>
                        </span>
                        <span className="text-gray-700 font-medium whitespace-nowrap">
                          {formatarMoeda(o.total)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onExcluir(o.id)}
                        className="ml-1 p-1.5 rounded-md text-gray-300 hover:text-red-600 hover:bg-red-50 sm:opacity-100  focus:opacity-100 sm:text-red-600 transition cursor-pointer"
                        title="Excluir"
                        aria-label={`Excluir orçamento ${o.referencia} de ${grupo.cliente}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>

        <div className="p-2 border-t border-gray-200">
          <button
            type="button"
            onClick={onSair}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>
    </div>
  );
}
