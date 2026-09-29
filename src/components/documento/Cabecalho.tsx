import logoUrl from "../../assets/logo.png";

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
        <p className="pt-1">CNPJ: 68.339.071/0001-57</p>
        <p>email: luciano.carpinteiro08@gmail.com</p>
      </div>
    </div>
  );
}
