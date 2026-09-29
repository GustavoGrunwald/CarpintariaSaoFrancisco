import type { ModoDocumento } from "../../types/orcamento";
import { formatarData } from "../../lib/calculos";
import { CampoEditavel } from "./CampoEditavel";
import type { AcoesDocumento } from "./acoes";

export function InfoCliente({
  modo,
  cliente,
  referencia,
  dataEmissao,
  acoes,
}: {
  modo: ModoDocumento;
  cliente: string;
  referencia: string;
  dataEmissao: string;
  acoes?: AcoesDocumento;
}) {
  return (
    <div className="mb-8 text-sm">
      <div className="space-y-3 p-4 rounded-lg flex w-full justify-between">
        <div className="min-w-0">
          <span className="block text-xs uppercase font-bold text-gray-700">
            Cliente
          </span>

          <CampoEditavel
            modo={modo}
            valor={cliente}
            onChange={acoes?.setCliente}
            placeholder="Cliente..."
            className=" font-semibold text-gray-800 max-w-full wrap-break-word overflow-wrap-anywhere "
          />
        </div>

        <div className="min-w-0">
          <span className="block text-xs uppercase font-bold text-gray-500">
            Referência
          </span>

          <CampoEditavel
            modo={modo}
            valor={referencia}
            onChange={acoes?.setReferencia}
            placeholder="Referência"
            className="
              text-gray-700 max-w-full wrap-break-word overflow-wrap-anywhere
            "
          />
        </div>

        <div>
          <span className="block text-xs uppercase font-bold text-gray-500">
            Data de emissão
          </span>

          <p className="text-gray-700">{formatarData(dataEmissao)}</p>
        </div>
      </div>
    </div>
  );
}
