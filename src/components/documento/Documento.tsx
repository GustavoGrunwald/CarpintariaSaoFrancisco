import { useMemo } from "react";
import { PAGE_HEIGHT, PAGE_PADDING, PAGE_WIDTH } from "../../constants/pagina";
import type { ModoDocumento, Orcamento, Pagina, Totais } from "../../types/orcamento";
import type { AcoesDocumento } from "./acoes";
import { BlocoTotais } from "./BlocoTotais";
import { Cabecalho } from "./Cabecalho";
import { InfoCliente } from "./InfoCliente";
import { Rodape } from "./Rodape";
import { Colunas, LinhaItem, TabelaHead } from "./TabelaItens";

interface DocumentoProps {
  modo: ModoDocumento;
  orcamento: Orcamento;
  totais: Totais;
  paginas: Pagina[];
  acoes?: AcoesDocumento;
  /** Só na tela: escala visual da folha. */
  escala?: number;
  linhaSelecionada?: string | null;
  onSelecionarLinha?: (id: string) => void;
}

/** As folhas A4 do orçamento. O mesmo componente é usado na tela (edição) e no PDF (impressão). */
export function Documento({
  modo,
  orcamento,
  totais,
  paginas,
  acoes,
  escala = 1,
  linhaSelecionada = null,
  onSelecionarLinha,
}: DocumentoProps) {
  const itensPorId = useMemo(
    () => new Map(orcamento.itens.map((item) => [item.id, item])),
    [orcamento.itens],
  );

  const folha = (pagina: Pagina, idx: number) => (
    <div
      data-pagina={idx}
      style={{
        width: PAGE_WIDTH,
        height: PAGE_HEIGHT,
        padding: PAGE_PADDING,
        transform: escala !== 1 ? `scale(${escala})` : undefined,
        transformOrigin: "top left",
      }}
      className="bg-white shadow-2xl flex flex-col font-sans text-gray-800"
    >
      <div
        className={`flex-1 flex flex-col${modo === "impressao" ? " overflow-hidden" : ""}`}
      >
        {idx === 0 && <Cabecalho />}
        {idx === 0 && (
          <InfoCliente
            modo={modo}
            cliente={orcamento.cliente}
            referencia={orcamento.referencia}
            dataEmissao={orcamento.dataEmissao}
            acoes={acoes}
          />
        )}

        {pagina.linhas.length > 0 && (
          <table className="w-full text-left text-sm table-fixed mb-2">
            <Colunas />
            <TabelaHead />
            <tbody className="divide-y divide-gray-100">
              {pagina.linhas.map((linha) => {
                const item = itensPorId.get(linha.itemId);
                if (!item) return null;
                return (
                  <LinhaItem
                    key={linha.itemId}
                    modo={modo}
                    item={item}
                    inicio={linha.inicio}
                    fim={linha.fim}
                    continuacao={linha.continuacao}
                    dividida={linha.dividida}
                    acoes={acoes}
                    selecionada={linhaSelecionada === item.id}
                    onSelect={() => onSelecionarLinha?.(item.id)}
                  />
                );
              })}
            </tbody>
          </table>
        )}

        {(pagina.resumo || pagina.observacao) && (
          <BlocoTotais
            modo={modo}
            totais={totais}
            descontoPorcentagem={orcamento.descontoPorcentagem}
            pagamento={orcamento.pagamento}
            pagamentoAtivo={orcamento.pagamentoAtivo}
            observacao={orcamento.observacao}
            observacaoAtiva={orcamento.observacaoAtiva}
            mostrarResumo={pagina.resumo}
            trechoObservacao={pagina.observacao}
            acoes={acoes}
          />
        )}
      </div>
      <Rodape />
    </div>
  );

  if (modo === "impressao") {
    return <>{paginas.map((pagina, idx) => <div key={idx}>{folha(pagina, idx)}</div>)}</>;
  }

  return (
    <>
      {paginas.map((pagina, idx) => (
        <div key={idx} className="mb-8 last:mb-4" onClick={(e) => e.stopPropagation()}>
          <div
            className="flex items-center gap-3 mb-2 text-xs text-gray-400 select-none print:hidden"
            style={{ width: PAGE_WIDTH * escala }}
          >
            <span className="font-semibold">
              Página {idx + 1}
              {paginas.length > 1 ? ` de ${paginas.length}` : ""}
            </span>
            <div className="flex-1 border-t border-dashed border-gray-300" />
          </div>
          <div
            style={{
              width: PAGE_WIDTH * escala,
              height: PAGE_HEIGHT * escala,
              overflow: "hidden",
            }}
          >
            {folha(pagina, idx)}
          </div>
        </div>
      ))}
    </>
  );
}
