import { PAGE_PADDING, PAGE_WIDTH, SONDA_ID, VAZIO } from "../../constants/pagina";
import type { Orcamento, Totais } from "../../types/orcamento";
import { BlocoTotais } from "./BlocoTotais";
import { Cabecalho } from "./Cabecalho";
import { InfoCliente } from "./InfoCliente";
import { Rodape } from "./Rodape";
import { Colunas, LinhaItem, TabelaHead } from "./TabelaItens";


/**
 * Renderiza, fora da tela e sem escala, todo o orçamento no layout de impressão
 * em fluxo contínuo. `usePaginacao` mede estes elementos para decidir as quebras.
 * Campos vazios recebem um espaço para medir como uma linha (o que coincide com o
 * placeholder da tela e nunca subestima a altura do PDF).
 */
export function ArvoreMedicao({
  orcamento,
  totais,
  ref,
}: {
  orcamento: Orcamento;
  totais: Totais;
  ref: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: -10000,
        width: PAGE_WIDTH,
        visibility: "hidden",
        pointerEvents: "none",
      }}
    >
      <div
        style={{ width: PAGE_WIDTH, padding: PAGE_PADDING }}
        className="bg-white flex flex-col font-sans text-gray-800"
      >
        <div data-medir="conteudo" className="flex-1 flex flex-col">
          <Cabecalho />
          <InfoCliente
            modo="impressao"
            cliente={orcamento.cliente || VAZIO}
            referencia={orcamento.referencia || VAZIO}
            dataEmissao={orcamento.dataEmissao}
          />

          <table
            data-medir="tabela"
            className="w-full text-left text-sm table-fixed mb-2"
          >
            <Colunas />
            <TabelaHead />
            <tbody className="divide-y divide-gray-100">
              {orcamento.itens.map((item) => (
                <LinhaItem
                  key={item.id}
                  modo="impressao"
                  item={{ ...item, descricao: item.descricao || VAZIO }}
                />
              ))}
              <LinhaItem
                modo="impressao"
                item={{ id: SONDA_ID, descricao: "", quantidade: 1, preco: 0 }}
              />
            </tbody>
          </table>

          <div data-medir="totais">
            <BlocoTotais
              modo="impressao"
              totais={totais}
              descontoPorcentagem={orcamento.descontoPorcentagem}
              pagamento={orcamento.pagamento}
              pagamentoAtivo={orcamento.pagamentoAtivo}
              observacao={orcamento.observacao}
              observacaoAtiva={orcamento.observacaoAtiva}
              mostrarResumo
              trechoObservacao={{
                inicio: 0,
                fim: orcamento.observacao.length,
                continuacao: false,
                dividida: false,
              }}
            />
          </div>

          <div data-medir="sonda-observacao">
            <BlocoTotais
              modo="impressao"
              totais={totais}
              descontoPorcentagem={0}
              pagamento=""
              pagamentoAtivo={false}
              observacao=""
              observacaoAtiva={false}
              mostrarResumo={false}
              trechoObservacao={{ inicio: 0, fim: 0, continuacao: false, dividida: false }}
            />
          </div>
        </div>

        <div data-medir="rodape">
          <Rodape />
        </div>
      </div>
    </div>
  );
}

