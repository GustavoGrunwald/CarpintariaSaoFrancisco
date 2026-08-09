import logoUrl from "../assets/logo.png";

function focarProximoCampo(e: React.KeyboardEvent<HTMLInputElement>) {
  if (e.key !== "Enter") return;
  e.preventDefault();

  const campos = Array.from(
    document.querySelectorAll<HTMLInputElement>("input"),
  ).filter((el) => !el.closest('[aria-hidden="true"]'));

  const indiceAtual = campos.indexOf(e.currentTarget);
  const proximo = campos[indiceAtual + 1];
  proximo?.focus();
  proximo?.select();
}
export function Colunas() {
  return (
    <colgroup>
      <col style={{ width: "40%" }} />
      <col style={{ width: "10%" }} />
      <col style={{ width: "18%" }} />
      <col style={{ width: "18%" }} />
      <col style={{ width: "14%" }} />
    </colgroup>
  );
}

export function TabelaHead() {
  return (
    <thead>
      <tr className="border-b-2 border-amber-900 text-xs font-bold text-amber-950 uppercase">
        <th className="py-3 pr-2">Descrição</th>
        <th className="py-3 text-center">Qntd.</th>
        <th className="py-3 text-right">Preço</th>
        <th className="py-3 text-right">Total</th>
        <th className="py-3 text-center print:hidden"></th>
      </tr>
    </thead>
  );
}

export function Rodape() {
  return (
    <div className="border-t border-gray-200 pt-3 text-center mt-auto">
      <p className="text-[10px] text-gray-400 font-medium">
        Carpintaria São Francisco • luciano.carpinteiro08@gmail.com
      </p>
    </div>
  );
}

export function InfoCliente({
  cliente,
  setCliente,
  referencia,
  setReferencia,
  dataEmissao,
}: {
  cliente: string;
  setCliente: (v: string) => void;
  referencia: string;
  setReferencia: (v: string) => void;
  dataEmissao: string;
}) {
  return (
    <div className="mb-8 text-sm">
      <div className="space-y-3 p-4 rounded-lg flex w-full justify-between">
        <div>
          <span className="block text-xs uppercase font-bold text-gray-700">
            Cliente
          </span>
          <input
            type="text"
            onKeyDown={focarProximoCampo}
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            style={{ width: `${Math.max(cliente.length, 10)}ch` }}
            className="font-semibold text-gray-800 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-amber-900 outline-none max-w-full"
          />
        </div>
        <div>
          <span className="block text-xs uppercase font-bold text-gray-500">
            Referência
          </span>
          <input
            onKeyDown={focarProximoCampo}
            type="text"
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
            style={{ width: `${Math.max(referencia.length, 4)}ch` }}
            className="text-gray-700 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-amber-900 outline-none max-w-full"
          />
        </div>
        <div>
          <span className="block text-xs uppercase font-bold text-gray-500">
            Data de emissão
          </span>
          <p className="text-gray-700">{dataEmissao}</p>
        </div>
      </div>
    </div>
  );
}
export function Cabecalho() {
  return (
    <div className="flex justify-between items-start mb-6 border-b pb-4 border-gray-200">
      <div>
        <img src={logoUrl} alt="Logo" className="h-28 mb-2" />
      </div>
      <div className="space-y-1 text-gray-600 text-end">
        <h1 className="text-2xl font-bold text-amber-950 uppercase tracking-tight">
          CARPINTARIA SÃO FRANCISCO
        </h1>
        <h2 className="text-xl font-semibold text-gray-700 mt-1">Orçamento</h2>
        <p>Avenida Zeferino Casagrande, 1535,</p>
        <p>esquina com Águas Marinhas, 162, Boa Vista, Campo Magro</p>
        <p className="pt-1">CNPJ: 43.458.676/0001-36</p>
        <p>email: luciano.carpinteiro08@gmail.com</p>
      </div>
    </div>
  );
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function BlocoTotais({
  subtotal,
  descontoPorcentagem,
  setDescontoPorcentagem,
  totalGeral,
}: {
  subtotal: number;
  descontoPorcentagem: number;
  setDescontoPorcentagem: (v: number) => void;
  totalGeral: number;
}) {
  return (
    <div className="flex justify-end mb-2">
      <div className="w-64 max-w-full space-y-2 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal:</span>
          <span>{formatarMoeda(subtotal)}</span>
        </div>
        <div className="flex justify-between items-center text-gray-600">
          <span>Desconto (%):</span>
          <input
            onKeyDown={focarProximoCampo}
            type="number"
            min="0"
            max="100"
            value={descontoPorcentagem}
            onChange={(e) => setDescontoPorcentagem(Number(e.target.value))}
            className="w-16 text-right bg-transparent focus:border-amber-900 outline-none p-0.5"
          />
        </div>
        <div className="flex justify-between text-lg font-bold text-amber-950 border-t border-gray-300 pt-2">
          <span>Total:</span>
          <span>{formatarMoeda(totalGeral)}</span>
        </div>
      </div>
    </div>
  );
}
