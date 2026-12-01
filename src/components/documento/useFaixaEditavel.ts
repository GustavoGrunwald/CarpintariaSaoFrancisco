import { useRef } from "react";

export function useFaixaEditavel(
  inicio: number,
  fim: number,
  editar: (inicio: number, fim: number, texto: string) => void,
) {
  const faixa = useRef<{ inicio: number; fim: number } | null>(null);

  return {
    onFocus: () => {
      faixa.current = { inicio, fim };
    },
    onBlur: () => {
      faixa.current = null;
    },
    onChange: (texto: string) => {
      const atual = faixa.current ?? { inicio, fim };
      editar(atual.inicio, atual.fim, texto);
      faixa.current = { inicio: atual.inicio, fim: atual.inicio + texto.length };
    },
  };
}
