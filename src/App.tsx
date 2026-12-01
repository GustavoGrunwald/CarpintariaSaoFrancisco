import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArvoreMedicao } from "./components/documento/ArvoreMedicao";
import { Documento } from "./components/documento/Documento";
import { HistoricoSidebar } from "./components/HistoricoSidebar";
import { Toolbar } from "./components/Toolbar";
import { useDisplayScale } from "./hooks/useDisplayScale";
import { useHistorico } from "./hooks/useHistorico";
import { apagarRascunho, useOrcamento } from "./hooks/useOrcamento";
import { usePaginacao } from "./hooks/usePaginacao";
import {
  buscarOrcamento,
  encerrarSessao,
  excluirOrcamento,
  salvarOrcamento,
} from "./lib/api";
import { calcularTotais } from "./lib/calculos";
import { entregarPdf, gerarPdf, nomeArquivoPdf } from "./lib/exportarPdf";

const CONFIRMAR_DESCARTE =
  "Há alterações que ainda não foram baixadas em PDF. Deseja descartá-las?";

const proximoQuadro = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export default function App({ onSair }: { onSair: () => void }) {
  const { orcamento, alterado, acoes } = useOrcamento();
  const totais = useMemo(
    () => calcularTotais(orcamento.itens, orcamento.descontoPorcentagem),
    [orcamento.itens, orcamento.descontoPorcentagem],
  );
  const { paginas, raizRef } = usePaginacao(orcamento);
  const escala = useDisplayScale();
  const historico = useHistorico();

  const [linhaSelecionada, setLinhaSelecionada] = useState<string | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const exportacaoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(timer);
  }, [aviso]);

  const exportar = async () => {
    if (exportando) return;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setExportando(true);

    try {
      await proximoQuadro();
      await proximoQuadro();
      const folhas = Array.from(
        exportacaoRef.current?.querySelectorAll<HTMLElement>("[data-pagina]") ?? [],
      );
      const blob = await gerarPdf(folhas);
      const entrega = await entregarPdf(blob, nomeArquivoPdf(orcamento.cliente));
      if (entrega === "cancelado") return;

      try {
        const id = await salvarOrcamento(orcamento);
        acoes.marcarSalvo(id);
        historico.recarregar();
      } catch (erro) {
        console.error("Erro ao salvar no histórico:", erro);
        setAviso("PDF gerado, mas não foi possível salvar no histórico.");
      }
    } catch (erro) {
      console.error("Erro ao gerar PDF:", erro);
      setAviso("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      setExportando(false);
    }
  };

  const fecharMenu = useCallback(() => setMenuAberto(false), []);

  const novoOrcamento = () => {
    if (alterado && !window.confirm(CONFIRMAR_DESCARTE)) return;
    acoes.novo(historico.proximaReferencia);
    setLinhaSelecionada(null);
    setMenuAberto(false);
  };

  const abrirOrcamento = async (id: string) => {
    if (id === orcamento.id && !alterado) {
      setMenuAberto(false);
      return;
    }
    if (alterado && !window.confirm(CONFIRMAR_DESCARTE)) return;
    try {
      acoes.carregar(await buscarOrcamento(id));
      setLinhaSelecionada(null);
      setMenuAberto(false);
    } catch (erro) {
      console.error("Erro ao abrir orçamento:", erro);
      setAviso("Não foi possível abrir o orçamento.");
    }
  };

  const excluir = async (id: string) => {
    if (!window.confirm("Excluir este orçamento do histórico?")) return;
    try {
      await excluirOrcamento(id);
      historico.recarregar();
    } catch (erro) {
      console.error("Erro ao excluir orçamento:", erro);
      setAviso("Não foi possível excluir o orçamento.");
    }
  };

  const sair = async () => {
    if (alterado && !window.confirm(CONFIRMAR_DESCARTE)) return;
    try {
      await encerrarSessao();
      apagarRascunho();
      onSair();
    } catch (erro) {
      console.error("Erro ao sair:", erro);
      setAviso("Não foi possível sair. Tente novamente.");
    }
  };

  const titulo = orcamento.id
    ? `${orcamento.cliente.trim() || "Sem nome"} · Ref. ${orcamento.referencia}${
        alterado ? " (alterado)" : ""
      }`
    : "Novo orçamento";

  return (
    <div
      className="min-h-screen bg-gray-200 p-4 sm:p-8 flex flex-col items-center"
      onClick={() => setLinhaSelecionada(null)}
    >
      <Toolbar
        escala={escala}
        titulo={titulo}
        observacaoAtiva={orcamento.observacaoAtiva}
        pagamentoAtivo={orcamento.pagamentoAtivo}
        exportando={exportando}
        onAbrirMenu={() => setMenuAberto(true)}
        onAdicionarItem={acoes.adicionarItem}
        onLimpar={acoes.limpar}
        onAlternarObservacao={acoes.alternarObservacao}
        onAlternarPagamento={acoes.alternarPagamento}
        onExportar={exportar}
      />

      <Documento
        modo="edicao"
        orcamento={orcamento}
        totais={totais}
        paginas={paginas}
        acoes={acoes.documento}
        escala={escala}
        linhaSelecionada={linhaSelecionada}
        onSelecionarLinha={setLinhaSelecionada}
      />

      <ArvoreMedicao ref={raizRef} orcamento={orcamento} totais={totais} />

      {exportando && (
        <div
          ref={exportacaoRef}
          aria-hidden="true"
          style={{ position: "fixed", top: 0, left: -10000, pointerEvents: "none" }}
        >
          <Documento
            modo="impressao"
            orcamento={orcamento}
            totais={totais}
            paginas={paginas}
          />
        </div>
      )}

      <HistoricoSidebar
        aberto={menuAberto}
        onFechar={fecharMenu}
        busca={historico.busca}
        onBuscar={historico.setBusca}
        grupos={historico.grupos}
        carregando={historico.carregando}
        erro={historico.erro}
        onRecarregar={historico.recarregar}
        orcamentoAtualId={orcamento.id}
        onNovo={novoOrcamento}
        onAbrir={abrirOrcamento}
        onExcluir={excluir}
        onSair={sair}
      />

      {aviso && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] px-4 py-2 rounded-lg bg-gray-900 text-white text-sm shadow-lg print:hidden"
        >
          {aviso}
        </div>
      )}
    </div>
  );
}
