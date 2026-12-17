export function Aviso({
  tono = "error",
  children,
}: {
  tono?: "error" | "exito" | "neutro";
  children: React.ReactNode;
}) {
  const estilos = {
    error: "border-[var(--color-error)]/30 bg-[var(--color-error)]/8 text-[var(--color-error)]",
    exito: "border-[var(--color-exito)]/30 bg-[var(--color-exito)]/8 text-[var(--color-exito)]",
    neutro: "border-[var(--color-linea)] bg-white/70 text-[var(--color-tinta-suave)]",
  }[tono];

  return (
    <p
      role={tono === "error" ? "alert" : "status"}
      // Letra chica y en negritas: el aviso acompaña al formulario, no compite
      // con él, y el margen evita que se pegue al botón que lo provocó.
      className={`my-2 rounded-[var(--radius-suave)] border px-3 py-2 text-[12px] font-bold leading-snug ${estilos}`}
    >
      {children}
    </p>
  );
}
