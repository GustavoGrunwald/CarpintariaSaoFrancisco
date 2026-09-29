import { useLayoutEffect, useRef } from "react";
import type { ModoDocumento } from "../../types/orcamento";
import { focarProximoCampo, selecionarConteudo } from "../../lib/foco";

const SUPORTA_PLAINTEXT = (() => {
  if (typeof document === "undefined") return false;
  const el = document.createElement("div");
  el.contentEditable = "plaintext-only";
  return el.contentEditable === "plaintext-only";
})();

// Só estados visuais (fundo/ring): nada que altere o tamanho da caixa,
// para que a tela tenha exatamente o mesmo layout do PDF.
const CLASSES_EDICAO =
  "outline-none cursor-text rounded-sm hover:bg-amber-50 focus:bg-amber-50 focus:ring-1 focus:ring-amber-900/40";

interface CampoEditavelProps {
  modo: ModoDocumento;
  valor: string;
  /** Classes do PDF — são as mesmas nos dois modos. */
  className: string;
  onChange?: (texto: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  multilinha?: boolean;
  /** Seleciona todo o conteúdo ao focar (campos numéricos). */
  selecionarAoFocar?: boolean;
  inputMode?: React.HTMLAttributes<HTMLDivElement>["inputMode"];
  desabilitado?: boolean;
  /** Pausa a repaginação enquanto este campo estiver em foco. */
  pausarPaginacao?: boolean;
}

/**
 * Renderiza o mesmo `div` do PDF. No modo edição ele vira `contentEditable`,
 * garantindo que a altura/quebra de linha na tela seja idêntica à do PDF.
 */
export function CampoEditavel(props: CampoEditavelProps) {
  if (props.modo === "impressao" || !props.onChange) {
    return <div className={props.className}>{props.valor}</div>;
  }
  return <Editavel {...props} onChange={props.onChange} />;
}

function Editavel({
  valor,
  className,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  multilinha = false,
  selecionarAoFocar = false,
  inputMode,
  desabilitado = false,
  pausarPaginacao = false,
}: CampoEditavelProps & { onChange: (texto: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const valorRef = useRef(valor);

  useLayoutEffect(() => {
    valorRef.current = valor;
    const el = ref.current;
    // Não reescreve o texto enquanto o usuário digita (preserva o cursor).
    if (!el || document.activeElement === el) return;
    if (el.textContent !== valor) el.textContent = valor;
  }, [valor]);

  const lerTexto = (el: HTMLDivElement) => {
    const texto = el.innerText.replace(/\r/g, "");
    return texto === "\n" ? "" : texto;
  };

  return (
    <div
      ref={ref}
      className={`${className} ${desabilitado ? "" : CLASSES_EDICAO}`}
      contentEditable={
        desabilitado ? false : SUPORTA_PLAINTEXT ? "plaintext-only" : true
      }
      suppressContentEditableWarning
      role="textbox"
      aria-multiline={multilinha}
      aria-placeholder={placeholder}
      data-placeholder={desabilitado ? undefined : placeholder}
      data-campo={desabilitado ? undefined : ""}
      data-pausa-paginacao={pausarPaginacao ? "true" : undefined}
      inputMode={inputMode}
      spellCheck={false}
      onInput={(e) => {
        const el = e.currentTarget;
        const texto = lerTexto(el);
        if (texto === "" && el.childNodes.length > 0) el.textContent = "";
        onChange(texto);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !(multilinha && e.shiftKey)) {
          focarProximoCampo(e);
          e.preventDefault();
        }
      }}
      onPaste={(e) => {
        if (SUPORTA_PLAINTEXT) return;
        e.preventDefault();
        const texto = e.clipboardData.getData("text/plain");
        document.execCommand("insertText", false, texto);
      }}
      onFocus={(e) => {
        onFocus?.();
        if (selecionarAoFocar) selecionarConteudo(e.currentTarget);
      }}
      onBlur={(e) => {
        onBlur?.();
        const el = e.currentTarget;
        if (el.textContent !== valorRef.current) {
          el.textContent = valorRef.current;
        }
      }}
    />
  );
}
