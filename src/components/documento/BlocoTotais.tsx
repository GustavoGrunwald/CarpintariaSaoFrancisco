import type { ModoDocumento, Totais, Trecho } from "../../types/orcamento";
import {
  formatarMoeda,
  formatarNumero,
  limitar,
  parseNumeroBR,
} from "../../lib/calculos";
import { CampoEditavel } from "./CampoEditavel";
import type { AcoesDocumento } from "./acoes";
import { useFaixaEditavel } from "./useFaixaEditavel";

interface BlocoTotaisProps {
  modo: ModoDocumento;
  totais: Totais;
  descontoPorcentagem: number;
  pagamento: string;
  pagamentoAtivo: boolean;
  observacao: string;
  observacaoAtiva: boolean;
  /** Mostra a parte de pagamento + totais. */
  mostrarResumo: boolean;
  /** Trecho das observações exibido nesta página (null = não exibe). */
  trechoObservacao: (Trecho & { dividida: boolean }) | null;
  acoes?: AcoesDocumento;
}

/**
 * Totais + observações. As duas partes podem ficar em páginas diferentes
 * (e as observações podem continuar em várias páginas) sem mudar a marcação do PDF.
 */
export function BlocoTotais({
  modo,
  totais,
  descontoPorcentagem,
  pagamento,
  pagamentoAtivo,
  observacao,
  observacaoAtiva,
  mostrarResumo,
  trechoObservacao,
  acoes,
}: BlocoTotaisProps) {
  const edicao = modo === "edicao" && acoes;
  const inicioObs = trechoObservacao?.inicio ?? 0;
  const fimObs = trechoObservacao?.fim ?? observacao.length;
  const obs = useFaixaEditavel(inicioObs, fimObs, (i, f, texto) =>
    acoes?.editarObservacao(i, f, texto),
  );

  return (
    <div className="flex flex-col gap-10 w-full">
      {mostrarResumo && (
        <div data-bloco="resumo" className="flex items-center justify-center mb-2">
          <div className="flex flex-row items-baseline mr-4 pr-4 gap-1 justify-center w-full min-w-0">
            {/* Só aparece (na tela e no PDF) quando o carpinteiro ativa a forma de pagamento. */}
            <p className="text-xs font-bold text-amber-950 uppercase whitespace-nowrap">
              {pagamentoAtivo && "Forma de Pagamento:"}
            </p>

            <CampoEditavel
              modo={modo}
              valor={pagamento}
              onChange={edicao ? acoes.setPagamento : undefined}
              desabilitado={!pagamentoAtivo}
              multilinha
              className=" text-gray-800 leading-relaxed text-sm block p-0.5 flex-1 min-w-0 whitespace-pre-wrap wrap-break-word overflow-wrap-anywhere "
            />
          </div>

          <div className="w-64 max-w-full space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal:</span>

              <span>{formatarMoeda(totais.subtotal)}</span>
            </div>

            <div className="flex justify-between items-center text-gray-600">
              <span>Desconto (%):</span>

              <CampoEditavel
                modo={modo}
                valor={formatarNumero(descontoPorcentagem)}
                onChange={
                  edicao
                    ? (t) => acoes.setDesconto(limitar(parseNumeroBR(t), 0, 100))
                    : undefined
                }
                selecionarAoFocar
                inputMode="decimal"
                className="w-16 text-right text-md p-0.5"
              />
            </div>

            <div className="flex justify-between text-lg font-bold text-amber-950 border-t border-gray-300 pt-2">
              <span>Total:</span>

              <span>{formatarMoeda(totais.total)}</span>
            </div>
          </div>
        </div>
      )}

      {/* A paginação só gera trecho de observações quando o carpinteiro as ativa. */}
      {trechoObservacao && (
        <div data-bloco="observacao" className="mr-4 w-[70%] pr-4">
          {!trechoObservacao.continuacao && (
            <p className="text-xs font-bold text-amber-950 uppercase">
              Observações:
            </p>
          )}

          <CampoEditavel
            modo={modo}
            valor={observacao.slice(inicioObs, fimObs)}
            onChange={edicao ? obs.onChange : undefined}
            onFocus={obs.onFocus}
            onBlur={obs.onBlur}
            desabilitado={!observacaoAtiva}
            multilinha
            pausarPaginacao={trechoObservacao.dividida}
            className=" w-full bg-transparent text-gray-800 leading-relaxed text-sm block p-0.5 whitespace-pre-wrap wrap-break-word overflow-wrap-anywhere "
          />
        </div>
      )}
    </div>
  );
}
