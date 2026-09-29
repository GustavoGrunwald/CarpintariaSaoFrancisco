export function Rodape({ ref }: { ref?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="border-t border-gray-200 pt-3 text-center mt-auto">
      <p className="text-[10px] text-gray-400 font-medium">
        Carpintaria São Francisco • luciano.carpinteiro08@gmail.com
      </p>
    </div>
  );
}
