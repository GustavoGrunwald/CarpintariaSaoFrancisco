/** Resultado da entrega do arquivo ao usuário. */
export type Entrega = "compartilhado" | "baixado" | "cancelado";

export function nomeArquivoPdf(cliente: string) {
  const nome = cliente.trim() || "Cliente";
  const seguro = nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "_");
  return `Orcamento_${seguro || "Cliente"}.pdf`;
}

const proximoQuadro = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** Espera o React montar as páginas, as fontes e as imagens ficarem prontas. */
async function aguardarRenderizacao(paginas: HTMLElement[]) {
  await proximoQuadro();
  await proximoQuadro();
  await document.fonts?.ready;
  const imagens = paginas.flatMap((p) => Array.from(p.querySelectorAll("img")));
  await Promise.all(imagens.map((img) => img.decode().catch(() => undefined)));
}

/** Captura cada folha (já paginada e sem escala) como uma página A4 do PDF. */
export async function gerarPdf(paginas: HTMLElement[]): Promise<Blob> {
  if (paginas.length === 0) throw new Error("Nenhuma página para exportar.");

  const [{ snapdom }, { jsPDF }] = await Promise.all([
    import("@zumer/snapdom"),
    import("jspdf"),
    aguardarRenderizacao(paginas),
  ]);

  const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4", compress: true });
  const largura = pdf.internal.pageSize.getWidth();
  const altura = pdf.internal.pageSize.getHeight();

  for (const [indice, pagina] of paginas.entries()) {
    const captura = await snapdom(pagina, {
      scale: 2,
      dpr: 1,
      backgroundColor: "#ffffff",
    });
    const canvas = await captura.toCanvas();
    if (indice > 0) pdf.addPage();
    pdf.addImage(
      canvas.toDataURL("image/jpeg", 0.92),
      "JPEG",
      0,
      0,
      largura,
      altura,
      undefined,
      "FAST",
    );
  }

  return pdf.output("blob");
}

/** Compartilha no celular (share sheet) ou baixa o arquivo no computador. */
export async function entregarPdf(blob: Blob, nomeArquivo: string): Promise<Entrega> {
  const arquivo = new File([blob], nomeArquivo, { type: "application/pdf" });
  const dispositivoToque = window.matchMedia?.("(pointer: coarse)").matches;

  if (dispositivoToque && navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo] });
      return "compartilhado";
    } catch (erro) {
      if (erro instanceof Error && erro.name === "AbortError") return "cancelado";
      // Outros erros (ex.: ativação do usuário expirou): cai para o download.
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "baixado";
}
