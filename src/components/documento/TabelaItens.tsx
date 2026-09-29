import type { Item, ModoDocumento } from "../../types/orcamento";
import {
  formatarDecimal,
  formatarMoeda,
  formatarNumero,
  parseNumeroBR,
  totalItem,
} from "../../lib/calculos";
import { CampoEditavel } from "./CampoEditavel";
import type { AcoesDocumento } from "./acoes";
import { useFaixaEditavel } from "./useFaixaEditavel";

export function Colunas() {
  return (
    <colgroup>
      <col style={{ width: "42%" }} />
      <col style={{ width: "12%" }} />
      <col style={{ width: "23%" }} />
      <col style={{ width: "23%" }} />
    </colgroup>
  );
}

export function TabelaHead() {
  return (
    <thead>
      <tr className="border-b-2 border-amber-900 text-xs font-bold text-amber-950 uppercase">
        <th className="py-3 pr-2">Descrição</th>
        <th className="py-3 text-center">Qntd.</th>
        <th className="py-3 text-center">Preço</th>
        <th className="py-3 text-center">Total</th>
      </tr>
    </thead>
  );
}

interface LinhaItemProps {
  modo: ModoDocumento;
  item: Item;
  /** Trecho da descrição exibido nesta linha (a descrição pode continuar em outra página). */
  inicio?: number;
  fim?: number;
  continuacao?: boolean;
  dividida?: boolean;
  selecionada?: boolean;
  onSelect?: () => void;
  acoes?: AcoesDocumento;
  ref?: React.Ref<HTMLTableRowElement>;
}

export function LinhaItem({
  modo,
  item,
  inicio = 0,
  fim = item.descricao.length,
  continuacao = false,
  dividida = false,
  selecionada = false,
  onSelect,
  acoes,
  ref,
}: LinhaItemProps) {
  const edicao = modo === "edicao" && acoes;
  const descricao = useFaixaEditavel(inicio, fim, (i, f, texto) =>
    acoes?.editarDescricao(item.id, i, f, texto),
  );

  return (
    <tr
      ref={ref}
      data-item-id={item.id}
      onClick={
        edicao
          ? (e) => {
              e.stopPropagation();
              onSelect?.();
            }
          : undefined
      }
      className={`${selecionada ? "bg-amber-50 align-middle" : "align-middle"}${
        edicao ? " group" : ""
      }`}
    >
      <td className="py-3 pl-2 pr-3 align-middle">
        <CampoEditavel
          modo={modo}
          valor={item.descricao.slice(inicio, fim)}
          onChange={edicao ? descricao.onChange : undefined}
          onFocus={descricao.onFocus}
          onBlur={descricao.onBlur}
          multilinha
          pausarPaginacao={dividida}
          placeholder={continuacao ? undefined : "Descrição do serviço/produto..."}
          className=" w-full bg-transparent p-1 text-gray-800 leading-relaxed text-sm block whitespace-pre-wrap wrap-break-word overflow-wrap-anywhere "
        />
      </td>

      <td className="py-3 text-center align-middle px-1">
        {!continuacao && (
          <CampoEditavel
            modo={modo}
            valor={formatarNumero(item.quantidade)}
            onChange={
              edicao
                ? (t) => acoes.atualizarItem(item.id, "quantidade", parseNumeroBR(t))
                : undefined
            }
            selecionarAoFocar
            inputMode="decimal"
            className="w-full min-w-0 text-center p-1"
          />
        )}
      </td>

      <td className="py-3 text-center align-middle px-1">
        {!continuacao && (
          <div className="flex items-center justify-center whitespace-nowrap">
            <span className="text-sm font-medium text-gray-800 mr-1">R$</span>
            <CampoEditavel
              modo={modo}
              valor={formatarDecimal(item.preco || 0)}
              onChange={
                edicao
                  ? (t) => acoes.atualizarItem(item.id, "preco", parseNumeroBR(t))
                  : undefined
              }
              selecionarAoFocar
              inputMode="decimal"
              className="font-medium text-gray-800 whitespace-nowrap"
            />
          </div>
        )}
      </td>

      <td
        className={`py-3 text-center font-medium text-gray-800 align-middle whitespace-nowrap px-1${
          edicao ? " relative" : ""
        }`}
      >
        {!continuacao && formatarMoeda(totalItem(item))}

        {edicao && !continuacao && (
          // Fica na margem direita da folha, fora do fluxo: não altera as colunas.
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              acoes.removerItem(item.id);
            }}
            className={`absolute top-1/2 -translate-y-1/2 -right-11 w-8 h-8 flex items-center justify-center rounded-full font-bold transition cursor-pointer print:hidden ${
              selecionada
                ? "opacity-100 text-red-500 bg-red-50"
                : "text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100"
            }`}
            title="Remover"
          >
            ✕
          </button>
        )}
      </td>
    </tr>
  );
}
