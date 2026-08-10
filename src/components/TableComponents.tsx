import { forwardRef, useLayoutEffect, useRef } from "react";

interface Item {
  id: string;
  descricao: string;
  quantidade: number;
  preco: number;
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function focarProximoCampo(
  e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
) {
  if (e.key !== "Enter" || e.shiftKey) return;
  e.preventDefault();

  const campos = Array.from(
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    ),
  ).filter((el) => !el.closest('[aria-hidden="true"]'));

  const indiceAtual = campos.indexOf(e.currentTarget);
  const proximo = campos[indiceAtual + 1];
  proximo?.focus();
  if (proximo instanceof HTMLInputElement) proximo.select();
}

export function AutoResizeTextarea({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      onKeyDown={focarProximoCampo}
      rows={1}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-amber-900 focus:bg-white p-1 outline-none resize-none overflow-hidden text-gray-800 leading-relaxed text-sm block"
    />
  );
}

export const LinhaItem = forwardRef<
  HTMLTableRowElement,
  {
    item: Item;
    onChange: (id: string, campo: keyof Item, valor: string | number) => void;
    onRemove: (id: string) => void;
    selecionada?: boolean;
    onSelect?: () => void;
  }
>(function LinhaItem(
  { item, onChange, onRemove, selecionada = false, onSelect = () => {} },
  ref,
) {
  const totalItem = Number(item.quantidade || 0) * Number(item.preco || 0);

  return (
    <tr
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`group transition ${selecionada ? "bg-amber-50" : "hover:bg-amber-50"}`}
    >
      <td className="py-3 pr-3 align-middle overflow-hidden">
        <AutoResizeTextarea
          placeholder="Descrição do serviço/produto..."
          value={item.descricao}
          onChange={(e) => onChange(item.id, "descricao", e.target.value)}
        />
      </td>
      <td className="py-3 text-center align-middle px-1">
        <input
          onKeyDown={focarProximoCampo}
          type="number"
          min="1"
          inputMode="numeric"
          value={item.quantidade || ""}
          onChange={(e) =>
            onChange(item.id, "quantidade", Number(e.target.value))
          }
          className="w-full min-w-0 text-center bg-transparent border-b border-transparent hover:border-gray-300 focus:border-amber-900 focus:bg-white p-1 rounded outline-none"
        />
      </td>
      <td className="py-3 text-right align-middle px-1">
        <div className="inline-flex items-center justify-end border-b border-transparent hover:border-gray-300 focus-within:border-amber-900 focus-within:bg-white rounded p-1 transition">
          <span className="text-sm font-medium text-gray-800 mr-1 select-none">
            R$
          </span>
          <input
            onKeyDown={focarProximoCampo}
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={item.preco || ""}
            onChange={(e) => onChange(item.id, "preco", e.target.value)}
            style={{
              width: `${Math.max((String(item.preco) || "").length, 1)}ch`,
            }}
            className="bg-transparent outline-none p-0 border-none font-medium text-gray-800 text-left"
          />
        </div>
      </td>
      <td className="py-3 text-right font-medium text-gray-800 align-middle overflow-hidden text-ellipsis whitespace-nowrap">
        {formatarMoeda(totalItem)}
      </td>
      <td className="py-3 text-center align-middle print:hidden">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.id);
          }}
          className={`text-gray-300 hover:text-red-500 font-bold transition w-8 h-8 flex items-center justify-center mx-auto rounded-full ${
            selecionada
              ? "opacity-100 text-red-500 bg-red-50"
              : "opacity-0 group-hover:opacity-100"
          }`}
          title="Remover"
        >
          ✕
        </button>
      </td>
    </tr>
  );
});
