import { useEffect, useState } from "react";
import { PAGE_WIDTH } from "../constants/pagina";

function calcularEscala() {
  if (typeof window === "undefined") return 1;
  return Math.min(1, (window.innerWidth - 32) / PAGE_WIDTH);
}

/** Escala da folha na tela para caber em telas estreitas (não afeta o PDF). */
export function useDisplayScale() {
  const [escala, setEscala] = useState(calcularEscala);

  useEffect(() => {
    const aoRedimensionar = () => setEscala(calcularEscala());
    window.addEventListener("resize", aoRedimensionar);
    return () => window.removeEventListener("resize", aoRedimensionar);
  }, []);

  return escala;
}
