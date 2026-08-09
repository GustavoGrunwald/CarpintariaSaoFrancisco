import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { LinhaItem } from "./components/TableComponents";
import {
  BlocoTotais,
  Cabecalho,
  Colunas,
  InfoCliente,
  Rodape,
  TabelaHead,
} from "./components/LayoutComponents";

interface Item {
  id: string;
  descricao: string;
  quantidade: number;
  preco: number;
}

const PAGE_WIDTH = 750;
const PAGE_HEIGHT = Math.round((PAGE_WIDTH * 297) / 210);
const PAGE_PADDING = 48;
const PAGE_CONTENT_HEIGHT = PAGE_HEIGHT - PAGE_PADDING * 2;

function computeDisplayScale() {
  if (typeof window === "undefined") return 1;
  const disponivel = window.innerWidth - 32;
  return Math.min(1, disponivel / PAGE_WIDTH);
}

interface Pagina {
  itemIds: string[];
  comTotais: boolean;
}

const STORAGE_KEY = "orcamento-carpintaria:v1";

interface DadosSalvos {
  cliente: string;
  referencia: string;
  descontoPorcentagem: number;
  itens: Item[];
}

function carregarDadosSalvos(): DadosSalvos | null {
  try {
    const bruto = localStorage.getItem(STORAGE_KEY);
    return bruto ? (JSON.parse(bruto) as DadosSalvos) : null;
  } catch {
    return null;
  }
}

const ITEM_INICIAL: Item = {
  id: "1",
  descricao: "",
  quantidade: 1,
  preco: 100,
};

