// Sem imports: este módulo também é usado pelas funções da API (/api).

export interface Totais {
  subtotal: number;
  valorDesconto: number;
  total: number;
}

interface Valores {
  quantidade: number;
  preco: number;
}

export function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatarDecimal(valor: number) {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatarNumero(valor: number) {
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

/** Converte texto no formato brasileiro ("1.234,50", "R$ 10,5", "12") para número. */
export function parseNumeroBR(texto: string): number {
  const limpo = texto.replace(/[R$\s]/g, "");
  if (!limpo) return 0;

  let normalizado = limpo;
  if (limpo.includes(",")) {
    normalizado = limpo.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
    normalizado = limpo.replace(/\./g, "");
  }

  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : 0;
}

export function arredondar(valor: number) {
  return Math.round(valor * 100) / 100;
}

export function limitar(valor: number, min: number, max: number) {
  return Math.min(max, Math.max(min, valor));
}

export function totalItem(item: Valores) {
  return arredondar((item.quantidade || 0) * (item.preco || 0));
}

export function calcularTotais(
  itens: Valores[],
  descontoPorcentagem: number,
): Totais {
  const subtotal = arredondar(itens.reduce((acc, i) => acc + totalItem(i), 0));
  const valorDesconto = arredondar(
    (subtotal * limitar(descontoPorcentagem || 0, 0, 100)) / 100,
  );
  return { subtotal, valorDesconto, total: arredondar(subtotal - valorDesconto) };
}

export function hojeISO() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export function formatarData(iso: string) {
  const [ano, mes, dia] = iso.slice(0, 10).split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : iso;
}
