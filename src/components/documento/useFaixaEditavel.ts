import { useRef } from "react";

/**
 * Edição de um trecho [inicio, fim) de um texto que pode estar dividido entre páginas.
 * A faixa é capturada no foco e atualizada a cada digitação, então a edição continua
 * correta mesmo se a repaginação mover os cortes enquanto o usuário digita.
 */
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