export default function App() {
  const dadosSalvos = carregarDadosSalvos();

  const [cliente, setCliente] = useState(dadosSalvos?.cliente ?? "Cliente");
  const [referencia, setReferencia] = useState(dadosSalvos?.referencia ?? "1");
  const [dataEmissao] = useState(new Date().toLocaleDateString("pt-BR"));
  const [descontoPorcentagem, setDescontoPorcentagem] = useState<number>(
    dadosSalvos?.descontoPorcentagem ?? 0,
  );
  const [linhaSelecionada, setLinhaSelecionada] = useState<string | null>(null);

  const [itens, setItens] = useState<Item[]>(
    dadosSalvos?.itens ?? [ITEM_INICIAL],
  );

  useEffect(() => {
    const dados: DadosSalvos = {
      cliente,
      referencia,
      descontoPorcentagem,
      itens,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
  }, [cliente, referencia, descontoPorcentagem, itens]);

  const [paginas, setPaginas] = useState<Pagina[]>([
    { itemIds: ["1"], comTotais: true },
  ]);

  const [displayScale, setDisplayScale] = useState<number>(computeDisplayScale);
  useEffect(() => {
    const aoRedimensionar = () => setDisplayScale(computeDisplayScale());
    window.addEventListener("resize", aoRedimensionar);
    return () => window.removeEventListener("resize", aoRedimensionar);
  }, []);
  const headerRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const theadRef = useRef<HTMLDivElement>(null);
  const totaisRef = useRef<HTMLDivElement>(null);
  const rodapeRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Map<string, HTMLTableRowElement>>(new Map());
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const atualizarItem = (
    id: string,
    campo: keyof Item,
    valor: string | number,
  ) => {
    setItens((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [campo]: valor } : item)),
    );
  };

  const adicionarLinha = () => {
    setItens((prev) => [
      ...prev,
      { id: crypto.randomUUID(), descricao: "", quantidade: 1, preco: 0 },
    ]);
  };

  const removerLinha = (id: string) => {
    setItens((prev) => prev.filter((item) => item.id !== id));
    setLinhaSelecionada((atual) => (atual === id ? null : atual));
  };

  const subtotal = itens.reduce(
    (acc, item) => acc + Number(item.quantidade || 0) * Number(item.preco || 0),
    0,
  );
  const valorDesconto = (subtotal * descontoPorcentagem) / 100;
  const totalGeral = subtotal - valorDesconto;

  function paginasIguais(a: Pagina[], b: Pagina[]) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i].comTotais !== b[i].comTotais) return false;
      if (a[i].itemIds.length !== b[i].itemIds.length) return false;
      for (let j = 0; j < a[i].itemIds.length; j++) {
        if (a[i].itemIds[j] !== b[i].itemIds[j]) return false;
      }
    }
    return true;
  }
  useLayoutEffect(() => {
    const headerH = headerRef.current?.offsetHeight ?? 0;
    const infoH = infoRef.current?.offsetHeight ?? 0;
    const theadH = theadRef.current?.offsetHeight ?? 0;
    const totaisH = totaisRef.current?.offsetHeight ?? 0;
    const rodapeH = rodapeRef.current?.offsetHeight ?? 0;

    const espacoDisponivel = (primeiraPagina: boolean) => {
      let base = PAGE_CONTENT_HEIGHT - rodapeH - theadH;
      if (primeiraPagina) base -= headerH + infoH;
      return base;
    };

    const novasPaginas: Pagina[] = [];
    let itemIdsAtual: string[] = [];
    let usados = 0;
    let disponivel = espacoDisponivel(true);

    for (const item of itens) {
      const altura = rowRefs.current.get(item.id)?.offsetHeight ?? 40;

      if (itemIdsAtual.length > 0 && usados + altura > disponivel) {
        novasPaginas.push({ itemIds: itemIdsAtual, comTotais: false });
        itemIdsAtual = [];
        usados = 0;
        disponivel = espacoDisponivel(false);
      }

      itemIdsAtual.push(item.id);
      usados += altura;
    }
    const cabemTotais = usados + totaisH <= disponivel;
    novasPaginas.push({ itemIds: itemIdsAtual, comTotais: cabemTotais });
    if (!cabemTotais) {
      novasPaginas.push({ itemIds: [], comTotais: true });
    }

    queueMicrotask(() => {
      setPaginas((atual) =>
        paginasIguais(atual, novasPaginas) ? atual : novasPaginas,
      );
    });
  }, [[itens, cliente, referencia, descontoPorcentagem]]);

  const exportarParaPDF = async () => {
    const elementos = pageRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (elementos.length === 0) return;

    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < elementos.length; i++) {
        const el = elementos[i];
        const transformOriginal = el.style.transform;

        try {
          el.style.transform = "none";
          const canvas = await html2canvas(el, { scale: 2, useCORS: true });
          const imgData = canvas.toDataURL("image/png");

          if (i > 0) pdf.addPage();
          pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        } finally {
          el.style.transform = transformOriginal;
        }
      }

      // 1. Formatação do Nome do Cliente e Mensagem Formal
      const nomeCliente = cliente ? cliente.trim() : "Cliente";

      // Nome do arquivo limpo
      const nomeArquivo = `Orcamento_${nomeCliente.replace(/\s+/g, "_")}.pdf`;

      // Mensagem formal que vai no corpo do compartilhamento (WhatsApp, E-mail, etc)
      const mensagemFormal = `Orçamento para ${nomeCliente}`;

      const blob = pdf.output("blob");

      // 2. Construtor do File com 'lastModified' (Essencial para o Android/Samsung não renomear)
      const arquivo = new File([blob], nomeArquivo, {
        type: "application/pdf",
        lastModified: Date.now(),
      });

      const shareData: ShareData = {
        files: [arquivo],
        title: mensagemFormal,
        text: mensagemFormal,
      };

      // 3. Compartilhamento Nativo
      if (navigator.canShare && navigator.canShare(shareData)) {
        try {
          await navigator.share(shareData);
          return; // Sucesso no compartilhamento!
        } catch (erroCompartilhar) {
          if ((erroCompartilhar as Error).name === "AbortError") {
            return; // Usuário cancelou
          }
        }
      }

      // Fallback: Download
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = nomeArquivo;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
    }
  };
  return (
    <div
      className="min-h-screen bg-gray-200 p-4 sm:p-8 flex flex-col items-center"
      onClick={() => setLinhaSelecionada(null)}
    >
      <button
        onClick={exportarParaPDF}
        className="mb-6 px-6 py-2.5 bg-amber-900 text-white font-medium rounded-lg shadow hover:bg-amber-800 transition print:hidden"
      >
        Exportar para PDF
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          adicionarLinha();
        }}
        className="px-6 py-2.5 mb-3 border-2 border-dashed border-gray-400 bg-white/50 text-gray-500 hover:border-amber-900 hover:text-amber-900 font-medium rounded-lg transition print:hidden"
      >
        + Adicionar Item
      </button>
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: 0,
          left: -99999,
          width: PAGE_WIDTH,
          visibility: "hidden",
          pointerEvents: "none",
        }}
      >
        <div ref={headerRef}>
          <Cabecalho />
        </div>
        <div ref={infoRef}>
          <InfoCliente
            cliente={cliente}
            setCliente={setCliente}
            referencia={referencia}
            setReferencia={setReferencia}
            dataEmissao={dataEmissao}
          />
        </div>
        <div ref={theadRef}>
          <table className="w-full text-left text-sm table-fixed">
            <Colunas />
            <TabelaHead />
          </table>
        </div>
        <table className="w-full text-left text-sm table-fixed">
          <Colunas />
          <tbody>
            {itens.map((item) => (
              <LinhaItem
                key={item.id}
                item={item}
                onChange={atualizarItem}
                onRemove={removerLinha}
                ref={(el) => {
                  if (el) rowRefs.current.set(item.id, el);
                  else rowRefs.current.delete(item.id);
                }}
              />
            ))}
          </tbody>
        </table>
        <div ref={totaisRef}>
          <BlocoTotais
            subtotal={subtotal}
            descontoPorcentagem={descontoPorcentagem}
            setDescontoPorcentagem={setDescontoPorcentagem}
            totalGeral={totalGeral}
          />
        </div>
        <div ref={rodapeRef}>
          <Rodape />
        </div>
      </div>

      {paginas.map((pagina, idx) => (
        <div
          key={idx}
          className="mb-8 last:mb-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="flex items-center gap-3 mb-2 text-xs text-gray-400 select-none print:hidden"
            style={{ width: PAGE_WIDTH * displayScale }}
          >
            <span className="font-semibold">
              Página {idx + 1}
              {paginas.length > 1 ? ` de ${paginas.length}` : ""}
            </span>
            <div className="flex-1 border-t border-dashed border-gray-300" />
          </div>
          <div
            style={{
              width: PAGE_WIDTH * displayScale,
              height: PAGE_HEIGHT * displayScale,
              overflow: "hidden",
            }}
          >
            <div
              ref={(el) => {
                pageRefs.current[idx] = el;
              }}
              style={{
                width: PAGE_WIDTH,
                height: PAGE_HEIGHT,
                padding: PAGE_PADDING,
                transform: `scale(${displayScale})`,
                transformOrigin: "top left",
              }}
              className="bg-white shadow-2xl flex flex-col font-sans text-gray-800"
            >
              <div className="flex-1 flex flex-col overflow-hidden">
                {idx === 0 && <Cabecalho />}
                {idx === 0 && (
                  <InfoCliente
                    cliente={cliente}
                    setCliente={setCliente}
                    referencia={referencia}
                    setReferencia={setReferencia}
                    dataEmissao={dataEmissao}
                  />
                )}

                {pagina.itemIds.length > 0 && (
                  <table className="w-full text-left text-sm table-fixed mb-2">
                    <Colunas />
                    <TabelaHead />
                    <tbody className="divide-y divide-gray-100">
                      {pagina.itemIds.map((id) => {
                        const item = itens.find((i) => i.id === id);
                        if (!item) return null;
                        return (
                          <LinhaItem
                            key={id}
                            item={item}
                            onChange={atualizarItem}
                            onRemove={removerLinha}
                            selecionada={linhaSelecionada === id}
                            onSelect={() => setLinhaSelecionada(id)}
                          />
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {pagina.comTotais && (
                  <BlocoTotais
                    subtotal={subtotal}
                    descontoPorcentagem={descontoPorcentagem}
                    setDescontoPorcentagem={setDescontoPorcentagem}
                    totalGeral={totalGeral}
                  />
                )}
              </div>

              <Rodape />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
