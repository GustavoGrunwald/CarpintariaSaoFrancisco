import { useCallback, useEffect, useMemo, useState } from "react";
import type { ResumoOrcamento } from "../types/orcamento";
import { listarOrcamentos } from "../lib/api";

export interface GrupoCliente {
  cliente: string;
  orcamentos: ResumoOrcamento[];
}

/** Histórico de orçamentos salvos, com busca por cliente (debounce) e agrupamento. */
export function useHistorico() {
  const [busca, setBusca] = useState("");
  const [orcamentos, setOrcamentos] = useState<ResumoOrcamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    const timer = setTimeout(async () => {
      setCarregando(true);
      try {
        setOrcamentos(await listarOrcamentos(busca.trim(), controle.signal));
        setErro(null);
      } catch (e) {
        if (!controle.signal.aborted) {
          console.error("Erro ao carregar histórico:", e);
          setErro("Não foi possível carregar o histórico.");
        }
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    }, busca ? 300 : 0);

    return () => {
      clearTimeout(timer);
      controle.abort();
    };
  }, [busca, versao]);

  const grupos = useMemo<GrupoCliente[]>(() => {
    const porCliente = new Map<string, ResumoOrcamento[]>();
    for (const o of orcamentos) {
      const nome = o.cliente.trim() || "Sem nome";
      const chave = nome.toLocaleLowerCase("pt-BR");
      const grupo = porCliente.get(chave);
      if (grupo) grupo.push(o);
      else porCliente.set(chave, [o]);
    }
    return Array.from(porCliente.values(), (lista) => ({
      cliente: lista[0].cliente.trim() || "Sem nome",
      orcamentos: lista,
    }));
  }, [orcamentos]);

  /** Próxima referência numérica sugerida para um orçamento novo. */
  const proximaReferencia = useMemo(() => {
    const numeros = orcamentos
      .map((o) => Number(o.referencia))
      .filter((n) => Number.isInteger(n) && n > 0);
    return String(numeros.length > 0 ? Math.max(...numeros) + 1 : 1);
  }, [orcamentos]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  return { busca, setBusca, grupos, carregando, erro, proximaReferencia, recarregar };
}
