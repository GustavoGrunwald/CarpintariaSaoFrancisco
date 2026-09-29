import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Orcamento, Pagina } from "../types/orcamento";
import { medir } from "../lib/medicao";
import { paginar, paginasIguais } from "../lib/paginacao";

const SELETOR_PAUSA = '[data-pausa-paginacao="true"]';

/**
 * Calcula as páginas a partir da ArvoreMedicao (ligada em `raizRef`).
 * As mesmas páginas são usadas na tela e no PDF.
 */
export function usePaginacao(orcamento: Orcamento) {
  const raizRef = useRef<HTMLDivElement>(null);
  const [paginas, setPaginas] = useState<Pagina[]>([]);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    const raiz = raizRef.current;
    const remedir = () => setVersao((v) => v + 1);

    // Mudanças de tamanho que não vêm do estado (ex.: fontes terminando de carregar).
    const observer = new ResizeObserver(remedir);
    if (raiz) observer.observe(raiz);
    document.fonts?.ready.then(remedir);

    // Repagina ao sair de um texto dividido entre páginas (a repaginação fica pausada nele).
    const aoSairDoFoco = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.closest(SELETOR_PAUSA)) remedir();
    };
    document.addEventListener("focusout", aoSairDoFoco);

    return () => {
      observer.disconnect();
      document.removeEventListener("focusout", aoSairDoFoco);
    };
  }, []);

  useLayoutEffect(() => {
    const raiz = raizRef.current;
    if (!raiz) return;
    if (document.activeElement?.closest(SELETOR_PAUSA)) return;

    const novas = paginar(orcamento, medir(raiz));
    // Medição do DOM → estado: precisa acontecer no layout effect, antes da pintura.
    setPaginas((atuais) => (paginasIguais(atuais, novas) ? atuais : novas));
  }, [orcamento, versao]);

  return { paginas, raizRef };
}
