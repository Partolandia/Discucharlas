import { acentoDe } from "@/lib/nombres";

export function Avatar({
  id,
  nombre,
  color,
  tamano = 48,
}: {
  id: string;
  nombre: string;
  /** El color que eligió la integrante; si no eligió, se deriva del id. */
  color?: string | null;
  tamano?: number;
}) {
  const iniciales = nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-full font-medium text-white"
      style={{
        background: acentoDe(id, color),
        width: tamano,
        height: tamano,
        fontSize: Math.round(tamano * 0.34),
      }}
    >
      {iniciales}
    </span>
  );
}
