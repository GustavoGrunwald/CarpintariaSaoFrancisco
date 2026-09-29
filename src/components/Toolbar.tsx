import {
  CreditCard,
  FileDown,
  FileText,
  LucideBrushCleaning,
  Menu,
  Plus,
  Trash2,
} from "lucide-react";
import { PAGE_WIDTH } from "../constants/pagina";

interface ToolbarProps {
  escala: number;
  observacaoAtiva: boolean;
  pagamentoAtivo: boolean;
  exportando: boolean;
  titulo: string;
  onAbrirMenu: () => void;
  onAdicionarItem: () => void;
  onLimpar: () => void;
  onAlternarObservacao: () => void;
  onAlternarPagamento: () => void;
  onExportar: () => void;
}

const BOTAO =
  "inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-white text-xs sm:text-sm font-semibold rounded-md transition-all shadow-sm cursor-pointer active:scale-95";

const parar = (acao: () => void) => (e: React.MouseEvent) => {
  e.stopPropagation();
  acao();
};

export function Toolbar({
  escala,
  observacaoAtiva,
  pagamentoAtivo,
  exportando,
  titulo,
  onAbrirMenu,
  onAdicionarItem,
  onLimpar,
  onAlternarObservacao,
  onAlternarPagamento,
  onExportar,
}: ToolbarProps) {
  return (
    <div className="print:hidden" style={{ width: PAGE_WIDTH * escala }}>
      <div className="flex items-center gap-2 pb-3">
        <button
          type="button"
          onClick={parar(onAbrirMenu)}
          className="p-1.5 -ml-1.5 rounded-md text-gray-700 hover:bg-gray-300 transition cursor-pointer"
          title="Histórico de orçamentos"
          aria-label="Abrir histórico de orçamentos"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-xs sm:text-sm text-gray-600 truncate">{titulo}</span>
      </div>

      <div className="flex items-center justify-between pb-4">
        <div
          className="grid grid-cols-2 gap-2"
          style={{ width: `${Math.max(220, 260 * escala)}px` }}
        >
          <button
            type="button"
            onClick={parar(onAdicionarItem)}
            className={`${BOTAO} bg-emerald-800 hover:bg-emerald-700`}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Item</span>
          </button>

          <button
            type="button"
            onClick={parar(onLimpar)}
            className={`${BOTAO} bg-red-800 hover:bg-red-700`}
          >
            <LucideBrushCleaning className="w-4 h-4 shrink-0" />
            <span>Limpar</span>
          </button>

          <button
            type="button"
            onClick={parar(onAlternarObservacao)}
            className={`${BOTAO} ${
              observacaoAtiva
                ? "bg-red-800 hover:bg-red-700"
                : "bg-blue-700 hover:bg-blue-600"
            }`}
          >
            {observacaoAtiva ? (
              <Trash2 className="w-4 h-4 shrink-0" />
            ) : (
              <FileText className="w-4 h-4 shrink-0" />
            )}
            <span>Obs</span>
          </button>

          <button
            type="button"
            onClick={parar(onAlternarPagamento)}
            className={`${BOTAO} ${
              pagamentoAtivo
                ? "bg-red-800 hover:bg-red-700"
                : "bg-blue-700 hover:bg-blue-600"
            }`}
          >
            {pagamentoAtivo ? (
              <Trash2 className="w-4 h-4 shrink-0" />
            ) : (
              <CreditCard className="w-4 h-4 shrink-0" />
            )}
            <span>Pagto</span>
          </button>
        </div>

        <button
          type="button"
          onClick={parar(onExportar)}
          disabled={exportando}
          className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 bg-amber-900 text-white text-xs sm:text-sm font-medium rounded-lg shadow-sm hover:bg-amber-800 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-70 disabled:cursor-wait"
        >
          <FileDown className="w-4 h-4 shrink-0" />
          <span>{exportando ? "Gerando..." : "Criar PDF"}</span>
        </button>
      </div>
    </div>
  );
}
