import { forwardRef } from "react";

interface Item {
  id: string;
  descricao: string;
  quantidade: number;
  preco: number;
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function TextArea({ value }: { value: string }) {
  return (
    <div className=" w-full bg-transparent p-1 text-gray-800 leading-relaxed text-sm block whitespace-pre-wrap wrap-break-word overflow-wrap-anywhere ">
      {value}
    </div>
  );
}

export function InfoCliente({
  cliente,
  referencia,
  dataEmissao,
}: {
  cliente: string;
  referencia: string;
  dataEmissao: string;
}) {
  return (
    <div className="mb-8 text-sm">
      <div className="space-y-3 p-4 rounded-lg flex w-full justify-between">
        <div className="min-w-0">
          <span className="block text-xs uppercase font-bold text-gray-700">
            Cliente
          </span>

          <div className=" font-semibold text-gray-800 max-w-full wrap-break-word overflow-wrap-anywhere ">
            {cliente}
          </div>
        </div>

        <div className="min-w-0">
          <span className="block text-xs uppercase font-bold text-gray-500">
            Referência
          </span>

          <div
            className="
              text-gray-700 max-w-full wrap-break-word overflow-wrap-anywhere
            "
          >
            {referencia}
          </div>
        </div>

        <div>
          <span className="block text-xs uppercase font-bold text-gray-500">
            Data de emissão
          </span>

          <p className="text-gray-700">{dataEmissao}</p>
        </div>
      </div>
    </div>
  );
}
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

export const LinhaItem = forwardRef<
  HTMLTableRowElement,
  {
    item: Item;
    selecionada?: boolean;
  }
>(function LinhaItem({ item, selecionada = false }, ref) {
  const totalItem = Number(item.quantidade || 0) * Number(item.preco || 0);

  return (
    <tr
      ref={ref}
      className={selecionada ? "bg-amber-50 align-middle" : "align-middle"}
    >
      <td className="py-3 pl-2 pr-3 align-middle">
        <TextArea value={item.descricao} />
      </td>

      <td className="py-3 text-center align-middle px-1">
        <div className="w-full min-w-0 text-center p-1">{item.quantidade}</div>
      </td>

      <td className="py-3 text-center align-middle px-1">
        <div className="flex items-center justify-center whitespace-nowrap">
          <span className="text-sm font-medium text-gray-800 mr-1">R$</span>
          <div className="font-medium text-gray-800 whitespace-nowrap">
            {Number(item.preco || 0).toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        </div>
      </td>

      <td className="py-3 text-center font-medium text-gray-800 align-middle whitespace-nowrap px-1">
        {formatarMoeda(totalItem)}
      </td>
    </tr>
  );
});

export function BlocoTotais({
  subtotal,
  descontoPorcentagem,
  totalGeral,
  observacao,
  pagamento,
}: {
  subtotal: number;
  descontoPorcentagem: number;
  totalGeral: number;
  observacao: string;
  pagamento: string;
}) {
  return (
    <div className="flex flex-col gap-10 w-full">
      <div className="flex items-center justify-center mb-2">
        <div className="flex flex-row items-baseline mr-4 pr-4 gap-1 justify-center w-full min-w-0">
          <p className="text-xs font-bold text-amber-950 uppercase whitespace-nowrap">
            Forma de Pagamento:
          </p>

          <div className=" text-gray-800 leading-relaxed text-sm block p-0.5 flex-1 min-w-0 whitespace-pre-wrap wrap-break-word overflow-wrap-anywhere ">
            {pagamento}
          </div>
        </div>

        <div className="w-64 max-w-full space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal:</span>

            <span>{formatarMoeda(subtotal)}</span>
          </div>

          <div className="flex justify-between items-center text-gray-600">
            <span>Desconto (%):</span>

            <div className="w-16 text-right text-md p-0.5">
              {descontoPorcentagem}
            </div>
          </div>

          <div className="flex justify-between text-lg font-bold text-amber-950 border-t border-gray-300 pt-2">
            <span>Total:</span>

            <span>{formatarMoeda(totalGeral)}</span>
          </div>
        </div>
      </div>

      <div className="mr-4 w-[70%] pr-4">
        <p className="text-xs font-bold text-amber-950 uppercase">
          Observações:
        </p>

        <div className=" w-full bg-transparent text-gray-800 leading-relaxed text-sm block p-0.5 whitespace-pre-wrap wrap-break-word overflow-wrap-anywhere ">
          {observacao}
        </div>
      </div>
    </div>
  );
}
